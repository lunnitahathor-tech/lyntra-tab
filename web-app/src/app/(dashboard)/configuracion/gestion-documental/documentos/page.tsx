"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    FolderTree,
    ArrowLeft,
    Search,
    Filter,
    ArrowUpRight,
    SearchCode,
    Search as SearchIcon,
    FileText,
    MoreVertical,
    Download,
    Eye,
    Tag,
    History,
    FileSpreadsheet,
    FileCode,
    FileImage
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const documents = [
    { id: 'DOC-101', name: 'Contrato Santander Póliza 2024.pdf', type: 'Contrato', size: '2.4 MB', updated: 'Hace 2h', provider: 'SharePoint', status: 'Verificado', tags: ['Deuda', 'Bancos'] },
    { id: 'DOC-102', name: 'Factura Arval Movilidad Feb.pdf', type: 'Factura', size: '420 KB', updated: 'Hace 4h', provider: 'OneDrive', status: 'Pendiente', tags: ['Operativa', 'Flota'] },
    { id: 'DOC-103', name: 'Escritura Notarial Constitución.pdf', type: 'Legal', size: '12.8 MB', updated: 'Ayer', provider: 'AWS S3', status: 'Custodiado', tags: ['Sociedad', 'Maestros'] },
    { id: 'DOC-104', name: 'Modelo 303 IVA Ene-24.xlsx', type: 'Fiscal', size: '1.1 MB', updated: 'Hace 3d', provider: 'SharePoint', status: 'Auditado', tags: ['Tax', 'Compliance'] },
    { id: 'DOC-105', name: 'Justificante Transferencia Citigroup.png', type: 'Evidencia', size: '85 KB', updated: 'Ayer', provider: 'Dropbox', status: 'Verificado', tags: ['Tesoreria', 'Pagos'] },
];

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-[2.5rem] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-2xl", className)}>
            {children}
        </div>
    );
}

export default function DocumentosRepository() {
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
                            <FolderTree size={14} /> Global Metadata & Version Repository
                        </div>
                        <h1 className="text-6xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                            Repositorio <span className="text-[#C448FA]">Global</span>
                        </h1>
                        <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-slate-500">
                            Unified Explorer for External Documents, Tags & Entity Linking
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                    <Button variant="ghost" className="h-14 px-8 bg-slate-100 dark:bg-white/5 rounded-2xl text-[10px] font-black uppercase italic tracking-widest text-slate-500 dark:text-white/70 hover:bg-slate-200 dark:bg-white/10 flex items-center gap-3">
                        <Filter size={18} /> Filtrado
                    </Button>
                    <div className="relative group lg:w-96">
                        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-hover:text-[#C448FA] transition-colors" size={18} />
                        <Input 
                            placeholder="FILTRAR POR METADATOS..." 
                            className="h-14 pl-12 bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/5 rounded-2xl text-[10px] font-black italic tracking-widest text-slate-800 dark:text-white focus:border-[#C448FA]/30 transition-all placeholder:text-slate-700"
                        />
                    </div>
                </div>
            </div>

            {/* Documents Table */}
            <PremiumShell className="p-10 space-y-10">
                <div className="overflow-x-auto rounded-[2.5rem] border border-slate-200 dark:border-white/5">
                    <table className="w-full text-left">
                        <thead className="bg-slate-100 dark:bg-white/5 text-[9px] font-black uppercase tracking-widest text-slate-500 italic">
                            <tr>
                                <th className="px-8 py-7">Documento / Metadata</th>
                                <th className="px-8 py-7">Tipo</th>
                                <th className="px-8 py-7">Entorno (Storage)</th>
                                <th className="px-8 py-7">Clasificación</th>
                                <th className="px-8 py-7">Modificación</th>
                                <th className="px-8 py-7 text-right">Acción</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {documents.map((doc, i) => (
                                <tr key={doc.id} className="group hover:bg-slate-50 dark:bg-white/[0.02] transition-colors cursor-pointer">
                                    <td className="px-8 py-7">
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 group-hover:text-[#C448FA] transition-colors">
                                                <FileText size={18} />
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">{doc.name}</div>
                                                <div className="text-[8px] font-bold text-slate-700 uppercase">{doc.id} | {doc.size}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-7">
                                        <Badge className="bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/50 border-none font-black text-[8px] uppercase">{doc.type}</Badge>
                                    </td>
                                    <td className="px-8 py-7">
                                        <div className="flex items-center gap-2">
                                            <div className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
                                            <span className="text-[10px] font-black italic text-slate-500 dark:text-white/70 uppercase tracking-widest">{doc.provider}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-7">
                                        <div className="flex gap-2">
                                            {doc.tags.map(t => (
                                                <span key={t} className="text-[8px] font-black text-[#C448FA] uppercase italic tracking-[0.2em]">#{t}</span>
                                            ))}
                                        </div>
                                    </td>
                                    <td className="px-8 py-7">
                                         <div className="text-[10px] font-black italic text-slate-500 uppercase">{doc.updated}</div>
                                    </td>
                                    <td className="px-8 py-7 text-right">
                                         <div className="flex justify-end gap-2">
                                             <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5">
                                                 <Eye size={16} className="text-slate-500 hover:text-slate-800 dark:text-white" />
                                             </Button>
                                             <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5">
                                                 <Download size={16} className="text-slate-500 hover:text-slate-800 dark:text-white" />
                                             </Button>
                                             <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 text-[#C448FA]">
                                                 <ArrowUpRight size={18} />
                                             </Button>
                                         </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </PremiumShell>
        </div>
    );
}
