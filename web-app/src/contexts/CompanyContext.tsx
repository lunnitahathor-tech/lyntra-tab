"use client";

import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

import { Company } from "@/types";

// ✅ NUEVO: soporta "all"
export type CompanyId = string | "all" | null;

type CompanyContextType = {
    companies: Company[];
    loading: boolean;

    activeCompanyId: CompanyId;
    activeCompany: Company | null;

    setActiveCompanyId: (id: CompanyId) => void;
    refreshCompanies: () => Promise<void>;
};

const STORAGE_KEY = "lyntra_active_company_id";
const CompanyContext = createContext<CompanyContextType | undefined>(undefined);

function safeGet(key: string) {
    try {
        if (typeof window === "undefined") return null;
        return window.localStorage.getItem(key);
    } catch {
        return null;
    }
}

function safeSet(key: string, val: string) {
    try {
        if (typeof window === "undefined") return;
        window.localStorage.setItem(key, val);
    } catch {
        // ignore
    }
}

function safeRemove(key: string) {
    try {
        if (typeof window === "undefined") return;
        window.localStorage.removeItem(key);
    } catch {
        // ignore
    }
}

/**
 * Sincroniza el scope con cookies para APIs/server components.
 * Normalizamos a "GLOBAL" como valor canónico para el modo consolidado.
 */
async function syncScope(scope: { scope_mode: "COMPANY"; company_id: string } | { scope_mode: "GLOBAL" }) {
    if (typeof window === "undefined") return;
    
    try {
        const res = await fetch("/api/set-scope", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(scope),
            keepalive: true, // Evita "Failed to fetch" si la página se está descargando
        });
        if (!res.ok) {
            console.warn("[CompanyContext] syncScope failed with status:", res.status);
        }
    } catch (err: any) {
        // En desarrollo, a veces el servidor se reinicia o la petición se interrumpe
        if (err.name !== 'AbortError') {
            console.error("[CompanyContext] Failed to sync cookie:", err?.message || err);
        }
    }
}

export function CompanyProvider({ children }: { children: ReactNode }) {
    const supabase = useMemo(() => createClient(), []);
    const { user, allowedCompanyIds } = useAuth();

    const [companies, setCompanies] = useState<Company[]>([]);
    const [loading, setLoading] = useState(true);

    const [activeCompanyId, _setActiveCompanyId] = useState<CompanyId>(null);
    const isSuperAdmin = (user as any)?.security_level === 9 || (user as any)?.is_super_admin;

    // ✅ Control de duplicados en la sincronización
    const lastSyncedScopeRef = useRef<string>("");

    // Cuando cambian las companies por permisos, revalidamos la restauración
    const restoredRef = useRef(false);

    const activeCompany = useMemo(() => {
        if (!activeCompanyId || activeCompanyId === "all") return null;
        return companies.find((c) => c.id === activeCompanyId) ?? null;
    }, [companies, activeCompanyId]);

    const setActiveCompanyId = useCallback((id: CompanyId) => {
        _setActiveCompanyId(id);

        // ✅ Persistencia Local
        if (id === null) safeRemove(STORAGE_KEY);
        else safeSet(STORAGE_KEY, id);

        // ✅ Sync cookies (Server Side)
        const scope = (id === "all" || id === null)
            ? { scope_mode: "GLOBAL" as const }
            : { scope_mode: "COMPANY" as const, company_id: id };

        const scopeKey = JSON.stringify(scope);
        if (lastSyncedScopeRef.current === scopeKey) return;
        lastSyncedScopeRef.current = scopeKey;

        void syncScope(scope);
    }, []);

    const refreshCompanies = useCallback(async () => {
        setLoading(true);
        try {
            const isSuperAdmin = (user as any)?.security_level === 9 || (user as any)?.is_super_admin;
            let q = supabase.from("eth_companies").select("*").order("name", { ascending: true });

            if (!isSuperAdmin) {
                if (allowedCompanyIds?.length > 0) {
                    q = q.in("id", allowedCompanyIds);
                } else {
                    // Si no tiene empresas vinculadas, no devuelve nada
                    setCompanies([]);
                    setLoading(false);
                    return;
                }
            }

            const { data, error } = await q;
            if (error) throw error;

            const list = (data ?? []).map((c: any) => ({
                id: c.id,
                name: c.name || c.display_name || "Sin nombre",
                legal_name: c.legal_name,
                display_name: c.display_name,
                is_active: c.is_active ?? true,
            })) as Company[];

            setCompanies(list);
        } catch (e: any) {
            console.error("[CompanyContext] refreshCompanies error:", e?.message || e);
            setCompanies([]);
        } finally {
            setLoading(false);
        }
    }, [supabase, allowedCompanyIds, user]);

    // carga inicial / cuando cambien permisos
    useEffect(() => {
        console.log("[CompanyContext] Dependencies changed, allowedCompanyIds count:", allowedCompanyIds?.length);
        restoredRef.current = false; // revalidar restauración si cambian permisos
        void refreshCompanies();
    }, [refreshCompanies, allowedCompanyIds]);

    // restauración de empresa activa (1 vez cuando llegan companies)
    useEffect(() => {
        if (restoredRef.current) return;
        if (companies.length === 0) return;

        const saved = safeGet(STORAGE_KEY);
        const isSuperAdmin = (user as any)?.security_level === 9 || (user as any)?.is_super_admin;

        if (isSuperAdmin) {
            setActiveCompanyId("all");
            restoredRef.current = true;
            return;
        }

        if (saved === "all") {
            setActiveCompanyId("all");
            restoredRef.current = true;
            return;
        }

        const found = saved ? companies.find((c) => c.id === saved) : null;

        // por defecto: primera empresa disponible
        setActiveCompanyId(found?.id ?? companies[0].id);
        restoredRef.current = true;
    }, [companies, setActiveCompanyId, user]);

    // si la empresa activa ya no está permitida, corrige automáticamente
    useEffect(() => {
        if (!activeCompanyId || activeCompanyId === "all") return;
        const exists = companies.some((c) => c.id === activeCompanyId);
        const isSuperAdmin = (user as any)?.security_level === 9 || (user as any)?.is_super_admin;
        if (!exists && companies.length > 0) {
            setActiveCompanyId(isSuperAdmin ? "all" : companies[0].id);
        }
    }, [activeCompanyId, companies, setActiveCompanyId, user]);

    const value: CompanyContextType = useMemo(
        () => ({
            companies,
            loading,
            activeCompanyId,
            activeCompany,
            setActiveCompanyId,
            refreshCompanies,
        }),
        [companies, loading, activeCompanyId, activeCompany, setActiveCompanyId, refreshCompanies]
    );

    return <CompanyContext.Provider value={value}>{children}</CompanyContext.Provider>;
}

export function useCompany() {
    const ctx = useContext(CompanyContext);
    if (!ctx) throw new Error("useCompany must be used within CompanyProvider");
    return ctx;
}