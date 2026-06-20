import { NextRequest, NextResponse } from 'next/server';
import { getTreasurySession } from '@/lib/treasury/session';
import { matchingService } from '@/lib/treasury/services/matching.service';
import { ApiResponse } from '@/lib/treasury/contracts';
import { GDate } from '@/lib/globals';
import { getTenantClientFromRequest } from '@/lib/server-tenant-client';

export async function POST(req: NextRequest) {
    try {
        const session = await getTreasurySession(req);
        if (!session.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { tenantId, supabase: supabaseTenant } = await getTenantClientFromRequest(req);
        if (!tenantId || !supabaseTenant) {
            return NextResponse.json({ error: 'Tenant context missing' }, { status: 400 });
        }

        const body = await req.json() as any;

        // Validar pertenencia del movimiento al scope
        if (!session.allowedCompanyIds.includes(body.company_id)) {
            return NextResponse.json({ error: 'Forbidden. Cross-company matching detected.' }, { status: 403 });
        }

        const actorUserId = session.userId || body.user_id;
        if (!actorUserId) {
            return NextResponse.json({ error: 'Missing authenticated user context for reconciliation.' }, { status: 400 });
        }

        const { data: success, error } = await matchingService.confirmMatch(supabaseTenant, {
            movementId: body.movement_id,
            candidateId: body.candidate_id,
            type: body.candidate_type,
            isAuto: !!body.is_auto,
            score: body.confidence || 100,
            rule: body.rule || 'MANUAL',
            companyId: body.company_id,
            userId: actorUserId,
            groupId: session.groupId
        });

        if (error || !success) {
            return NextResponse.json({ success: false, error }, { status: 500 });
        }

        const response: ApiResponse<boolean> = {
            success: true,
            data: true,
            meta: {
                generated_at: (new GDate() as any).toISOString(),
                scope: session.scopeMode,
                company_ids: session.allowedCompanyIds,
                group_ids: session.groupId ? [session.groupId] : []
            },
            error: null
        };

        return NextResponse.json(response);

    } catch (error: any) {
        console.error('❌ [API Reconciliation Confirm] Critical Error:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
