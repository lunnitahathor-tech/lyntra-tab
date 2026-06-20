import { NextRequest, NextResponse } from 'next/server';
import { getTreasurySession } from '@/lib/treasury/session';
import { liquidityService } from '@/lib/treasury/services/liquidity.service';
import { ApiResponse } from '@/lib/treasury/contracts';
import { GDate } from '@/lib/globals';
import { getTenantClientFromRequest } from '@/lib/server-tenant-client';
import { tenantRequiredResponse } from '@/lib/api-response';

export async function GET(req: NextRequest) {
  const startAt = (new GDate() as any).toISOString();

  try {
    // 1. Session & Auth
    const session = await getTreasurySession(req);
    if (!session.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { tenantId, supabase: supabaseTenant } = await getTenantClientFromRequest(req);
    if (!tenantId || !supabaseTenant) return tenantRequiredResponse();

    const { allowedCompanyIds, scopeMode } = session;
    const { searchParams } = new URL(req.url);
    const companyId = searchParams.get('company_id') || undefined;

    // 2. Business Logic (Service Layer)
    const { data, warnings } = await liquidityService.getSummary(supabaseTenant, allowedCompanyIds, companyId);

    // 3. Normalized Response
    const response: ApiResponse<typeof data> = {
      success: true,
      data,
      meta: {
        generated_at: (new GDate() as any).toISOString(),
        scope: scopeMode,
        company_ids: allowedCompanyIds,
        warnings: (warnings as any).length > 0 ? warnings : undefined
      },
      error: null
    };

    return NextResponse.json(response);

  } catch (error: any) {
    console.error('❌ [API Liquidity] Critical Error:', error);

    const errorResponse: ApiResponse<null> = {
      success: false,
      data: null,
      meta: {
        generated_at: (new GDate() as any).toISOString(),
        scope: 'GLOBAL',
        company_ids: []
      },
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: error.message || 'Error interno del servidor'
      }
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}
