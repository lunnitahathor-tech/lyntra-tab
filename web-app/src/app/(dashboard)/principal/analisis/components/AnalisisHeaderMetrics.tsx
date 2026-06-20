"use client";

import React from "react";

interface AnalisisHeaderMetricsProps {
    tab: string;
    dateRange: { from: string; to: string };
}

export function AnalisisHeaderMetrics({ tab, dateRange }: AnalisisHeaderMetricsProps) {
    return (
        <>
            <div className="flex flex-col gap-1">
                <span className="text-[9px] font-black uppercase tracking-widest text-white/40">Confianza IA</span>
                <div className="flex items-center gap-2">
                    <span className="text-2xl font-black italic text-white">99.8%</span>
                </div>
            </div>
            <div className="flex flex-col gap-1">
                <span className="text-[9px] font-black uppercase tracking-widest text-white/40">Estado Sistema</span>
                <div className="flex items-center gap-2">
                    <span className="text-2xl font-black italic text-[#46F08D]">OPERATIVO</span>
                </div>
            </div>
            <div className="flex flex-col gap-1">
                <span className="text-[9px] font-black uppercase tracking-widest text-white/40">Módulos Activos</span>
                <div className="flex items-center gap-2">
                    <span className="text-2xl font-black italic text-white">8</span>
                </div>
            </div>
        </>
    );
}
