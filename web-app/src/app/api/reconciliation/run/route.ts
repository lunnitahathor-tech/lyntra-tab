import { NextRequest, NextResponse } from "next/server";
import { matchingService } from '@/lib/treasury/services/matching.service';
import { getTenantClientFromRequest } from "@/lib/server-tenant-client";
import { tenantRequiredResponse, okResponse, serverErrorResponse } from "@/lib/api-response";

export async function POST(req: NextRequest) {
    try {
        const { tenantId, supabase: supabaseTenant } = await getTenantClientFromRequest(req);
        if (!tenantId || !supabaseTenant) return tenantRequiredResponse();

        const body = await req.json();

        // Note: The original logic uses company_id from cookies, 
        // we should probably trust the tenant context now.
        const company_id = tenantId; 

        const data = await matchingService.getSuggestions(supabaseTenant, [company_id]);

        if (data.error) {
            return NextResponse.json({ success: false, error: data.error.message }, { status: 500 });
        }

        const proposalsArray = globalThis.Array.isArray(data.data?.proposals) ? data.data.proposals : [];

        // Enrich proposals with missing data for UI
        const enrichedMatches = await Promise.all(proposalsArray.map(async (prop: any) => {
            try {
                // Fetch movement details from Tenant DB
                const { data: moveData } = await (supabaseTenant
                    .from('eth_bank_transactions')
                    .select('*, eth_bank_products(name)')
                    .eq('id', prop.movement_id)
                    .single() as any);

                return {
                    ...prop,
                    date: moveData?.posted_at,
                    amount: moveData?.amount,
                    currency: moveData?.eth_bank_products?.currency || 'EUR',
                    bank: moveData?.eth_bank_products?.name || 'Bank',
                    account: moveData?.account_id || 'Account',
                    counterparty: moveData?.description || 'Unknown',
                    targetLabel: prop.candidate_id
                };
            } catch (e) {
                return prop;
            }
        }));

        return NextResponse.json({
            success: true,
            summary: {
                totalProcessed: (data.data?.matched_count || 0) + (data.data?.unmatched_count || 0),
                autoMatched: data.data?.matched_count || 0,
                manualReview: data.data?.unmatched_count || 0
            },
            matches: enrichedMatches
        });

    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to run matching engine' }, { status: 500 });
    }
}
