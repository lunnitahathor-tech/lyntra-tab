import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { requireAuth, guardPermission, rbacForbidden, rbacUnauthorized } from '../../../../lib/rbac';
import { logAudit } from '../../../../lib/audit';


const getAdminClient = (() => {
    let client: ReturnType<typeof createClient> | null = null;
    return () => {
        if (!client) {
            client = createClient(
                process.env.NEXT_PUBLIC_SUPABASE_URL!,
                process.env.SUPABASE_SERVICE_ROLE_KEY!
            );
        }
        return client;
    };
})();

// Roles with permission to manage companies

// ─────────────────────────────────────────────
// GET: Obtener empresas
// ─────────────────────────────────────────────
export async function GET(request: NextRequest) {
    let user: any;
    try {
        user = await requireAuth(request);
    } catch { return rbacUnauthorized(); }
    if (!user) return rbacUnauthorized();

    const db = getAdminClient();
    try {
        const isSuperAdmin = user.isSuperAdmin;
        let query = (db.from('eth_companies') as any).select('*').order('name');

        if (!isSuperAdmin) {
            // 1. Direct assignments
            const { data: userCos } = await (db.from('eth_user_companies') as any).select('company_id').eq('user_id', user.id);
            const directIds = userCos?.map((uc: any) => uc.company_id) ?? [];
            
            // 2. Group assignments
            const { data: userGroups } = await (db.from('eth_user_groups') as any).select('group_id').eq('user_id', user.id);
            let groupIds: string[] = [];
            if (userGroups && userGroups.length > 0) {
                const gIds = userGroups.map((ug: any) => ug.group_id);
                const { data: groupCos } = await (db.from('eth_companies') as any).select('id').in('group_id', gIds);
                groupIds = groupCos?.map((gc: any) => gc.id) ?? [];
            }

            const allIds = Array.from(new Set([...directIds, ...groupIds]));
            
            if (allIds.length === 0) return NextResponse.json({ success: true, data: [] });
            query = query.in('id', allIds);
        }

        const { data, error } = await query;
        if (error) throw error;
        return NextResponse.json({ success: true, data });
    } catch (e: any) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}

// ─────────────────────────────────────────────
// POST: Crear empresa
// ─────────────────────────────────────────────
export async function POST(request: NextRequest) {
    let user: any;
    try {
        user = await requireAuth(request);
    } catch { return rbacUnauthorized(); }
    if (!user) return rbacUnauthorized();

    // RBAC Guard
    const rbacError = guardPermission(user, 'governance', 'companies.manage');
    if (rbacError) return rbacError;

    const db = getAdminClient();
    try {
        const body = await request.json();

        // -------------------------------------------------------------
        // DEV BYPASS FAST PATH: Simulate Company Creation
        // -------------------------------------------------------------
        if (process.env.NODE_ENV === "development" || process.env.KANBAN_DEV_BYPASS === "true") {
            console.warn("⚠️ [COMPANIES API] INJECTING DEV BYPASS FOR CREATION ⚠️");
            const newCompanyId = "mock-company-uuid-" + Math.random().toString(36).substring(2, 10);
            return NextResponse.json({
                success: true,
                data: {
                    id: newCompanyId,
                    name: body.name,
                    legal_name: body.legal_name || body.name,
                    cif: body.tax_id || body.cif,
                    code: body.code || `CO-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
                    is_active: true,
                    metadata: {
                        ...body.metadata,
                        logo_url: body.logo_url || null
                    }
                }
            }, { status: 201 });
        }
        // -------------------------------------------------------------
        
        // Map fields to match database schema (migration 001)
        const insertData = {
            name: body.name,
            legal_name: body.legal_name || body.name,
            cif: body.tax_id || body.cif,
            code: body.code || `CO-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
            is_active: true,
            metadata: {
                ...body.metadata,
                logo_url: body.logo_url || null
            }
        };

        const { data, error } = await (db.from('eth_companies') as any).insert(insertData).select().single();

        if (error) throw error;

        // Associate creator with the company
        await (db.from('eth_user_companies') as any).insert({
            user_id: user.id,
            company_id: (data as any).id,
            role_id: 'admin', // Default role for creator
            status: 'active'
        });

        // Audit Log
        await logAudit({
            userId: user.id,
            action: 'CREATE',
            resourceType: 'company',
            resourceId: (data as any).id,
            resourceName: body.name,
            details: { name: body.name, cif: insertData.cif },
            result: 'SUCCESS'
        });

        return NextResponse.json({ success: true, data }, { status: 201 });
    } catch (e: any) {
        // Audit Failure
        await logAudit({
            userId: user.id,
            action: 'CREATE',
            resourceType: 'company',
            resourceName: 'unknown',
            result: 'ERROR',
            details: { error: e.message }
        });
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}

// ─────────────────────────────────────────────
// DELETE: Eliminar empresa
// ─────────────────────────────────────────────
export async function DELETE(request: NextRequest) {
    let user: any;
    try {
        user = await requireAuth(request);
    } catch { return rbacUnauthorized(); }
    if (!user) return rbacUnauthorized();

    // RBAC Guard
    const rbacError = guardPermission(user, 'governance', 'companies.manage');
    if (rbacError) return rbacError;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ success: false, error: 'ID requerido' }, { status: 400 });

    const db = getAdminClient();
    try {
        // Obtenemos nombre para el log antes de borrar
        const { data: co } = await (db.from('eth_companies') as any).select('name').eq('id', id).single();

        // Eliminar relaciones primero para evitar errores de Foreign Key
        await (db.from('eth_user_companies') as any).delete().eq('company_id', id);

        const { error } = await (db.from('eth_companies') as any).delete().eq('id', id);
        if (error) throw error;

        // Audit Success
        await logAudit({
            userId: user.id,
            action: 'DELETE',
            resourceType: 'company',
            resourceId: id,
            resourceName: co?.name || 'unknown',
            result: 'SUCCESS'
        });

        return NextResponse.json({ success: true });
    } catch (e: any) {
        // Audit Failure
        await logAudit({
            userId: user.id,
            action: 'DELETE',
            resourceType: 'company',
            resourceId: id,
            result: 'ERROR',
            details: { error: e.message }
        });
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}
