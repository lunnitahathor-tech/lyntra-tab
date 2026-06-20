import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

type SearchResult = {
    id: string;
    type: "company" | "bank" | "project" | "module";
    title: string;
    subtitle?: string;
    href: string;
};

async function getSupabase() {
    // ✅ Next 16: cookies() es async
    const cookieStore = await cookies();

    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    // ✅ evita el error getAll sobre Promise
                    return cookieStore.getAll();
                },
                setAll() {
                    // ✅ en Route Handlers GET no necesitamos setear cookies aquí
                    // (si quieres refresh de sesión, lo montamos después con NextResponse)
                },
            },
        }
    );
}

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") ?? "").trim();
    const companyId = (searchParams.get("companyId") ?? "").trim();

    if (!q) return NextResponse.json({ data: [] });

    const supabase = await getSupabase();

    // Seguridad (opcional): requiere sesión
    const {
        data: { user },
        error: userErr,
    } = await supabase.auth.getUser();

    if (userErr || !user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const out: SearchResult[] = [];

    // --- EMPRESAS ---
    const companies = await supabase
        .from("eth_companies")
        .select("id,name,tax_id,code")
        .or(`name.ilike.%${q}%,tax_id.ilike.%${q}%,code.ilike.%${q}%`)
        .limit(6);

    if (!companies.error && companies.data) {
        for (const c of companies.data as any[]) {
            const title = c.name || "Empresa";
            out.push({
                id: `company-${c.id}`,
                type: "company",
                title,
                subtitle: c.code ? `Código: ${c.code}` : "Empresa",
                href: `/companies?id=${c.id}`,
            });
        }
    }

    // --- PRODUCTOS BANCARIOS (Cuentas, Tarjetas, etc) ---
    let banksQuery = supabase
        .from("eth_bank_products")
        .select("id,name,bank_name,iban,company_id")
        .or(`name.ilike.%${q}%,bank_name.ilike.%${q}%,iban.ilike.%${q}%`)
        .limit(8);

    if (companyId) banksQuery = banksQuery.eq("company_id", companyId);

    const banks = await banksQuery;

    if (!banks.error && banks.data) {
        for (const b of banks.data as any[]) {
            const title = b.name || b.bank_name || b.iban || "Cuenta";
            out.push({
                id: `bank-${b.id}`,
                type: "bank",
                title,
                subtitle: b.bank_name || b.iban || "Producto bancario",
                href: `/banks?id=${b.id}`,
            });
        }
    }

    return NextResponse.json({ data: out });
}
