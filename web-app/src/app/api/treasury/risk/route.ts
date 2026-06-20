import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getTreasurySession } from '@/lib/treasury/session';

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
    try {
        const session = await getTreasurySession(req);
        if (!session.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { allowedCompanyIds } = session;
        if (!allowedCompanyIds || allowedCompanyIds.length === 0) {
            return NextResponse.json({ error: 'No companies associated with user' }, { status: 403 });
        }

        const supabase = getSupabaseAdmin();

        // 1. Fetch real account data
        const { data: accounts, error: accError } = await supabase
            .from("bank_accounts")
            .select("current_balance, bank_name")
            .eq("is_active", true)
            .is("deleted_at", null)
            .in("company_id", allowedCompanyIds);

        if (accError) throw accError;

        const totalCash = (accounts || []).reduce((acc, curr) => acc + (curr.current_balance || 0), 0);
        
        // 2. Calculate Concentration
        const bankGroups: Record<string, number> = {};
        (accounts || []).forEach((acc: any) => {
            const bname = acc.bank_name || 'Desconocido';
            bankGroups[bname] = (bankGroups[bname] || 0) + (acc.current_balance || 0);
        });

        let maxBankValue = 0;
        let maxBankName = 'Ninguno';
        Object.entries(bankGroups).forEach(([name, val]) => {
            if (val > maxBankValue) {
                maxBankValue = val;
                maxBankName = name;
            }
        });

        const concentrationPct = totalCash > 0 ? (maxBankValue / totalCash) * 100 : 0;

        // 3. Simulated Risk Metrics (Based on real data)
        const var95 = totalCash * 0.022; // 2.2% VaR simulation
        const fxExposure = totalCash * 0.3; // 30% FX Exposure simulation
        
        const rating = concentrationPct > 60 ? "BBB / ALERTA" : 
                       concentrationPct > 40 ? "A- / ESTABLE" : "AA / SÓLIDO";

        const radarItems = [
            { label: "Legal / GRC", status: "Bajo", value: 20 },
            { label: "Liquidez", status: totalCash > 100000 ? "Bajo" : "Moderado", value: totalCash > 100000 ? 25 : 55 },
            { label: "Mercado (FX)", status: "Moderado", value: 45 },
            { label: "Crédito", status: "Bajo", value: 15 },
            { label: "Concentración", status: concentrationPct > 50 ? "Alto" : "Bajo", value: concentrationPct },
        ];

        return NextResponse.json({
            summary: {
                var95: {
                    value: var95,
                    display_value: new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(var95),
                    status: "Riesgo Moderado"
                },
                fx_exposure: {
                    value: fxExposure,
                    display_value: new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', notation: 'compact' }).format(fxExposure),
                    status: "Short USD/EUR"
                },
                concentration: {
                    value: concentrationPct,
                    display_value: `${concentrationPct.toFixed(1)}%`,
                    status: maxBankName
                },
                rating: {
                    value: rating,
                    status: "Internal V5.2"
                }
            },
            radar: radarItems,
            last_updated: new Date().toISOString()
        });

    } catch (error: any) {
        console.error('Error in Risk API:', error);
        return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
    }
}
