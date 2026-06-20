
import { NextRequest, NextResponse } from 'next/server';
import { getTreasurySession } from '@/lib/treasury/session';
import { cashflowService } from '@/lib/treasury/services/cashflow.service';
import { ApiResponse } from '@/lib/treasury/contracts';
import { GDate } from '@/lib/globals';

export async function GET(req: NextRequest) {
  try {
    const session = await getTreasurySession(req);
    if (!session.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { allowedCompanyIds, scopeMode } = session;

    // Logic
    const { data, warnings } = await cashflowService.getHistory(allowedCompanyIds);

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
    console.error('❌ [API Cashflow] Critical Error:', error);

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
