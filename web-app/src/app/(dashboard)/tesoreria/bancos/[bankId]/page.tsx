"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Landmark, Settings, History } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DetalleBancoPage() {
    const params = useParams();
    const router = useRouter();
    const bankId = params.bankId;

    return (
        <div className="p-8 md:p-12 space-y-12">
             <Button
                variant="ghost"
                onClick={() => router.push('/tesoreria/bancos')}
                className="h-10 px-4 -ml-2 text-slate-500 hover:text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl flex items-center gap-2 group transition-all"
            >
                <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                <span className="text-[10px] font-black uppercase tracking-widest text-[#C448FA]">Volver a Bancos</span>
            </Button>

            <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-[#C448FA]">
                    <Landmark size={14} /> Entity ID: {bankId}
                </div>
                <h1 className="text-5xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                    Detalle de <span className="text-[#C448FA]">Entidad</span>
                </h1>
            </div>

            <div className="p-32 rounded-[3rem] border border-dashed border-slate-200 dark:border-white/5 flex flex-col items-center justify-center text-center space-y-6">
                <Landmark size={64} className="text-slate-900" />
                <div className="space-y-2">
                    <h2 className="text-2xl font-black italic text-slate-600 uppercase tracking-tighter">Expediente de Banco</h2>
                    <p className="text-[10px] font-bold text-slate-800 uppercase tracking-[0.4em]">Cargando configuración y productos específicos del nodo...</p>
                </div>
            </div>
        </div>
    );
}
