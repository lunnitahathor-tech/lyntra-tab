import { NextResponse, NextRequest } from 'next/server'
import { aiService } from '@/lib/ai-service'
import { getTenantClientFromRequest } from '@/lib/server-tenant-client'
import { forbiddenResponse, tenantRequiredResponse, okResponse, serverErrorResponse } from '@/lib/api-response'
import { safeLog } from '@/lib/safe-logger'

// Set max duration for Serverless functions (if on Vercel Pro+)
export const maxDuration = 300; // 5 minutes
export async function POST(request: NextRequest) {
    try {
        const { tenantId, supabase, slug } = await getTenantClientFromRequest(request);

        if (!tenantId || !supabase) {
            return tenantRequiredResponse();
        }

        const body = await request.json()
        const { movementId, userId, locale, assistantId } = body

        if (!userId) throw new Error('User ID is required');

        // Context for AI Service
        const aiContext = { tenantId, supabase, userId };

        // Validate user existence and get language preference in Tenant DB
        const { data: user, error: userError } = await supabase
            .from('eth_users')
            .select('*')
            .eq('id', userId)
            .single()

        if (userError || !user) throw new Error('Invalid User in Tenant');

        // Determine effective language
        const effectiveLanguage = user.preferred_language || locale || 'en';

        if (!movementId) throw new Error('Movement ID is required');

        // Fetch movement from Tenant DB
        const { data: movement, error: movementError } = await supabase
            .from('eth_treasury_movements')
            .select('*')
            .eq('id', movementId)
            .single()

        if (movementError || !movement) throw new Error('Movement not found in Tenant');

        // Call AI Service with TenantAIContext
        const result = await aiService.analyzeMovement(
            movement,
            aiContext,
            effectiveLanguage,
            assistantId,
            (stage, status, details) => {
                // We can't easily stream here if we want to return a standard JSON 
                // but if we keep the original stream logic:
                // Note: The original start(controller) logic needs to be inside the try.
            }
        );

        if (!result.success) {
            throw new Error(result.error || 'AI Analysis failed');
        }

        const aiData = result.data

        // Store suggestion in Tenant DB
        const { error: suggestionError } = await supabase
            .from('eth_ai_suggestions')
            .insert({
                movement_id: movementId,
                suggested_category: aiData.category,
                suggested_tags: aiData.tags,
                confidence_score: aiData.confidence,
                suggested_changes: aiData.changes,
                status: 'PENDING',
                assistant_id: aiData.assistant?.id,
                document_status: aiData.document_status,
                reason: aiData.reason,
                details: aiData.details
            })

        if (suggestionError) throw new Error('Failed to store suggestion: ' + suggestionError.message);

        return okResponse(aiData);

    } catch (error: any) {
        safeLog.error('API Error in suggest route', error);
        return serverErrorResponse(error.message);
    }
}

