import { Suspense } from 'react';

import { OcrUploadZone } from '@/components/ocr/ocr-upload-zone';
import { OcrResultsTable } from '@/components/ocr/ocr-results-table';
import {
    Cpu,
    FileText,
    Zap,
    ShieldCheck,
    Layers,
    BrainCircuit
} from 'lucide-react';

/**
 * OCR MASTER CONSOLE
 * Centro de procesamiento neural para documentos financieros.
 */
export default function OcrPage() {
    return (
        <div className="flex flex-col h-screen bg-background overflow-hidden font-sans">


            <main className="flex-1 overflow-y-auto custom-scrollbar p-10 relative">
                {/* Iluminación de fondo para profundidad visual */}
                <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-indigo-500/5 blur-[120px] rounded-full pointer-events-none" />

                <div className="max-w-[1600px] mx-auto space-y-10">

                    {/* --- SECCIÓN DE CONTROL Y CARGA --- */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

                        {/* Panel Lateral: Estado del Motor IA */}
                        <div className="lg:col-span-4 space-y-6">
                            <div className="p-8 bg-card border border-border rounded-[3rem] backdrop-blur-xl relative overflow-hidden group">
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="p-3 bg-indigo-500/10 rounded-2xl">
                                        <BrainCircuit size={20} className="text-indigo-500" />
                                    </div>
                                    <div className="space-y-1">
                                        <h3 className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-[0.3em]">IA Engine Status</h3>
                                        <div className="flex items-center gap-2">
                                            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                            <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">Active & Learning</span>
                                        </div>
                                    </div>
                                </div>

                                <p className="text-[10px] font-bold text-slate-500 uppercase leading-relaxed tracking-widest mb-6">
                                    El motor Chronos v2 utiliza visión artificial para detectar proveedores, bases imponibles e impuestos en milisegundos.
                                </p>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-slate-100 dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/5">
                                        <span className="text-[8px] font-black text-slate-600 uppercase block mb-1">Precisión</span>
                                        <span className="text-sm font-black text-slate-800 dark:text-white italic">99.2%</span>
                                    </div>
                                    <div className="p-4 bg-slate-100 dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/5">
                                        <span className="text-[8px] font-black text-slate-600 uppercase block mb-1">Latencia</span>
                                        <span className="text-sm font-black text-slate-800 dark:text-white italic">1.2s</span>
                                    </div>
                                </div>
                            </div>

                            {/* Zona de Carga PascalCase */}
                            <OcrUploadZone />
                        </div>

                        {/* --- PANEL PRINCIPAL: COLA DE VALIDACIÓN --- */}
                        <div className="lg:col-span-8">
                            <div className="bg-card border border-border rounded-[3.5rem] p-10 backdrop-blur-2xl shadow-2xl relative min-h-[650px]">
                                <div className="flex items-center justify-between mb-10">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 bg-indigo-600/10 rounded-2xl flex items-center justify-center">
                                            <FileText size={20} className="text-indigo-500" />
                                        </div>
                                        <div>
                                            <h3 className="text-[11px] font-black text-slate-800 dark:text-white uppercase tracking-[0.4em]">Validation Pipeline</h3>
                                            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Confirma los datos extraídos por el sistema</p>
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <div className="px-4 py-2 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-xl flex items-center gap-3">
                                            <Layers size={14} className="text-slate-500" />
                                            <span className="text-[9px] font-black text-slate-500 dark:text-white/70 uppercase tracking-widest italic">Batch: 0042</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Tabla de Resultados PascalCase */}
                                <Suspense fallback={<OcrSkeleton />}>
                                    <OcrResultsTable />
                                </Suspense>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Barra de Estado Técnica */}
            <footer className="h-10 px-10 border-t border-border bg-background flex items-center justify-between opacity-80">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <ShieldCheck size={12} className="text-indigo-500" />
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">Encrypted OCR Stream</span>
                    </div>
                </div>
                <div className="text-[9px] font-black text-slate-800 uppercase tracking-[0.5em]">
                    Lyntra Neural Architecture 2026
                </div>
            </footer>
        </div>
    );
}

/**
 * Skeleton animado para la transición de carga
 */
function OcrSkeleton() {
    return (
        <div className="space-y-6 animate-pulse">
            <div className="h-12 w-full bg-slate-100 dark:bg-white/5 rounded-2xl" />
            <div className="h-64 w-full bg-slate-100 dark:bg-white/5 rounded-[2rem]" />
        </div>
    );
}
