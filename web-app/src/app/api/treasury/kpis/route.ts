import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getTreasurySession } from '@/lib/treasury/session';

import { TreasuryKPIsData } from '@/lib/treasury/types';

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const GMath = globalThis.Math;
    const GDate = globalThis.Date;
    const GObject = globalThis.Object;
    const GNumber = globalThis.Number;

    const session = await getTreasurySession(req);
    if (!session.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { allowedCompanyIds } = session;

    if (!allowedCompanyIds || allowedCompanyIds.length === 0) {
        return NextResponse.json({ items: [], last_updated: new Date().toISOString() }); // Safe fallback if no companies allowed
    }

    const supabase = getSupabaseAdmin();

    // 1. Fetch real balances
    const { data: accounts, error } = await supabase
      .from("bank_accounts")
      .select("current_balance, bank_name, updated_at, bank_entity:bank_entities(bank_name)")
      .eq("is_active", true)
      .is("deleted_at", null)
      .in("company_id", allowedCompanyIds);

    if (error) throw error;

    // 2. Aggregations
    const totalCash = (accounts || []).reduce((acc: number, curr: any) => acc + GNumber(curr.current_balance || 0), 0);
    const accountCount = (accounts || []).length;

    // Bank concentration calculation
    const bankGroups: Record<string, number> = {};
    (accounts || []).forEach((acc: any) => {
      // bank_name might be directly on the account or nested in bank_entity
      const bname = acc.bank_name || acc.bank_entity?.bank_name || 'Desconocido';
      bankGroups[bname] = (bankGroups[bname] || 0) + GNumber(acc.current_balance || 0);
    });

    let maxBankValue = 0;
    GObject.values(bankGroups).forEach(v => {
      if ((v as number) > maxBankValue) maxBankValue = v as number;
    });

    const concentrationPct = totalCash > 0 ? (maxBankValue / totalCash) * 100 : 0;

    // 3. Clean and return real data only
    const realKpis: TreasuryKPIsData = {
      items: [
        { 
          id: 'total-cash', 
          label: 'Liquidez Total', 
          value: totalCash, 
          display_value: new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(totalCash),
          delta: 0,
          trend: 'neutral',
          tone: 'success'
        }
      ],
      last_updated: new Date().toISOString()
    };

    return NextResponse.json(realKpis);
  } catch (error: any) {
    console.error('Error fetching Treasury KPIs:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
