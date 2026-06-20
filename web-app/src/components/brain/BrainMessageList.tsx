"use client";

import React, { useRef, useEffect, useState } from "react";
import { Hash, Zap, Sparkles, Send, Paperclip, Smile, Loader2, MessageSquare, AlertCircle, FileText, ShieldAlert, Briefcase, HelpCircle, X, Download, ServerCrash, CheckCircle2, CheckSquare, Gavel, MessageSquarePlus, Tag, FileSearch, Camera } from "lucide-react";
import { cn } from "@/lib/utils";
import { useBrainMessages, useBrainTyping, useUploadBrainAttachment, useBrainThreadAttachments, useBrainDeliveries, useBrainSnapshots } from "@/hooks/use-brain";
import { BrainMessage } from "@/lib/brain/contracts";
import { sendBrainMessage } from "@/lib/brain/api";
import { createClient } from "@/lib/supabase/client";
import { BRAIN_COMMANDS, parseBrainCommand, dispatchBrainCommand } from "@/lib/brain/commands";
import { BrainSlashCommand } from "@/lib/brain/contracts";

import { BrainAttachmentCard } from "./BrainAttachmentCard";
import { BrainDeliveryBadge } from "./BrainDeliveryBadge";
import { BrainMessageActions } from "./BrainMessageActions";
import { BrainSnapshotCard } from "./BrainSnapshotCard";
import { BrainAiStructuredResponse } from "./BrainAiStructuredResponse";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/contexts/AuthContext";
import { useCompany } from "@/contexts/CompanyContext";


interface MessageListProps {
    selectedThreadId: string | null;
    selectedMessageId?: string | null;
    onMessageSent?: () => void;
}

export function BrainMessageList({ selectedThreadId, selectedMessageId, onMessageSent }: MessageListProps) {
    const { data: messages, loading, error, empty, refetch } = useBrainMessages(selectedThreadId);
    const { data: attachments, refetch: refetchAttachments } = useBrainThreadAttachments(selectedThreadId);
    const { data: deliveries, refetch: refetchDeliveries } = useBrainDeliveries(selectedThreadId);
    const { data: snapshots, refetch: refetchSnapshots } = useBrainSnapshots(selectedThreadId);
    const isMobile = useIsMobile();

    const bottomRef = useRef<HTMLDivElement>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    const [messageText, setMessageText] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [sendError, setSendError] = useState<string | null>(null);
    const [showNewMessageBadge, setShowNewMessageBadge] = useState(false);
    const [prevCount, setPrevCount] = useState(0);

    const { user: activeUser } = useAuth();
    const { activeCompanyId } = useCompany();

    // Command Autocomplete State
    const [showAutocomplete, setShowAutocomplete] = useState(false);
    const [autocompleteIdx, setAutocompleteIdx] = useState(0);
    const [filteredCommands, setFilteredCommands] = useState<BrainSlashCommand[]>([]);

    // Typing Indicators
    const { typingUsers, broadcastTyping } = useBrainTyping(selectedThreadId);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const userRole = activeUser?.is_super_admin ? 'admin' : 'user';
    const userSecurityLevel = (activeUser as any)?.security_level ?? 0;
    const currentUserEmail = activeUser?.email || "";
    const currentAuthorId = activeUser?.id || null;
    const activeScopeCompanyId = activeCompanyId && activeCompanyId !== "all" ? activeCompanyId : null;

    // File Upload State
    const { upload, isUploading: isFileUploading, uploadError } = useUploadBrainAttachment();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const target = e.target as any;
        if (target.files && target.files.length > 0) {
            setSelectedFile(target.files[0]);
        }
    };

    const handleSend = async () => {
        const text = ((messageText as any) || "").trim();
        if ((!text && !selectedFile) || !selectedThreadId || isSending || isFileUploading) return;

        setIsSending(true);
        setSendError(null);
        try {
            if (!currentAuthorId) {
                throw new globalThis.Error("No hay un usuario autenticado para enviar mensajes.");
            }

            if (selectedFile && !activeScopeCompanyId) {
                throw new globalThis.Error("Selecciona una empresa activa antes de adjuntar archivos.");
            }

            const parsed = parseBrainCommand(text);

            if (parsed.isCommand) {
                if (!parsed.isValid) {
                    throw new globalThis.Error(parsed.error || "Comando inválido");
                }
                await dispatchBrainCommand(selectedThreadId, currentAuthorId, parsed);
            } else {
                const newMsg = await sendBrainMessage(selectedThreadId, currentAuthorId, parsed.rawText || "Adjunto archivo");

                if (selectedFile) {
                    await upload(selectedFile, activeScopeCompanyId, selectedThreadId, newMsg.id, currentAuthorId);
                }
            }

            setMessageText("");
            setSelectedFile(null);
            setShowAutocomplete(false);
            broadcastTyping(false);

            refetch();
            refetchAttachments();
            if (onMessageSent) onMessageSent(); // Trigger Thread List update
        } catch (err: any) {
            setSendError(err.message);
        } finally {
            setIsSending(false);
        }
    };

    useEffect(() => {
        const s = scrollRef.current as any;
        if (!s) return;
        const { scrollHeight, scrollTop, clientHeight } = s;
        const isNearBottom = scrollHeight - scrollTop - clientHeight < 150;

        const count = ((messages as any) || []).length;
        if (count > prevCount) {
            if (isNearBottom || isSending) {
                // Autoscroll si está cerca del fondo o si acaba de enviar
                (bottomRef.current as any)?.scrollIntoView({ behavior: "smooth" });
            } else {
                // Mostrar badge si está leyendo arriba
                setShowNewMessageBadge(true);
            }
        } else if (prevCount === 0 && count > 0) {
            // Carga inicial
            (bottomRef.current as any)?.scrollIntoView({ behavior: "auto" });
        }
        setPrevCount(count);
    }, [messages, isSending, prevCount]);

    // Reseteo de contexto al cambiar el thread
    useEffect(() => {
        setPrevCount(0);
        setShowNewMessageBadge(false);
    }, [selectedThreadId]);

    // Navegar al mensaje buscado
    useEffect(() => {
        if (selectedMessageId && !loading && messages?.length > 0) {
            setTimeout(() => {
                const element = document.getElementById(`msg-${selectedMessageId}`);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    element.classList.add('bg-purple-500/20', 'transition-colors', 'duration-1000');
                    setTimeout(() => element.classList.remove('bg-purple-500/20'), 3000);
                }
            }, 100);
        }
    }, [selectedMessageId, loading, messages]);

    const handleScroll = () => {
        const s = scrollRef.current as any;
        if (!s) return;
        const { scrollHeight, scrollTop, clientHeight } = s;
        const isNearBottom = scrollHeight - scrollTop - clientHeight < 150;
        if (isNearBottom && showNewMessageBadge) {
            setShowNewMessageBadge(false);
        }
    };

    if (!selectedThreadId) {
        return (
            <div className="flex-1 flex flex-col h-full bg-white dark:bg-[#000000] items-center justify-center text-center">
                <div className="h-16 w-16 rounded-2xl bg-[#C448FA]/10 flex items-center justify-center border border-[#C448FA]/20 mb-4 shadow-sm dark:shadow-[0_0_20px_rgba(196,72,250,0.1)]">
                    <Zap className="h-8 w-8 text-[#C448FA]/60" />
                </div>
                <h2 className="text-xl font-bold text-slate-700 dark:text-white/80 mb-2">Brain IA</h2>
                <p className="text-xs text-slate-500 dark:text-white/40 max-w-sm">
                    Selecciona un canal, hilo o mensaje directo del panel izquierdo para comenzar a colaborar o consultar al copiloto financiero.
                </p>
            </div>
        );
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const target = e.target as any;
        const val = target.value || "";
        setMessageText(val);

        // Typing Broadcaster
        broadcastTyping(true);
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => broadcastTyping(false), 3000);

        // Slash Commands Trigger
        if (val.startsWith("/")) {
            const query = val.slice(1).toLowerCase();
            const filtered = (((BRAIN_COMMANDS as any) || []) as any).filter((cmd: any) =>
                cmd.name.toLowerCase().includes(query) ||
                cmd.description.toLowerCase().includes(query)
            );
            setFilteredCommands(filtered);
            setShowAutocomplete(true);
            setAutocompleteIdx(0);
        } else {
            setShowAutocomplete(false);
        }
    };

    const applyCommand = (cmd: BrainSlashCommand) => {
        setMessageText(`/${cmd.name} `);
        setShowAutocomplete(false);
    };

    return (
        <div className="flex-1 flex flex-col h-full bg-white dark:bg-[#000000] relative">
            {/* Thread Header - Hidden on mobile if redundant (page.tsx has one) */}
            {!isMobile && (
                <div className="h-14 flex items-center justify-between px-6 border-b border-slate-200 dark:border-white/5 shrink-0 bg-white dark:bg-[#050505]/80 backdrop-blur-md">
                    <div className="flex items-center gap-3">
                        <Hash className="h-4 w-4 text-slate-500 dark:text-white/40" />
                        <h2 className="text-sm font-bold text-slate-700 dark:text-white/90">Thread</h2>
                    </div>
                </div>
            )}

            {/* Messages Area */}
            <div
                ref={scrollRef}
                onScroll={handleScroll}
                className={cn(
                    "flex-1 overflow-y-auto space-y-6 custom-scrollbar relative",
                    isMobile ? "p-4" : "p-6"
                )}
            >
                {loading ? (
                    <div className="flex items-center justify-center h-full">
                        <Loader2 className="h-6 w-6 animate-spin text-[#C448FA]/50" />
                    </div>
                ) : error ? (
                    <div className="p-4 text-xs text-red-400 text-center bg-red-400/10 rounded-lg mx-auto max-w-md">
                        Error cargando mensajes: {(error as any).message}
                    </div>
                ) : empty ? (
                    <div className="flex flex-col items-center justify-center h-full opacity-50">
                        <MessageSquare className="h-8 w-8 text-slate-500 dark:text-white/20 mb-3" />
                        <p className="text-xs text-slate-500 dark:text-white/40 font-mono">No hay mensajes en este hilo aún.</p>
                    </div>
                ) : (
                    ((messages as any) || []).map((msg: any) => {
                        const isAI = msg.message_type === 'AI';
                        const isSystem = msg.message_type === 'SYSTEM';

                        if (isSystem) {
                            return (
                                <div key={msg.id} className="flex justify-center my-4">
                                    <div className="px-3 py-1 bg-slate-100 dark:bg-white/5 rounded-full border border-slate-300 dark:border-white/10 text-[10px] text-slate-500 dark:text-white/40 uppercase tracking-widest font-bold">
                                        {msg.body_plain || 'System Event'}
                                    </div>
                                </div>
                            );
                        }

                        if (isAI) {
                            const structuredResult = msg.metadata?.ai_structured_result;
                            return (
                                <div key={msg.id} className="flex items-start gap-4 max-w-4xl">
                                    <div className="h-8 w-8 shrink-0 flex items-center justify-center rounded-lg bg-[#C448FA]/20 text-[#C448FA] border border-[#C448FA]/30 shadow-sm dark:shadow-[0_0_10px_rgba(196,72,250,0.2)] mt-1">
                                        <Zap className="h-4 w-4" />
                                    </div>
                                    <div className="flex-1 space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[11px] font-bold text-[#C448FA]">Eliza IA</span>
                                            <span className="text-[10px] text-slate-500 dark:text-white/30 font-mono">
                                                {new globalThis.Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                            <span className="text-[8px] uppercase tracking-wider bg-[#C448FA]/10 text-[#C448FA] px-1.5 py-0.5 rounded-sm font-bold border border-[#C448FA]/20">Copilot</span>
                                        </div>
                                        {structuredResult ? (
                                            <BrainAiStructuredResponse 
                                                result={structuredResult} 
                                                status={msg.metadata?.ai_run_status}
                                                errorMessage={msg.metadata?.ai_run_error}
                                                isMobile={isMobile} 
                                            />
                                        ) : (
                                            <div className="text-[13px] text-white/80 leading-relaxed bg-[#C448FA]/5 border border-[#C448FA]/10 rounded-xl rounded-tl-sm p-4 inline-block">
                                                <div dangerouslySetInnerHTML={{ __html: msg.body || msg.body_plain || '' }} />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        }

                        if (msg.message_type === 'SNAPSHOT') {
                            const snapshotId = (msg.metadata as any)?.snapshot_id;
                            const snapshotData = ((snapshots as any) || []).find((s: any) => s.id === snapshotId);

                            return (
                                <div key={msg.id} className="flex justify-center my-6 max-w-2xl mx-auto w-full">
                                    {snapshotData ? (
                                        <BrainSnapshotCard
                                            snapshot={snapshotData}
                                            className="w-full shadow-sm dark:shadow-[0_0_30px_rgba(0,0,0,0.4)]"
                                        />
                                    ) : (
                                        <div className="p-4 border border-dashed border-slate-300 dark:border-white/10 rounded-2xl text-[10px] text-slate-500 dark:text-white/20 font-mono text-center w-full">
                                            Snapshot data unavailable [{snapshotId || 'no-id'}]
                                        </div>
                                    )}
                                </div>
                            );
                        }

                        const msgAttachments = ((attachments as any) || []).filter((a: any) => a.message_id === msg.id);
                        const msgDeliveries = ((deliveries as any) || []).filter((d: any) => (d.payload as any)?.message_id === msg.id || d.source_thread_id === selectedThreadId); // simplistic filter

                        const hasFailures = msgAttachments.some((a: any) => a.status === 'failed') || msgDeliveries.some((d: any) => d.delivery_status === 'FAILED');
                        const canRetry = userRole === 'admin' || (msg.sender_user_id === currentAuthorId);

                        // Panel Central Principal: Mensajes del Thread activo
                        return (
                            <div key={msg.id} id={`msg-${msg.id}`} className="transition-colors duration-1000 rounded-xl p-1 -mx-1">
                                <MessageBubble
                                    author={(msg.sender_user_id as any)?.slice(0, 8) || 'User'}
                                    time={new globalThis.Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    content={msg.body_plain || msg.body}
                                    attachments={msgAttachments}
                                    deliveries={msgDeliveries}
                                    showActions={userSecurityLevel >= (msg.security_level || 0)}
                                    canRetry={canRetry && hasFailures}
                                    isMobile={isMobile}
                                    onRefresh={() => {
                                        refetchAttachments();
                                        refetchDeliveries();
                                    }}
                                />
                            </div>
                        );
                    })
                )}

                {/* Typing Indicator UI */}
                {((typingUsers as any) || []).length > 0 && (
                    <div className="flex items-center gap-2 text-slate-500 dark:text-white/40 text-[11px] font-mono animate-pulse">
                        <div className="h-4 w-4 rounded bg-[#C448FA]/20 flex items-center justify-center shrink-0">
                            <Zap className="h-2 w-2 text-[#C448FA]" />
                        </div>
                        Alguien está escribiendo...
                    </div>
                )}

                <div ref={bottomRef} className="h-4" />
            </div>

            {/* New Message Badge */}
            {showNewMessageBadge && (
                <div className={cn(
                    "absolute left-1/2 -translate-x-1/2 z-10",
                    isMobile ? "bottom-[110px]" : "bottom-[80px]"
                )}>
                    <button
                        onClick={() => (bottomRef.current as any)?.scrollIntoView({ behavior: "smooth" })}
                        className="bg-[#C448FA] text-white text-[11px] font-bold px-4 py-1.5 rounded-full shadow-sm dark:shadow-[0_0_15px_rgba(196,72,250,0.5)] flex items-center gap-2 hover:bg-[#C448FA]/90 transition-colors"
                    >
                        Nuevos mensajes
                        <div className="h-4 w-4 rounded-full bg-white/20 flex items-center justify-center">↓</div>
                    </button>
                </div>
            )}

            {/* Composer Area */}
            {selectedThreadId && (
                <div className={cn(
                    "shrink-0 bg-white dark:bg-[#050505]/50 backdrop-blur-md border-t border-slate-200 dark:border-white/5",
                    isMobile ? "p-3 pb-6" : "p-4"
                )}>
                    {(sendError || uploadError) && (
                        <div className="mb-2 p-2 rounded bg-red-400/10 border border-red-400/20 text-red-400 text-xs flex items-center gap-2">
                            <AlertCircle className="h-3.5 w-3.5" />
                            {sendError || uploadError}
                        </div>
                    )}

                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                    />

                    {/* Autocomplete Dropdown */}
                    {showAutocomplete && ((((filteredCommands as any) || []) as any).length || 0) > 0 && (
                        <div className={cn(
                            "absolute bottom-full left-0 mb-2 bg-white dark:bg-[#101010] border border-slate-300 dark:border-white/10 rounded-xl shadow-2xl overflow-hidden backdrop-blur-md z-20",
                            isMobile ? "w-[calc(100vw-2rem)] mx-4" : "w-72"
                        )}>
                            <div className="px-3 py-2 border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02]">
                                <span className="text-[10px] uppercase tracking-wider text-[#C448FA] font-bold">Comandos Inteligentes</span>
                            </div>
                            <div className="max-h-60 overflow-y-auto p-1 custom-scrollbar">
                                {(filteredCommands as any).map((cmd: any, idx: number) => {
                                    const isSelected = idx === autocompleteIdx;
                                    const IconNode = getCommandIcon(cmd.icon);
                                    return (
                                        <button
                                            key={cmd.id}
                                            onClick={() => applyCommand(cmd)}
                                            onMouseEnter={() => setAutocompleteIdx(idx)}
                                            className={cn(
                                                "w-full text-left flex items-start gap-3 p-2 rounded-lg transition-colors group",
                                                isSelected ? "bg-[#C448FA]/10 border border-[#C448FA]/20" : "hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 border border-transparent"
                                            )}
                                        >
                                            <div className={cn(
                                                "shrink-0 h-6 w-6 rounded flex items-center justify-center transition-colors",
                                                isSelected ? "bg-[#C448FA]/20 text-[#C448FA]" : "bg-slate-100 dark:bg-white/5 text-white/50 group-hover:text-white/80"
                                            )}>
                                                {IconNode}
                                            </div>
                                            <div className="flex-1 space-y-0.5 min-w-0">
                                                <div className="flex items-center gap-1.5">
                                                    <span className={cn(
                                                        "font-mono text-[11px] font-bold",
                                                        isSelected ? "text-white" : "text-slate-700 dark:text-white/80"
                                                    )}>/{cmd.name}</span>
                                                    {cmd.requiresArgs && (
                                                        <span className="text-[9px] px-1 py-0.5 bg-slate-100 dark:bg-white/5 rounded text-slate-500 dark:text-white/40 border border-slate-300 dark:border-white/10">[args]</span>
                                                    )}
                                                </div>
                                                <div className="text-[10px] text-slate-500 dark:text-white/40 truncate leading-snug">
                                                    {cmd.description}
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    <div className="max-w-4xl mx-auto relative rounded-xl border border-slate-300 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02] focus-within:border-[#C448FA]/50 focus-within:bg-white/[0.04] transition-all flex flex-col">

                        {/* Selected File Preview */}
                        {selectedFile && (
                            <div className="flex items-center justify-between p-3 border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] rounded-t-xl">
                                <div className="flex items-center gap-2 overflow-hidden">
                                    <div className="h-8 w-8 rounded bg-[#C448FA]/20 flex items-center justify-center text-[#C448FA] shrink-0 border border-[#C448FA]/30">
                                        <FileText className="h-4 w-4" />
                                    </div>
                                    <div className="flex flex-col min-w-0">
                                        <span className="text-xs text-slate-700 dark:text-white/90 font-medium truncate">{selectedFile.name}</span>
                                        <span className="text-[10px] text-slate-500 dark:text-white/40 font-mono">{(globalThis as any).Number(selectedFile.size / 1024).toFixed(1)} KB</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedFile(null)}
                                    disabled={isSending || isFileUploading}
                                    className="h-6 w-6 rounded hover:bg-slate-200 dark:bg-white/10 flex items-center justify-center text-slate-500 dark:text-white/40 hover:text-white transition-colors"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </div>
                        )}

                        <textarea
                            value={messageText}
                            onChange={handleTextChange}
                            onKeyDown={handleKeyDown}
                            disabled={isSending}
                            placeholder={isMobile ? "Responder..." : "Escribe un mensaje o llama a la IA con '/'..."}
                            className="w-full bg-transparent border-none text-[13px] text-white placeholder:text-slate-500 dark:text-white/30 resize-none p-4 focus:outline-none focus:ring-0 min-h-[50px] max-h-[200px] overflow-hidden disabled:opacity-50"
                            rows={1}
                        />
                        <div className="flex items-center justify-between p-2 border-t border-slate-200 dark:border-white/5">
                            <div className="flex items-center gap-1">
                                <ComposerButton icon={Sparkles} label="Solicitar IA" active />
                                {!isMobile && <div className="h-4 w-[1px] bg-slate-200 dark:bg-white/10 mx-1" />}
                                <button title="Adjuntar archivo" className="h-7 w-7 flex items-center justify-center rounded-md transition-colors text-slate-500 dark:text-white/40 hover:text-slate-700 dark:text-white/80 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5" onClick={() => (fileInputRef.current as any)?.click()}>
                                    <Paperclip className="h-4 w-4" />
                                </button>
                                {!isMobile && <ComposerButton icon={Smile} label="Emoji" />}
                            </div>
                            <button
                                onClick={handleSend}
                                disabled={isSending || isFileUploading || (!((messageText as any) || "").trim() && !selectedFile)}
                                className={cn("h-10 w-10 rounded-xl flex items-center justify-center transition-colors shadow-sm dark:shadow-[0_0_15px_rgba(196,72,250,0.4)]",
                                    (isSending || isFileUploading || (!((messageText as any) || "").trim() && !selectedFile)) ? "bg-slate-200 dark:bg-white/10 text-white/30 shadow-none cursor-not-allowed" : "bg-[#C448FA] hover:bg-[#C448FA]/80"
                                )}
                            >
                                {(isSending || isFileUploading) ? <Loader2 className="h-4 w-4 text-slate-800 dark:text-white animate-spin" /> : <Send className="h-4 w-4 text-slate-800 dark:text-white ml-0.5" />}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function MessageBubble({ author, time, content, attachments = [], deliveries = [], showActions = true, canRetry = false, isMobile = false, onRefresh }: any) {
    const text = content || "";
    const hasFailures = attachments.some((a: any) => a.status === 'failed') || deliveries.some((d: any) => d.delivery_status === 'FAILED');

    return (
        <div className={cn(
            "flex items-start gap-3 group max-w-5xl relative",
            isMobile ? "flex-col" : "flex-row"
        )}>
            <div className="flex flex-row items-center gap-2">
                <div className="h-8 w-8 shrink-0 flex items-center justify-center rounded-lg bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-white font-bold text-[10px] shadow-sm border border-slate-300 dark:border-white/10 font-mono">
                    {author?.substring(0, 2).toUpperCase()}
                </div>
                {isMobile && (
                    <div className="flex flex-col">
                        <span className="text-[11px] font-bold text-slate-700 dark:text-white/90">{author}</span>
                        <span className="text-[10px] text-slate-500 dark:text-white/30 font-mono">{time}</span>
                    </div>
                )}
            </div>

            <div className="flex-1 space-y-1 w-full">
                {!isMobile && (
                    <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-slate-700 dark:text-white/90">{author}</span>
                        <span className="text-[10px] text-slate-500 dark:text-white/30 font-mono">{time}</span>
                    </div>
                )}

                <div className={cn(
                    "text-[13px] text-slate-700 dark:text-white/80 leading-relaxed whitespace-pre-wrap w-full",
                    !isMobile && "max-w-3xl"
                )}>
                    {text}
                </div>

                {/* Attachments Grid */}
                {((attachments as any) || []).length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                        {((attachments as any) || []).map((att: any) => (
                            <BrainAttachmentCard key={att.id} attachment={att} isMobile={isMobile} />
                        ))}
                    </div>
                )}

                {/* Deliveries Row */}
                {((deliveries as any) || []).length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                        {((deliveries as any) || []).map((del: any) => (
                            <BrainDeliveryBadge
                                key={del.id}
                                delivery={del}
                                onRetryComplete={onRefresh}
                            />
                        ))}
                    </div>
                )}

                {/* Contextual Actions (Inline for mobile) */}
                {showActions && (
                    <BrainMessageActions
                        isMobile={isMobile}
                        onCopy={() => {
                            const nav = (globalThis as any).navigator;
                            if (nav && nav.clipboard) {
                                nav.clipboard.writeText(text);
                            }
                        }}
                        showRetry={canRetry}
                        onRetry={onRefresh}
                    />
                )}
            </div>
        </div>
    );
}

function ComposerButton({ icon: Icon, label, active }: any) {
    return (
        <button title={label} className={cn(
            "h-7 w-7 flex items-center justify-center rounded-md transition-colors",
            active ? "text-[#C448FA] hover:bg-[#C448FA]/10" : "text-white/40 hover:text-white/80 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5"
        )}>
            <Icon className="h-4 w-4" />
        </button>
    );
}

function getCommandIcon(iconName: string) {
    switch (iconName) {
        case 'CheckSquare': return <CheckSquare className="h-3 w-3" />;
        case 'Gavel': return <Gavel className="h-3 w-3" />;
        case 'MessageSquarePlus': return <MessageSquarePlus className="h-3 w-3" />;
        case 'Tag': return <Tag className="h-3 w-3" />;
        case 'FileSearch': return <FileSearch className="h-3 w-3" />;
        case 'Camera': return <Camera className="h-3 w-3" />;
        case 'FileText': return <FileText className="h-3 w-3" />;
        case 'ShieldAlert': return <ShieldAlert className="h-3 w-3" />;
        case 'Sparkles': return <Sparkles className="h-3 w-3" />;
        default: return <Zap className="h-3 w-3" />;
    }
}
