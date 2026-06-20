"use client";

import React, { useState } from 'react';
import { useRouter } from "next/navigation";
import { 
    UploadCloud, 
    FileText, 
    CheckCircle2, 
    AlertCircle, 
    History, 
    Download,
    X,
    Database,
    CloudRain,
    ShieldCheck
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from "@/contexts/ToastContext";

import { T } from "@/shared/components/v2/tokens";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { useBudgetStats } from "@/hooks/useBudgetStats";

function PremiumShell({ 
    children, 
    className,
    ...props 
}: { 
    children: React.ReactNode, 
    className?: string 
} & React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div 
            {...props}
            className={cn("rounded-2xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-xl", className)}
        >
            {children}
        </div>
    );
}

export default function PresupuestosCargaPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [isDragging, setIsDragging] = useState(false);
    const [files, setFiles] = useState<{ name: string, size: string, status: 'valid' | 'error' | 'uploading' }[]>([]);

    const { stats, loading } = useBudgetStats();

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const newFiles = Array.from(e.dataTransfer.files).map(f => ({
            name: f.name,
            size: (f.size / 1024).toFixed(1) + ' KB',
            status: f.name.endsWith('.csv') || f.name.endsWith('.xlsx') ? 'valid' as const : 'error' as const
        }));
        setFiles(prev => [...prev, ...newFiles]);
        if (newFiles.some(f => f.status === 'valid')) {
            toast("Archivos detectados. Iniciando validación estructural...", "info");
        }
    };

    const removeFile = (index: number) => {
        setFiles(prev => prev.filter((_, i) => i !== index));
    };

    if (loading) {
         return (
            <EnterprisePageTemplate title="CARGA MASIVA" description="Verificando protocolos de ingesta..." breadcrumb={[{ label: "PRESUPUESTOS", href: "/operativa/presupuestos" }, "CARGA MASIVA"]} status="loading">
                 <div className="h-[60vh] flex flex-col items-center justify-center opacity-40">
                    <div className="h-12 w-12 rounded-2xl border-2 border-dashed border-violet-500 animate-spin" />
                    <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-violet-400">Initialize_Ingestion_Engine</p>
                </div>
            </EnterprisePageTemplate>
        );
    }

    return (
        <EnterprisePageTemplate
            title="CARGA DE PRESUPUESTOS"
            description="Importación masiva de líneas presupuestarias y centros de coste desde ERP. Servicio de ingesta por lotes."
            breadcrumb={[{ label: "PRESUPUESTOS", href: "/operativa/presupuestos" }, "CARGA MASIVA"]}
            headerActions={
                <div className="flex gap-4">
                    <Button 
                        onClick={() => toast("Descargando plantilla de presupuesto 2024", "success")}
                        variant="ghost" 
                        className="h-11 px-6 rounded-xl border border-white/10 bg-white/5 text-white text-[10px] font-bold uppercase tracking-widest gap-2"
                    >
                        <Download size={16} /> Plantilla Base
                    </Button>
                    <Button 
                        disabled={files.length === 0 || files.every(f => f.status === 'error')}
                        onClick={() => toast("Iniciando inyección en motor Matrix...", "info")}
                        className="h-11 px-8 rounded-xl bg-[#C448FA] text-white text-[10px] font-bold uppercase tracking-widest hover:scale-105 transition-all flex items-center gap-2 disabled:opacity-30"
                    >
                        <UploadCloud size={18} /> Iniciar Ingesta
                    </Button>
                </div>
            }
            headerMetrics={
                <>
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Protocolo Activo</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "white", letterSpacing: "-0.01em", lineHeight: 1 }}>BATCH v5.2 READY</div>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                            <div style={{ width: 6, height: 6, borderRadius: "50%", background: T.green }} />
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: T.green }}>Sincronizado via Supabase</span>
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Validación GRC</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.violet, letterSpacing: "-0.01em", textTransform: "uppercase", lineHeight: 1 }}>STRICT MODE</div>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                            <ShieldCheck size={12} style={{ color: T.violet }} />
                            <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "rgba(255,255,255,0.7)" }}>Auditoría obligatoria activa</span>
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Pendientes de Revisión</div>
                        <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.amber, letterSpacing: "-0.01em", lineHeight: 1 }}>{stats.pendingVersions} Borradores</div>
                    </div>
                </>
            }
        >
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                <main className="xl:col-span-8 space-y-12">
                    <PremiumShell 
                        className={cn(
                            "relative min-h-[450px] flex flex-col items-center justify-center p-20 border-2 border-dashed transition-all",
                            isDragging ? "border-[#C448FA] bg-[#C448FA]/5" : "border-white/10 bg-white/[0.01]"
                        )}
                        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={handleDrop}
                    >
                         <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none">
                            <CloudRain size={240} className="text-[#C448FA]" />
                         </div>

                         <div className="space-y-10 text-center relative z-10">
                            <div className="h-24 w-24 rounded-2xl bg-[#C448FA]/10 border border-[#C448FA]/20 flex items-center justify-center mx-auto transition-transform shadow-sm">
                                <UploadCloud className="text-[#C448FA]" size={36} />
                            </div>
                            <div className="space-y-3">
                                <h3 className="text-2xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Arrastra archivos aquí</h3>
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest max-w-sm mx-auto leading-relaxed italic">
                                    Formatos soportados: <span className="text-white">.CSV, .XLSX</span>. Lyntra validará automáticamente la estructura del esquema presupuestario.
                                </p>
                            </div>
                            <Button variant="outline" className="h-11 px-8 rounded-xl border-white/5 bg-white/5 text-[9px] font-black uppercase tracking-widest text-[#C448FA] hover:bg-white/10 translate-y-1">
                                Explorar Localmente
                            </Button>
                         </div>
                    </PremiumShell>

                    {files.length > 0 && (
                        <div className="space-y-6">
                            <div className="flex items-center justify-between px-2">
                                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] italic">Cola de Espera ({files.length})</h4>
                                <Button variant="ghost" className="h-8 text-[8px] font-black uppercase text-rose-500 tracking-widest hover:bg-rose-500/10" onClick={() => setFiles([])}>Limpiar Todo</Button>
                            </div>
                            <div className="grid gap-4">
                                <AnimatePresence mode="popLayout">
                                    {files.map((file, i) => (
                                        <motion.div 
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            key={i} 
                                            className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between group hover:border-[#C448FA]/20 transition-all cursor-default"
                                        >
                                            <div className="flex items-center gap-6">
                                                <div className={cn(
                                                    "h-10 w-10 rounded-xl flex items-center justify-center border",
                                                    file.status === 'valid' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                                                )}>
                                                    <FileText size={18} />
                                                </div>
                                                <div>
                                                    <p className="text-xs font-black italic text-white uppercase tracking-tighter">{file.name}</p>
                                                    <p className="text-[8px] font-bold text-slate-600 uppercase tracking-widest mt-0.5">{file.size} • {file.status === 'valid' ? 'Esquema Validado' : 'Extensión Inválida'}</p>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => removeFile(i)}
                                                className="h-9 w-9 flex items-center justify-center rounded-lg bg-white/5 border border-white/10 text-slate-500 hover:bg-rose-500 hover:text-white transition-all"
                                            >
                                                <X size={14} />
                                            </button>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        </div>
                    )}
                </main>

                <aside className="xl:col-span-4 space-y-12">
                    <PremiumShell className="p-8 space-y-8">
                        <div className="space-y-1">
                             <div className="flex items-center gap-3 text-amber-500">
                                 <AlertCircle size={14} />
                                 <span className="text-[9px] font-black uppercase tracking-[0.2em] italic">Aviso: Validación Estricta</span>
                             </div>
                             <h4 className="text-xl font-black italic tracking-tighter text-white uppercase">Protocolo de Carga</h4>
                        </div>
                        <div className="space-y-6">
                             {[
                                 { step: '01', title: 'Normalización', desc: 'Ajuste de formatos de fecha y moneda.' },
                                 { step: '02', title: 'Integridad Reference', desc: 'Validación de códigos de departamento.' },
                                 { step: '03', title: 'Commit en Matrix', desc: 'Persistencia en el motor de cálculo V5.' },
                             ].map((p, i) => (
                                 <div key={i} className="flex gap-5">
                                     <span className="text-lg font-black italic text-[#C448FA] opacity-50">{p.step}</span>
                                     <div className="space-y-0.5">
                                         <p className="text-[9px] font-black text-white uppercase tracking-widest">{p.title}</p>
                                         <p className="text-[8px] font-bold text-slate-600 uppercase leading-relaxed tracking-wider">{p.desc}</p>
                                     </div>
                                 </div>
                             ))}
                        </div>
                    </PremiumShell>

                    <PremiumShell className="p-8 space-y-6 bg-white/[0.01]">
                        <div className="flex items-center justify-between">
                            <h5 className="text-[9px] font-black uppercase tracking-[0.2em] text-[#C448FA] italic">Histórico Reciente</h5>
                            <History size={14} className="text-slate-700" />
                        </div>
                        <div className="space-y-4">
                             {[
                                 { date: 'Hace 2h', name: 'Presupuesto_Sales_Q2.xlsx', status: 'Inyectado' },
                                 { date: 'Ayer', name: 'Ajustes_Opex_Marzo.csv', status: 'Validado' },
                             ].map((log, i) => (
                                 <div key={i} className="flex items-center gap-4 group cursor-pointer hover:translate-x-1 transition-all">
                                     <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-sm" />
                                     <div>
                                         <p className="text-[10px] font-black text-white/70 uppercase tracking-tighter truncate max-w-[150px]">{log.name}</p>
                                         <p className="text-[7px] font-bold text-slate-600 uppercase tracking-widest">{log.date} • {log.status}</p>
                                     </div>
                                 </div>
                             ))}
                        </div>
                    </PremiumShell>
                </aside>
            </div>
        </EnterprisePageTemplate>
    );
}
