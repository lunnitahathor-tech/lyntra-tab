"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
    MessageSquare, Users, Hash, FileText, Search, Send,
    AtSign, MoreVertical, Paperclip, Briefcase, Plus,
    BrainCircuit, Banknote, GitBranch, ShieldAlert, Building2,
    AlertTriangle, TrendingUp, Layers, ChevronRight,
    RefreshCw, Loader2, Pin, Layout, Check, Wifi, WifiOff
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { useChatData } from "@/hooks/useChatData";
import type {
    LyntraConversation, LyntraMessage, EntityType,
    isAIMessage as IsAIMsg, isSystemMessage as IsSystemMsg
} from "@/types/chat";
import { isAIMessage, isSystemMessage, ENTITY_TYPE_LABELS } from "@/types/chat";

// ── ENTITY ICONS ─────────────────────────────────────────────
const ENTITY_ICONS: Record<EntityType, React.ReactNode> = {
    invoice:      <FileText size={16} />,
    kanban_task:  <Layers size={16} />,
    document:     <FileText size={16} />,
    company:      <Building2 size={16} />,
    incident:     <AlertTriangle size={16} />,
    bank_account: <Banknote size={16} />,
    forecast:     <TrendingUp size={16} />,
    workflow:     <GitBranch size={16} />,
    contract:     <FileText size={16} />,
    expense:      <Banknote size={16} />,
    risk:         <ShieldAlert size={16} />,
};

// ── COMPONENT ────────────────────────────────────────────────
export default function InternalChatPage() {
    const searchParams     = useSearchParams();
    const router           = useRouter();
    const [companyId]      = useState<string | null>(
        typeof window !== "undefined"
            ? new URLSearchParams(window.location.search).get("companyId")
            : null
    );
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery]     = useState("");
    const [input, setInput]                 = useState("");
    const scrollRef                         = useRef<HTMLDivElement>(null);

    // Obtener userId desde el contexto de sesión
    useEffect(() => {
        fetch("/api/user/me").then(r => r.json()).then(d => {
            if (d?.data?.id) setCurrentUserId(d.data.id);
        }).catch(() => {});
    }, []);

    const { 
        conversations,
        messages,
        selectedId,
        loadingConvs,
        loadingMsgs,
        sending,
        errorConvs,
        totalUnread,
        unreadByConv,
        selectConversation,
        sendMessage,
        markRead,
        refreshConversations,
    } = useChatData({ companyId, userId: currentUserId });

    // Auto-seleccionar desde URL param
    useEffect(() => {
        const urlConvId = searchParams.get("conversationId");
        if (urlConvId && urlConvId !== selectedId) {
            selectConversation(urlConvId);
        }
    }, [searchParams, selectedId, selectConversation]);

    // Scroll al último mensaje
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    // Marcar como leído al abrir conversación
    useEffect(() => {
        if (selectedId && messages.length > 0) {
            const last = messages[messages.length - 1];
            markRead(selectedId, last.id);
        }
    }, [selectedId, messages, markRead]);

    const selectedConversation = conversations.find(c => c.id === selectedId) ?? null;

    const filteredConversations = conversations.filter(c =>
        c.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.entity_label?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.last_message_preview?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const entityConversations  = filteredConversations.filter(c => c.conversation_type === "entity");
    const channelConversations = filteredConversations.filter(c => c.conversation_type === "channel");
    const directConversations  = filteredConversations.filter(c => c.conversation_type === "direct");

    const handleSend = useCallback(async () => {
        if (!input.trim() || !selectedId) return;
        const body = input.trim();
        setInput("");
        try {
            await sendMessage({
                conversation_id: selectedId,
                body,
                message_type:    "text",
                author_type:     "human",
            });
        } catch {
            toast.error("Error al enviar el mensaje");
            setInput(body); // Restaurar input si falla
        }
    }, [input, selectedId, sendMessage]);

    const handleSelectConversation = (conv: LyntraConversation) => {
        selectConversation(conv.id);
        router.replace(`/operativa/chat?conversationId=${conv.id}`, { scroll: false });
    };

    // Estado de conexión
    const isOnline = !errorConvs;

    return (
        <EnterprisePageTemplate
            title="Centro de Comunicaciones"
            description="Mensajería interna contextual vinculada a objetos de negocio y workflows operativos."
            fullWidth
            noPadding
            headerActions={
                <div className="flex items-center gap-3">
                    {/* Indicador de conexión */}
                    <div className={cn(
                        "flex items-center gap-2 px-3 py-1.5 rounded-full border text-[8px] font-black uppercase tracking-widest",
                        isOnline
                            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500"
                            : "bg-red-500/10 border-red-500/20 text-red-500"
                    )}>
                        {isOnline ? <Wifi size={10} /> : <WifiOff size={10} />}
                        {isOnline ? "Conectado" : "Sin conexión"}
                    </div>
                    {totalUnread > 0 && (
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#BC13FE]/10 border border-[#BC13FE]/20">
                            <div className="w-1.5 h-1.5 rounded-full bg-[#BC13FE] animate-pulse" />
                            <span className="text-[9px] font-black text-[#BC13FE] uppercase tracking-widest">
                                {totalUnread} sin leer
                            </span>
                        </div>
                    )}
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 rounded-xl border border-slate-200 dark:border-white/10 text-slate-400 hover:text-[#BC13FE] transition-colors"
                        onClick={refreshConversations}
                        disabled={loadingConvs}
                    >
                        <RefreshCw size={15} className={loadingConvs ? "animate-spin" : ""} />
                    </Button>
                </div>
            }
            breadcrumb={["Operativa", "Comunicaciones Internas"]}
        >
            <div className="flex h-[calc(100vh-11rem)] w-full overflow-hidden border border-slate-200 dark:border-white/5 rounded-[2.5rem] bg-white dark:bg-[#080808] shadow-2xl">

                {/* ── SIDEBAR ── */}
                <aside className="w-80 flex flex-col border-r border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.01] shrink-0">
                    <div className="p-6 border-b border-slate-100 dark:border-white/5 space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                                Conversaciones
                                {loadingConvs && <Loader2 size={10} className="inline ml-2 animate-spin opacity-50" />}
                            </h3>
                            <Button
                                size="icon"
                                variant="ghost"
                                className="h-8 w-8 rounded-lg hover:bg-[#BC13FE]/10 hover:text-[#BC13FE] text-slate-400"
                                title="Nueva conversación"
                            >
                                <Plus size={14} />
                            </Button>
                        </div>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
                            <input
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                placeholder="Buscar conversación..."
                                className="w-full bg-white dark:bg-black/40 border border-slate-200 dark:border-white/5 rounded-xl py-2.5 pl-9 pr-4 text-[11px] text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#BC13FE]/20 transition-all"
                            />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1">
                        {errorConvs && (
                            <div className="mx-2 my-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-[9px] text-red-500 font-black uppercase tracking-widest text-center">
                                Error cargando conversaciones
                            </div>
                        )}

                        {!loadingConvs && conversations.length === 0 && !errorConvs && (
                            <div className="py-12 text-center space-y-2">
                                <MessageSquare size={28} className="mx-auto text-slate-300 dark:text-white/10" />
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                                    Sin conversaciones activas
                                </p>
                            </div>
                        )}

                        {entityConversations.length > 0 && (
                            <>
                                <SectionLabel icon={<Briefcase size={11} />} label="Objetos Operativos" />
                                {entityConversations.map(c => (
                                    <ConversationItem
                                        key={c.id}
                                        conv={c}
                                        active={selectedId === c.id}
                                        unreadCount={unreadByConv[c.id] ?? c.unread_count ?? 0}
                                        onClick={handleSelectConversation}
                                    />
                                ))}
                            </>
                        )}
                        {channelConversations.length > 0 && (
                            <>
                                <SectionLabel icon={<Hash size={11} />} label="Canales" className="mt-4" />
                                {channelConversations.map(c => (
                                    <ConversationItem
                                        key={c.id}
                                        conv={c}
                                        active={selectedId === c.id}
                                        unreadCount={unreadByConv[c.id] ?? c.unread_count ?? 0}
                                        onClick={handleSelectConversation}
                                    />
                                ))}
                            </>
                        )}
                        {directConversations.length > 0 && (
                            <>
                                <SectionLabel icon={<Users size={11} />} label="Directos" className="mt-4" />
                                {directConversations.map(c => (
                                    <ConversationItem
                                        key={c.id}
                                        conv={c}
                                        active={selectedId === c.id}
                                        unreadCount={unreadByConv[c.id] ?? c.unread_count ?? 0}
                                        onClick={handleSelectConversation}
                                    />
                                ))}
                            </>
                        )}
                    </div>

                    <div className="p-4 border-t border-slate-100 dark:border-white/5">
                        <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5">
                            <Layout size={13} className="text-[#BC13FE]" />
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">
                                Lyntra OS · Chat Operativo
                            </span>
                        </div>
                    </div>
                </aside>

                {/* ── ÁREA PRINCIPAL ── */}
                <main className="flex-1 flex flex-col bg-white dark:bg-[#030303] min-w-0">
                    {selectedConversation ? (
                        <>
                            {/* Header conversación */}
                            <div className="px-8 py-5 border-b border-slate-200 dark:border-white/5 flex items-center justify-between shrink-0 bg-white/80 dark:bg-transparent backdrop-blur-sm">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-[#BC13FE]/10 flex items-center justify-center text-[#BC13FE] border border-[#BC13FE]/20 shrink-0">
                                        {selectedConversation.entity_type
                                            ? ENTITY_ICONS[selectedConversation.entity_type]
                                            : <Hash size={18} />
                                        }
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight truncate">
                                                {selectedConversation.title || selectedConversation.entity_label}
                                            </h2>
                                            {selectedConversation.entity_type && (
                                                <span className="px-2 py-0.5 rounded-md bg-[#BC13FE]/10 border border-[#BC13FE]/20 text-[#BC13FE] text-[8px] font-black uppercase tracking-widest shrink-0">
                                                    {ENTITY_TYPE_LABELS[selectedConversation.entity_type]}
                                                </span>
                                            )}
                                            {selectedConversation.is_resolved && (
                                                <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[8px] font-black uppercase tracking-widest flex items-center gap-1 shrink-0">
                                                    <Check size={9} /> Resuelto
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mt-0.5">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                            Activo
                                            {selectedConversation.entity_id && ` · Ref: ${selectedConversation.entity_id}`}
                                            {selectedConversation.participants && ` · ${selectedConversation.participants.length} participantes`}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-2 shrink-0">
                                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-400 hover:text-[#BC13FE]"><Pin size={15} /></Button>
                                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-400 hover:text-[#BC13FE]"><Users size={15} /></Button>
                                    <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-400 hover:text-[#BC13FE]"><MoreVertical size={15} /></Button>
                                </div>
                            </div>

                            {/* Mensajes */}
                            <div
                                ref={scrollRef}
                                className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar bg-slate-50/20 dark:bg-transparent"
                            >
                                {loadingMsgs ? (
                                    <div className="flex items-center justify-center h-full">
                                        <div className="flex flex-col items-center gap-3">
                                            <Loader2 size={28} className="animate-spin text-[#BC13FE]" />
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Cargando mensajes...</p>
                                        </div>
                                    </div>
                                ) : messages.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-full gap-4 opacity-50">
                                        <MessageSquare size={40} className="text-slate-300 dark:text-white/10" />
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                            Sé el primero en escribir en esta conversación
                                        </p>
                                    </div>
                                ) : (
                                    messages.map((msg, idx) => (
                                        <MessageBubble
                                            key={msg.id}
                                            message={msg}
                                            isSelf={msg.sender_id === currentUserId}
                                            isFirstOfGroup={
                                                idx === 0 ||
                                                messages[idx - 1].sender_id !== msg.sender_id ||
                                                messages[idx - 1].author_type !== msg.author_type
                                            }
                                        />
                                    ))
                                )}
                            </div>

                            {/* Input */}
                            {!selectedConversation.is_archived && (
                                <div className="p-6 border-t border-slate-200 dark:border-white/10 bg-white dark:bg-transparent shrink-0">
                                    <div className="flex items-end gap-4 bg-slate-100 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 rounded-[2rem] p-4 focus-within:ring-2 focus-within:ring-[#BC13FE]/20 transition-all">
                                        <div className="flex flex-col gap-2 shrink-0">
                                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-400 hover:text-[#BC13FE] hover:bg-[#BC13FE]/10">
                                                <Paperclip size={16} />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-slate-400 hover:text-[#BC13FE] hover:bg-[#BC13FE]/10">
                                                <AtSign size={16} />
                                            </Button>
                                        </div>
                                        <textarea
                                            value={input}
                                            onChange={e => setInput(e.target.value)}
                                            onKeyDown={e => {
                                                if (e.key === "Enter" && !e.shiftKey) {
                                                    e.preventDefault();
                                                    handleSend();
                                                }
                                            }}
                                            placeholder={
                                                selectedConversation.entity_type
                                                    ? `Mensaje sobre ${selectedConversation.entity_label || ENTITY_TYPE_LABELS[selectedConversation.entity_type]}...`
                                                    : "Escribe un mensaje operativo... (Enter para enviar)"
                                            }
                                            className="flex-1 bg-transparent text-[13px] text-slate-800 dark:text-white placeholder:text-slate-400 focus:outline-none resize-none h-16 leading-relaxed font-medium"
                                        />
                                        <Button
                                            disabled={!input.trim() || sending}
                                            onClick={handleSend}
                                            className="h-11 w-11 rounded-2xl bg-[#BC13FE] hover:bg-[#A311DB] text-white shadow-lg shadow-[#BC13FE]/20 active:scale-95 transition-all shrink-0 p-0 disabled:opacity-30"
                                        >
                                            {sending
                                                ? <Loader2 size={16} className="animate-spin" />
                                                : <Send size={16} />
                                            }
                                        </Button>
                                    </div>
                                    <p className="text-[8px] text-slate-400 dark:text-white/20 font-black uppercase tracking-widest mt-3 text-center">
                                        Trazabilidad activa · Mensajes vinculados al objeto operativo y auditables
                                    </p>
                                </div>
                            )}
                        </>
                    ) : (
                        <EmptyState loading={loadingConvs} />
                    )}
                </main>

                {/* ── PANEL CONTEXTUAL DERECHO ── */}
                {selectedConversation?.entity_type && (
                    <aside className="w-72 flex flex-col border-l border-slate-200 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.01] shrink-0 overflow-y-auto custom-scrollbar">
                        <div className="p-6 border-b border-slate-100 dark:border-white/5">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                                Objeto Vinculado
                            </h3>
                        </div>
                        <div className="p-6 space-y-6">
                            {/* Resumen */}
                            <div className="p-5 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-[#BC13FE]/10 flex items-center justify-center text-[#BC13FE] border border-[#BC13FE]/20">
                                        {ENTITY_ICONS[selectedConversation.entity_type]}
                                    </div>
                                    <div>
                                        <p className="text-[8px] font-black uppercase text-[#BC13FE] mb-0.5">
                                            {ENTITY_TYPE_LABELS[selectedConversation.entity_type]}
                                        </p>
                                        <p className="text-[11px] font-black text-slate-800 dark:text-white uppercase tracking-tight leading-tight">
                                            {selectedConversation.entity_label}
                                        </p>
                                    </div>
                                </div>
                                <div className="space-y-1.5 pt-3 border-t border-slate-100 dark:border-white/5">
                                    <MetaRow label="Referencia" value={selectedConversation.entity_id || "—"} />
                                    <MetaRow label="Tipo"       value={ENTITY_TYPE_LABELS[selectedConversation.entity_type]} />
                                    <MetaRow
                                        label="Estado"
                                        value={selectedConversation.is_resolved ? "Resuelto" : "Activo"}
                                        highlight={!selectedConversation.is_resolved}
                                    />
                                    <MetaRow
                                        label="Mensajes"
                                        value={String(messages.length)}
                                    />
                                </div>
                            </div>

                            {/* Participantes */}
                            {selectedConversation.participants && selectedConversation.participants.length > 0 && (
                                <div className="space-y-3">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 px-1">
                                        Participantes ({selectedConversation.participants.length})
                                    </p>
                                    <div className="space-y-2">
                                        {selectedConversation.participants.slice(0, 5).map(p => (
                                            <div key={p.user_id} className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5">
                                                <div className="w-7 h-7 rounded-full bg-[#BC13FE]/10 flex items-center justify-center text-[#BC13FE] text-[9px] font-black">
                                                    {(p.user?.full_name || "U").charAt(0).toUpperCase()}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-[9px] font-black text-slate-700 dark:text-white truncate uppercase">
                                                        {p.user?.full_name || "Usuario"}
                                                    </p>
                                                    <p className="text-[7px] text-slate-400 uppercase tracking-widest">{p.role}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Acciones */}
                            <div className="space-y-2">
                                <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 px-1">
                                    Acciones rápidas
                                </p>
                                <ActionBtn label="Ver objeto completo" icon={<FileText size={13} />} />
                                <ActionBtn label="Añadir participante"  icon={<Users size={13} />} />
                                <ActionBtn label="Marcar como resuelto" icon={<Check size={13} />} />
                            </div>

                            {/* Trazabilidad */}
                            <div className="p-4 rounded-2xl bg-[#BC13FE]/5 border border-[#BC13FE]/10">
                                <p className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE] mb-2">
                                    Trazabilidad
                                </p>
                                <p className="text-[9px] text-slate-500 font-medium leading-relaxed uppercase">
                                    Todos los mensajes quedan registrados en el historial de auditoría del objeto y son recuperables por referencia.
                                </p>
                            </div>
                        </div>
                    </aside>
                )}
            </div>
        </EnterprisePageTemplate>
    );
}

// ── SUB-COMPONENTES ───────────────────────────────────────────

function SectionLabel({ icon, label, className }: { icon: React.ReactNode; label: string; className?: string }) {
    return (
        <div className={cn("flex items-center gap-2 px-4 py-2 opacity-50", className)}>
            <span className="text-slate-400">{icon}</span>
            <span className="text-[8px] font-black uppercase tracking-widest text-slate-500">{label}</span>
        </div>
    );
}

function ConversationItem({
    conv, active, unreadCount, onClick
}: {
    conv: LyntraConversation;
    active: boolean;
    unreadCount: number;
    onClick: (c: LyntraConversation) => void;
}) {
    const relTime = conv.last_message_at
        ? formatDistanceToNow(new Date(conv.last_message_at), { locale: es, addSuffix: false })
        : "";

    return (
        <div
            onClick={() => onClick(conv)}
            className={cn(
                "group relative flex items-center gap-3.5 p-3.5 rounded-2xl cursor-pointer transition-all duration-200",
                active
                    ? "bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 shadow-md"
                    : "hover:bg-slate-100 dark:hover:bg-white/[0.02] border border-transparent"
            )}
        >
            <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 transition-colors",
                active
                    ? "bg-[#BC13FE]/10 border-[#BC13FE]/20 text-[#BC13FE]"
                    : "bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/5 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-white"
            )}>
                {conv.conversation_type === "entity" && conv.entity_type
                    ? ENTITY_ICONS[conv.entity_type]
                    : conv.conversation_type === "direct"
                        ? <Users size={15} />
                        : <Hash size={15} />
                }
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                    <p className={cn(
                        "text-[10px] font-black uppercase tracking-tight truncate",
                        active ? "text-slate-900 dark:text-white" : "text-slate-600 dark:text-slate-400",
                        unreadCount > 0 && "font-black"
                    )}>
                        {conv.title || conv.entity_label}
                    </p>
                    <span className="text-[7px] font-black text-slate-400 tabular-nums shrink-0">{relTime}</span>
                </div>
                <p className="text-[9px] text-slate-400 dark:text-white/20 font-medium truncate mt-0.5">
                    {conv.last_message_preview || "Sin mensajes"}
                </p>
            </div>
            {unreadCount > 0 && (
                <div className="absolute top-3 right-3 min-w-[18px] h-[18px] px-1.5 rounded-full bg-[#BC13FE] flex items-center justify-center text-[7px] font-black text-white shadow-lg shadow-[#BC13FE]/30 animate-pulse">
                    {unreadCount > 9 ? "9+" : unreadCount}
                </div>
            )}
        </div>
    );
}

function MessageBubble({
    message, isSelf, isFirstOfGroup
}: {
    message: LyntraMessage;
    isSelf: boolean;
    isFirstOfGroup: boolean;
}) {
    const isAI     = isAIMessage(message);
    const isSystem = isSystemMessage(message);

    if (isSystem) {
        return (
            <div className="flex items-center justify-center animate-in fade-in">
                <div className="px-4 py-2 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-[8px] font-black text-slate-400 uppercase tracking-widest">
                    {message.body}
                </div>
            </div>
        );
    }

    return (
        <div className={cn(
            "flex gap-4 max-w-[85%] animate-in fade-in slide-in-from-bottom-3 duration-300",
            isSelf ? "ml-auto flex-row-reverse" : ""
        )}>
            {/* Avatar */}
            {isFirstOfGroup && (
                <div className={cn(
                    "w-10 h-10 rounded-2xl flex items-center justify-center border shrink-0 self-end",
                    isAI
                        ? "bg-[#3B82F6]/10 border-[#3B82F6]/20 text-[#3B82F6]"
                        : isSelf
                            ? "bg-[#BC13FE]/10 border-[#BC13FE]/20 text-[#BC13FE]"
                            : "bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-400"
                )}>
                    {isAI ? <BrainCircuit size={18} /> : <Users size={16} />}
                </div>
            )}
            {!isFirstOfGroup && <div className="w-10 shrink-0" />}

            {/* Burbuja */}
            <div className="space-y-1.5 flex-1 min-w-0">
                {isFirstOfGroup && (
                    <div className={cn("flex items-center gap-2 px-2", isSelf ? "justify-end" : "")}>
                        {isAI ? (
                            <span className="text-[8px] font-black text-[#3B82F6] uppercase tracking-widest flex items-center gap-1">
                                <BrainCircuit size={9} /> Lyntra Brain
                            </span>
                        ) : (
                            <span className="text-[8px] font-black text-slate-500 dark:text-white/20 uppercase tracking-widest">
                                {isSelf ? "Tú" : (message.sender?.full_name || "Usuario")}
                            </span>
                        )}
                        <span className="text-[7px] text-slate-400 tabular-nums opacity-60">
                            {new Date(message.created_at).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                    </div>
                )}
                <div className={cn(
                    "p-4 shadow-sm",
                    // Bordes de burbuja direccionales
                    isAI
                        ? "bg-[#3B82F6]/5 border border-[#3B82F6]/15 rounded-tl-none rounded-tr-[2rem] rounded-bl-[2rem] rounded-br-[2rem]"
                        : isSelf
                            ? "bg-[#BC13FE]/5 border border-[#BC13FE]/15 rounded-tr-none rounded-tl-[2rem] rounded-bl-[2rem] rounded-br-[2rem]"
                            : "bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/5 rounded-tl-none rounded-tr-[2rem] rounded-bl-[2rem] rounded-br-[2rem]"
                )}>
                    <p className="text-[13px] leading-relaxed font-semibold text-slate-800 dark:text-white/95 whitespace-pre-wrap">
                        {message.body}
                    </p>
                    {isAI && message.metadata && typeof message.metadata.confidence === "number" && (
                        <div className="mt-2.5 pt-2.5 border-t border-[#3B82F6]/10 flex items-center gap-2">
                            <BrainCircuit size={9} className="text-[#3B82F6]" />
                            <span className="text-[7px] font-black uppercase tracking-widest text-[#3B82F6]">
                                Lyntra Brain · Confianza {Math.round((message.metadata.confidence as number) * 100)}%
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

function MetaRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
    return (
        <div className="flex items-center justify-between py-1 border-b border-slate-50 dark:border-white/[0.02] last:border-0">
            <span className="text-[8px] font-black text-slate-400 dark:text-white/30 uppercase tracking-widest">{label}</span>
            <span className={cn("text-[9px] font-black uppercase tracking-tight",
                highlight ? "text-amber-500" : "text-slate-700 dark:text-slate-300"
            )}>
                {value}
            </span>
        </div>
    );
}

function ActionBtn({ label, icon }: { label: string; icon: React.ReactNode }) {
    return (
        <Button variant="ghost"
            className="w-full justify-start gap-3 text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-[#BC13FE]/10 hover:text-[#BC13FE] transition-all h-10 px-4">
            <span className="text-slate-400">{icon}</span>
            {label}
            <ChevronRight size={11} className="ml-auto opacity-30" />
        </Button>
    );
}

function EmptyState({ loading }: { loading: boolean }) {
    return (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-12 space-y-6">
            <div className="w-24 h-24 rounded-[2.5rem] bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-300 dark:text-white/10">
                {loading
                    ? <Loader2 size={36} className="animate-spin text-[#BC13FE]" />
                    : <MessageSquare size={40} />
                }
            </div>
            <div className="space-y-2">
                <h3 className="text-base font-black text-slate-900 dark:text-white uppercase tracking-tight">
                    {loading ? "Cargando conversaciones..." : "Selecciona una conversación"}
                </h3>
                {!loading && (
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest max-w-sm leading-relaxed">
                        Los chats vinculados a facturas, tareas y documentos aparecen en el panel izquierdo. Cada conversación queda trazada al objeto de negocio correspondiente.
                    </p>
                )}
            </div>
        </div>
    );
}
