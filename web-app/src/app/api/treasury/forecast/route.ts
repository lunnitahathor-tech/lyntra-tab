
import { NextRequest, NextResponse } from 'next/server';
import { getTreasurySession } from '@/lib/treasury/session';
import { forecastService } from '@/lib/treasury/services/forecast.service';
import { ApiResponse } from '@/lib/treasury/contracts';
import { GDate } from '@/lib/globals';
import { logAudit } from '@/lib/audit';
import { getTenantClientFromRequest } from '@/lib/server-tenant-client';
import { tenantRequiredResponse } from '@/lib/api-response';

export async function GET(req: NextRequest) {
  try {
    const session = await getTreasurySession(req);
    if (!session.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { tenantId, supabase: supabaseTenant } = await getTenantClientFromRequest(req);
    if (!tenantId || !supabaseTenant) return tenantRequiredResponse();

    const { allowedCompanyIds, scopeMode } = session;

    // Logic
    const { data, warnings } = await forecastService.getProjection(supabaseTenant, allowedCompanyIds);

    await logAudit({
        userId: (session as any).userId || 'SYSTEM', 
        companyId: allowedCompanyIds[0] || null,
        action: "VIEW",
        resourceType: "treasury_forecast",
        resourceId: "projection",
        resourceName: "Posición Global & Forecast",
        details: `Proyección de tesorería consultada (${scopeMode}). ${data.weeks.length} semanas proyectadas.`,
        status: "SUCCESS"
    });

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
    console.error('❌ [API Forecast] Critical Error:', error);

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
