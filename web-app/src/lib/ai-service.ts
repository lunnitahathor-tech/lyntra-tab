import { supabase as defaultSupabase } from '@/lib/supabase'
import { SupabaseClient } from '@supabase/supabase-js'
// puppeteer moved to pdf-service
import { convertPdfToImages } from '@/lib/pdf-service'
import { ocrService } from '@/lib/ocr-service'
import { resolveDocumentRouting } from '@/lib/ai-routing'
import { extractTextFromBuffer } from '@/lib/file-processing'
import { extractionService } from '@/lib/extraction-service'
import { IDPService } from '@/lib/treasury/services/idp.service'
import { ExtractedField } from '@/lib/treasury/contracts/documents'
import { TenantAiService } from './ai/tenant-ai-service'
import { assertBusinessTableNotUsingMaster } from './byod/master-client-guard'

export type TenantAIContext = {
    tenantId: string;
    supabase: SupabaseClient;
    userId?: string | null;
}


export const aiService = {
    async analyzeMovement(
        movement: any,
        context: TenantAIContext,
        language: string = 'en',
        assistantId?: string,
        onProgress?: (stage: string, status: 'PENDING' | 'SUCCESS' | 'ERROR', details?: string) => void
    ): Promise<{ success: boolean, data?: any, error?: string }> {
        const { supabase, tenantId, userId } = context;
        
        // Safety check
        if (!tenantId || !supabase) {
            throw new Error('[BYOD CRITICAL] aiService.analyzeMovement requires a valid TenantAIContext.');
        }

        // Guardrail: Ensure we are not using the master client for business tables
        assertBusinessTableNotUsingMaster(supabase, 'eth_ai_logs');
        assertBusinessTableNotUsingMaster(supabase, 'eth_virtual_assistants');

        const tenantAi = new TenantAiService(supabase, tenantId);
        
        // Define log variable outside try block for error handling availability
        let log: any = null;

        try {
            // =================================================================================
            // PREPARATION: GATHER CONTEXT
            // =================================================================================
            if (!movement || !movement.id) {
                return { success: false, error: 'Movement data incomplete for Analysis.' }
            }

            // 1. Get Active Assistant
            onProgress?.('LOAD_ASSISTANT', 'PENDING', 'Loading active assistant configuration...');
            let assistantQuery = supabase
                .from('eth_virtual_assistants')
                .select(`
                    *,
                    policy:eth_ai_policies!policy_id(*),
                    provider:eth_ai_providers!provider_id(*)
                `)

            if (assistantId) {
                assistantQuery = assistantQuery.eq('id', assistantId)
            } else {
                assistantQuery = assistantQuery.eq('is_active', true)
            }

            const { data: assistant, error: assistantError } = await assistantQuery.limit(1).maybeSingle()

            if (assistantError || !assistant) {
                console.error("Assistant Error:", assistantError);
                return { success: false, error: 'No active AI Assistant found.' }
            }

            console.log(`[Test Matrix] START ANALYSIS Request`);
            console.log(`[Test Matrix] Assistant: ${assistant.name} (ID: ${assistant.id})`);
            console.log(`[Test Matrix] Provider: ${assistant.provider?.provider_type}`);
            console.log(`[Test Matrix] Model: ${assistant.model}`);
            console.log(`[Test Matrix] OCR Enabled: ${assistant.use_ocr_for_documents || false}`);
            onProgress?.('LOAD_ASSISTANT', 'SUCCESS', `Loaded: ${assistant.name} (${assistant.model})`);

            if (!assistant.provider) {
                onProgress?.('LOAD_ASSISTANT', 'ERROR', 'Assistant has no provider configured.');
                return { success: false, error: 'Active Assistant has no configured Provider.' }
            }

            // 2.a Load Routing Configuration
            onProgress?.('RESOLVE_ROUTING', 'PENDING', 'Fetching routing schemas and rules...');


            if (!assistant.provider) {
                return { success: false, error: 'Active Assistant has no configured Provider.' }
            }

            // 2.a Load Routing Configuration
            // We fetch this once per analysis request to ensure we have the latest routing rules
            const [typesRes, formatsRes, schemasRes] = await Promise.all([
                supabase.from('eth_ai_document_types').select('*').eq('is_active', true),
                supabase.from('eth_ai_document_formats').select('*').eq('is_active', true),
                supabase.from('eth_ai_model_document_schemas')
                    .select('*')
                    .eq('ai_provider_id', assistant.provider.id) // Use nested provider id
                    .eq('is_active', true)
            ]);

            const routingConfig = {
                types: typesRes.data || [],
                formats: formatsRes.data || [],
                schemas: schemasRes.data || []
            };

            onProgress?.('RESOLVE_ROUTING', 'SUCCESS', 'Routing configuration loaded.');

            // 2. Log Start
            const { data: logData, error: logError } = await supabase
                .from('eth_ai_logs')
                .insert([{
                    user_id: userId,
                    movement_id: movement.id,
                    action: 'ANALYSIS_PHASED_V1',
                    request_payload: { ...movement, language_preference: language, assistant_id: assistant.id },
                    status: 'PROCESSING',
                    assistant_id: assistant.id
                }])
                .select()
                .single()

            log = logData;

            if (logError) console.error('[AI] Logging error:', logError)

            // 2.b IDP Ingestion Job (Formal ENTRY)
            let ingestionJob: any = null;
            try {
                ingestionJob = await IDPService.createIngestionJob({
                    company_id: movement.company_id,
                    source: 'OPERATIONAL_INBOX',
                    owner_id: 'SYSTEM', // Context might be missing, default to SYSTEM
                    metadata: { movement_id: movement.id }
                });
            } catch (err) {
                console.warn('[AI] Failed to create formal ingestion job:', err);
            }


            // 3. Gather DB Context
            onProgress?.('GATHER_CONTEXT', 'PENDING', 'Fetching context (companies, categories, tags)...');
            const companyId = movement.company_id;

            const [categoriesResult, tagsResult, companiesResult, groupsResult, attachmentsResult, accountResult] = await Promise.all([
                supabase.from('eth_categories').select('id, name, type').eq('company_id', companyId),
                supabase.from('eth_tags').select('id, name, color').eq('company_id', companyId),
                supabase.from('eth_companies').select('id, name, tax_id'),
                supabase.from('eth_groups').select('id, name'),
                supabase.from('eth_attachments').select('file_path, file_name, content_type').eq('entity_id', movement.id).eq('entity_type', 'MOVEMENT'),
                movement.account_id ? supabase.from('eth_bank_accounts').select('id, bank_name, account_number').eq('id', movement.account_id).single() : { data: null }
            ]);

            const existingCategories = categoriesResult.data || [];
            const existingTags = tagsResult.data || [];
            const allCompanies = companiesResult.data || [];
            const allGroups = groupsResult.data || [];
            const attachments = attachmentsResult.data || [];
            const currentAccount = accountResult.data;

            // 3.b Initialize IDP Job if attachments exist
            let ocrJob: any = null;
            if (attachments.length > 0) {
                try {
                    // Start formal OCR job
                    if (ingestionJob) {
                        ocrJob = await IDPService.createOCRJob({
                            ingestion_job_id: ingestionJob.id,
                            document_id: movement.document_id,
                            provider: 'INTERNAL_VISION'
                        });
                        await IDPService.updateOCRStatus(ocrJob.id, 'PROCESSING');
                        console.log(`[IDP] Created OCR Job: ${ocrJob.id}`);
                    }
                } catch (idpErr) {
                    console.error('[IDP] Failed to create OCR job:', idpErr);
                }
            }

            // 4. Process Attachments with Robust Routing
            const processedFiles: { type: 'text' | 'file_ref', content: any, metadata: any }[] = [];

            // LOGGING START
            console.log(`[AI Analysis] Analyzing Movement ID: ${movement.id}`);
            console.log(`[AI Analysis] Attachments detected in DB: ${attachments.length}`);
            onProgress?.('ANALYZE_ATTACHMENTS', 'PENDING', `Scanning ${attachments.length} attachments...`);
            onProgress?.('GATHER_CONTEXT', 'SUCCESS', 'Context loaded.');

            const filesToProcess: NormalizedFile[] = [];

            // 4.1 Classification Phase
            for (const att of attachments) {
                const classified = classifyFile({
                    file_name: att.file_name,
                    file_path: att.file_path,
                    content_type: (att as any).file_type || att.content_type || ''
                });
                if (classified.type === 'UNSUPPORTED') {
                    console.warn(`[AI Analysis] Skipped file: ${classified.name} (Unsupported: ${classified.mimeType})`);
                    continue;
                }
                filesToProcess.push(classified);
            }

            console.log(`[AI Analysis] Files classified: ${filesToProcess.length}. Types: ${filesToProcess.map(f => f.type).join(', ')}`);
            onProgress?.('ANALYZE_ATTACHMENTS', 'SUCCESS', `Found: ${filesToProcess.map(f => f.type).join(', ') || 'None'}`);

            // 4.2 Routing & Extraction Phase
            let accumulatedTextContext = '';

            for (const file of filesToProcess) {
                try {
                    // Use Schema-Driven Routing
                    console.log(`[AI Routing] Resolving Rule for file: ${file.name} (Ext: ${file.extension}, Mime: ${file.mimeType})`);
                    console.log(`[AI Routing] Context: Provider=${assistant.provider.provider_type}, Model=${assistant.model}, OCR=${assistant.use_ocr_for_documents}`);

                    onProgress?.('APPLY_ROUTING', 'PENDING', `Applying rules to ${file.name}...`);

                    const routeResult = await resolveDocumentRouting(supabase, {
                        provider_id: assistant.provider.id,
                        model_name: assistant.model,
                        use_ocr: assistant.use_ocr_for_documents || false,
                        provider_type: assistant.provider.provider_type
                    }, {
                        fileName: file.name,
                        extension: file.extension,
                        mimeType: file.mimeType
                    }, routingConfig);

                    const strategy = routeResult.strategy;
                    console.log(`[AI Routing] Decision: Strategy=${strategy}`);
                    console.log(`[AI Routing] Applied Schema ID: ${routeResult.schema?.id || 'NONE'}`);
                    console.log(`[AI Routing] Resolved Document Type: ${routeResult.document_type_code}`);

                    onProgress?.('APPLY_ROUTING', 'SUCCESS', `Strategy: ${strategy} (Doc: ${routeResult.document_type_code})`);

                    if (strategy === 'UNSUPPORTED') {
                        console.warn(`[AI Analysis] Skipped file ${file.name}: ${routeResult.error_message}`);
                        onProgress?.('ANALYZE_ATTACHMENTS', 'ERROR', `Skipped ${file.name}: ${routeResult.error_message}`);
                        continue;
                    }

                    let textExtractionNeeded = false;
                    let textExtractionLabel = '';

                    if (strategy === 'OCR_THEN_TEXT' || strategy === 'AUTO') {
                        textExtractionNeeded = true;
                        textExtractionLabel = strategy === 'AUTO' ? 'AUTO' : 'OCR';
                    } else if (strategy === 'DOCX_TEXT_EXTRACT' || strategy === 'XLSX_TABLE_EXTRACT' || strategy === 'TEXT_PARSE') {
                        textExtractionNeeded = true;
                        textExtractionLabel = 'PARSING';
                    }

                    const isPdf = file.mimeType === 'application/pdf';
                    const usePdfPipeline = (textExtractionNeeded && isPdf);
                    const shouldForceOcr = (strategy === 'OCR_THEN_TEXT');

                    if (textExtractionNeeded) {
                        // DO NOT emit progress here for PDF OCR - let extraction service control the flow
                        // The extraction service will emit:
                        // 1. [PRE_OPT] messages for OPTIMIZE_PDF step
                        // 2. [PDF_LAYER] messages for EXTRACT_PDF_LAYER step
                        // 3. [SWITCH] messages for SWITCH_TO_OCR step
                        // 4. [OCR_EXTRACT] messages for EXTRACT_TEXT step

                        if (!usePdfPipeline) {
                            // For non-PDF files, we can emit standard extraction progress
                            onProgress?.('EXTRACT_TEXT', 'PENDING', `Running ${textExtractionLabel} on ${file.name}...`);
                        }
                        // For PDF, do nothing here - extraction service handles all progress
                    }


                    if (strategy === 'NATIVE_IMAGE_VISION' || strategy === 'NATIVE_PDF_FILE_INPUT') {
                        // Pass as reference to Provider Adapter
                        const { data: signedUrlData } = await supabase.storage.from('attachments').createSignedUrl(file.path, 3600);
                        if (signedUrlData?.signedUrl) {
                            processedFiles.push({
                                type: 'file_ref',
                                content: {
                                    url: signedUrlData.signedUrl,
                                    mime_type: file.mimeType,
                                    filename: file.name
                                },
                                metadata: { strategy }
                            });
                        }




                    } else if (textExtractionNeeded) {
                        // UNIFIED EXTRACTION PATH (OCR / DOCX / XLSX / TEXT)
                        const { data: blob, error: dlError } = await supabase.storage.from('attachments').download(file.path);

                        if (dlError || !blob) {
                            throw new Error(`Failed to download file for extraction: ${dlError?.message || 'Empty Blob'}`);
                        }

                        const buffer = Buffer.from(await blob.arrayBuffer());

                        // Call pure extraction service
                        const text = await extractionService.extractDocumentText(buffer, file.mimeType, file.name, {
                            forceOcr: shouldForceOcr
                        }, (status) => {
                            if (usePdfPipeline) {
                                // ----------------------------------------------------
                                // Strict Sequence Mapping: 
                                // Step 6: [PRE_OPT] -> OPTIMIZE_PDF
                                // Step 7: [PDF_LAYER] -> EXTRACT_PDF_LAYER
                                // Step 8: [SWITCH] -> SWITCH_TO_OCR
                                // Step 9: [OCR_EXTRACT] -> EXTRACT_TEXT
                                // ----------------------------------------------------

                                if (status.includes('[PRE_OPT]')) {
                                    const msg = status.replace('[PRE_OPT]', '').trim();
                                    if (msg.includes('SUCCESS')) {
                                        onProgress?.('OPTIMIZE_PDF', 'SUCCESS', msg);
                                        // Auto-start next step PENDING (Only if not forcing OCR)
                                        if (!shouldForceOcr) {
                                            onProgress?.('EXTRACT_PDF_LAYER', 'PENDING', 'Starting text layer check...');
                                        }
                                    } else {
                                        onProgress?.('OPTIMIZE_PDF', 'PENDING', msg);
                                    }
                                }
                                else if (status.includes('[PDF_LAYER]')) {
                                    const msg = status.replace('[PDF_LAYER]', '').trim();
                                    if (msg.includes('SUCCESS')) {
                                        onProgress?.('EXTRACT_PDF_LAYER', 'SUCCESS', msg);
                                        // If success, we skip 8 & 9
                                        // We can leave them undefined (hidden) or mark skipped
                                    } else if (msg.includes('ERROR:') || msg.includes('WARN:')) {
                                        onProgress?.('EXTRACT_PDF_LAYER', 'ERROR', msg);
                                    } else if (msg.includes('SWITCH:')) {
                                        // Handled by [SWITCH] tag usually, but if mixed:
                                        onProgress?.('SWITCH_TO_OCR', 'SUCCESS', msg.replace('SWITCH:', '').trim());
                                    } else {
                                        onProgress?.('EXTRACT_PDF_LAYER', 'PENDING', msg);
                                    }
                                }
                                else if (status.includes('[SWITCH]')) {
                                    const msg = status.replace('[SWITCH]', '').trim();
                                    onProgress?.('SWITCH_TO_OCR', 'SUCCESS', msg);
                                    // Start Step 9
                                    onProgress?.('EXTRACT_TEXT', 'PENDING', 'Initializing OCR...');
                                }
                                else if (status.includes('[OCR_EXTRACT]')) {
                                    const msg = status.replace('[OCR_EXTRACT]', '').trim();
                                    if (msg.includes('Success')) {
                                        // handled by outer return usually but helpful for UI
                                    } else {
                                        onProgress?.('EXTRACT_TEXT', 'PENDING', msg);
                                    }
                                }
                                else {
                                    // Fallback for unlabeled messages (likely standard OCR logs if leaks occur)
                                    // We assume if we are here, we are in Step 9
                                    onProgress?.('EXTRACT_TEXT', 'PENDING', status);
                                }
                            } else {
                                // Standard flow for others
                                onProgress?.('EXTRACT_TEXT', 'PENDING', status);
                            }
                        }
                        );

                        // Validate extraction result
                        if (!text || text.length < 10) {
                            const msg = `Extraction returned insufficient text (${text?.length || 0} chars) for ${file.name}`;
                            console.warn(`[AI Analysis] ${msg}`);
                            onProgress?.('EXTRACT_TEXT', 'ERROR', msg);
                            throw new Error(msg);
                        }

                        accumulatedTextContext += `\n\n--- Extracted Content of ${file.name} ---\n${text.substring(0, 50000)}`;
                        onProgress?.('EXTRACT_TEXT', 'SUCCESS', `Extracted ${text.length} chars (${textExtractionLabel}).`);

                    } else {
                        // Fallback
                        console.warn(`[AI Analysis] No handler for strategy ${strategy}`);
                    }
                } catch (procErr: any) {
                    console.error(`[AI Analysis] Error processing file ${file.name}:`, procErr);
                    accumulatedTextContext += `\n\n[Error reading file ${file.name}: ${procErr.message}]`;
                    onProgress?.('EXTRACT_TEXT', 'ERROR', `Failed: ${procErr.message}`);
                    // We do NOT halt pipeline for one bad file, we continue
                }
            } // End File Loop



            // Update Context variables for System Prompt Builder
            // We map 'processedFiles' back to the structure expected by 'buildTreasuryAnalysisPrompt'
            // The prompt builder expects 'filesToProcess' array of file items, and 'extractedOcrText' string.

            // Re-map for compatibility with existing Prompt Builder
            const finalFilesForPrompt = processedFiles
                .filter(p => p.type === 'file_ref')
                .map(p => p.content);

            // Append accumulated text
            const finalOcrText = accumulatedTextContext;
            const finalOcrPresent = finalOcrText.length > 0;

            // Log final decisions
            console.log(`[AI Analysis] Final Payload: ${finalFilesForPrompt.length} Native Files, ${finalOcrText.length} chars Extracted Text.`);


            // =================================================================================
            // CONSTRUCT PROMPT (PROVIDER-AGNOSTIC SOURCE OF TRUTH)
            // =================================================================================

            const { systemMessage, userContent } = buildTreasuryAnalysisPrompt({
                movement,
                allCompanies,
                allGroups,
                existingCategories,
                existingTags,
                currentAccount,
                filesToProcess: finalFilesForPrompt, // Corrected variable
                language,
                extractedOcrText: finalOcrText,      // Corrected variable
                ocrTextPresent: finalOcrPresent      // Corrected variable
            });

            // Diagnostic Log: Prove all models get the same instructions
            console.log(`[AI Analysis] Prompt Built. Fields included: ${Object.keys(movement).join(', ')}. Language: ${language}. Attachments: ${finalFilesForPrompt.length}`);

            const messages = [
                { role: 'system', content: assistant.system_prompt || systemMessage },
                { role: 'user', content: userContent }
            ];

            // =================================================================================
            // CALL LLM - WITH RETRY FOR JSON VALIDITY
            // =================================================================================

            let aiResult: any = null;
            let modelSuccess = false;
            let retryCount = 0;
            const maxRetries = 2;

            onProgress?.('CALL_PROVIDER', 'PENDING', `Sending request to ${assistant.provider.provider_type} (${assistant.model})...`);

            while (retryCount <= maxRetries) {
                try {
                    const { data, error } = await callProviderAdapter(assistant, messages, finalFilesForPrompt);

                    if (error) {
                        console.error(`[AI Analysis] Provider Adapter Error (Attempt ${retryCount + 1}):`, error);
                        if (retryCount === maxRetries) {
                            return { success: false, error: `AI Provider failed after ${maxRetries + 1} attempts: ${error}` };
                        }
                        retryCount++;
                        continue;
                    }

                    // Attempt to parse JSON
                    try {
                        aiResult = JSON.parse(data);
                        modelSuccess = true;
                        break; // Exit loop on success
                    } catch (jsonError) {
                        console.error(`[AI Analysis] JSON Parse Error (Attempt ${retryCount + 1}):`, jsonError);
                        console.error(`[AI Analysis] Raw LLM Response:`, data);
                        if (retryCount === maxRetries) {
                            return { success: false, error: 'AI response was not valid JSON after multiple attempts.' };
                        }
                        // Modify prompt for retry to ask for valid JSON
                        messages.push({ role: 'user', content: 'The previous response was not valid JSON. Please respond with only valid JSON.' });
                        retryCount++;
                    }
                } catch (llmCallError: any) {
                    console.error(`[AI Analysis] LLM Call Error (Attempt ${retryCount + 1}):`, llmCallError);
                    if (retryCount === maxRetries) {
                        return { success: false, error: `Failed to call AI provider after ${maxRetries + 1} attempts: ${llmCallError.message}` };
                    }
                    retryCount++;
                }
            }

            if (!modelSuccess || !aiResult) {
                onProgress?.('CALL_PROVIDER', 'ERROR', 'AI failed to produce valid JSON.');
                if (ocrJob) await IDPService.updateOCRStatus(ocrJob.id, 'FAILED', 'AI failed to produce valid JSON');
                if (ingestionJob) await IDPService.updateIngestionStatus(ingestionJob.id, 'FAILED', 'AI failed to produce valid JSON');
                return { success: false, error: 'AI analysis failed to produce a valid result.' };
            }
            onProgress?.('CALL_PROVIDER', 'SUCCESS', 'Received valid analysis response.');

            // 3.c Persist IDP Extraction Result
            if (ocrJob && aiResult?.phase_1_extraction) {
                try {
                    // Helper to map AI result to ExtractedField[]
                    const mapToExtractedFields = (extractionData: any): ExtractedField[] => {
                        return Object.entries(extractionData).map(([key, val]: [string, any]) => ({
                            key,
                            value: val?.name || val, // Simplified mapping
                            label: key.replace(/_/g, ' ').toUpperCase(),
                            confidence: 0.9, // Placeholder confidence from model result if available
                            validation_status: 'SUCCESS'
                        }));
                    };

                    // Record Raw OCR Result
                    await IDPService.recordRawResult({
                        job_id: ocrJob.id,
                        full_text: accumulatedTextContext, 
                        pages_count: 1 
                    });

                    const extraction = await IDPService.saveExtraction({
                        ocr_job_id: ocrJob.id,
                        company_id: movement.company_id,
                        suggested_type: aiResult?.document_type_code,
                        confidence_score: aiResult?.final_proposal?.confidence || 0.8,
                        fields: mapToExtractedFields(aiResult.phase_1_extraction)
                    });

                    await IDPService.runAutomatedValidation(extraction.id, extraction);
                    
                    // Trigger Auto-fulfillment if doc is confirmed
                    if (aiResult?.document_type_id) {
                        await IDPService.autoFulfillRequirements(movement.document_id || ocrJob.document_id, movement.company_id, aiResult.document_type_id);
                    }

                    await IDPService.updateOCRStatus(ocrJob.id, 'EXTRACTED');
                    if (ingestionJob) {
                        await IDPService.updateIngestionStatus(ingestionJob.id, 'TRANSFERRED');
                    }
                    console.log(`[IDP] OCR Job ${ocrJob.id} completed and extraction persisted.`);
                } catch (idpSaveErr) {
                    console.error('[IDP] Failed to save extraction:', idpSaveErr);
                    await IDPService.updateOCRStatus(ocrJob.id, 'FAILED', `Failed to persist extraction results: ${idpSaveErr.message}`);
                    if (ingestionJob) {
                        await IDPService.updateIngestionStatus(ingestionJob.id, 'FAILED', `Failed to persist extraction results: ${idpSaveErr.message}`);
                    }
                }
            }

            // =================================================================================
            // PHASE 4: EXECUTION (Create Categories/Tags)
            // =================================================================================

            // Ensure we have a valid proposal or defaults if model failed but we want to return something? 
            // The logic above ensures `aiResult` is not null if we get here (returns error if null).
            // But strict TS might complain.
            const proposal = aiResult?.final_proposal || {};

            let finalCategoryName = proposal.suggested_category || 'Uncategorized';
            let finalTags: string[] = proposal.suggested_tags || [];

            // 4.1 Match/Create Category in DB
            if (finalCategoryName) {
                const categoryMatch = existingCategories.find((c: any) => c.name.toLowerCase() === finalCategoryName.toLowerCase());
                if (!categoryMatch && finalCategoryName !== 'Uncategorized') {
                    // Create new
                    const { data: newCat } = await supabase.from('eth_categories').insert({
                        company_id: companyId,
                        name: finalCategoryName,
                        type: 'EXPENSE',
                        is_active: true,
                        color: '#6366f1'
                    }).select().single();
                    if (newCat) finalCategoryName = newCat.name;
                } else if (categoryMatch) {
                    finalCategoryName = categoryMatch.name;
                }
            }

            // 4.2 Match/Create Tags in DB
            const finalTagNames: string[] = [];
            for (const tName of finalTags) {
                const tMatch = existingTags.find((t: any) => t.name.toLowerCase() === tName.toLowerCase());
                if (!tMatch) {
                    const { data: newTag } = await supabase.from('eth_tags').insert({
                        company_id: companyId,
                        name: tName,
                        color: 'gray',
                        is_active: true
                    }).select().single();
                    if (newTag) finalTagNames.push(newTag.name);
                } else {
                    finalTagNames.push(tMatch.name);
                }
            }

            // Map Name to ID if needed? 
            if (proposal.suggested_changes?.company_name) {
                const c = allCompanies.find((c: any) => c.name === proposal.suggested_changes.company_name);
                if (c) proposal.suggested_changes.company_id = c.id;
            }


            // LOGIC: Document Status
            let finalDocumentStatus = 'NO_DOCUMENT';

            // finalFilesForPrompt and accumulatedTextContext should be available from upper scope
            const hasDocs = (finalFilesForPrompt && finalFilesForPrompt.length > 0) || (finalOcrPresent);

            if (hasDocs) {
                if (accumulatedTextContext && accumulatedTextContext.includes('[Error reading file')) {
                    // Critical read error
                    finalDocumentStatus = 'ERROR';
                } else if (!modelSuccess) {
                    // Model Logic Failed
                    finalDocumentStatus = 'MODEL_ERROR';
                } else if (aiResult?.document_processing_status === 'ERROR') {
                    // Model reported error analysis
                    finalDocumentStatus = 'ERROR';
                } else {
                    finalDocumentStatus = 'ANALYZED';
                }
            }

            const responsePayload = {
                category: finalCategoryName,
                tags: finalTagNames,
                confidence: proposal.confidence,
                changes: proposal.suggested_changes || {},
                reason: proposal.reason,
                analysis_status: proposal.analysis_status || (Object.keys(proposal.suggested_changes || {}).length > 0 ? 'CHANGES_PROPOSED' : 'NO_CHANGES_REQUIRED'),
                document_status: finalDocumentStatus,
                details: {
                    phase_1: aiResult?.phase_1_extraction || aiResult?.phase_1_analysis,
                    phase_2: aiResult?.phase_2_comparison || null,
                    document_error: aiResult?.document_error_reason
                },
                assistant: {
                    id: assistant.id,
                    name: assistant.name
                }
            };

            // Update Log
            if (log) {
                await supabase.from('eth_ai_logs').update({
                    response_payload: responsePayload,
                    status: 'SUCCESS'
                }).eq('id', log.id)
            }

            return { success: true, data: responsePayload };
        } catch (err: any) {
            console.error('[AI Analysis] Unhandled error during analysis:', err);
            // Update log with error status
            // This assumes 'log' is still in scope, which it is due to the try/catch structure
            // If log was successfully created, update it.
            // If log creation failed, we can't update it, but the error would have been caught earlier.
            // For now, we'll assume log exists if we reach here after initial log creation.
            // A more robust solution might pass log.id around or re-fetch it.
            if (log) {
                await supabase.from('eth_ai_logs').update({
                    status: 'ERROR',
                    response_payload: { error: err.message, stack: err.stack }
                }).eq('id', log.id);
            }
            return { success: false, error: err.message || 'An unknown error occurred during AI analysis.' };
        }
    } // End of analyzeMovement
} // End of aiService object

// Duplicates removed



// =================================================================================
// HELPER FUNCTIONS & PROVIDER IMPLEMENTATIONS
// =================================================================================

function buildTreasuryAnalysisPrompt(ctx: any) {
    const { movement, allCompanies, allGroups, existingCategories, existingTags, currentAccount, filesToProcess, language } = ctx;
    const langName = language === 'es' ? 'Spanish (Español)' : 'English';

    // 1. Build Context Object (STRICT: ALL FIELDS)
    const contextData = {
        date: movement.date || movement.movement_date,
        amount: movement.amount,
        currency: movement.currency || 'EUR',
        description: movement.description,
        counterparty: movement.counterparty || '',
        type: movement.type || '', // INCOME/EXPENSE
        current_company: allCompanies.find((c: any) => c.id === movement.company_id)?.name || 'Unknown',
        current_group: allGroups.find((g: any) => g.id === movement.group_id)?.name || 'None',
        current_category: existingCategories.find((c: any) => c.id === movement.category_id)?.name || 'None',
        current_account: currentAccount ? `${currentAccount.bank_name} (${currentAccount.account_number})` : 'None',
        current_tags: movement.tags ? movement.tags.map((t: any) => t.name) : []
    };

    // 2. Build Instructions
    // If files are present explicitly OR we have extracted text from OCR, we are in "Document Mode".
    // We treat OCR text as a document.
    const hasDocuments = filesToProcess.length > 0 || (ctx.ocrTextPresent === true);

    let phasePrompt = '';

    if (hasDocuments) {
        // --- PATH A: WITH DOCUMENTS ---
        phasePrompt = `
You are an expert treasury AI agent. You must strictly follow the workflow below.

LANGUAGE REQUIREMENT:
- You MUST think and output your final JSON content in ${langName}.
- Any suggested text (description, reason) must be in ${langName}.

Input Context:
- Treasury Movement: ${JSON.stringify(contextData, null, 2)}
- Registered Companies: ${JSON.stringify(allCompanies.map((c: any) => ({ name: c.name, tax_id: c.tax_id })), null, 2)}
- Registered Groups: ${JSON.stringify(allGroups.map((g: any) => g.name), null, 2)}
- Existing Categories: ${existingCategories.map((c: any) => c.name).join(', ')}
- Existing Tags: ${existingTags.map((t: any) => t.name).join(', ')}
- Has Attachments: YES

WORKFLOW INSTRUCTIONS:

### PHASE 1 – Document analysis (MANDATORY)
Objective: Analyze in depth all documents attached (or extracted text provided) and extract all relevant financial and contextual information.
Rules:
- Read and analyze the content (invoices, receipts, pdfs, extracted OCR text) directly.
- Extract: Issuer, Customer, Dates, Amounts, Payment Details, Context.

### PHASE 2 – Compare document vs. treasury movement (MANDATORY)
Objective: Compare the information obtained from the attached document(s) with the data currently stored in the treasury movement.
Rules:
- Compare extracted fields (Phase 1) vs Input Context (Movement).
- Check EVERY field: Company, Group, Category, Tags, Counterparty, Date, Amount, Currency, Description, Bank Account.
- Identify Inconsistencies, Missing Data, or Incorrect Data.

### PHASE 3 – Propose necessary changes (MANDATORY)
Objective: Based on the comparison, propose only the changes that are necessary.
Rules:
- Propose changes ONLY if necessary. 
- Fields to assess: Company, Group, Category, Tags, Counterparty, Description, Date, Amount, Bank Account.

CRITICAL RULES FOR COMPANIES:
1. Database Lookup: Use 'Registered Companies' list. Only these are valid for 'company_id'.
2. Interpretation: If a company in the document is NOT in 'Registered Companies', it is the SUPPLIER. Intercompany Case: If BOTH Issuer and Receiver are 'Registered Companies', look at the CLIENT/CUSTOMER section. The company there is the RECEIVER (Our Company).

OUTPUT FORMAT:
Return a STRICT JSON object:
{
  "document_processing_status": "SUCCESS" or "ERROR",
  "document_error_reason": "Reason if error, or null",
  "phase_1_extraction": {
    "issuer": { "name": "...", "tax_id": "..." },
    "customer": { "name": "...", "tax_id": "..." },
    "date": "...",
    "amount_total": "...",
    "currency": "...",
    "payment_data": "..."
  },
  "phase_2_comparison": {
    "discrepancies": ["..."],
    "summary": "..."
  },
  "final_proposal": {
    "suggested_category": "Name or null",
    "suggested_tags": ["Tag1", "Tag2"],
    "suggested_changes": { 
        "description": "...",
        "company_name": "...", 
        "group_name": "...",
        "amount": 123.45,
        "date": "YYYY-MM-DD",
        "counterparty": "...",
        "account_name": "..." 
    },
    "analysis_status": "CHANGES_PROPOSED or NO_CHANGES_REQUIRED",
    "confidence": 0.0-1.0,
    "reason": "Clear explanation in ${langName}"
  }
}
`;
    } else {
        // --- PATH B: NO DOCUMENTS (PURE DATA ANALYSIS) ---
        phasePrompt = `
You are an expert treasury AI agent. You must strictly follow the workflow below.

LANGUAGE REQUIREMENT:
- You MUST think and output your final JSON content in ${langName}.
- Any suggested text (description, reason) must be in ${langName}.

Input Context:
- Treasury Movement: ${JSON.stringify(contextData, null, 2)}
- Registered Companies: ${JSON.stringify(allCompanies.map((c: any) => ({ name: c.name, tax_id: c.tax_id })), null, 2)}
- Registered Groups: ${JSON.stringify(allGroups.map((g: any) => g.name), null, 2)}
- Existing Categories: ${existingCategories.map((c: any) => c.name).join(', ')}
- Existing Tags: ${existingTags.map((t: any) => t.name).join(', ')}
- Has Attachments: NO

WORKFLOW INSTRUCTIONS:

### PHASE 1 – Data Consistency Analysis (MANDATORY)
Objective: specific analysis of the treasury movement data to detect internal inconsistencies, missing information, or incorrect formatting.
Rules:
- Analyze the current Description, Counterparty, and Amount to deduce the likely Category and Tags.
- Check if the Company assigned matches the context (e.g. description mentions a different company).
- Identify any missing mandatory fields (e.g. missing Description).

### PHASE 2 – Propose necessary changes (MANDATORY)
Objective: Based on the data analysis, propose only the changes that are necessary to complete or correct the movement.
Rules:
- Suggest a Category and Tags based on the Description/Counterparty.
- Improve the Description if it is vague.
- Propose changes ONLY if necessary.

CRITICAL RULES FOR COMPANIES:
1. Database Lookup: Use 'Registered Companies' list. Only these are valid for 'company_id'.

OUTPUT FORMAT:
Return a STRICT JSON object:
{
  "phase_1_analysis": {
    "observations": ["Observation 1...", "Observation 2..."],
    "summary": "..."
  },
  "final_proposal": {
    "suggested_category": "Name or null",
    "suggested_tags": ["Tag1", "Tag2"],
    "suggested_changes": { 
        "description": "...",
        "company_name": "...", 
        "group_name": "...",
        "amount": 123.45,
        "date": "YYYY-MM-DD",
        "counterparty": "...",
        "account_name": "..." 
    },
    "analysis_status": "CHANGES_PROPOSED or NO_CHANGES_REQUIRED",
    "confidence": 0.0-1.0,
    "reason": "Clear explanation in ${langName}"
  }
}
`;
    }

    // Log the generated prompt for debugging
    console.log(`[Context Builder] Phase Prompt Length: ${phasePrompt.length} chars.`);
    if (ctx.extractedOcrText) {
        console.log(`[Context Builder] OCR Text Injected. Length: ${ctx.extractedOcrText.length} chars.`);
    }

    let userContent: any[] = [{ type: 'text', text: phasePrompt }];

    if (ctx.extractedOcrText) {
        userContent.push({
            type: 'text',
            text: `\n\n### Extracted document text (OCR)\n${ctx.extractedOcrText}\n\n`
        });
    }

    // Enrich content with generic file items
    if (filesToProcess.length > 0) {
        filesToProcess.forEach((file: any) => {
            userContent.push({
                type: 'file_item', // Generic type, handled by callProvider
                url: file.url,
                mime_type: file.mime_type,
                filename: file.filename
            });
        });
    }

    return { systemMessage: "You are a helpful Treasury Assistant.", userContent };
}

async function fetchBase64FromUrl(url: string): Promise<string | null> {
    try {
        const response = await fetch(url);
        if (!response.ok) return null;
        const arrayBuffer = await response.arrayBuffer();
        return Buffer.from(arrayBuffer).toString('base64');
    } catch (e) {
        console.error("Failed to fetch base64:", e);
        return null;
    }
}

// Moved to pdf-service.ts

async function callOpenAI(provider: any, model: string, messages: any[], config: any) {
    const formattedMessages = await Promise.all(messages.map(async (m: any) => {
        if (Array.isArray(m.content)) {
            const resolvedContent = await Promise.all(m.content.map(async (c: any) => {
                if (c.type === 'file_item') {
                    console.log(`[OpenAI] Processing file item: ${c.filename} (${c.mime_type})`);

                    if (c.mime_type.startsWith('image/')) {
                        console.log(`[OpenAI] Using Vision flow for image.`);
                        return { type: 'image_url', image_url: { url: c.url } };
                    }

                    if (c.mime_type === 'application/pdf') {
                        console.log(`[OpenAI] Converting PDF to images for Vision flow...`);
                        try {
                            // Use standard conversion (same as Groq) to leverage Vision
                            const images = await convertPdfToImages(c.url);
                            if (images && images.length > 0) {
                                console.log(`[OpenAI] PDF Converted to ${images.length} images.`);
                                // Return array of image_url objects
                                return images.map(img => ({ type: 'image_url', image_url: { url: img } }));
                            } else {
                                return { type: 'text', text: `[Attachment '${c.filename}' failed to convert to images]` };
                            }
                        } catch (convErr) {
                            console.error('[OpenAI] PDF Conversion Error:', convErr);
                            return { type: 'text', text: `[Error processing PDF: ${c.filename}]` };
                        }
                    }
                }
                return { type: 'text', text: c.text };
            }));

            const flatContent = resolvedContent.flat();
            return {
                role: m.role,
                content: flatContent
            };
        }
        return m;
    }));

    // Transform Placeholders to specific objects for the API
    const finalMessages = formattedMessages.map((m: any) => {
        if (Array.isArray(m.content)) {
            // Replace our placeholders with the actual "Right Thing"
            m.content = m.content.map((c: any) => {
                if (c.type === 'text' && c.text && c.text.startsWith('[FILE_ID_REFERENCE:')) {
                    const id = c.text.replace('[FILE_ID_REFERENCE:', '').replace(']', '');
                    // We return the file_url object structure requested for PDF inputs
                    return {
                        type: "input_file",  // Hypothetical
                        input_file: {
                            file_id: id
                        }
                    };
                }
                return c;
            })
        }
        return m;
    });


    const payload: any = {
        model,
        messages: finalMessages,
        response_format: { type: "json_object" },
        ...config
    };

    const baseUrl = provider.base_url || 'https://api.openai.com/v1';
    console.log(`[OpenAI Analysis] Sending request. Model: ${model}, BaseURL: ${baseUrl}`);

    try {
        const response = await fetch(`${baseUrl}/chat/completions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${provider.api_key}`
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const text = await response.text();
            console.error(`[OpenAI Analysis] Failed. Status: ${response.status}. Body: ${text}`);
            throw new Error(`OpenAI Error: ${response.status} - ${text}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;
    } catch (e: any) {
        // Fallback?
        throw e;
    }
}

async function callGemini(provider: any, model: string, messages: any[], config: any) {
    // Gemini: Process 'file_item' -> Fetch Base64 -> inlineData
    // Warning: fetches are async, need to resolve map
    const systemMsg = messages.find(m => m.role === 'system');
    const contentMsgs = messages.filter(m => m.role !== 'system');

    const contents = await Promise.all(contentMsgs.map(async (m: any) => {
        let parts = [];
        if (Array.isArray(m.content)) {
            parts = await Promise.all(m.content.map(async (c: any) => {
                if (c.type === 'file_item') {
                    // Gemini supports PDF and Image via inlineData (max 20MB)
                    const base64Data = await fetchBase64FromUrl(c.url);
                    if (base64Data) {
                        return {
                            inlineData: {
                                mimeType: c.mime_type,
                                data: base64Data
                            }
                        };
                    } else {
                        return { text: `[Attachment '${c.filename}' failed to load]` };
                    }
                }
                return { text: c.text };
            }));
        } else {
            parts = [{ text: m.content }];
        }
        return { role: m.role === 'user' ? 'user' : 'model', parts };
    }));

    const body: any = {
        contents,
        generationConfig: {
            responseMimeType: "application/json",
            temperature: config?.temperature
        }
    };
    if (systemMsg) {
        body.systemInstruction = { parts: [{ text: systemMsg.content }] };
    }

    const baseUrl = provider.base_url || 'https://generativelanguage.googleapis.com/v1beta/models'
    const apiKey = provider.api_key;
    const cleanModel = model.replace('models/', '')

    const payload = JSON.stringify(body);
    console.log(`[Gemini Analysis] Sending request. Model: ${cleanModel}. Payload Preview: ${payload.substring(0, 500)}...`);

    const response = await fetch(`${baseUrl}/${cleanModel}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload
    });

    if (!response.ok) {
        const text = await response.text();
        console.error(`[Gemini Analysis] Failed. Status: ${response.status}. Body: ${text}`);
        throw new Error(`Gemini Error: ${response.status} - ${text}`);
    }

    const data = await response.json();
    console.log('[Gemini Response raw]', JSON.stringify(data).substring(0, 200));
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
}

async function callAnthropic(provider: any, model: string, messages: any[], config: any) {
    const systemMsg = messages.find(m => m.role === 'system');
    const contentMsgs = messages.filter(m => m.role !== 'system');

    // Resolve base64 for Anthropic attachments
    const formattedMessages = await Promise.all(contentMsgs.map(async (m: any) => {
        if (Array.isArray(m.content)) {
            const resolvedContent = await Promise.all(m.content.map(async (c: any) => {
                if (c.type === 'file_item') {
                    const base64 = await fetchBase64FromUrl(c.url);
                    if (!base64) return { type: 'text', text: `[Attachment '${c.filename}' download failed]` };

                    if (c.mime_type.startsWith('image/')) {
                        return {
                            type: 'image',
                            source: {
                                type: 'base64',
                                media_type: c.mime_type,
                                data: base64
                            }
                        }
                    } else if (c.mime_type === 'application/pdf') {
                        return {
                            type: 'document',
                            source: {
                                type: 'base64',
                                media_type: 'application/pdf',
                                data: base64
                            }
                        }
                    } else {
                        return { type: 'text', text: `[Attachment '${c.filename}' skipped: Unsupported type for Anthropic]` };
                    }
                }
                return { type: 'text', text: c.text };
            }));

            // For Anthropic, ensure we have text or valid blocks
            return {
                role: m.role,
                content: resolvedContent
            };
        }
        return m;
    }));

    const body: any = {
        model,
        messages: formattedMessages,
        system: systemMsg?.content,
        max_tokens: config?.max_tokens || 4096, // Increased for document analysis context
        temperature: config?.temperature
    };

    const baseUrl = provider.base_url || 'https://api.anthropic.com/v1';
    const payloadStr = JSON.stringify(body);
    console.log(`[Anthropic Analysis] Sending request. Model: ${model}, BaseURL: ${baseUrl}. Payload Len: ${payloadStr.length}.`);
    // Optional: Log snippet if needed
    // console.log(`[Anthropic Payload] ${payloadStr.substring(0, 500)}...`);

    const response = await fetch(`${baseUrl}/messages`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': provider.api_key,
            'anthropic-version': '2023-06-01'
        },
        body: payloadStr
    });

    if (!response.ok) {
        const text = await response.text();
        console.error(`[Anthropic Analysis] Failed. Status: ${response.status}. Body: ${text}`);
        throw new Error(`Anthropic Error: ${response.status} - ${text}`);
    }

    const data = await response.json();
    return data.content?.[0]?.text || '';
}

async function uploadFileToOpenAI(url: string, filename: string, provider: any): Promise<string | null> {
    try {
        // Get Key
        let apiKey = provider.auth_config?.api_key || provider.auth_config?.apiKey;
        if (!apiKey) {
            // fallback
            const { data } = await defaultSupabase.from('eth_ai_providers').select('auth_config').eq('id', provider.id).single();
            apiKey = data?.auth_config?.api_key || data?.auth_config?.apiKey;
        }

        if (!apiKey) throw new Error("No API Key for OpenAI Upload");

        // Fetch file content
        // Note: url is a signed URL, so it should be accessible
        const fileRes = await fetch(url);
        if (!fileRes.ok) throw new Error(`Failed to download file from URL (status ${fileRes.status})`);
        const blob = await fileRes.blob();

        const formData = new FormData();
        formData.append('file', blob, filename);
        formData.append('purpose', 'assistants'); // 'assistants' purpose is generally required for file search/modern usage

        const response = await fetch('https://api.openai.com/v1/files', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
            },
            body: formData as any
        });

        const json = await response.json();

        if (!response.ok) {
            console.error('OpenAI Upload Failed:', json);
            return null;
        }

        return json.id;
    } catch (e) {
        console.error("uploadFileToOpenAI Error:", e);
        return null;
    }
}

async function callGroq(provider: any, model: string, messages: any[], config: any) {
    const systemMsg = messages.find(m => m.role === 'system');
    const contentMsgs = messages.filter(m => m.role !== 'system');

    // Groq Vision (Llama) supports image_url
    // PDF Support: Convert to Images using Puppeteer
    const formattedMessages = [
        ...(systemMsg ? [{ role: 'system', content: systemMsg.content }] : []),
        ...await Promise.all(contentMsgs.map(async (m: any) => {
            let finalContent: any = m.content;

            if (Array.isArray(m.content)) {
                const resolvedContent = await Promise.all(m.content.map(async (c: any) => {
                    if (c.type === 'file_item') {
                        if (c.mime_type.startsWith('image/')) {
                            return { type: 'image_url', image_url: { url: c.url } };
                        } else if (c.mime_type === 'application/pdf') {
                            console.log(`[Groq] Converting PDF to images for analysis...`);
                            const images = await convertPdfToImages(c.url);
                            if (images.length > 0) {
                                // Return array of images (to be flattened)
                                return images.map(img => ({ type: 'image_url', image_url: { url: img } }));
                            } else {
                                return { type: 'text', text: `[Attachment '${c.filename}' failed to convert from PDF]` };
                            }
                        }
                    }
                    // If it's an array but not a file_item, or if file_item is not image/pdf, treat as text
                    return { type: 'text', text: c.text };
                }));

                const flatContent = resolvedContent.flat();

                // CRITICAL FIX: Groq text-only models (Llama 3 70B etc) REJECT content array.
                // They throw: "messages[1].content must be a string".
                // We must check if we actually have images.
                const hasImages = flatContent.some((item: any) => item.type === 'image_url');

                if (hasImages) {
                    finalContent = flatContent;
                } else {
                    // If no images, join all text parts into a single string
                    finalContent = flatContent
                        .filter((item: any) => item.type === 'text')
                        .map((item: any) => item.text)
                        .join('\n\n');
                }
            }

            return {
                role: m.role,
                content: finalContent
            };
        }))
    ];

    const payload: any = {
        model,
        messages: formattedMessages,
        response_format: { type: "json_object" },
        ...config
    };

    // Clean URL
    let baseUrl = provider.base_url || 'https://api.groq.com/openai/v1';
    if (baseUrl.endsWith('/chat/completions')) baseUrl = baseUrl.replace('/chat/completions', '');
    if (baseUrl.endsWith('/')) baseUrl = baseUrl.slice(0, -1);

    console.log(`[Groq Analysis] Sending request. Model: ${model}, BaseURL: ${baseUrl}`);

    const response = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${provider.api_key}`
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const text = await response.text();
        console.error(`[Groq Analysis] Failed. Status: ${response.status}. Body: ${text}`);

        // FALLBACK: If error is "content must be a string" (Text model rejected Array),
        // retry with text-only payload by stripping images.
        if (response.status === 400 && text.includes("must be a string")) {
            console.warn("[Groq Fallback] Model rejected Vision array. Retrying with text-only...");

            const fallbackMessages = formattedMessages.map((m: any) => {
                if (Array.isArray(m.content)) {
                    // Extract only text
                    const plainText = m.content
                        .filter((c: any) => c.type === 'text')
                        .map((c: any) => c.text)
                        .join('\n\n');

                    return { role: m.role, content: plainText + "\n[SYSTEM NOTE: Attachments were removed because this model does not support Vision input.]" };
                }
                return m;
            });

            const fallbackPayload = { ...payload, messages: fallbackMessages };

            const retryResponse = await fetch(`${baseUrl}/chat/completions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${provider.api_key}`
                },
                body: JSON.stringify(fallbackPayload)
            });

            if (retryResponse.ok) {
                const data = await retryResponse.json();
                return data.choices[0].message.content;
            }
        }

        throw new Error(`Groq Error: ${response.status} - ${text}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
}

// =================================================================================
// HELPER FUNCTIONS & TYPES
// =================================================================================

interface NormalizedFile {
    id: string;
    name: string;
    path: string;
    extension: string;
    mimeType: string;
    type: 'IMAGE' | 'PDF' | 'WORD' | 'EXCEL' | 'TEXT' | 'CSV' | 'UNSUPPORTED';
}

function classifyFile(attachment: { file_name: string, content_type?: string, file_path: string }): NormalizedFile {
    const name = (attachment.file_name || '').toLowerCase().trim();
    const ext = name.split('.').pop() || '';
    let mime = (attachment.content_type || '').toLowerCase().trim();

    // DEBUG LOG
    console.log(`[Classification] Name: "${name}", Ext: "${ext}", Mime: "${mime}"`);

    // Force mime if it's generic but looks like a PDF
    if (ext === 'pdf' && (mime === '' || mime === 'application/octet-stream')) {
        mime = 'application/pdf';
    }

    let type: NormalizedFile['type'] = 'UNSUPPORTED';

    if (mime.includes('image/') || ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'tiff'].includes(ext)) {
        type = 'IMAGE';
    } else if (mime.includes('pdf') || ext === 'pdf') {
        type = 'PDF';
    } else if (mime.includes('word') || ['doc', 'docx', 'odt'].includes(ext)) {
        type = 'WORD';
    } else if (mime.includes('excel') || mime.includes('spreadsheet') || ['xls', 'xlsx', 'ods'].includes(ext)) {
        type = 'EXCEL';
    } else if (mime.includes('csv') || ext === 'csv') {
        type = 'CSV';
    } else if (mime.includes('text/') || ['txt', 'md', 'log', 'json'].includes(ext)) {
        type = 'TEXT';
    }

    return {
        id: attachment.file_path,
        name: attachment.file_name,
        path: attachment.file_path,
        extension: ext,
        mimeType: mime || `application/${ext}`,
        type
    };
}



async function callProviderAdapter(assistant: any, messages: any[], files: any[]): Promise<{ data: string, error?: string }> {
    try {
        // Prepare Config
        const aiConfig = { ...(assistant.config || {}) };
        if (assistant.temperature_enabled) {
            aiConfig.temperature = assistant.temperature;
        } else {
            delete aiConfig.temperature;
        }

        let rawResult = '';
        const providerType = assistant.provider.provider_type;
        const model = assistant.model;

        console.log(`[Adapter] Calling ${providerType} (${model}) with ${files.length} native files.`);

        if (providerType === 'OPENAI') {
            rawResult = await callOpenAI(assistant.provider, model, messages, aiConfig);
        } else if (providerType === 'GEMINI') {
            rawResult = await callGemini(assistant.provider, model, messages, aiConfig);
        } else if (providerType === 'ANTHROPIC') {
            rawResult = await callAnthropic(assistant.provider, model, messages, aiConfig);
        } else if (providerType === 'GROQ') {
            rawResult = await callGroq(assistant.provider, model, messages, aiConfig);
        } else {
            return { data: '', error: `Provider ${providerType} not supported.` };
        }

        // Clean result
        const cleaned = rawResult.replace(/```json/g, '').replace(/```/g, '').trim();
        return { data: cleaned };

    } catch (e: any) {
        return { data: '', error: e.message || 'Unknown Provider Error' };
    }
}
