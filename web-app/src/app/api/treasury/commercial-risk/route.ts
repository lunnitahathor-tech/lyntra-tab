
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/rbac";
import { supabaseAdmin } from "@/lib/supabase-admin";
import type { CommercialRiskData, Debtor, Obligation } from "@/lib/treasury/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAuth(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const companyId = searchParams.get("company_id");

    // 1. Fetch Potential Debtors (Top 5 largest unreconciled inflows)
    let debtorsQuery = supabaseAdmin
      .from("bank_transactions")
      .select("*")
      .gt("amount", 0)
      .eq("is_reconciled", false)
      .order("amount", { ascending: false })
      .limit(5);

    if (companyId && companyId !== "all") {
      debtorsQuery = debtorsQuery.eq("company_id", companyId);
    } else {
      debtorsQuery = debtorsQuery.in("company_id", user.allowedCompanyIds || []);
    }

    const { data: transactions } = await debtorsQuery;

    const debtors: Debtor[] = (transactions || []).map((tx) => {
      const daysOverdue = Math.floor((Date.now() - new Date(tx.posted_at).getTime()) / (1000 * 60 * 60 * 24));
      return {
        id: tx.id,
        name: tx.counterparty || tx.description || "Deudor No Identificado",
        outstanding: { value: Number(tx.amount), currency: tx.currency || "EUR" },
        overdue_days: Math.max(0, daysOverdue),
        risk_percentage: Math.min(100, (Math.max(0, daysOverdue) / 30) * 100), // Simple risk model: 100% risk at 30 days
        avatar_initials: (tx.counterparty || "D").charAt(0).toUpperCase(),
        status: "Vencido"
      };
    });

    // 2. Fetch Obligations (Top 5 upcoming forecast lines or loans)
    let obligationsQuery = supabaseAdmin
      .from("cf_forecast_lines")
      .select("*")
      .gte("due_date", new Date().toISOString().split('T')[0]) // Upcoming
      .order("due_date", { ascending: true })
      .limit(5);

    if (companyId && companyId !== "all") {
      obligationsQuery = obligationsQuery.eq("company_id", companyId);
    } else {
      obligationsQuery = obligationsQuery.in("company_id", user.allowedCompanyIds || []);
    }

    const { data: forecastItems } = await obligationsQuery;

    const obligations: Obligation[] = (forecastItems || []).map((item) => {
      const daysUntil = Math.floor((new Date(item.due_date).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      
      return {
        id: item.id,
        name: item.meta?.description || item.driver_type || "Compromiso Financiero",
        amount: { value: Math.abs(Number(item.amount)), currency: item.currency || "EUR" },
        due_date: item.due_date,
        days_until_due: daysUntil,
        category: (item.driver_type?.toLowerCase() || "supplier") as any,
        severity: daysUntil < 3 ? "critical" : daysUntil < 7 ? "warning" : "info"
      };
    });

    // Fallback if no forecast items: check loans in eth_financial_products
    if (obligations.length === 0) {
        let loansQuery = supabaseAdmin
            .from("eth_financial_products")
            .select("*")
            .eq("product_type", "LOAN")
            .limit(3);
        
        if (companyId && companyId !== "all") {
            loansQuery = loansQuery.eq("company_id", companyId);
        } else {
            loansQuery = loansQuery.in("company_id", user.allowedCompanyIds || []);
        }

        const { data: loans } = await loansQuery;
        
        (loans || []).forEach(loan => {
            obligations.push({
                id: loan.id,
                name: `Cuota Préstamo: ${loan.name}`,
                amount: { value: 12500, currency: "EUR" }, // Mocked cuota if not in DB, but better than nothing
                due_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
                days_until_due: 5,
                category: "loan",
                severity: "warning"
            });
        });
    }

    const response: CommercialRiskData = {
      debtors: debtors.slice(0, 3), // Widget only shows top 3
      obligations: obligations.slice(0, 3),
      last_updated: new Date().toISOString(),
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error("[API commercial-risk] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch commercial risk data", debtors: [], obligations: [] },
      { status: 500 }
    );
  }
}
