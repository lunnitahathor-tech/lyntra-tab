
import { extractTextFromFile } from './text-extractor';

export type ExtractionOptions = {
    language?: string;
    forceOcr?: boolean;
    isRetry?: boolean;
};


export const extractionService = {
    /**
     * Extracts text using the modular TextExtractorService.
     * Enforces a strict state machine to guarantee UI step order:
     * 1. PREOPTIMIZE
     * 2. PDF_LAYER
     * 3. SWITCH_OCR (Only if Layer fails)
     * 4. OCR_EXTRACT (Only if Layer fails)
     */
    async extractDocumentText(
        buffer: Buffer,
        mimeType: string,
        fileName: string,
        options: ExtractionOptions = {},
        onProgress?: (status: string) => void
    ): Promise<string> {
        console.log(`[Extraction Service] Starting extraction for ${fileName} (${mimeType}). Buffer: ${buffer.length} bytes.`);

        if (buffer.length < 100) {
            console.warn("[Extraction Service] Warning: File extremely small (<100 bytes).");
            onProgress?.(`Warning: File is very small (${buffer.length} bytes).`);
        }
        const startTime = Date.now();

        // State Machine
        // State Machine
        let currentPipelineStep: 'INIT' | 'PREOPTIMIZE' | 'PDF_LAYER' | 'SWITCH_TO_OCR' | 'OCR_EXTRACT' | 'DONE' = 'INIT';
        let pdfLayerStatus: 'PENDING' | 'SUCCESS' | 'ERROR' | 'SKIPPED' = 'PENDING';
        let detection: any = null; // Scope lifted for fallback access

        try {
            // Adapter to map TextExtractor progress to UI Step codes + State Guards
            const progressAdapter = (msg: string) => {
                // Log all internal messages for debug
                console.log(`[TextExtractor-Internal] ${msg}`);

                if (mimeType === 'application/pdf') {
                    // --- STEP 2: PDF LAYER ---
                    if (msg.includes("Attempting native")) {
                        if (currentPipelineStep !== 'PREOPTIMIZE' && currentPipelineStep !== 'INIT') {
                            // Recoverable? Ideally yes, but let's warn.
                            console.warn(`[Extraction State] Out of order: Attempting native in ${currentPipelineStep}`);
                        }
                        currentPipelineStep = 'PDF_LAYER';
                        onProgress?.('[PDF_LAYER] Attempting native PDF extraction...');
                    }
                    else if (msg.includes("Native extraction failed") || msg.includes("insufficient")) {
                        if (currentPipelineStep !== 'PDF_LAYER') console.warn(`[Extraction State] Layer error but step is ${currentPipelineStep}`);
                        pdfLayerStatus = 'SKIPPED'; // Was ERROR
                        onProgress?.('[PDF_LAYER] WARN: Native text layer empty/insufficient. Switching strategies...');
                    }

                    // --- STEP 3: SWITCH TO OCR ---
                    else if (msg.includes("Switching to OCR")) {
                        // GUARD: Only switch if PDF Layer failed/skipped
                        if (pdfLayerStatus === 'SUCCESS') {
                            throw new Error("Illegal State: Switching to OCR after PDF Layer SUCCESS.");
                        }
                        currentPipelineStep = 'SWITCH_TO_OCR';
                        onProgress?.('[SWITCH] Switching to OCR fallback...');
                    }

                    // --- STEP 4: OCR EXTRACT ---
                    else if (msg.includes("Starting OCR") || msg.includes("Processing page") || msg.includes("Converted")) {
                        // GUARD: Must have switched
                        if (currentPipelineStep !== 'SWITCH_TO_OCR' && currentPipelineStep !== 'OCR_EXTRACT') {
                            // If we jumped here, we missed the switch signal?
                            console.warn(`[Extraction State] OCR Activity in ${currentPipelineStep}. Forcing OCR_EXTRACT.`);
                        }
                        currentPipelineStep = 'OCR_EXTRACT';

                        // Use [OCR_EXTRACT] tag to match ai-service expectation
                        onProgress?.(`[OCR_EXTRACT] ${msg}`);
                    }
                    else if (msg.includes("OCR failed")) {
                        onProgress?.(`[OCR_EXTRACT] ERROR: ${msg}`);
                    }
                    else {
                        // Contextualize generic info to avoid premature Step creation
                        if (currentPipelineStep === 'PDF_LAYER' || currentPipelineStep === 'PREOPTIMIZE') {
                            onProgress?.(`[PDF_LAYER] INFO: ${msg}`);
                        } else {
                            onProgress?.(`[INFO] ${msg}`);
                        }
                    }
                } else {
                    // Non-PDF
                    onProgress?.(`[EXTRACT_TEXT] ${msg}`);
                }
            };

            // --- STEP 1: PRE-OPTIMIZE (Manual Check) ---
            if (mimeType === 'application/pdf') {
                currentPipelineStep = 'PREOPTIMIZE';
                onProgress?.('[PRE_OPT] Checking PDF structure...');

                if (buffer.length < 100 || !buffer.toString('ascii', 0, 5).startsWith('%PDF-')) {
                    onProgress?.('[PRE_OPT] ERROR: Invalid PDF structure.');
                    throw new Error("Invalid PDF structure");
                }

                // NEW: Smart Routing (Replaces Normalization)
                onProgress?.('[PRE_OPT] Analyzing Document Type...');
                const { detectPdfStrategy } = await import('./pdf-router');
                detection = await detectPdfStrategy(buffer);

                onProgress?.(`[PRE_OPT] SUCCESS: Detected ${detection.strategy} (${detection.reason})`);

                if (detection.strategy === 'OCR') {
                    console.log("[Extraction Service] Router chose OCR. Forcing Plan B.");
                    options.forceOcr = true;
                    // Pre-emit signals to adjust UI state
                    onProgress?.('[PDF_LAYER] Skipped (Image Detected).');
                    onProgress?.('[SWITCH] Start OCR...');
                } else {
                    console.log("[Extraction Service] Router chose NATIVE. Using Plan A.");
                    options.forceOcr = false;
                }
            }

            // --- EXECUTE PROCESSOR ---
            let result = await extractTextFromFile(buffer, mimeType, {
                allowOcr: options.forceOcr || true,
                forceOcr: options.forceOcr,
                onProgress: progressAdapter
            });

            // CRITICAL FIX: "Empty == Error" Rule -> Force Fallback
            if (!result.text || result.text.trim().length === 0) {

                // NEW: Fast Rescue via Router Text
                // If the Router found text (Plan A+), use it instead of failing to OCR (Plan B).
                if (options.forceOcr === false && detection.strategy === 'NATIVE' && detection.text && detection.text.length > 50) {
                    console.log(`[Extraction Service] Native extractor failed, but Router found ${detection.text.length} chars. Rescuing.`);
                    onProgress?.('[PDF_LAYER] WARN: Primary extractor failed. Recovering text from Router...');
                    result.text = detection.text;
                    result.source = 'PDF_TEXT'; // Mimic native success

                    // Proceed to success...
                } else {

                    if (options.isRetry) {
                        console.error("[Extraction Service] Aborting infinite retry loop. Both strategies failed.");
                        throw new Error("No text extracted after dual-strategy retries.");
                    }

                    const planAMode = options.forceOcr ? 'OCR' : 'Native';
                    console.warn(`[Extraction Service] Plan A (${planAMode}) returned empty text. Attempting Fallback.`);

                    // Scenario 1: Plan A was Native. Fallback to OCR (Plan B).
                    if (!options.forceOcr) {
                        onProgress?.('[SWITCH] Plan A (Native) failed. Forcing OCR (Plan B)...');
                        result = await extractTextFromFile(buffer, mimeType, {
                            allowOcr: true,
                            forceOcr: true, // Forces Strategy: OCR_ONLY
                            onProgress: progressAdapter
                        });
                    }
                    // Scenario 2: Plan A was OCR. Fallback to Native (Plan C).
                    else {
                        onProgress?.('[SWITCH] Plan A (OCR) failed. Forcing Native (Plan C)...');
                        result = await extractTextFromFile(buffer, mimeType, {
                            allowOcr: true,
                            forceOcr: false, // Forces Strategy: AUTO (Native first)
                            onProgress: progressAdapter
                        });
                    }
                }
            } // End if (!result.text)

            if (result.source === 'NONE' || !result.text || result.text.trim().length === 0) {
                if (result.error) throw new Error(result.error);
                throw new Error("No text extracted after Retries");
            }

            // Update Final State based on result source
            if (result.source === 'PDF_TEXT') {
                if ((pdfLayerStatus as string) !== 'ERROR') {
                    pdfLayerStatus = 'SUCCESS';
                    onProgress?.(`[PDF_LAYER] SUCCESS: Extracted ${result.text.length} chars.`);
                }
                currentPipelineStep = 'DONE';
            } else if (result.source === 'OCR' || result.source === 'IMAGE_OCR') {
                currentPipelineStep = 'DONE';
                onProgress?.(`[OCR_EXTRACT] SUCCESS: Extracted ${result.text.length} chars via OCR.`);
            }

            const duration = Date.now() - startTime;
            console.log(`[Extraction Service] Completed for ${fileName}. Length: ${result.text.length} chars. Duration: ${duration}ms`);

            return result.text;

        } catch (error: any) {
            // GLOBAL FALLBACK HANDLER FOR CRASHES
            // Prevent infinite loops: If already retrying, or if error is "after Retries" (from standard logic), give up.
            if (!options.isRetry && !error.message.includes("after Retries") && !error.message.includes("completely failed")) {
                const currentMode = options.forceOcr ? 'OCR' : 'Native';
                const targetMode = options.forceOcr ? 'Native' : 'OCR';
                const targetForceOcr = !options.forceOcr;

                console.warn(`[Extraction Service] Plan A (${currentMode}) CRASHED. Auto-Switching to Plan B (${targetMode}). Error: ${error.message}`);
                onProgress?.(`[FALLBACK] Plan A crashed. Starting Emergency ${targetMode}...`);

                try {
                    return await this.extractDocumentText(buffer, mimeType, fileName, {
                        ...options,
                        forceOcr: targetForceOcr,
                        isRetry: true // STOP THE LOOP
                    }, onProgress);
                } catch (retryError: any) {
                    // Fail gracefully with combined error
                    const msg = `Text extraction completely failed. Plan A (${currentMode}): ${error.message}. Plan B (${targetMode}): ${retryError.message}`;
                    console.error("[Extraction Service] Plan B also crashed:", msg);
                    throw new Error(msg);
                }
            }

            console.error(`[Extraction Service] Error processing ${fileName}:`, error);
            throw new Error(`Text extraction failed for ${fileName}: ${error.message}`);
        }
    }, // End extractDocumentText

    // Legacy wrapper
    async handlePdf(buffer: Buffer, fileName: string, options: ExtractionOptions, onProgress?: (s: string) => void): Promise<string> {
        return this.extractDocumentText(buffer, 'application/pdf', fileName, options, onProgress);
    }
};
