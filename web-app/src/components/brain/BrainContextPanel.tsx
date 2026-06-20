"use client";

import React from "react";
import { Info, Users, Paperclip, BellOff, Link2, Loader2, Link as LinkIcon } from "lucide-react";
import { useBrainThreadContext, useBrainFederatedContext } from "@/hooks/use-brain";
import { BrainThreadMember } from "@/lib/brain/contracts";

interface ContextPanelProps {
    selectedThreadId: string | null;
}

export function BrainContextPanel({ selectedThreadId }: ContextPanelProps) {
    const { data, loading, error, empty } = useBrainThreadContext(selectedThreadId);
    
    // In a real scenario, we'd pick the first linked entity to show deep context
    const mainEntity = data?.entities?.[0];
    const { data: federatedData } = useBrainFederatedContext(
        mainEntity?.source_module || 'brain',
        mainEntity?.entity_type || '',
        mainEntity?.entity_id || ''
    );

    if (!selectedThreadId) return null;

    return (
        <div className="w-80 h-full flex flex-col border-l border-slate-200 dark:border-white/5 bg-white dark:bg-[#050505] shrink-0 text-white overflow-y-auto no-scrollbar">
            {/* Header */}
            <div className="h-14 flex items-center justify-between px-4 border-b border-slate-200 dark:border-white/5 shrink-0">
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-700 dark:text-white/90">Context Detail</h2>
                <Info className="h-4 w-4 text-slate-700 dark:text-white/50" />
            </div>

            <div className="p-4 space-y-6">
                {loading ? (
                    <div className="flex items-center justify-center p-6">
                        <Loader2 className="h-5 w-5 animate-spin text-[#C448FA]/50" />
                    </div>
                ) : error ? (
                    <div className="text-center p-4 text-[10px] text-red-400">Error: {error.message}</div>
                ) : empty ? (
                    <div className="text-center p-4 text-[10px] text-slate-500 dark:text-white/30 font-mono">No context data available</div>
                ) : (
                    <>
                        {/* Thread Info / Federated Summary */}
                        <div className="space-y-3">
                            <h3 className="text-lg font-black tracking-tight text-slate-700 dark:text-white/90">
                                {mainEntity ? `${mainEntity.entity_type} Context` : 'Thread Details'}
                            </h3>
                            <p className="text-xs text-slate-700 dark:text-white/60 leading-relaxed font-mono">
                                {federatedData?.metadata?.label || federatedData?.metadata?.description || 'Información de contexto y vínculos empresariales.'}
                            </p>
                            {federatedData && (
                                <div className="p-2 rounded bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10">
                                    <span className="text-[9px] uppercase font-bold text-slate-500 dark:text-white/30">Module Source</span>
                                    <div className="text-[10px] text-amber-400 font-black uppercase tracking-tighter">
                                        {mainEntity?.source_module}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="grid grid-cols-4 gap-2 border-y border-slate-200 dark:border-white/5 py-4">
                            <ActionButton icon={Users} label="Members" />
                            <ActionButton icon={Paperclip} label="Files" />
                            <ActionButton icon={Link2} label="Links" />
                            <ActionButton icon={BellOff} label="Mute" />
                        </div>

                        {/* Members List */}
                        <div className="space-y-3">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/40">
                                Members ({data?.members.length || 0})
                            </h4>
                            <div className="space-y-2">
                                {data?.members.map((member: BrainThreadMember) => (
                                    <MemberRow
                                        key={member.id}
                                        name={member.user_id.substring(0, 8)}
                                        role={member.member_role}
                                        online={true}
                                    />
                                ))}
                                {(!data?.members || data.members.length === 0) && (
                                    <span className="text-[10px] text-slate-500 dark:text-white/30">Ninguno</span>
                                )}
                            </div>
                        </div>

                        {/* Linking Entities */}
                        <div className="space-y-3">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/40">Linked Entities</h4>
                            <div className="space-y-2">
                                {data?.entities.map((entity: any) => (
                                    <div key={entity.id} className="p-3 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 hover:border-white/20 transition-colors cursor-pointer group">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-[10px] font-black text-amber-400 uppercase flex items-center gap-1">
                                                <LinkIcon className="h-3 w-3" />
                                                {entity.entity_type}
                                            </span>
                                            <span className="text-[9px] text-slate-500 dark:text-white/40 font-mono">ID: {entity.entity_id.substring(0, 6)}</span>
                                        </div>
                                        <p className="text-[11px] font-medium text-slate-700 dark:text-white/80 group-hover:text-white transition-colors">
                                            {entity.metadata?.label || 'Referencia de negocio vinculada'}
                                        </p>
                                    </div>
                                ))}
                                {(!data?.entities || data.entities.length === 0) && (
                                    <span className="text-[10px] text-slate-500 dark:text-white/30">Sin vínculos</span>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

function ActionButton({ icon: Icon, label }: { icon: any, label: string }) {
    return (
        <button className="flex flex-col items-center justify-center gap-1.5 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 transition-colors group">
            <Icon className="h-4 w-4 text-slate-500 dark:text-white/40 group-hover:text-slate-700 dark:text-white/80 transition-colors" />
            <span className="text-[9px] font-medium text-slate-500 dark:text-white/40 group-hover:text-slate-700 dark:text-white/80 transition-colors">{label}</span>
        </button>
    );
}

function MemberRow({ name, role, online, color }: { name: string, role: string, online?: boolean, color?: string }) {
    return (
        <div className="flex items-center gap-3 group cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 p-1 rounded-md transition-colors -mx-1 px-1">
            <div className="relative">
                <div className="h-7 w-7 rounded-full bg-slate-200 dark:bg-white/10 flex items-center justify-center text-[10px] font-bold uppercase border border-slate-200 dark:border-white/5" style={{ color: color || "white" }}>
                    {name.charAt(0)}
                </div>
                {online && <div className="absolute bottom-0 right-0 h-2 w-2 rounded-full border border-[#050505] bg-green-500" />}
            </div>
            <div>
                <div className="text-[11px] font-bold text-slate-700 dark:text-white/90" style={{ color: color }}>{name}</div>
                <div className="text-[9px] text-slate-500 dark:text-white/40 font-mono capitalize">{role.toLowerCase()}</div>
            </div>
        </div>
    );
}
