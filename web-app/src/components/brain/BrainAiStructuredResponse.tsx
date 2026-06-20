import { BrainAiStructuredResult, BrainAiRunStatus, CopilotConfidenceScore, ConfidenceRoutingDecision } from '@/lib/brain/contracts';
import { ListChecks, AlertTriangle, FileText, CheckCircle2, ChevronRight, Gavel, FileSearch, Tag, Lightbulb, ShieldAlert, Ban, ShieldCheck, Gauge } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface BrainAiStructuredResponseProps {
    result?: BrainAiStructuredResult;
    status?: BrainAiRunStatus;
    confidence?: CopilotConfidenceScore;
    routing?: ConfidenceRoutingDecision;
    errorMessage?: string;
    className?: string;
    isMobile?: boolean;
}

export function BrainAiStructuredResponse({ result, status, confidence, routing, errorMessage, className, isMobile }: BrainAiStructuredResponseProps) {
    
    // Handle specific failed states first
    if (status === 'FAILED') {
        return (
            <div className={cn("mt-3 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl flex items-start gap-3", className)}>
                <ShieldAlert className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                    <div className="text-[11px] font-black uppercase text-rose-300 mb-1">AI Run Failed</div>
                    <div className="text-[12px] text-slate-700 dark:text-white/60 leading-relaxed italic">{errorMessage || 'Ocurrió un error inesperado procesando esta solicitud inteligente.'}</div>
                </div>
            </div>
        );
    }

    if (status === 'BLOCKED') {
        return (
            <div className={cn("mt-3 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-3", className)}>
                <Ban className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                    <div className="text-[11px] font-black uppercase text-amber-300 mb-1">Interacción Bloqueada</div>
                    <div className="text-[12px] text-slate-700 dark:text-white/60 leading-relaxed">Esta acción ha sido bloqueada por las políticas de gobernanza de Brain IA del tenant.</div>
                </div>
            </div>
        );
    }

    if (!result) {
        return (
            <div className={cn("mt-3 p-4 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl italic text-[12px] text-slate-500 dark:text-white/40", className)}>
                Esperando resultado estructurado...
            </div>
        );
    }

    // Poly-morphic render based on result_type
    const renderContent = () => {
        try {
            switch (result.result_type) {
                case 'summary':
                    return <SummaryCard result={result} />;
                case 'task_list':
                    return <TaskListCard result={result} />;
                case 'risks_list':
                    return <RiskListCard result={result} />;
                case 'decisions_list':
                    return <DecisionsListCard result={result} />;
                default:
                    return <GenericDataCard result={result} />;
            }
        } catch (e) {
            return (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded text-[11px] text-rose-300 italic">
                    Error al renderizar los datos estructurados. El payload podría estar incompleto.
                </div>
            );
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
                "mt-3 bg-gradient-to-br from-white/[0.05] to-transparent border border-slate-300 dark:border-white/10 rounded-xl p-4 w-full shadow-lg overflow-hidden relative",
                routing?.route === 'cautious_answer' && "border-amber-500/30 shadow-amber-500/5",
                routing?.route === 'requires_human_review' && "border-blue-500/30 shadow-blue-500/5",
                className
            )}
        >
            {/* Top accent line */}
            <div className={cn(
                "absolute top-0 left-0 w-full h-[2px] opacity-50",
                routing?.route === 'cautious_answer' ? "bg-amber-500" : 
                routing?.route === 'requires_human_review' ? "bg-blue-500" :
                "bg-gradient-to-r from-[#C448FA] to-purple-400"
            )} />

            {/* Header */}
            <div className="flex items-center justify-between mb-4 border-b border-slate-200 dark:border-white/5 pb-3">
                <div className="flex items-center gap-2">
                    <Lightbulb className={cn("h-4 w-4", routing?.route === 'cautious_answer' ? "text-amber-400" : "text-[#C448FA]")} />
                    <span className="text-[11px] font-black tracking-widest uppercase text-slate-700 dark:text-white/80">{result.title || 'AI Analysis'}</span>
                    
                    {routing?.route === 'cautious_answer' && (
                        <span className="text-[8px] font-black bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded-full uppercase ml-2 animate-pulse">
                            Prudente
                        </span>
                    )}
                </div>
                
                <div className="flex items-center gap-2">
                    {confidence && (
                        <div className={cn(
                            "flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[9px] font-black",
                            confidence.band === 'HIGH' ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" :
                            confidence.band === 'MEDIUM' ? "bg-blue-500/10 text-blue-400 border-blue-500/20" :
                            "bg-amber-500/10 text-amber-400 border-amber-500/20"
                        )}>
                            <Gauge className="h-3 w-3" />
                            {confidence.band} ({(confidence.score * 100).toFixed(0)}%)
                        </div>
                    )}
                    {result.run_id && (
                        <span className="text-[9px] font-mono text-slate-500 dark:text-white/30 bg-slate-100 dark:bg-white/5 px-2 py-0.5 rounded-full border border-slate-200 dark:border-white/5 lowercase">
                            id: {result.run_id.split('-')[0]}
                        </span>
                    )}
                </div>
            </div>

            {routing?.route === 'requires_human_review' && (
                <div className="mb-4 p-3 bg-blue-500/5 border border-blue-500/20 rounded-xl flex items-start gap-3">
                    <ShieldCheck className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                    <div>
                        <div className="text-[10px] font-black text-blue-300 uppercase mb-0.5">Pendiente de Validación Humana</div>
                        <div className="text-[11px] text-slate-700 dark:text-white/50 leading-relaxed italic">Esta recomendación requiere revisión manual antes de ser ejecutada debido a su impacto financiero.</div>
                    </div>
                </div>
            )}

            {/* Content Injection */}
            {renderContent()}

            {/* Suggested Actions if any */}
            {result.actions && result.actions.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-200 dark:border-white/5 flex flex-wrap gap-2">
                    {result.actions.map((act, idx) => (
                        <button
                            key={idx}
                            onClick={() => console.log("Action click:", act)}
                            className={cn(
                                "flex-1 min-w-[120px] text-[10px] font-bold uppercase tracking-widest py-2 px-3 rounded-lg transition-colors border text-center",
                                routing?.route === 'requires_human_review' 
                                    ? "bg-blue-500/10 text-blue-400 border-blue-500/20 cursor-not-allowed"
                                    : "bg-slate-100 dark:bg-white/5 hover:bg-[#C448FA]/20 text-white hover:text-[#C448FA] border-slate-300 dark:border-white/10 hover:border-[#C448FA]/30"
                            )}
                            disabled={routing?.route === 'requires_human_review'}
                        >
                            {act.label || 'Action'}
                        </button>
                    ))}
                </div>
            )}
        </motion.div>
    );
}

function SummaryCard({ result }: { result: BrainAiStructuredResult }) {
    return (
        <div className="space-y-3">
            <div className="text-[13px] text-slate-700 dark:text-white/80 leading-relaxed bg-white dark:bg-black/20 rounded-lg p-3 border border-slate-200 dark:border-white/5">
                {result.summary || 'Resumen no disponible.'}
            </div>
            {result.items && result.items.length > 0 && (
                <ul className="space-y-2 mt-3 list-disc pl-5 text-[12px] text-slate-700 dark:text-white/70">
                    {result.items.map((item, idx) => (
                        <li key={idx} className="marker:text-[#C448FA]">{item?.text || (typeof item === 'string' ? item : 'Item')}</li>
                    ))}
                </ul>
            )}
        </div>
    );
}

function TaskListCard({ result }: { result: BrainAiStructuredResult }) {
    const items = result.items || [];
    if (items.length === 0) return <div className="text-[12px] text-slate-700 dark:text-white/50 italic">No se identificaron tareas.</div>;

    return (
        <div className="space-y-2">
            {result.summary && <div className="text-[12px] text-slate-700 dark:text-white/60 mb-3">{result.summary}</div>}
            {items.map((task, idx) => (
                <div key={idx} className="flex items-start gap-3 p-2.5 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-lg hover:border-blue-500/30 transition-colors">
                    <ListChecks className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                        <div className="text-[12px] text-slate-700 dark:text-white/90 font-medium truncate">{task?.title || task?.text || 'Tarea'}</div>
                        {task?.assignee && <div className="text-[10px] text-blue-300/70 mt-1 uppercase">↳ Reponsable: {task.assignee}</div>}
                    </div>
                </div>
            ))}
        </div>
    );
}

function RiskListCard({ result }: { result: BrainAiStructuredResult }) {
    const items = result.items || [];
    if (items.length === 0) return <div className="text-[12px] text-slate-700 dark:text-white/50 italic">No se identificaron riesgos críticos.</div>;

    return (
        <div className="space-y-2">
            {result.summary && <div className="text-[12px] text-slate-700 dark:text-white/60 mb-3">{result.summary}</div>}
            {items.map((risk, idx) => {
                const isHigh = risk?.severity === 'HIGH' || risk?.severity === 'CRITICAL';
                return (
                    <div key={idx} className={cn(
                        "flex items-start gap-3 p-2.5 border rounded-lg",
                        isHigh ? "bg-red-500/10 border-red-500/30" : "bg-orange-500/5 border-orange-500/20"
                    )}>
                        <AlertTriangle className={cn("h-4 w-4 shrink-0 mt-0.5", isHigh ? "text-red-400" : "text-orange-400")} />
                        <div className="flex-1">
                            <div className={cn("text-[12px] font-bold mb-0.5", isHigh ? "text-red-300" : "text-orange-300")}>
                                {risk?.title || `Riesgo #${idx + 1}`}
                            </div>
                            <div className="text-[11px] text-slate-700 dark:text-white/70 leading-relaxed">{risk?.description || risk?.text || '-'}</div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

function DecisionsListCard({ result }: { result: BrainAiStructuredResult }) {
    const items = result.items || [];
    if (items.length === 0) return <div className="text-[12px] text-slate-700 dark:text-white/50 italic">No se registraron decisiones clave.</div>;

    return (
        <div className="space-y-2">
            {result.summary && <div className="text-[12px] text-slate-700 dark:text-white/60 mb-3">{result.summary}</div>}
            {items.map((decision, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-lg">
                    <Gavel className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="flex-1">
                        <div className="text-[12px] text-emerald-100 font-medium leading-relaxed">{decision?.text || decision?.title}</div>
                        {(decision?.taken_by || decision?.timestamp) && (
                            <div className="text-[9px] text-emerald-500/60 mt-2 font-mono uppercase">
                                {[decision.taken_by, decision.timestamp].filter(Boolean).join(' • ')}
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}

function GenericDataCard({ result }: { result: BrainAiStructuredResult }) {
    return (
        <div className="space-y-3">
            <div className="text-[12px] text-slate-700 dark:text-white/70 italic bg-slate-100 dark:bg-white/5 p-3 rounded-lg border border-slate-300 dark:border-white/10">
                {result.summary || 'Análisis procesado. Revisa el listado a continuación.'}
            </div>
            {result.items && result.items.length > 0 && (
                <div className="space-y-1 mt-2">
                    {result.items.map((item, idx) => (
                        <div key={idx} className="text-[11px] font-mono text-slate-700 dark:text-white/80 p-2 bg-white dark:bg-black/40 border border-slate-200 dark:border-white/5 rounded">
                            {typeof item === 'object' ? JSON.stringify(item) : String(item)}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

