
import { NextRequest, NextResponse } from 'next/server';
import { getTreasurySession } from '@/lib/treasury/session';
import { forecastService } from '@/lib/treasury/services/forecast.service';
import { accuracyService } from '@/lib/treasury/services/accuracy.service';
import { ApiResponse } from '@/lib/treasury/contracts';
import { GDate } from '@/lib/globals';
import { lyntraSupabase } from '@/lib/supabase';

export async function POST(req: NextRequest) {
    try {
        const session = await getTreasurySession(req);
        if (!session.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { allowedCompanyIds, scopeMode } = session;

        // 1. Obtener Forecast Actual
        const { data: forecastData } = await forecastService.getProjection(lyntraSupabase, allowedCompanyIds);

        if (!forecastData || !forecastData.weeks) {
            return NextResponse.json({ success: false, error: 'No forecast data to capture' }, { status: 400 });
        }

        // 2. Capturar Snapshot con Batch ID
        const { data: success, error } = await accuracyService.captureSnapshot({
            companyIds: allowedCompanyIds,
            weeks: forecastData.weeks,
            groupId: (session as any).groupId || undefined
        });

        if (error) {
            return NextResponse.json({ success: false, error }, { status: 500 });
        }

        const response: ApiResponse<boolean> = {
            success: true,
            data: success,
            meta: {
                generated_at: (new GDate() as any).toISOString(),
                scope: scopeMode,
                company_ids: allowedCompanyIds
            },
            error: null
        };

        return NextResponse.json(response);

    } catch (error: any) {
        console.error('❌ [API Accuracy Snapshot] Critical Error:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
