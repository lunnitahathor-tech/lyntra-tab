"use client";

import React from "react";
import { Search, Zap, FileUp, Landmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface BanksHubHeaderProps {
    searchQuery: string;
    onSearchChange: (value: string) => void;
    onConnectBank: () => void;
    onUploadStatement: () => void;
}

export function BanksHubHeader({ 
    searchQuery, 
    onSearchChange, 
    onConnectBank, 
    onUploadStatement 
}: BanksHubHeaderProps) {
    return (
        <div className="flex flex-col md:flex-row items-end justify-between gap-10">
            <div className="space-y-4">
                <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-[#C448FA]">
                    <Landmark size={14} /> Gestión de Entidades
                </div>
                <h1 className="text-5xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                    Bancos y <span className="text-[#C448FA]">Conectividad</span>
                </h1>
                <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-slate-500 max-w-2xl">
                    Consolidación Bancaria, Cuentas, Extractos y Operativa por Entidad
                </p>
            </div>

            <div className="flex flex-col md:flex-row gap-4 items-center">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600" />
                    <Input 
                        placeholder="Buscar banco o producto..." 
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="h-14 w-80 pl-12 bg-slate-100 dark:bg-white/5 border-none text-[10px] uppercase font-black tracking-widest text-slate-800 dark:text-white" 
                    />
                </div>
                <div className="flex gap-4">
                    <Button 
                        variant="secondary"
                        onClick={onUploadStatement}
                        className="h-14 px-8 rounded-2xl bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-white/70 border-none flex items-center gap-2 hover:bg-slate-200 dark:hover:bg-white/10 transition-all font-black uppercase italic text-[10px] tracking-widest"
                    >
                        <FileUp size={18} /> Subir Extracto
                    </Button>
                    <Button 
                        onClick={onConnectBank}
                        className="h-14 px-8 rounded-2xl bg-[#C448FA] text-white flex items-center gap-2 hover:scale-105 transition-all shadow-lg active:scale-95 font-black uppercase italic text-[10px] tracking-widest"
                    >
                        <Zap size={18} /> Conectar Banco
                    </Button>
                </div>
            </div>
        </div>
    );
}
