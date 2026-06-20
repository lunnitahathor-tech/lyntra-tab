"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    MessageSquare,
    Send,
    X,
    Paperclip,
    Hash,
    AtSign,
    ChevronDown,
    SmilePlus,
    Reply,
    Loader2,
    Plus,
    Search,
    Clock,
    User,
    Command as CommandIcon,
    Flame,
    Zap,
    Landmark,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCompany } from "@/contexts/CompanyContext";
import { useUser } from "@/contexts/UserContext";
import { supabase } from "@/lib/supabase";
import type { ChatThread, ChatMessage, CommandSearchResult } from "@/types/chat-commands";
import { useToast } from "@/contexts/ToastContext";
import { CommandSearch } from "./CommandSearch";

const playNotificationSound = () => {
    try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
        oscillator.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.1);

        gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.2);
    } catch (e) {
        console.warn("Audio Context not supported", e);
    }
};

export function GlobalChatPanel() {
    const [isOpen, setIsOpen] = useState(false);
    const [threads, setThreads] = useState<ChatThread[]>([]);
    const [activeThread, setActiveThread] = useState<ChatThread | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputValue, setInputValue] = useState("");
    const [sending, setSending] = useState(false);
    const [loadingThreads, setLoadingThreads] = useState(false);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [showThreadsList, setShowThreadsList] = useState(false);
    const [isCommandActive, setIsCommandActive] = useState(false);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const { activeCompanyId } = useCompany();
    const { toast, error, success } = useToast();
    const { user } = useUser();

    // 1. Fetch Threads
    useEffect(() => {
        if (!isOpen || !activeCompanyId) return;
        setLoadingThreads(true);
        fetch(`/api/chat/threads?companyId=${activeCompanyId}`)
            .then((r) => r.json())
            .then((json) => {
                const fetchedThreads = json.data || [];
                setThreads(fetchedThreads);

                // Switch to existing global thread if none selected
                if (!activeThread && fetchedThreads.length > 0) {
                    const global = fetchedThreads.find((t: ChatThread) => t.thread_type === "GLOBAL") || fetchedThreads[0];
                    setActiveThread(global);
                }
            })
            .catch(console.error)
            .finally(() => setLoadingThreads(false));
    }, [isOpen, activeCompanyId]);

    // 2. Fetch Messages & Setup Real-time
    useEffect(() => {
        if (!activeThread?.id) return;

        setLoadingMessages(true);
        fetch(`/api/chat/messages?threadId=${activeThread.id}`)
            .then((r) => r.json())
            .then((json) => {
                setMessages(json.data || []);
                setTimeout(() => scrollToBottom("auto"), 50);
            })
            .catch(console.error)
            .finally(() => setLoadingMessages(false));

        // REAL-TIME SUBSCRIPTION
        const channel = supabase
            .channel(`chat:${activeThread.id}`)
            .on(
                "postgres_changes",
                {
                    event: "INSERT",
                    schema: "public",
                    table: "brain_messages",
                    filter: `thread_id=eq.${activeThread.id}`,
                },
                async (payload: { new: any }) => {
                    const rawMessage = payload.new;
                    const newMessage: ChatMessage = {
                        ...rawMessage,
                        sender_id: rawMessage.sender_user_id
                    };

                    // Fetch sender info if missing
                    if (!newMessage.sender) {
                        const { data: userData } = await supabase
                            .from("eth_users")
                            .select("id, full_name, email")
                            .eq("id", rawMessage.sender_user_id)
                            .single();
                        newMessage.sender = userData as any;
                    }

                    setMessages((prev) => {
                        if (prev.find(m => m.id === newMessage.id)) return prev;
                        return [...prev, newMessage];
                    });

                    if (rawMessage.sender_user_id !== user?.id) {
                        setUnreadCount(prev => prev + 1);
                        playNotificationSound();

                        if (!isOpen) {
                            toast(`Mensaje de ${newMessage.sender?.full_name || "Equipo"}`, 'info');
                        }
                    }

                    setTimeout(() => scrollToBottom("smooth"), 50);
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [activeThread?.id, activeCompanyId, user?.id]);

    // 3. Document Title Notification
    useEffect(() => {
        if (unreadCount === 0) {
            return;
        }

        const originalTitle = document.title;
        const interval = setInterval(() => {
            document.title = document.title.includes("Mensaje")
                ? "Lyntra OS"
                : `(${unreadCount}) 📩 Nuevo Mensaje`;
        }, 1200);

        return () => {
            clearInterval(interval);
            document.title = originalTitle;
        };
    }, [unreadCount]);

    const scrollToBottom = (behavior: "smooth" | "auto" = "smooth") => {
        messagesEndRef.current?.scrollIntoView({ behavior });
    };

    const handleSend = async () => {
        if (!inputValue.trim() || !activeThread || !activeCompanyId || sending) return;

        const body = inputValue.trim();
        setInputValue("");
        setSending(true);

        try {
            const res = await fetch("/api/chat/messages", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    company_id: activeCompanyId,
                    thread_id: activeThread.id,
                    sender_id: user?.id,
                    body,
                }),
            });
            const json = await res.json();
            if (!json.success) throw new Error(json.error);
            // Real-time listener will handle the local update
        } catch (err: any) {
            error("Error al enviar: " + err.message);
            setInputValue(body); // Restore text on failure
        } finally {
            setSending(false);
        }
    };

    const handleCreateThread = async () => {
        if (!activeCompanyId || !user) return;
        try {
            const res = await fetch(`/api/chat/threads?companyId=${activeCompanyId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: "Canal de Equipo",
                    thread_type: "CHANNEL",
                    created_by: user.id,
                }),
            });
            const json = await res.json();
            if (json.success && json.data) {
                setThreads((prev) => [json.data, ...prev]);
                setActiveThread(json.data);
                setShowThreadsList(false);
                success("Canal creado con éxito");
            }
        } catch (err) {
            console.error("Create thread error:", err);
            error("Error al crear el canal");
        }
    };

    const handleCommandSelect = (item: CommandSearchResult) => {
        const typeLabels: Record<string, string> = {
            TASK: "Tarea",
            BANK_ENTRY: "Movimiento",
            DOCUMENT: "Documento"
        };
        const text = `Referencia a ${typeLabels[item.item_type] || "Item"}: ${item.title} (ID: ${item.item_id})`;
        setInputValue(text);
        setIsCommandActive(false);
    };

    const groupedMessages = useMemo(() => {
        const groups: { date: string; messages: ChatMessage[] }[] = [];
        messages.forEach((msg) => {
            const date = new Date(msg.created_at).toLocaleDateString();
            const lastGroup = groups[groups.length - 1];
            if (lastGroup && lastGroup.date === date) {
                lastGroup.messages.push(msg);
            } else {
                groups.push({ date, messages: [msg] });
            }
        });
        return groups;
    }, [messages]);

    const getInitials = (name: string | null | undefined) => {
        if (!name) return "??";
        return name.split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2);
    };

    // 4. Render FAB Always, but restrict panel if no company
    // if (!activeCompanyId) return null; // REMOVED: FAB should be visible always

    return (
        <>
            {/* TRIGGER BUTTON (FAB) */}
            <motion.button
                whileHover={{ scale: 1.05, rotate: 5 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                    setIsOpen(!isOpen);
                    setUnreadCount(0);
                }}
                className={cn(
                    "fixed bottom-8 right-8 z-[100] h-16 w-16 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-2xl group overflow-hidden",
                    isOpen
                        ? "bg-white dark:bg-zinc-900 border border-slate-300 dark:border-white/10 rotate-90"
                        : "bg-gradient-to-br from-[#BC13FE] to-[#0070FF] shadow-sm dark:shadow-[0_0_50px_rgba(188,19,254,0.3)] animate-pulse"
                )}
            >
                <div className="absolute inset-0 bg-slate-200 dark:bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                {isOpen ? (
                    <X className="h-6 w-6 text-slate-800 dark:text-white" />
                ) : (
                    <div className="relative">
                        <MessageSquare className="h-6 w-6 text-slate-800 dark:text-white" />
                        {unreadCount > 0 && (
                            <span className="absolute -top-3 -right-3 h-6 w-6 rounded-full bg-rose-500 border-2 border-white text-[10px] font-black flex items-center justify-center text-white shadow-xl">
                                {unreadCount}
                            </span>
                        )}
                    </div>
                )}
            </motion.button>

            {/* CHAT PANEL */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 40, scale: 0.9, filter: "blur(10px)" }}
                        animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                        exit={{ opacity: 0, y: 40, scale: 0.9, filter: "blur(10px)" }}
                        className="fixed bottom-28 right-8 z-[99] w-[450px] h-[720px] max-h-[85vh] bg-white dark:bg-zinc-950/80 backdrop-blur-3xl border border-slate-200 dark:border-white/5 rounded-[2.5rem] shadow-sm dark:shadow-[0_40px_100px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col"
                    >
                        {/* HEADER - GLASS STYLE */}
                        <div className="h-20 border-b border-slate-200 dark:border-white/5 flex items-center justify-between px-8 bg-white dark:bg-black/20 relative z-20">
                            <div className="flex items-center gap-4">
                                <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-[#BC13FE]/20 to-transparent p-[1px]">
                                    <div className="h-full w-full rounded-xl bg-white dark:bg-black flex items-center justify-center">
                                        <div className="h-2 w-2 rounded-full bg-[#BC13FE] animate-ping" />
                                    </div>
                                </div>
                                <div className="flex flex-col">
                                    <h3 className="text-[12px] font-black text-slate-800 dark:text-white uppercase tracking-[0.3em]">Canales Lyntra</h3>
                                    <button
                                        onClick={() => setShowThreadsList(!showThreadsList)}
                                        className="flex items-center gap-2 group/btn"
                                    >
                                        <span className="text-[9px] font-bold text-[#BC13FE] uppercase tracking-widest">{activeThread?.title || "Sincronizando..."}</span>
                                        <ChevronDown className={cn("h-3 w-3 text-slate-500 dark:text-white/20 group-hover/btn:text-[#BC13FE] transition-all", showThreadsList && "rotate-180")} />
                                    </button>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <button className="p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 transition-all text-slate-500 dark:text-white/30 hover:text-white">
                                    <Search className="h-4 w-4" />
                                </button>
                                <button
                                    onClick={() => handleCreateThread()}
                                    className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 flex items-center justify-center hover:bg-[#BC13FE]/10 hover:border-[#BC13FE]/30 transition-all text-white/40 hover:text-[#BC13FE]"
                                >
                                    <Plus className="h-4 w-4" />
                                </button>
                            </div>
                        </div>

                        {/* THREADS DROPDOWN/SIDEBAR REPLACEMENT */}
                        <AnimatePresence>
                            {showThreadsList && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="bg-white dark:bg-zinc-900/90 border-b border-slate-300 dark:border-white/10 overflow-hidden"
                                >
                                    <div className="p-4 space-y-1">
                                        {loadingThreads ? (
                                            <div className="py-4 flex justify-center"><Loader2 className="h-4 w-4 animate-spin text-slate-500 dark:text-white/20" /></div>
                                        ) : threads.map(t => (
                                            <button
                                                key={t.id}
                                                onClick={() => { setActiveThread(t); setShowThreadsList(false); }}
                                                className={cn(
                                                    "w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all group",
                                                    activeThread?.id === t.id ? "bg-[#BC13FE] text-white shadow-lg shadow-sm dark:shadow-[#BC13FE]/20" : "hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 text-white/40 hover:text-white"
                                                )}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <Hash className={cn("h-4 w-4", activeThread?.id === t.id ? "text-white" : "text-slate-500 dark:text-white/20 group-hover:text-[#BC13FE]")} />
                                                    <span className="text-[10px] font-black uppercase tracking-widest">{t.title}</span>
                                                </div>
                                                {t.unread_mentions ? (
                                                    <div className="h-2 w-2 rounded-full bg-rose-500 shadow-glow-rose" />
                                                ) : <span className="text-[8px] opacity-30 font-bold uppercase">{t.thread_type}</span>}
                                            </button>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* MESSAGES VIEW */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-8 space-y-8 relative">
                            {!activeCompanyId ? (
                                <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                                    <div className="h-20 w-20 rounded-[2rem] bg-white dark:bg-zinc-900 border border-slate-200 dark:border-white/5 flex items-center justify-center shadow-2xl">
                                        <Landmark className="h-8 w-8 text-slate-500" />
                                    </div>
                                    <div className="space-y-2">
                                        <h4 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-[0.4em]">Contexto Requerido</h4>
                                        <p className="text-[9px] text-slate-500 dark:text-white/20 font-bold uppercase tracking-widest leading-relaxed max-w-[200px]">
                                            Selecciona una empresa para iniciar la comunicación segura.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    {/* Watermark Background */}
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.02]">
                                <Flame className="h-64 w-64 text-slate-800 dark:text-white" />
                            </div>

                            {loadingMessages ? (
                                <div className="h-full flex flex-col items-center justify-center space-y-4">
                                    <Loader2 className="h-8 w-8 animate-spin text-[#BC13FE]" />
                                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-white/20">Encriptando comunicación...</p>
                                </div>
                            ) : messages.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in zoom-in duration-1000">
                                    <div className="h-20 w-20 rounded-[2rem] bg-white dark:bg-zinc-900 border border-slate-200 dark:border-white/5 flex items-center justify-center shadow-2xl">
                                        <Zap className="h-8 w-8 text-[#BC13FE]/40" />
                                    </div>
                                    <div className="space-y-2">
                                        <h4 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-[0.4em]">Canal Seguro</h4>
                                        <p className="text-[9px] text-slate-500 dark:text-white/20 font-bold uppercase tracking-widest leading-relaxed max-w-[200px]">
                                            Este canal está aislado por SRE. Los mensajes se borran tras auditoría.
                                        </p>
                                    </div>
                                </div>
                            ) : groupedMessages.map((group, gIdx) => (
                                <div key={group.date} className="space-y-6">
                                    <div className="flex items-center gap-4">
                                        <div className="h-[1px] flex-1 bg-slate-100 dark:bg-white/5" />
                                        <span className="text-[8px] font-black text-slate-500 dark:text-white/10 uppercase tracking-[0.3em]">{group.date}</span>
                                        <div className="h-[1px] flex-1 bg-slate-100 dark:bg-white/5" />
                                    </div>

                                    {group.messages.map((msg, mIdx) => {
                                        const isMe = msg.sender_id === user?.id;
                                        const showAvatar = mIdx === 0 || group.messages[mIdx - 1].sender_id !== msg.sender_id;
                                        
                                        const userColor = isMe ? (user?.accent_color || "#BC13FE") : "#BC13FE";

                                        return (
                                            <motion.div
                                                initial={{ opacity: 0, x: isMe ? 20 : -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                key={msg.id}
                                                className={cn(
                                                    "flex gap-4 group/msg",
                                                    isMe ? "flex-row-reverse" : "flex-row"
                                                )}
                                            >
                                                {/* AVATAR */}
                                                <div className="w-10 flex flex-col items-center shrink-0">
                                                    {showAvatar ? (
                                                        <div 
                                                            className={cn(
                                                                "h-10 w-10 rounded-[1rem] flex items-center justify-center text-[10px] font-black transition-all duration-500 shadow-xl overflow-hidden",
                                                                isMe ? "text-white" : "bg-white dark:bg-zinc-800 text-white shadow-black/50"
                                                            )}
                                                            style={isMe ? { backgroundColor: userColor } : {}}
                                                        >
                                                            {isMe && user?.avatar_id ? (
                                                                <img src={user.avatar_id} alt="Me" className="h-full w-full object-cover" />
                                                            ) : (
                                                                getInitials(msg.sender?.full_name)
                                                            )}
                                                        </div>
                                                    ) : <div className="h-full w-[2px] bg-slate-100 dark:bg-white/5 rounded-full" />}
                                                </div>

                                                {/* MESSAGE BUBBLE */}
                                                <div className={cn(
                                                    "max-w-[75%] space-y-1.5",
                                                    isMe ? "items-end" : "items-start"
                                                )}>
                                                    <div className={cn(
                                                        "px-5 py-4 rounded-[1.8rem] relative group-hover/msg:shadow-2xl transition-all duration-500",
                                                        isMe
                                                            ? "border text-white rounded-tr-none"
                                                            : "bg-white dark:bg-zinc-900 border border-slate-200 dark:border-white/5 text-white/80 rounded-tl-none"
                                                    )}
                                                    style={isMe ? { 
                                                        backgroundColor: `${userColor}15`, 
                                                        borderColor: `${userColor}40` 
                                                    } : {}}
                                                >
                                                        {showAvatar && !isMe && (
                                                            <p className="text-[8px] font-black text-[#BC13FE] uppercase tracking-[0.2em] mb-2">{msg.sender?.full_name}</p>
                                                        )}
                                                        <p className="text-[13px] leading-relaxed tracking-wide font-medium whitespace-pre-wrap">{msg.body}</p>

                                                        <div className={cn(
                                                            "absolute bottom-2 opacity-0 group-hover/msg:opacity-100 transition-opacity flex items-center gap-3",
                                                            isMe ? "right-full mr-4 flex-row-reverse" : "left-full ml-4"
                                                        )}>
                                                            <button className="p-2 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:bg-white/10 transition-all">
                                                                <Reply className="h-3 w-3 text-slate-500 dark:text-white/40" />
                                                            </button>
                                                            <button className="p-2 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:bg-white/10 transition-all">
                                                                <SmilePlus className="h-3 w-3 text-slate-500 dark:text-white/40" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <div className={cn(
                                                        "flex items-center gap-2 px-2",
                                                        isMe ? "justify-end" : "justify-start"
                                                    )}>
                                                        <Clock className="h-2.5 w-2.5 text-slate-500 dark:text-white/10" />
                                                        <span className="text-[8px] font-bold text-slate-500 dark:text-white/10 tracking-widest">
                                                            {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            ))}
                            <div ref={messagesEndRef} className="h-4" />
                                </>
                            )}
                        </div>

                        {/* INPUT AREA */}
                        <div className="p-6 bg-white dark:bg-black/40 border-t border-slate-200 dark:border-white/5 z-20">
                            <div className="bg-white dark:bg-zinc-900/50 border border-slate-300 dark:border-white/10 shadow-inner rounded-[2.5rem] p-2 focus-within:border-[#BC13FE]/40 focus-within:ring-4 focus-within:ring-[#BC13FE]/10 transition-all duration-500">
                                <div className="flex items-center gap-1 px-4 mb-2">
                                    <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 transition-all group">
                                        <Paperclip className="h-3.5 w-3.5 text-slate-500 dark:text-white/20 group-hover:text-white" />
                                    </button>
                                    <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 transition-all group">
                                        <AtSign className="h-3.5 w-3.5 text-slate-500 dark:text-white/20 group-hover:text-[#BC13FE]" />
                                    </button>
                                    <button
                                        onClick={() => setIsCommandActive(!isCommandActive)}
                                        className={cn(
                                            "p-2 rounded-lg transition-all group",
                                            isCommandActive ? "bg-[#BC13FE]/20 text-[#BC13FE]" : "hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5"
                                        )}
                                    >
                                        <CommandIcon className={cn("h-3.5 w-3.5 transition-colors", isCommandActive ? "text-[#BC13FE]" : "text-slate-500 dark:text-white/20 group-hover:text-emerald-500")} />
                                    </button>
                                    <div className="h-3 w-[1px] bg-slate-100 dark:bg-white/5 mx-2" />
                                    <span className="text-[8px] font-black text-slate-500 dark:text-white/10 uppercase tracking-widest italic">Protocolo E2EE Activo</span>
                                </div>
                                <div className="flex items-center gap-4 px-4 overflow-hidden relative">
                                    <AnimatePresence>
                                        {isCommandActive && (
                                            <CommandSearch
                                                query={inputValue}
                                                active={isCommandActive}
                                                onSelect={handleCommandSelect}
                                            />
                                        )}
                                    </AnimatePresence>

                                    <textarea
                                        rows={1}
                                        value={inputValue}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            setInputValue(val);
                                            // Activar si empieza por / o si ya estaba activo
                                            if (val.startsWith("/")) {
                                                setIsCommandActive(true);
                                            } else if (!val) {
                                                setIsCommandActive(false);
                                            }
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" && !e.shiftKey) {
                                                e.preventDefault();
                                                handleSend();
                                            }
                                            if (e.key === "Escape") {
                                                setIsCommandActive(false);
                                            }
                                        }}
                                        placeholder="Escribe un mensaje seguro..."
                                        className="flex-1 bg-transparent border-none text-[13px] text-white py-3 placeholder:text-slate-500 dark:text-white/10 focus:ring-0 resize-none max-h-32 custom-scrollbar"
                                    />
                                    <motion.button
                                        whileHover={{ scale: 1.1, x: 2 }}
                                        whileTap={{ scale: 0.9 }}
                                        onClick={handleSend}
                                        disabled={!inputValue.trim() || sending}
                                        className={cn(
                                            "h-12 w-12 rounded-[1.5rem] flex items-center justify-center transition-all duration-500 shadow-xl",
                                            inputValue.trim()
                                                ? "bg-gradient-to-tr from-[#BC13FE] to-[#0070FF] text-white shadow-sm dark:shadow-[#BC13FE]/30"
                                                : "bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/10"
                                        )}
                                    >
                                        {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                                    </motion.button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
