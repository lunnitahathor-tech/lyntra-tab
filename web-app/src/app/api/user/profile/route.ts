import { NextResponse } from "next/server";
import { createClient as createSupabaseSSR } from "@/lib/supabase/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";

// -------------------------------------------------------------
// DEV BYPASS FAST PATH: Local Sandbox Mock Data
// -------------------------------------------------------------
let mockProfileData = {
    id: "dev-bypass-id",
    email: "dev@lyntra.com",
    name: "Local Developer",
    full_name: "Local Developer",
    role: "Super Admin",
    department: "Ingeniería / Sandbox",
    profile_color: "#7c5cfc",
    avatar_url: null,
    security_level: 9,
    status: "ACTIVE",
    metadata: {
        theme: "dark",
        language: "es",
        timezone: "CET",
        phone: "+34 600 00 00 00",
        job_title: "Sandbox Administrator",
        mfa_enabled: false,
        risk_score: "LOW",
        bio: ""
    }
};

export async function GET() {
    try {
        if (process.env.NODE_ENV === "development" || process.env.KANBAN_DEV_BYPASS === "true") {
            console.warn("⚠️ [PROFILE] INJECTING DEV BYPASS PROFILE ⚠️");
            return NextResponse.json({
                success: true,
                data: {
                    user: mockProfileData,
                    companies: [
                        {
                            company_id: "all",
                            company_name: "Lyntra Enterprise Holding",
                            company_code: "LYN",
                            role_in_company: "SuperAdmin",
                            is_admin: true,
                            origin: "DIRECT",
                            modules: { banks: "APPROVE", treasury: "WRITE", payments: "APPROVE", risks: "READ", config: "WRITE" },
                            exceptions: 0
                        }
                    ],
                    sessions: [{
                        id: "S-CURRENT-DEV",
                        device: "Local Sandbox",
                        browser: "Localhost",
                        ip: "127.0.0.1",
                        location: "Desarrollo",
                        started: "Ahora",
                        is_current: true
                    }],
                    activity: []
                }
            });
        }
        // -------------------------------------------------------------
        const supabaseSSR = await createSupabaseSSR();
        const { data: { user: authUser } } = await supabaseSSR.auth.getUser();
        const targetId = authUser?.id;
        const queryField = "supabase_user_id";

        if (!targetId) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        const supabaseAdmin = createSupabaseAdmin(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        );

        // 1. Fetch User
        const { data: user, error: userErr } = await supabaseAdmin
            .from("eth_users")
            .select("*")
            .eq(queryField, targetId)
            .maybeSingle();

        if (userErr || !user) {
             return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
        }

        // 2. Fetch Companies with Roles
        const { data: userCompanies, error: ucErr } = await supabaseAdmin
            .from("eth_user_companies")
            .select(`
                company_id,
                role_in_co,
                is_admin,
                eth_companies!eth_user_companies_company_fk (
                    id,
                    name,
                    code,
                    cif
                )
            `)
            .eq("user_id", user.id);

        const companies = (userCompanies || []).map((uc: any) => ({
            company_id: uc.company_id,
            company_name: uc.eth_companies?.name || "Sin nombre",
            company_code: uc.eth_companies?.code || "N/A",
            role_in_company: uc.role_in_co || "MEMBER",
            is_admin: uc.is_admin,
            origin: uc.is_admin ? "DIRECT" : "MEMBER", 
            modules: uc.permissions || { banks: "READ", treasury: "READ", payments: "READ", risks: "NONE", config: "NONE" },
            exceptions: 0
        }));

        // Special case: SuperAdmin sees all companies
        if (user.security_level >= 9 && companies.length === 0) {
            const { data: allCos } = await supabaseAdmin.from("eth_companies").select("*");
            if (allCos) {
                allCos.forEach(c => {
                    companies.push({
                        company_id: c.id,
                        company_name: c.name,
                        company_code: c.code || c.name.substring(0,3).toUpperCase(),
                        role_in_company: "SuperAdmin",
                        is_admin: true,
                        origin: "DIRECT",
                        modules: { banks: "APPROVE", treasury: "WRITE", payments: "APPROVE", risks: "READ", config: "WRITE" },
                        exceptions: 0
                    });
                });
            }
        }

        // 3. Current Session Info (Simplified)
        // In a real scenario, we would use supabase.auth.admin.listUserIdentities or similar
        const session = {
            id: "S-CURRENT",
            device: "Browser Session",
            browser: "Active",
            ip: "Current",
            location: "Actual",
            started: "Ahora",
            is_current: true
        };

        return NextResponse.json({
            success: true,
            data: {
                user: {
                    ...user,
                    full_name: user.full_name || user.name,
                },
                companies,
                sessions: [session],
                activity: [] // Placeholder for now, marked as Coming Soon in UI if empty
            }
        });

    } catch (e: any) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();

        // -------------------------------------------------------------
        // DEV BYPASS FAST PATH: Local Sandbox Mock Data
        // -------------------------------------------------------------
        if (process.env.NODE_ENV === "development" || process.env.KANBAN_DEV_BYPASS === "true") {
            console.warn("⚠️ [PROFILE] INJECTING DEV BYPASS MOCK SAVE ⚠️");
            
            const { name, email, role, department, accent_color, avatar_id, metadata: bodyMetadata } = body;
            
            mockProfileData = {
                ...mockProfileData,
                full_name: name || mockProfileData.full_name,
                email: email || mockProfileData.email,
                role: role || mockProfileData.role,
                department: department || mockProfileData.department,
                profile_color: accent_color || mockProfileData.profile_color,
                avatar_url: avatar_id !== undefined ? avatar_id : mockProfileData.avatar_url,
                metadata: {
                    ...mockProfileData.metadata,
                    ...(bodyMetadata || {})
                }
            };
            
            return NextResponse.json({ 
                success: true, 
                data: { ...mockProfileData, updated_at: new Date().toISOString() } 
            });
        }
        // -------------------------------------------------------------

        const supabaseSSR = await createSupabaseSSR();
        const { data: { user: authUser } } = await supabaseSSR.auth.getUser();
        const targetId = authUser?.id;
        const queryField = "supabase_user_id";

        if (!targetId) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        const { name, email, role, department, accent_color, avatar_id, metadata: bodyMetadata } = body;

        const supabaseAdmin = createSupabaseAdmin(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        );

        // 1. Get current metadata to merge
        const { data: current } = await supabaseAdmin
            .from("eth_users")
            .select("*")
            .eq(queryField, targetId)
            .single();

        const newMetadata = {
            ...(current?.metadata || {}),
            ...(bodyMetadata || {}),
            accent_color: accent_color || (current?.metadata as any)?.accent_color,
            avatar_id: avatar_id || (current?.metadata as any)?.avatar_id
        };

        // 2. Update
        const { data, error } = await supabaseAdmin
            .from("eth_users")
            .update({
                full_name: name,
                email: email, 
                role: role,
                department: department,
                profile_color: accent_color,
                avatar_url: avatar_id, // The frontend sends the URL/Path in this field
                metadata: newMetadata,
                updated_at: new Date().toISOString()
            })
            .eq(queryField, targetId)
            .select()
            .single();

        if (error) {
            return NextResponse.json({ success: false, error: error.message }, { status: 400 });
        }

        return NextResponse.json({ success: true, data });
    } catch (e: any) {
        return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
    }
}
