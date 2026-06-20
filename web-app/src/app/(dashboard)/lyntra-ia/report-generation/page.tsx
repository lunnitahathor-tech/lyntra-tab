"use client";

import React from 'react';
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { ExecutiveReportGenerator } from "./_components/ExecutiveReportGenerator";
import { Card } from '@/components/ui/card';
import { Globe, ShieldCheck, Zap, Download } from 'lucide-react';

export default function AIReportGenerationPage() {
    return (
        <EnterprisePageTemplate
            title="Generación de Reportes IA"
            description="Automatización de informes ejecutivos consolidados y snapshots tácticos de tesorería."
            breadcrumb={["AI Assistant", "Reportes"]}
        >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-20">

                {/* Main Generator Area */}
                <div className="lg:col-span-2">
                    <ExecutiveReportGenerator />
                </div>

                {/* Sidebar Info */}
                <div className="space-y-8">
                    <Card className="p-8 bg-white dark:bg-black/40 border-slate-200 dark:border-white/5 backdrop-blur-md rounded-[2.5rem] space-y-6">
                        <div className="flex items-center gap-3">
                            <Globe size={20} className="text-[#00ECFF]" />
                            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest">Formatos Disponibles</h3>
                        </div>
                        <div className="space-y-4">
                            <ReportType
                                title="CFO Summary"
                                desc="KPIs de liquidez, covenants y deuda viva."
                            />
                            <ReportType
                                title="Investment Memo"
                                desc="Rendimiento de cartera AUM y cumplimiento MiFID II."
                            />
                            <ReportType
                                title="Risk Audit"
                                desc="Desglose MtM de derivados y VaR de mercado."
                            />
                        </div>
                    </Card>

                    <Card className="p-8 bg-[#BC13FE]/5 border border-[#BC13FE]/10 rounded-[2.5rem] space-y-4">
                        <div className="flex items-center gap-3 text-[#BC13FE]">
                            <Zap size={18} />
                            <h4 className="text-[10px] font-black uppercase tracking-widest">Envío Automático</h4>
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-white/40 font-bold uppercase leading-relaxed">
                            Configure el envío semanal de estos reportes a WhatsApp o Telegram a través del canal de notificaciones externas.
                        </p>
                    </Card>
                </div>

            </div>
        </EnterprisePageTemplate>
    );
}

function ReportType({ title, desc }: any) {
    return (
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex flex-col gap-1">
            <p className="text-[10px] font-black text-slate-800 dark:text-white uppercase">{title}</p>
            <p className="text-[9px] text-slate-500 dark:text-white/30 font-bold uppercase leading-snug">{desc}</p>
        </div>
    );
}
