import { supabaseAdmin } from '@/lib/supabase-admin';
import { 
    DocumentIngestionJob,
    DocumentIngestionSource,
    OCRProcessingJob,
    OCRProcessingStatus,
    OCRRawResult,
    DocumentClassificationResult,
    ExtractedField,
    StructuredDocumentData,
    DocumentValidationResult,
    IDPValidationIssue,
    IDPFieldCorrection,
    ExtractedBankStatement,
    OCRReviewDecision,
    GError
} from '../contracts/documents';

/**
 * IDPService: Orchestrates the Formal Intelligent Document Processing pipeline.
 * Separates Ingestion, OCR, Extraction, and Validation.
 */
export class IDPService {
    
    // ─────────────────────────────────────────────────────────────────────────────
    // 1. INGESTION LAYER
    // ─────────────────────────────────────────────────────────────────────────────

    static async createIngestionJob(payload: {
        company_id: string;
        source: DocumentIngestionSource;
        owner_id: string;
        external_reference?: string;
        metadata?: Record<string, any>;
    }): Promise<DocumentIngestionJob> {
        const { data, error } = await supabaseAdmin
            .from('eth_idp_ingestion_jobs')
            .insert({
                company_id: payload.company_id,
                source: payload.source,
                owner_id: payload.owner_id,
                external_reference: payload.external_reference,
                metadata: payload.metadata || {}
            })
            .select()
            .single();

        if (error) throw new GError('IDP_INGESTION_CREATE_FAILED', 'Failed to create ingestion job', error);
        return data as DocumentIngestionJob;
    }

    static async updateIngestionStatus(jobId: string, status: DocumentIngestionJob['status'], errorMessage?: string): Promise<void> {
        const { error } = await supabaseAdmin
            .from('eth_idp_ingestion_jobs')
            .update({ 
                status, 
                metadata: errorMessage ? { error_message: errorMessage } : {},
                updated_at: new Date().toISOString() 
            })
            .eq('id', jobId);
        if (error) throw new GError('IDP_INGESTION_UPDATE_FAILED', `Failed to update ingestion job ${jobId}`, error);
    }

    // ─────────────────────────────────────────────────────────────────────────────
    // 2. OCR PROCESSING LAYER
    // ─────────────────────────────────────────────────────────────────────────────

    static async createOCRJob(payload: {
        ingestion_job_id: string;
        document_id?: string;
        provider: OCRProcessingJob['provider'];
    }): Promise<OCRProcessingJob> {
        const { data, error } = await supabaseAdmin
            .from('eth_idp_ocr_jobs')
            .insert({
                ingestion_job_id: payload.ingestion_job_id,
                document_id: payload.document_id,
                provider: payload.provider,
                status: 'QUEUED'
            })
            .select()
            .single();

        if (error) throw new GError('IDP_OCR_CREATE_FAILED', 'Failed to create OCR processing job', error);
        return data as OCRProcessingJob;
    }

    static async updateOCRStatus(jobId: string, status: OCRProcessingStatus, errorMessage?: string): Promise<void> {
        const { error } = await supabaseAdmin
            .from('eth_idp_ocr_jobs')
            .update({ 
                status, 
                error_message: errorMessage,
                updated_at: new Date().toISOString() 
            })
            .eq('id', jobId);
        if (error) throw new GError('IDP_OCR_UPDATE_FAILED', `Failed to update OCR job ${jobId}`, error);
    }

    // ─────────────────────────────────────────────────────────────────────────────
    // 3. RESULTS LAYER (RAW & CLASSIFIED)
    // ─────────────────────────────────────────────────────────────────────────────

    static async recordRawResult(payload: { job_id: string, full_text: string, pages_count: number, language_detected?: string }): Promise<OCRRawResult> {
        const { data, error } = await supabaseAdmin
            .from('eth_idp_raw_results')
            .insert({
                ocr_job_id: payload.job_id,
                full_text: payload.full_text,
                pages_count: payload.pages_count,
                language_detected: payload.language_detected
            })
            .select()
            .single();

        if (error) throw new GError('IDP_RAW_RESULT_FAILED', 'Failed to record raw OCR result', error);
        return data as OCRRawResult;
    }

    static async saveClassification(result: DocumentClassificationResult): Promise<void> {
        const { error } = await supabaseAdmin
            .from('eth_idp_classifications')
            .insert({
                document_id: result.document_id,
                suggested_type_id: result.suggested_type_id,
                confidence: result.confidence,
                reasoning: result.reasoning,
                is_confirmed: result.is_confirmed
            });
        
        if (error) throw new GError('IDP_CLASSIFICATION_FAILED', 'Failed to save document classification', error);
    }

    // ─────────────────────────────────────────────────────────────────────────────
    // 4. EXTRACTION LAYER (STRUCTURED)
    // ─────────────────────────────────────────────────────────────────────────────

    static async saveExtraction(payload: {
        ocr_job_id: string;
        company_id: string;
        suggested_type: string;
        confidence_score: number;
        fields: ExtractedField[];
        metadata?: Record<string, any>;
    }): Promise<StructuredDocumentData> {
        const { data, error } = await supabaseAdmin
            .from('eth_idp_extractions')
            .insert({
                ocr_job_id: payload.ocr_job_id,
                company_id: payload.company_id,
                suggested_type: payload.suggested_type,
                confidence_score: payload.confidence_score,
                raw_extraction: { fields: payload.fields },
                normalized_data: payload.fields.reduce((acc, f) => ({ ...acc, [f.key]: f.value }), {}),
                metadata: payload.metadata || {}
            })
            .select()
            .single();

        if (error) throw new GError('IDP_EXTRACTION_SAVE_FAILED', 'Failed to save extraction results', error);

        return {
            id: data.id,
            job_id: data.ocr_job_id,
            company_id: data.company_id,
            suggested_type: data.suggested_type,
            confirmed_type: data.confirmed_type,
            confidence_score: Number(data.confidence_score),
            fields: payload.fields,
            is_human_reviewed: data.is_human_reviewed,
            reviewed_at: data.reviewed_at,
            metadata: data.metadata
        };
    }

    /**
     * Specialized persistence for Financial Extractions (Statements/Balances)
     */
    static async saveFinancialExtraction(extractionId: string, result: ExtractedBankStatement): Promise<void> {
        const { error } = await supabaseAdmin
            .from('eth_idp_extractions')
            .update({
                normalized_data: result as any,
                updated_at: new Date().toISOString()
            })
            .eq('id', extractionId);

        if (error) throw new GError('IDP_FINANCIAL_SAVE_FAILED', 'Failed to save financial extraction results', error);
    }

    // ─────────────────────────────────────────────────────────────────────────────
    // 5. VALIDATION & AUDIT
    // ─────────────────────────────────────────────────────────────────────────────

    static async auditCorrection(payload: Omit<IDPFieldCorrection, 'id' | 'changed_at'>): Promise<void> {
        const { error } = await supabaseAdmin
            .from('eth_idp_field_audit')
            .insert(payload);
        if (error) throw new GError('IDP_AUDIT_LOG_FAILED', 'Failed to log field correction audit', error);
    }

    static async addValidationIssue(issue: Omit<IDPValidationIssue, 'id' | 'status'>): Promise<void> {
        const { error } = await supabaseAdmin
            .from('eth_idp_validations')
            .insert({ ...issue, status: 'ACTIVE' });
        if (error) throw new GError('IDP_VALIDATION_ADD_FAILED', 'Failed to record validation issue', error);
    }

    // ─────────────────────────────────────────────────────────────────────────────
    // 6. BUSINESS LOGIC (INTEGRATION)
    // ─────────────────────────────────────────────────────────────────────────────

    static async detectDuplicates(companyId: string, type: string, fields: ExtractedField[]): Promise<boolean> {
        if (type !== 'INVOICE') return false;
        const invNum = fields.find(f => f.key === 'invoice_number')?.value;
        const taxId = fields.find(f => f.key === 'counterparty_tax_id')?.value;
        if (!invNum || !taxId) return false;

        const { data, error } = await supabaseAdmin
            .from('eth_idp_extractions')
            .select('id')
            .eq('company_id', companyId)
            .eq('suggested_type', 'INVOICE')
            .filter('normalized_data->>invoice_number', 'eq', invNum)
            .filter('normalized_data->>counterparty_tax_id', 'eq', taxId)
            .limit(1)
            .maybeSingle();

        if (error) return false;
        return !!data;
    }

    static async autoFulfillRequirements(docId: string, companyId: string, typeId: string): Promise<void> {
        const { data: cases } = await supabaseAdmin.from('document_case_file_documents').select('case_file_id').eq('document_id', docId);
        if (!cases) return;

        for (const c of cases) {
            const { data: req } = await supabaseAdmin
                .from('document_case_file_requirements')
                .select('id')
                .eq('case_file_id', c.case_file_id)
                .eq('document_type_id', typeId)
                .eq('status', 'PENDING')
                .maybeSingle();

            if (req) {
                await supabaseAdmin
                    .from('document_case_file_requirements')
                    .update({ status: 'FULFILLED', updated_at: new Date().toISOString() })
                    .eq('id', req.id);
            }
        }
    }

    static async runAutomatedValidation(extractionId: string, data: StructuredDocumentData): Promise<void> {
        // [Logic for duplicates and confidence remains similar, just use new contracts]
        const isDuplicate = await this.detectDuplicates(data.company_id, data.suggested_type, data.fields);
        if (isDuplicate) {
            await this.addValidationIssue({
                extraction_id: extractionId,
                rule_code: 'DUPLICATE_DOCUMENT',
                severity: 'CRITICAL',
                message: 'Posible documento duplicado detectado.'
            });
        }
    }
}
