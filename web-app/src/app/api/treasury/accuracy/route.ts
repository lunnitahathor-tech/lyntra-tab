
import { NextRequest, NextResponse } from 'next/server';
import { getTreasurySession } from '@/lib/treasury/session';
import { accuracyService } from '@/lib/treasury/services/accuracy.service';
import { ApiResponse } from '@/lib/treasury/contracts';
import { GDate } from '@/lib/globals';

export async function GET(req: NextRequest) {
    try {
        const session = await getTreasurySession(req);
        if (!session.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { allowedCompanyIds, scopeMode } = session;

        // Ejecutar lógica del servicio
        const { data, warnings, error } = await accuracyService.getMetrics(allowedCompanyIds);

        if (error) {
            return NextResponse.json({
                success: false,
                error
            }, { status: 500 });
        }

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
        console.error('❌ [API Accuracy] Critical Error:', error);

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
                message: error.message || 'Error interno del servidor al calcular precisión'
            }
        };

        return NextResponse.json(errorResponse, { status: 500 });
    }
}
