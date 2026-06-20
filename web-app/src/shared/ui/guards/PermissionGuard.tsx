"use client";

import React from "react";
import { useUser } from "@/contexts/UserContext";
import { hasPermission } from "@/lib/rbac-client";
import { Button } from "@/components/ui/button";
import { ShieldAlert, ArrowLeft, Lock } from "lucide-react";
import { useRouter } from "next/navigation";

interface PermissionGuardProps {
    children: React.ReactNode;
    module: string;
    action?: string;
    fallback?: React.ReactNode;
}

/**
 * Enterprise Permission Guard
 * Prevents UI from rendering if the user lacks the required permission.
 * Includes a premium "Access Denied" state.
 */
export function PermissionGuard({ 
    children, 
    module, 
    action = "view", // Default action for modules
    fallback 
}: PermissionGuardProps) {
    const { user, loading } = useUser();
    const router = useRouter();

    if (loading) {
        return (
            <div className="flex h-full w-full items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    // Special check for concatenated permissions (e.g. treasury.view)
    const effectiveAction = action.includes(".") ? action : `${module}.${action}`;
    const isAllowed = hasPermission(user, module, effectiveAction);

    if (!isAllowed) {
        if (fallback) return <>{fallback}</>;

        return (
            <div className="flex flex-col items-center justify-center h-full min-h-[500px] p-8 text-center animate-in fade-in zoom-in duration-500">
                <div className="relative mb-8">
                    <div className="absolute inset-0 bg-primary/20 blur-[60px] rounded-full animate-pulse" />
                    <div className="bg-surf-2 border border-border shadow-2xl rounded-[3rem] p-12 relative z-10 group overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="p-6 bg-primary/10 rounded-3xl mb-8 flex items-center justify-center shadow-inner">
                            <Lock size={60} className="text-primary" strokeWidth={1} />
                        </div>
                        <h2 className="text-3xl font-black italic tracking-tighter text-prim uppercase mb-4">Misión Restringida</h2>
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-mut mb-8 max-w-[300px] leading-relaxed italic opacity-60">
                            Tu identidad no dispone de los privilegios necesarios para el acceso al módulo [{module.toUpperCase()}].
                        </p>
                        <div className="flex flex-col gap-3">
                            <Button 
                                onClick={() => router.back()}
                                variant="outline"
                                className="h-12 border-border-subtle bg-surf hover:bg-surf-2 text-[9px] font-black uppercase tracking-widest italic rounded-2xl flex items-center gap-2"
                            >
                                <ArrowLeft size={14} /> Abortar Operación
                            </Button>
                            <Button 
                                onClick={() => router.push('/principal/analisis')}
                                className="h-12 bg-primary text-primary-foreground text-[9px] font-black uppercase tracking-widest italic rounded-2xl shadow-lg shadow-primary/20 hover:scale-105 transition-all"
                            >
                                Retornar a Zona Segura
                            </Button>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-rose-500/10 border border-rose-500/20 rounded-full">
                    <ShieldAlert size={14} className="text-rose-500" />
                    <span className="text-[8px] font-black uppercase tracking-widest text-rose-500 italic">ID: {user?.id?.slice(0,8)} | AUDIT_REF: RBAC_{module.toUpperCase()}</span>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
