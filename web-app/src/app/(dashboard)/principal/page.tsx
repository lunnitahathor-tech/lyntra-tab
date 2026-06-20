"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCompany } from "@/contexts/CompanyContext";

/**
 * Principal Page (Redirector)
 * Dynamically routes the user to the appropriate dashboard scope:
 * - GLOBAL: If "Todas las empresas" is selected.
 * - INDIVIDUAL: If a specific company is selected.
 */
export default function PrincipalRedirectPage() {
    const router = useRouter();
    const { activeCompanyId, loading } = useCompany();

    useEffect(() => {
        if (loading) return;

        if (activeCompanyId === "all" || !activeCompanyId) {
            router.push("/principal/global");
        } else {
            router.push("/principal/individual");
        }
    }, [router, activeCompanyId, loading]);

    return (
        <div className="min-h-screen bg-white dark:bg-[#050409] flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="h-12 w-12 border-4 border-violet-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">
                    Sincronizando Alcance...
                </p>
            </div>
        </div>
    );
}
