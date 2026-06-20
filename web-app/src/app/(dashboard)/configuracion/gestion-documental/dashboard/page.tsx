"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
    LayoutDashboard,
    ArrowLeft,
    RefreshCw,
    TrendingUp,
    Zap,
    Clock7,
    FileText,
    ShieldCheck,
    AlertTriangle,
    BarChart3,
    PieChart,
    ArrowUpRight,
    ArrowDownRight,
    Search,
    Filter,
    Download,
    Share2,
    CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar as ReBar,
    Cell
} from "recharts";

const docVolumeData = [
    { day: 'Lun', volume: 120 },
    { day: 'Mar', volume: 245 },
    { day: 'Mie', volume: 190 },
    { day: 'Jue', volume: 380 },
    { day: 'Vie', volume: 310 },
    { day: 'Sab', volume: 85 },
    { day: 'Dom', volume: 60 },
];

const ocrStatusData = [
    { name: 'Indexados', value: 42500, color: '#C448FA' },
    { name: 'Pendientes', value: 450, color: '#A855F7' },
    { name: 'Errores', value: 32, color: '#F43F5E' },
];

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-[2.5rem] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-2xl", className)}>
            {children}
        </div>
    );
}

export default function DocumentalDashboard() {
    const router = useRouter();
    const handleBack = () => router.push('/configuracion/gestion-documental');

    return (
        <div className="min-h-screen bg-white dark:bg-black p-12 custom-scrollbar animate-in fade-in duration-1000">
            {/* Header */}
            <div className="mb-16 flex flex-col md:flex-row items-end justify-between gap-10">
                <div className="space-y-4">
                    <Button
                        variant="ghost"
                        onClick={handleBack}
                        className="h-10 px-4 -ml-2 text-slate-500 hover:text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl flex items-center gap-2 group transition-all"
                    >
                        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#C448FA]">Gestión Documental</span>
                    </Button>

                    <div className="space-y-2">
                        <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-[#C448FA]">
                            <LayoutDashboard size={14} /> GDoc Executive Insights
                        </div>
                        <h1 className="text-6xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                            Dashboard <span className="text-[#C448FA]">Documental</span>
                        </h1>
                        <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-slate-500">
                            Volume Analytics, Processing Velocity & GRC Compliance Health
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                    <Button 
                        className="h-14 px-10 rounded-[1.5rem] bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/70 text-[11px] font-black uppercase italic tracking-[0.2em] hover:bg-slate-200 dark:bg-white/10 transition-all flex items-center gap-3"
                    >
                        <RefreshCw size={18} /> Actualizar Datos
                    </Button>
                </div>
            </div>

            {/* Top KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {[
                    { label: 'Total Metadatos', value: '142,503', trend: '+2.4%', sub: 'Referencias Indexadas', accent: 'violet' },
                    { label: 'Health Score OCR', value: '99.2%', trend: 'Audit OK', sub: 'Precisión de Extracción', accent: 'emerald' },
                    { label: 'Tiempo Medio Ingesta', value: '42s', trend: '-12s', sub: 'Upload to Classified', accent: 'indigo' },
                    { label: 'Risk Exposure', value: '3 Items', trend: 'High', sub: 'Caducidades Críticas', accent: 'rose' },
                ].map((kpi, i) => (
                    <PremiumShell key={i} className="p-8 space-y-4">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{kpi.label}</p>
                        <div className="space-y-1">
                            <h3 className="text-3xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">{kpi.value}</h3>
                            <div className="flex items-center gap-2">
                                <span className={cn(
                                    "text-[9px] font-black uppercase tracking-widest italic",
                                    kpi.accent === 'rose' ? "text-rose-500" : "text-[#C448FA]"
                                )}>
                                    {kpi.trend}
                                </span>
                                <span className="text-[8px] font-bold text-slate-700 uppercase tracking-widest">{kpi.sub}</span>
                            </div>
                        </div>
                    </PremiumShell>
                ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 mb-12">
                {/* Volume Activity */}
                <div className="xl:col-span-8">
                     <PremiumShell className="p-10 space-y-10">
                        <div className="flex justify-between items-center">
                            <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Actividad de Ingesta (7D)</h4>
                            <div className="flex items-center gap-4">
                                <Badge className="bg-[#C448FA]/10 text-[#C448FA] border-none px-4 py-2 font-black text-[9px] uppercase">Pico: 380 Docs</Badge>
                            </div>
                        </div>
                        <div className="h-[350px] w-full mt-8">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={docVolumeData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                                    <defs>
                                        <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#C448FA" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#C448FA" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 10, fontWeight: '900' }} />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 10, fontWeight: '900' }} />
                                    <Tooltip contentStyle={{ backgroundColor: '#050505', border: '1px solid rgba(196,72,250,0.2)', borderRadius: '1rem' }} />
                                    <Area type="monotone" dataKey="volume" stroke="#C448FA" strokeWidth={3} fillOpacity={1} fill="url(#colorVolume)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                     </PremiumShell>
                </div>

                {/* Storage Distribution */}
                <div className="xl:col-span-4">
                     <PremiumShell className="p-10 space-y-10">
                        <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Pool de Almacenamiento</h4>
                        <div className="space-y-8">
                             {[
                                { provider: 'SharePoint', used: '640 GB', total: '1 TB', color: '#00A4EF' },
                                { provider: 'AWS S3 (Archive)', used: '420 GB', total: 'UNLIMITED', color: '#FF9900' },
                                { provider: 'Google Drive', used: '180 GB', total: '2 TB', color: '#4285F4' },
                             ].map((s, i) => (
                                 <div key={i} className="space-y-3">
                                     <div className="flex justify-between items-center">
                                         <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase italic tracking-widest">{s.provider}</span>
                                         <span className="text-[9px] font-bold text-slate-500 uppercase">{s.used}</span>
                                     </div>
                                     <div className="h-2 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                         <div className="h-full" style={{ backgroundColor: s.color, width: '60%' }} />
                                     </div>
                                 </div>
                             ))}
                        </div>
                        <Button variant="ghost" className="w-full text-[9px] font-black uppercase text-slate-500 hover:text-[#C448FA]">Configurar Conectores</Button>
                     </PremiumShell>
                </div>
            </div>

            {/* Action Items / Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                 <PremiumShell className="p-10 space-y-8 bg-gradient-to-br from-rose-500/5 to-transparent border-rose-500/10">
                     <div className="flex items-center gap-4">
                         <AlertTriangle className="text-rose-500" size={24} />
                         <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Alertas GRC Documentales</h4>
                     </div>
                     <div className="space-y-4">
                          {[
                              { label: 'Factura s/contrato detectada', meta: 'Proveedor: Arval', severity: 'Medium' },
                              { label: 'Escritura de Préstamo caducada', meta: 'Expediente: Santander-991', severity: 'High' },
                              { label: 'Error OCR en 12 documentos', meta: 'Bandeja de Entrada', severity: 'Low' },
                          ].map((a, i) => (
                              <div key={i} className="flex justify-between items-center p-4 bg-white dark:bg-black rounded-xl border border-slate-200 dark:border-white/5">
                                  <div>
                                      <div className="text-[10px] font-black text-slate-800 dark:text-white italic uppercase">{a.label}</div>
                                      <div className="text-[8px] font-bold text-slate-700 uppercase">{a.meta}</div>
                                  </div>
                                  <Badge className={cn("text-[7px] font-black uppercase border-none", a.severity === 'High' ? 'bg-rose-500/10 text-rose-500' : 'bg-amber-500/10 text-amber-500')}>{a.severity}</Badge>
                              </div>
                          ))}
                     </div>
                 </PremiumShell>

                <PremiumShell className="p-10 space-y-8 bg-gradient-to-br from-emerald-500/5 to-transparent border-emerald-500/10">
                     <div className="flex items-center gap-4">
                         <Zap className="text-emerald-500" size={24} />
                         <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Motor de Inteligencia</h4>
                     </div>
                     <div className="space-y-6">
                         <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest leading-relaxed italic">
                             Brain IA ha clasificado **242 documentos** automáticamente hoy. El ahorro estimado de tiempo operativo es de **4.2 horas**.
                         </p>
                         <div className="h-1 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                             <div className="h-full bg-emerald-500" style={{ width: '92%' }} />
                         </div>
                         <div className="flex justify-between items-center text-[8px] font-black uppercase italic tracking-widest">
                             <span className="text-emerald-500">92% Classified by AI</span>
                             <span className="text-slate-700">Audit in progress</span>
                         </div>
                     </div>
                 </PremiumShell>
            </div>
        </div>
    );
}
