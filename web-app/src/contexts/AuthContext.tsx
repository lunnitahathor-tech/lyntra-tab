"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { createClient as createBaseClient } from "@supabase/supabase-js";
import type { User } from "@/types";
import { isSystemSuperAdmin } from "@/types/user";


type AuthContextType = {
    user: User | null;
    loading: boolean;
    allowedCompanyIds: string[];
    allowedGroupIds: string[];
    permissions: Record<string, boolean>;
    refreshAuth: () => Promise<void>;
    signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    allowedCompanyIds: [],
    allowedGroupIds: [],
    permissions: {},
    refreshAuth: async () => { },
    signOut: async () => { },
});

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const supabase = useMemo(() => createClient(), []);

    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [allowedCompanyIds, setAllowedCompanyIds] = useState<string[]>([]);
    const [allowedGroupIds, setAllowedGroupIds] = useState<string[]>([]);
    const [permissions, setPermissions] = useState<Record<string, boolean>>({});

    useEffect(() => {
        // Carga inicial
        refreshAuth();

        // Reaccionar a login/logout/refresh (y recargar datos)
        const { data } = supabase.auth.onAuthStateChange(() => {
            refreshAuth();
        });

        return () => {
            data.subscription.unsubscribe();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    async function signOut() {
        try {
            await supabase.auth.signOut();
        } finally {
            // Limpieza local. NO redirigimos aquí; dejamos el proxy manejarlo.
            setUser(null);
            setAllowedCompanyIds([]);
            setAllowedGroupIds([]);
            setPermissions({});
        }
    }

    async function refreshAuth() {
        try {
            setLoading(true);

            const { data, error } = await supabase.auth.getSession();
            if (error) throw error;

            const session = data.session;

            // ✅ Sin sesión: NO redirigir (evitamos bucles). El proxy se encarga.
            if (!session?.user) {
                setUser(null);
                setAllowedCompanyIds([]);
                setAllowedGroupIds([]);
                setPermissions({});
                return;
            }

            const supaUserId = session.user.id;
            const accessToken = session.access_token;

            // Resolve Tenant Slug from JWT
            const payload = JSON.parse(atob(accessToken.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
            const tenantSlug = payload.tenant_slug;

            let businessClient = supabase;

            if (tenantSlug) {
                // Fetch tenant config from master API
                const configRes = await fetch(`/api/tenant/config?slug=${tenantSlug}`, {
                    headers: { 'Authorization': `Bearer ${accessToken}` }
                });
                
                if (configRes.ok) {
                    const config = await configRes.json();
                    businessClient = createBaseClient(config.supabaseUrl, config.supabaseAnonKey, {
                        auth: { persistSession: false, autoRefreshToken: false },
                        global: { headers: { 'Authorization': `Bearer ${accessToken}` } }
                    });
                }
            }

            // PERFIL APP (tabla eth_users) - Now querying the tenant DB (businessClient)
            const { data: userData, error: userErr } = await businessClient

                .from("eth_users")
                .select("*")
                .eq("supabase_user_id", supaUserId)
                .eq("is_active", true)
                .single();

            if (userErr || !userData) {
                // Perfil no existe / inactivo → cerramos sesión para evitar estados raros
                await supabase.auth.signOut();
                setUser(null);
                setAllowedCompanyIds([]);
                setAllowedGroupIds([]);
                setPermissions({});
                return;
            }

            setUser(userData as User);

            // Allowed companies directas
            const { data: companies } = await businessClient
                .from("eth_user_companies")
                .select("company_id")
                .eq("user_id", userData.id);

            const directIds = companies ? companies.map((c: any) => c.company_id) : [];
            setAllowedCompanyIds(directIds);

            // Allowed groups + merge companies por grupo
            const { data: groups } = await businessClient
                .from("eth_user_groups")
                .select("group_id")
                .eq("user_id", userData.id);

            if (groups?.length) {
                const groupIds = groups.map((g: any) => g.group_id);
                setAllowedGroupIds(groupIds);

                const { data: groupCompanies } = await businessClient
                    .from("eth_companies")
                    .select("id")
                    .in("group_id", groupIds);

                if (groupCompanies?.length) {
                    const groupCompanyIds = groupCompanies.map((c: any) => c.id);
                    setAllowedCompanyIds((prev) => Array.from(new Set([...prev, ...groupCompanyIds])));
                }
            } else {
                setAllowedGroupIds([]);
            }

            // Permisos
            if (isSystemSuperAdmin(userData)) {
                const { data: allCompanies } = await businessClient.from("eth_companies").select("id");
                if (allCompanies) setAllowedCompanyIds(allCompanies.map((c: any) => c.id));

                const { data: allGroups } = await businessClient.from("eth_business_groups").select("id");
                if (allGroups) setAllowedGroupIds(allGroups.map((g: any) => g.id));

                setPermissions({});
            } else if (userData.role_id) {
                const { data: roleData } = await businessClient
                    .from("eth_roles")
                    .select("permissions")
                    .eq("id", userData.role_id)
                    .single();

                setPermissions(roleData?.permissions ?? {});
            } else {
                setPermissions({});
            }
        } catch (_err) {


            setUser(null);
            setAllowedCompanyIds([]);
            setAllowedGroupIds([]);
            setPermissions({});
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                allowedCompanyIds,
                allowedGroupIds,
                permissions,
                refreshAuth,
                signOut,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
