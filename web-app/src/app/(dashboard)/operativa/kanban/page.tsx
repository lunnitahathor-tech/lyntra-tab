"use client";

import { useState, useEffect, useCallback } from "react";
import { KanbanBoard } from "@/components/kanban/kanban-board";
import type { KanbanBoard as KanbanBoardData } from "@/types/kanban";
import { useCompany } from "@/contexts/CompanyContext";
import { useUser } from "@/contexts/UserContext";
import { Zap, AlertTriangle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TeamMembersProvider } from "@/contexts/TeamMembersContext";

import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function KanbanPage() {
    const { activeCompanyId, activeCompany } = useCompany();
    const { user } = useUser();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [boardData, setBoardData] = useState<KanbanBoardData | null>(null);

    const fetchBoard = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const url = activeCompanyId 
                ? `/api/kanban/board?companyId=${activeCompanyId}`
                : `/api/kanban/board?mode=personal`;
                
            const response = await fetch(url);
            const result = await response.json();
            if (!response.ok) {
                throw new Error(result?.error || response.statusText || "Error al cargar el tablero");
            }
            if (result.success) {
                setBoardData(result.data);
            } else {
                if (response.status === 404) {
                    setError("NO_BOARD");
                } else {
                    setError(result.error || "Error al cargar el tablero");
                }
            }
        } catch (err) {
            console.error("Fetch Kanban Board error:", err);
            setError("Error de conexión con el servidor");
        } finally {
            setLoading(false);
        }
    }, [activeCompanyId]);

    useEffect(() => {
        fetchBoard();
    }, [activeCompanyId, fetchBoard]);

    const handleCreateBoard = async () => {
        setLoading(true);
        try {
            const url = activeCompanyId 
                ? `/api/kanban/boards?companyId=${activeCompanyId}`
                : `/api/kanban/boards?mode=personal`;

            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    name: activeCompanyId ? `TABLERO OPERATIVO - ${activeCompany?.name}` : `TABLERO PERSONAL - ${user?.name || 'USER'}`
                })
            });
            const result = await res.json();
            if (result.success) {
                fetchBoard();
            } else {
                setError(result.error || "Error al crear el tablero");
            }
        } catch (error) {
            console.error("create board error", error);
            setError("Error de conexión con el servidor");
        } finally {
            setLoading(false);
        }
    };

    const renderContent = () => {
        if (loading) {
            return (
                <div className="p-6 space-y-6 h-screen overflow-hidden">
                    <div className="space-y-3">
                        <div className="h-8 w-48 bg-slate-100 dark:bg-white/5 rounded-lg animate-pulse" />
                        <div className="h-3 w-72 bg-white/[0.03] rounded-md animate-pulse" />
                    </div>
                    <div className="grid grid-cols-4 gap-5 h-full">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="space-y-3">
                                <div className="h-2 w-full bg-slate-100 dark:bg-white/5 rounded-full animate-pulse" />
                                <div className="h-8 w-full bg-white/[0.03] rounded-lg animate-pulse" />
                                <div className="h-[60vh] w-full bg-slate-50 dark:bg-white/[0.02] border border-white/[0.04] rounded-2xl animate-pulse" />
                            </div>
                        ))}
                    </div>
                </div>
            );
        }

        if (error === "NO_BOARD") {
            return (
                <div className="flex flex-col items-center justify-center p-20 space-y-8 animate-in fade-in zoom-in duration-700">
                    <div className="h-20 w-20 rounded-3xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 flex items-center justify-center relative">
                        <Zap className="h-10 w-10 text-[#C448FA] animate-pulse" />
                        <div className="absolute inset-0 bg-[#C448FA]/20 blur-2xl rounded-full" />
                    </div>
                    <div className="text-center space-y-3">
                        <h3 className="text-3xl font-black text-slate-800 dark:text-white uppercase tracking-tighter">
                            {activeCompanyId ? "Espacio de Trabajo Vacío" : "Tablero Personal no Inicializado"}
                        </h3>
                        <p className="text-[10px] text-slate-500 dark:text-white/30 uppercase tracking-[0.3em] max-w-xs mx-auto leading-relaxed">
                            {activeCompanyId 
                                ? `No se ha detectado un tablero activo para ${activeCompany?.name || 'la empresa'}.`
                                : "No tienes un tablero personal activo todavía."
                            }
                        </p>
                    </div>
                    <Button
                        variant="outline"
                        className="h-12 px-8 border-slate-300 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-white font-black hover:bg-[#C448FA] hover:text-white transition-all rounded-2xl tracking-widest text-[10px] uppercase gap-3 shadow-xl"
                        onClick={handleCreateBoard}
                        disabled={loading}
                    >
                        <Plus className="h-4 w-4" />
                        {loading ? "Sincronizando..." : activeCompanyId ? "Inicializar Nodo Operativo" : "Crear Tablero Personal"}
                    </Button>
                </div>
            );
        }

        if (error) {
            return (
                <div className="flex flex-col items-center justify-center p-20 space-y-4">
                    <AlertTriangle className="h-10 w-10 text-rose-500" />
                    <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tighter">Error de Sincronización</h3>
                    <p className="text-xs text-rose-500/60 uppercase tracking-widest">{error}</p>
                    <Button variant="ghost" className="mt-4 text-[10px] font-black uppercase text-slate-500 dark:text-white/40 tracking-widest hover:text-white" onClick={fetchBoard}>
                        Reintentar Conexión
                    </Button>
                </div>
            );
        }

        return (
            <div className="h-full">
                <TeamMembersProvider>
                    <KanbanBoard
                        initialData={boardData as any}
                        canEdit={user?.security_level ? user.security_level >= 3 : false}
                    />
                </TeamMembersProvider>
            </div>
        );
    };

    return (
        <EnterprisePageTemplate
            title="Tablero de tareas"
            description=""
            breadcrumb={["Operativa", "Kanban"]}
            onRetry={fetchBoard}
            noPadding
        >
            {renderContent()}
        </EnterprisePageTemplate>
    );
}
