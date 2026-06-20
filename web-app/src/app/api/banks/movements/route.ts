import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const account_id = searchParams.get("account_id");
    const start_date = searchParams.get("start_date");
    const end_date = searchParams.get("end_date");
    const search = searchParams.get("search");

    try {
        let query = supabase
            .from('eth_bank_transactions')
            .select(`
                *,
                eth_bank_products(name, bank_name, currency)
            `);

        if (account_id) query = query.eq('product_id', account_id);
        if (start_date) query = query.gte('posted_at', start_date);
        if (end_date) query = query.lte('posted_at', end_date);

        if (search) {
            query = query.ilike('description', `%${search}%`);
        }

        const { data: movements, error } = await query
            .order('posted_at', { ascending: false })
            .limit(100);

        if (error) throw error;

        // Map internal names for UI compatibility if needed
        const mapped = (movements || []).map(m => ({
            ...m,
            booking_date: m.posted_at,
            eth_bank_account_id: m.product_id,
            eth_bank_accounts: m.eth_bank_products
        }));

        return NextResponse.json(mapped);

    } catch (error: any) {
        console.error("GET movements error", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
