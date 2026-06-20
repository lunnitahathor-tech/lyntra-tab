import React, { useState, useEffect } from 'react';
import {
    FileText,
    Settings2,
    Activity,
    ChevronRight,
    AlertCircle,
    Target,
    ShieldAlert
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getOperationalContextSummary } from '@/lib/brain/context-federation';
import { getPendingRecommendations } from '@/lib/brain/recommendations';
import { getSuggestedPlaybooks, startPlaybookRun } from '@/lib/brain/playbook-engine';
import { findSimilarCases } from '@/lib/brain/memory';
import { recordRecommendationFeedback } from '@/lib/brain/learning';
import {
    OperationalContextSummary,
    OperationalRecommendation,
    BrainSuggestedPlaybook,
    BrainPlaybookRun,
    BrainPlaybook,
    BrainSimilarCaseMatch
} from '@/lib/brain/contracts';
import { BrainRecommendationCard } from './BrainRecommendationCard';
import { BrainPlaybookSuggestionCard } from './BrainPlaybookSuggestionCard';
import { BrainPlaybookRunPanel } from './BrainPlaybookRunPanel';
import { BrainCaseMemoryPanel } from './BrainCaseMemoryPanel';
import { BrainFeedbackCard } from './BrainFeedbackCard';
import { useCompany } from '@/contexts/CompanyContext';
import { useAuth } from '@/contexts/AuthContext';

export function BrainActionPanel() {
    const { activeCompanyId } = useCompany();
    const { user } = useAuth();
    const [context, setContext] = useState<OperationalContextSummary | null>(null);
    const [recommendations, setRecommendations] = useState<OperationalRecommendation[]>([]);
    const [playbookSuggestions, setPlaybookSuggestions] = useState<BrainSuggestedPlaybook[]>([]);
    const [similarCases, setSimilarCases] = useState<BrainSimilarCaseMatch[]>([]);
    const [activeRun, setActiveRun] = useState<{ playbook: BrainPlaybook, run: BrainPlaybookRun } | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        void loadData();
    }, [activeCompanyId]);

    async function loadData() {
        if (!activeCompanyId || activeCompanyId === 'all') {
            setContext(null);
            setRecommendations([]);
            setPlaybookSuggestions([]);
            setSimilarCases([]);
            return;
        }

        setLoading(true);
        try {
            // Until a thread/entity is linked, keep context empty rather than inventing one.
            setContext(null);
            const recs = await getPendingRecommendations(activeCompanyId);
            setRecommendations(recs);
            setPlaybookSuggestions([]);
            setSimilarCases([]);
        } catch (e) {
            console.error(e);
            setRecommendations([]);
            setPlaybookSuggestions([]);
            setSimilarCases([]);
        }
        setLoading(false);
    }

    async function handleStartPlaybook(playbook: BrainPlaybook) {
        if (!context || !activeCompanyId || activeCompanyId === 'all' || !user?.id) return;

        const run = await startPlaybookRun({
            companyId: activeCompanyId,
            playbookId: playbook.id,
            entityType: context.entityType || 'unknown',
            entityId: context.entityId || 'unknown',
            userId: user.id,
            contextSnapshot: context
        });

        if (run) {
            setActiveRun({ playbook, run });
        }
    }

    if (activeRun) {
        return (
            <div className="w-[400px] h-full flex flex-col border-l border-slate-200 dark:border-white/5 bg-white dark:bg-black/20 shadow-2xl">
                <div className="p-4 border-b border-slate-200 dark:border-white/5 flex items-center justify-between bg-slate-50 dark:bg-white/[0.02]">
                    <button
                        onClick={() => setActiveRun(null)}
                        className="text-[10px] font-black uppercase text-slate-500 dark:text-white/30 hover:text-white transition-colors flex items-center gap-1"
                    >
                        <ChevronRight className="h-4 w-4 rotate-180" /> PANEL DE ACCIÓN
                    </button>
                    <span className="text-[10px] font-black text-[#C448FA]">RUN #{((activeRun.run.id as any) as any).slice(0, 8)}</span>
                </div>
                <BrainPlaybookRunPanel
                    playbook={activeRun.playbook}
                    run={activeRun.run}
                    onStepComplete={(id) => (globalThis as any).console.log('Step complete', id)}
                />
            </div>
        );
    }

    return (
        <div className="w-[350px] h-full flex flex-col border-l border-slate-200 dark:border-white/5 bg-white dark:bg-[#050505] shrink-0 overflow-y-auto no-scrollbar">
            {/* Header */}
            <div className="h-14 flex items-center px-5 border-b border-slate-200 dark:border-white/5 bg-white/[0.01]">
                <h2 className="text-[10px] font-black uppercase tracking-widest text-[#C448FA]">Contexto Operativo</h2>

            </div>

            <div className="p-5 space-y-6">

                {/* Operational Card (Dynamic) */}
                <div className="space-y-3">
                    <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4 text-slate-700 dark:text-white/50" />
                        <h3 className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-700 dark:text-white/50">Contexto de Negocio</h3>
                    </div>

                    {loading ? (
                        <div className="h-32 bg-slate-100 dark:bg-white/5 animate-pulse rounded-xl" />
                    ) : context ? (
                        <div className="bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-xl p-4 space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-[12px] font-mono text-slate-700 dark:text-white/80">#{context.entityType}:{context.entityId}</span>
                                <span className={cn(
                                    "text-[9px] px-2 py-0.5 rounded-full font-bold uppercase",
                                    context.status === 'active' ? "bg-emerald-500/20 text-emerald-400" : "bg-slate-200 dark:bg-white/10 text-white/40"
                                )}>
                                    {context.status}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-200 dark:border-white/5">
                                {(context.mainMetrics as any[]).map((m, idx) => (
                                    <div key={idx} className="flex flex-col">
                                        <span className="text-[8px] uppercase text-slate-500 dark:text-white/30 font-bold">{m.label}</span>
                                        <span className="text-[12px] font-bold text-slate-700 dark:text-white/90">{m.value}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="flex items-center justify-between text-[10px]">
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-1.5">
                                        <AlertCircle className={cn("h-3 w-3", context.active_risks > 0 ? "text-rose-400" : "text-slate-500 dark:text-white/20")} />
                                        <span className="text-slate-500 dark:text-white/40">{context.active_risks} Riesgos</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <FileText className="h-3 w-3 text-slate-500 dark:text-white/20" />
                                        <span className="text-slate-500 dark:text-white/40">{context.linked_documents} Docs</span>
                                    </div>
                                </div>
                                <a
                                    href={context.navigation_target}
                                    className="text-[#C448FA] hover:text-[#D16BFF] transition-colors font-bold text-[9px] flex items-center gap-1"
                                >
                                    ABRIR <ChevronRight className="h-3 w-3" />
                                </a>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl p-6 text-center italic text-slate-500 dark:text-white/20 text-[11px]">
                            No hay entidad vinculada a este hilo.
                        </div>
                    )}
                </div>

                {/* AI Prescriptions (Learning Loop included in V3.5) */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2">
                        <Target className="h-4 w-4 text-[#C448FA]" />
                        <h3 className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#C448FA]">Prescripciones Brain</h3>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2">
                        {((recommendations as any) as any).length > 0 ? (
                            ((recommendations as any) as any).map((rec: any) => (
                                <div key={rec.id} className="space-y-4 w-full">
                                    <BrainRecommendationCard recommendation={rec} />
                                    <BrainFeedbackCard
                                            title={rec.title}
                                            onFeedback={(f) => recordRecommendationFeedback({
                                            companyId: activeCompanyId as string,
                                            userId: user?.id || '',
                                            recommendationId: rec.id,
                                            feedbackType: f.type,
                                            score: f.score,
                                            notes: f.notes
                                        })}
                                    />
                                </div>
                            ))
                        ) : !loading && (
                            <div className="p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-white/[0.01] text-center italic text-slate-500 dark:text-white/20 text-[10px] w-full">
                                No hay recomendaciones prescriptivas pendientes.
                            </div>
                        )}
                    </div>
                </div>

                {/* Operational Memory (New in V3.5) */}
                <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/5">
                    <BrainCaseMemoryPanel similarCases={similarCases} />
                </div>

                {/* Playbooks & Guided Resolution (New in V3.4) */}
                <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/5">
                    <div className="flex items-center gap-2">
                        <ShieldAlert className="h-4 w-4 text-[#C448FA]" />
                        <h3 className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#C448FA]">Resolución Guiada</h3>
                    </div>

                    <div className="space-y-3">
                        {(playbookSuggestions as any).length > 0 ? (
                            (playbookSuggestions as any).map((sug: any) => (
                                <BrainPlaybookSuggestionCard
                                    key={sug.playbook.id}
                                    suggestion={sug}
                                    onStart={() => void handleStartPlaybook(sug.playbook)}
                                />
                            ))
                        ) : !loading && (
                            <div className="p-4 rounded-xl border border-slate-200 dark:border-white/5 bg-white/[0.01] text-center italic text-slate-500 dark:text-white/20 text-[10px]">
                                No hay playbooks sugeridos mientras este hilo no tenga una entidad real vinculada.
                            </div>
                        )}
                    </div>
                </div>

                {/* AI Suggested Actions (Legacy) */}

                {/* Connected Integrations */}
                <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-white/5">
                    <h3 className="text-[9px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-white/30">Snapshots Activos</h3>
                    <div className="space-y-2">
                        <IntegrationItem name="WhatsApp CFO Group" status="active" />
                        <IntegrationItem name="Notion Archiver" status="inactive" />
                    </div>
                </div>

            </div>
        </div>
    );
}

function SuggestedAction({ icon: Icon, title, desc }: { icon: any, title: string, desc: string }) {
    return (
        <button className="w-full text-left bg-gradient-to-r from-white/[0.02] to-transparent border border-slate-200 dark:border-white/5 hover:border-[#C448FA]/30 rounded-xl p-3 flex group transition-all">
            <div className="h-8 w-8 rounded-lg bg-slate-100 dark:bg-white/5 flex items-center justify-center mr-3 shrink-0 group-hover:bg-[#C448FA]/10 transition-colors">
                <Icon className="h-4 w-4 text-slate-500 dark:text-white/40 group-hover:text-[#C448FA] transition-colors" />
            </div>
            <div className="flex flex-col justify-center">
                <span className="text-[11px] font-bold text-slate-700 dark:text-white/80 group-hover:text-white transition-colors">{title}</span>
                <span className="text-[9px] text-slate-500 dark:text-white/40 mt-0.5">{desc}</span>
            </div>
            <ChevronRight className="h-4 w-4 text-slate-500 dark:text-white/10 ml-auto self-center group-hover:text-[#C448FA] transition-colors" />
        </button>
    );
}

function IntegrationItem({ name, status }: { name: string, status: 'active' | 'inactive' }) {
    const isActive = status === 'active';
    return (
        <div className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 transition-colors cursor-pointer">
            <div className="flex items-center gap-2">
                <div className={cn(
                    "h-2 w-2 rounded-full",
                    isActive ? "bg-green-500 shadow-sm dark:shadow-[0_0_8px_rgba(34,197,94,0.4)]" : "bg-slate-200 dark:bg-white/10"
                )} />
                <span className="text-[11px] font-medium text-slate-700 dark:text-white/70">{name}</span>
            </div>
            <Settings2 className="h-3 w-3 text-slate-500 dark:text-white/20" />
        </div>
    );
}
