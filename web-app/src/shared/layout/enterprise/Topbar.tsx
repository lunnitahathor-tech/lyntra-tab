"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Search, Bell, HelpCircle, LogOut, Settings, Zap, Shield, Building2, Landmark, LayoutGrid, MessageSquare } from "lucide-react";
import { useUser } from "@/contexts/UserContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useCompany } from "@/contexts/CompanyContext";
import { CompanySwitcher } from "@/components/layout/CompanySwitcher";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandGroup, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";
import { useAssistant } from "@/contexts/AssistantContext";

type SearchResult = {
    id: string;
    type: "company" | "bank" | "project" | "module";
    title: string;
    subtitle?: string;
    href: string;
};

export function Topbar() {
    const router = useRouter();
    const { user } = useUser();
    const { activeCompanyId } = useCompany();
    const { openAssistant, personality, setPersonality, avatarId } = useAssistant();
    const [mounted, setMounted] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);
    const [q, setQ] = useState("");
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<SearchResult[]>([]);

    // Notifications State
    const [unreadCount, setUnreadCount] = useState(0);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [chatUnreadCount, setChatUnreadCount] = useState(0);

    const searchInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        // eslint-disable-next-line
        setMounted(true);
    }, []);

    // Notifications Fetching
    useEffect(() => {
        const fetchNotifications = async () => {
            if (!activeCompanyId) return;
            try {
                const res = await fetch(`/api/notifications?companyId=${activeCompanyId}`);
                if (res.ok) {
                    const data = await res.json();
                    setNotifications(data.notifications || []);
                    setUnreadCount(data.unreadCount || 0);
                }
            } catch (e) {
                console.error("Failed to fetch notifications:", e);
            }
        };
        if (mounted) fetchNotifications();
    }, [activeCompanyId, mounted]);

    // Chat Unread Fetching
    useEffect(() => {
        const fetchChatUnread = async () => {
            try {
                const url = new URL("/api/chat/unread-total", window.location.origin);
                const res = await fetch(url.toString(), { cache: "no-store", credentials: "same-origin" });
                if (res.ok) {
                    const data = await res.json();
                    setChatUnreadCount(data.unreadCount || 0);
                }
            } catch (e) {
                console.error("Failed to fetch chat unread count:", e);
            }
        };
        if (mounted) fetchChatUnread();
        const t = setInterval(fetchChatUnread, 60000);
        return () => clearInterval(t);
    }, [mounted]);

    // Cmd + K shortcut
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "k") {
                e.preventDefault();
                setSearchOpen(true);
                searchInputRef.current?.focus();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);

    const runSearch = useCallback(async (query: string) => {
        const s = query.trim();
        if (!s) {
            setResults([]);
            return;
        }
        setLoading(true);
        try {
            const url = new URL("/api/search", window.location.origin);
            url.searchParams.set("q", s);
            if (activeCompanyId) url.searchParams.set("companyId", activeCompanyId);
            const res = await fetch(url.toString());
            const json = await res.json();
            setResults(json?.data || []);
        } catch (e) {
            console.error("Search error:", e);
        } finally {
            setLoading(false);
        }
    }, [activeCompanyId]);

    useEffect(() => {
        if (!searchOpen) return;
        const t = setTimeout(() => runSearch(q), 250);
        return () => clearTimeout(t);
    }, [q, searchOpen, runSearch]);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push("/login");
    };

    if (!mounted) return <header className="h-20 border-b border-border bg-background" />;

    return (
        <header className="h-20 border-b border-border bg-surf/80 flex items-center justify-between px-8 sticky top-0 z-40 backdrop-blur-xl transition-colors duration-500">
            {/* Left: Company Switcher */}
            <div className="flex items-center gap-4">
                <CompanySwitcher />
                <div className="h-6 w-px bg-border mx-2" />
            </div>

            {/* Center: Search Bar */}
            <div className="flex-1 flex justify-center px-4 max-w-2xl">
                <Popover open={searchOpen} onOpenChange={setSearchOpen}>
                    <PopoverTrigger asChild>
                        <div
                            className={cn(
                                "flex w-full max-w-[480px] items-center gap-3 rounded-2xl border border-border cursor-text",
                                "bg-surf-2 px-4 py-2 text-left transition-all duration-300 group",
                                searchOpen ? "bg-surf border-primary/50 ring-4 ring-primary/10" : "hover:border-primary/30"
                            )}
                        >
                            <Search className="h-4 w-4 text-sec group-hover:text-primary group-hover:scale-110 transition-all font-black" />
                            <input
                                ref={searchInputRef}
                                className="flex-1 bg-transparent border-none focus:ring-0 p-0 text-sm font-medium text-prim placeholder:text-sec outline-none"
                                placeholder="Buscar... (Ctrl+K)"
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                            />
                        </div>
                    </PopoverTrigger>
                    <PopoverContent align="center" className="w-[480px] p-0 rounded-3xl border-border bg-surf/95 backdrop-blur-2xl shadow-2xl overflow-hidden border">
                        <Command className="bg-transparent" shouldFilter={false}>
                            <CommandList className="max-h-[380px] no-scrollbar">
                                {loading && (
                                    <div className="p-8 flex flex-col items-center justify-center gap-3">
                                        <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                        <span className="text-xs font-medium text-primary">Buscando...</span>
                                    </div>
                                )}
                                {!loading && results.length === 0 && q.trim() && (
                                    <div className="p-8 text-center">
                                        <p className="text-sm font-medium text-muted-foreground">Sin resultados</p>
                                    </div>
                                )}
                                {results.length > 0 && (
                                    <CommandGroup heading={<span className="text-xs font-medium text-muted-foreground px-2">Resultados</span>}>
                                        {results.map((r) => (
                                            <CommandItem
                                                key={r.id}
                                                onSelect={() => { router.push(r.href); setSearchOpen(false); }}
                                                className="cursor-pointer p-4 rounded-2xl m-2 bg-accent/20 border border-transparent hover:border-primary/20 group transition-all"
                                            >
                                                <div className="mr-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 border border-primary/10">
                                                    {r.type === "company" && <Building2 className="h-4 w-4 text-primary" />}
                                                    {r.type === "bank" && <Landmark className="h-4 w-4 text-primary" />}
                                                    {r.type === "project" && <LayoutGrid className="h-4 w-4 text-primary" />}
                                                </div>
                                                <div className="flex flex-col flex-1">
                                                    <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">{r.title}</span>
                                                    {r.subtitle && <span className="text-xs text-muted-foreground/60">{r.subtitle}</span>}
                                                </div>
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                )}
                                <CommandSeparator className="bg-border" />
                                <CommandGroup heading={<span className="text-xs font-medium text-muted-foreground px-2">Acceso rápido</span>}>
                                    {[
                                        { label: "Dashboard", icon: LayoutGrid, href: "/principal/analisis" },
                                        { label: "Tesorería", icon: Landmark, href: "/tesoreria/bancos" },
                                        { label: "Kanban", icon: LayoutGrid, href: "/operativa/kanban" }
                                    ].map((item) => (
                                        <CommandItem key={item.href} onSelect={() => { router.push(item.href); setSearchOpen(false); }} className="cursor-pointer rounded-2xl p-3 mx-2 hover:bg-accent transition-all">
                                            <item.icon className="mr-3 h-4 w-4 text-muted-foreground" />
                                            <span className="text-sm font-medium text-foreground/80">{item.label}</span>
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </CommandList>
                        </Command>
                    </PopoverContent>
                </Popover>
            </div>

            {/* Right Group: Actions & Profile */}
            <div className="flex items-center gap-6">
                <div className="flex items-center gap-1">
                    <Popover open={notifOpen} onOpenChange={setNotifOpen}>
                        <PopoverTrigger asChild>
                            <button className="p-2.5 rounded-xl hover:bg-surf-2 dark:bg-white/5 transition-all relative group">
                                <Bell className="h-5 w-5 text-sec group-hover:text-primary transition-colors" />
                                {unreadCount > 0 && (
                                    <span className="absolute top-2.5 right-2.5 h-1.5 w-1.5 bg-primary rounded-full ring-2 ring-background" />
                                )}
                            </button>
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-[320px] rounded-3xl border-border bg-surf/95 backdrop-blur-xl shadow-2xl p-0 overflow-hidden border">
                            <div className="p-4 border-b border-border bg-primary/5">
                                <h3 className="text-xs font-semibold uppercase tracking-wide text-mut">Notificaciones</h3>
                            </div>
                            <div className="max-h-[300px] overflow-y-auto no-scrollbar">
                                {notifications.length > 0 ? (
                                    notifications.map((n, i) => (
                                        <div key={i} className="p-5 border-b border-border hover:bg-accent/50 transition-all cursor-pointer last:border-0 group">
                                            {n.title && (
                                                <h4 className="text-[10px] font-black uppercase text-primary mb-1.5 tracking-[0.2em] italic group-hover:translate-x-1 transition-transform">
                                                    {n.title}
                                                </h4>
                                            )}
                                            <p className="text-[13px] font-medium text-foreground leading-snug">
                                                {n.message}
                                            </p>
                                            <div className="flex items-center gap-2 mt-2">
                                                <div className={cn("h-1 w-1 rounded-full", n.unread ? "bg-primary" : "bg-muted-foreground/30")} />
                                                <span className="text-[10px] font-black text-muted-foreground uppercase opacity-60 tracking-widest">
                                                    {n.time}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="py-12 px-4 text-center">
                                        <p className="text-sm font-medium text-muted-foreground/40 italic uppercase tracking-widest">Sin notificaciones</p>
                                    </div>
                                )}
                            </div>
                            {notifications.length > 0 && (
                                <div className="p-4 border-t border-border bg-accent/5">
                                    <Button 
                                        variant="ghost" 
                                        className="w-full text-[10px] font-black uppercase text-primary hover:text-primary hover:bg-primary/5 italic tracking-widest h-10 rounded-xl"
                                        onClick={async () => {
                                            // Optimistic UI update
                                            setUnreadCount(0);
                                            setNotifications(notifications.map(n => ({ ...n, unread: false })));
                                            try {
                                                await fetch(`/api/notifications/read-all`, { method: 'POST', body: JSON.stringify({ companyId: activeCompanyId }) });
                                            } catch (e) {
                                                console.error("Failed to mark all as read", e);
                                            }
                                        }}
                                    >
                                        Marcar todas como leídas
                                    </Button>
                                </div>
                            )}
                        </PopoverContent>
                    </Popover>

                    <button
                        className="p-2.5 rounded-xl hover:bg-surf-2 dark:bg-white/5 transition-all relative group"
                        onClick={() => router.push('/operativa/chat')}
                    >
                        <MessageSquare className="h-5 w-5 text-sec group-hover:text-primary transition-colors" />
                        {chatUnreadCount > 0 && (
                            <span className="absolute top-2.5 right-2.5 h-1.5 w-1.5 bg-rose-500 rounded-full ring-2 ring-background" />
                        )}
                    </button>

                    <button
                        className="p-2.5 rounded-xl hover:bg-surf-2 dark:bg-white/5 transition-all group"
                        onClick={() => openAssistant()}
                    >
                        <HelpCircle className="h-5 w-5 text-sec group-hover:text-primary transition-colors" />
                    </button>
                </div>

                <div className="h-6 w-px bg-border hidden md:block" />

                <ThemeToggle />

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="flex items-center gap-4 group outline-none">
                            <div className="flex flex-col items-end">
                                <span className="text-xs font-semibold text-prim leading-none group-hover:text-primary transition-colors">
                                    {user?.full_name || user?.name || "Cargando..."}
                                </span>
                                <span className="text-[10px] font-medium text-sec mt-0.5">
                                    {user?.role || "Directivo"}
                                </span>
                            </div>
                            <div className="h-10 w-10 rounded-2xl bg-primary/5 border border-border p-[2px] transition-all group-hover:border-primary/50 group-hover:scale-105 active:scale-95 shadow-xl">
                                <Avatar className="h-full w-full rounded-[14px]">
                                    <AvatarImage src={`/avatars/${String(user?.avatar_id || avatarId || "01").padStart(2, '0')}.png`} />
                                    <AvatarFallback className="bg-transparent text-foreground font-black text-[10px]">
                                        {user?.name?.substring(0, 2).toUpperCase() || "LQ"}
                                    </AvatarFallback>
                                </Avatar>
                            </div>
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-[340px] rounded-3xl border-border bg-popover/95 backdrop-blur-2xl shadow-2xl p-6 space-y-6 border">
                        <div className="flex items-start gap-4">
                            <div className="h-16 w-16 rounded-[1.5rem] overflow-hidden border-2 border-primary/20 bg-background shadow-2xl">
                                <Avatar className="h-full w-full">
                                    <AvatarImage src={`/avatars/${String(user?.avatar_id || avatarId || "01").padStart(2, '0')}.png`} />
                                    <AvatarFallback className="bg-accent text-foreground font-black text-xl">
                                        {user?.name?.substring(0, 2).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                            </div>
                            <div className="flex-1">
                                <h4 className="text-lg font-semibold text-foreground leading-none">
                                    {user?.full_name || user?.name}
                                </h4>
                                <p className="text-xs font-medium text-primary/80 mt-1">
                                    {user?.role}
                                </p>
                                <div className="mt-4 space-y-2">
                                    <div className="flex justify-between text-xs font-medium text-muted-foreground">
                                        <span>Seguridad Institucional</span>
                                        <span className="text-primary">Nivel {user?.security_level || 9}</span>
                                    </div>
                                    <Progress value={(user?.security_level || 9) * 10} className="h-1 bg-accent" />
                                </div>
                            </div>
                        </div>

                        <DropdownMenuSeparator className="bg-border" />

                        <div className="space-y-4">
                            <h5 className="text-xs font-medium text-muted-foreground/60 px-1">Personalidad IA</h5>
                            <div className="grid grid-cols-3 gap-2">
                                {(['analitico', 'ejecutivo', 'creativo'] as const).map((p) => (
                                    <button
                                        key={p}
                                        onClick={() => setPersonality(p)}
                                        className={cn(
                                            "py-2.5 rounded-xl text-xs font-semibold capitalize transition-all border",
                                            personality === p
                                                ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20"
                                                : "bg-accent/50 border-border text-muted-foreground hover:text-foreground hover:border-primary/30"
                                        )}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                            <Button
                                className="w-full h-11 rounded-2xl bg-primary/10 hover:bg-primary/20 text-primary border-none font-semibold text-xs gap-3"
                                onClick={() => openAssistant()}
                            >
                                <Zap className="h-4 w-4 fill-primary" strokeWidth={2.5} />
                                Activar Puente AI
                            </Button>
                        </div>

                        <DropdownMenuSeparator className="bg-border" />

                        <div className="grid grid-cols-2 gap-2">
                            <DropdownMenuItem
                                className="rounded-xl flex items-center gap-3 py-3 cursor-pointer bg-accent/5 hover:bg-accent text-muted-foreground hover:text-foreground border border-transparent hover:border-primary/20 transition-all font-medium text-xs"
                                onSelect={() => router.push("/configuracion")}
                            >
                                <Settings className="h-4 w-4" />
                                <span>Ajustes</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                className="rounded-xl flex items-center gap-3 py-3 cursor-pointer bg-accent/5 hover:bg-accent text-muted-foreground hover:text-foreground border border-transparent hover:border-primary/20 transition-all font-medium text-xs"
                                onSelect={() => router.push("/settings/security")}
                            >
                                <Shield className="h-4 w-4" />
                                <span>Protocolo</span>
                            </DropdownMenuItem>
                        </div>

                        <div className="pt-2">
                            <Button
                                variant="outline"
                                className="w-full h-12 rounded-2xl border-border bg-accent/5 text-muted-foreground hover:bg-destructive hover:text-slate-800 dark:text-white hover:border-destructive transition-all flex items-center gap-3 group/logout"
                                onClick={handleSignOut}
                            >
                                <LogOut className="h-4 w-4 group-hover/logout:scale-110 transition-transform" />
                                <span className="font-semibold text-xs">Cerrar Sesión</span>
                            </Button>
                        </div>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
