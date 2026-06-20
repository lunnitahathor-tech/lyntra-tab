import { SupabaseClient } from '@supabase/supabase-js';

export interface AiLogParams {
    module: string;
    action: string;
    model?: string;
    promptPreview?: string;
    responsePreview?: string;
    tokensInput?: number;
    tokensOutput?: number;
    estimatedCost?: number;
    status?: 'success' | 'failed' | 'blocked';
    errorMessage?: string;
    metadata?: Record<string, any>;
    userId?: string;
}

export interface AiExtractionParams {
    documentId?: string;
    sourceFilename?: string;
    sourceMimeType?: string;
    extractionType: string;
    extractedData: Record<string, any>;
    confidence?: number;
    aiLogId?: string;
    userId?: string;
}

/**
 * TenantAiService
 * Handles AI-related persistence exclusively on the Tenant's Supabase project.
 */
export class TenantAiService {
    constructor(
        private supabase: SupabaseClient,
        private tenantId: string
    ) {}

    async logRun(params: AiLogParams) {
        const { data, error } = await this.supabase
            .from('eth_ai_logs')
            .insert({
                module: params.module,
                action: params.action,
                model: params.model,
                prompt_preview: params.promptPreview,
                response_preview: params.responsePreview,
                tokens_input: params.tokensInput,
                tokens_output: params.tokensOutput,
                estimated_cost: params.estimatedCost,
                status: params.status || 'success',
                error_message: params.errorMessage,
                metadata: params.metadata || {},
                created_by: params.userId
            })
            .select()
            .single();

        if (error) {
            console.error('[TenantAiService] Failed to log run:', error);
            throw error;
        }
        return data;
    }

    async createExtraction(params: AiExtractionParams) {
        const { data, error } = await this.supabase
            .from('eth_ai_extractions')
            .insert({
                document_id: params.documentId,
                source_filename: params.sourceFilename,
                source_mime_type: params.sourceMimeType,
                extraction_type: params.extractionType,
                extracted_data: params.extractedData,
                confidence: params.confidence,
                ai_log_id: params.aiLogId,
                created_by: params.userId,
                status: 'pending'
            })
            .select()
            .single();

        if (error) {
            console.error('[TenantAiService] Failed to create extraction:', error);
            throw error;
        }
        return data;
    }

    async saveFeedback(params: {
        aiLogId?: string;
        extractionId?: string;
        feedbackType: string;
        originalValue?: any;
        correctedValue?: any;
        comment?: string;
        userId?: string;
    }) {
        const { data, error } = await this.supabase
            .from('eth_ai_feedback')
            .insert({
                ai_log_id: params.aiLogId,
                extraction_id: params.extractionId,
                feedback_type: params.feedbackType,
                original_value: params.originalValue,
                corrected_value: params.correctedValue,
                comment: params.comment,
                created_by: params.userId
            })
            .select()
            .single();

        if (error) {
            console.error('[TenantAiService] Failed to save feedback:', error);
            throw error;
        }
        return data;
    }

    async getRecentRuns(limit = 10) {
        const { data, error } = await this.supabase
            .from('eth_ai_logs')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(limit);

        if (error) throw error;
        return data;
    }

    async getExtractionById(id: string) {
        const { data, error } = await this.supabase
            .from('eth_ai_extractions')
            .select('*, ai_log:eth_ai_logs(*)')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    }
}
