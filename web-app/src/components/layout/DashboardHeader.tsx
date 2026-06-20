"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Bell,
    HelpCircle,
    Search,
    Building2,
    Landmark,
    LayoutGrid,
    ChevronDown,
    LogOut,
    Settings as SettingsIcon,
    Shield,
    Zap,
    History,
    MoreHorizontal
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { useUser } from "@/contexts/UserContext";

import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator
} from "@/components/ui/command";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/lib/supabase";

import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { CompanySwitcher } from "@/components/layout/CompanySwitcher";
import { useCompany } from "@/contexts/CompanyContext";
import { useAssistant } from "@/contexts/AssistantContext";

type SearchResult = {
    id: string;
    type: "company" | "bank" | "project" | "module";
    title: string;
    subtitle?: string;
    href: string;
};

export function DashboardHeader() {
    const router = useRouter();
    const { activeCompanyId } = useCompany();
    const { user } = useUser();
    const {
        openAssistant,
        personality,
        setPersonality,
        avatarId,
        setAvatarId
    } = useAssistant();
    const searchInputRef = React.useRef<HTMLInputElement>(null);

    // --- LYNTRA HYDRATION FIX ---
    const [mounted, setMounted] = React.useState(false);

    const [open, setOpen] = React.useState(false);
    const [notifOpen, setNotifOpen] = React.useState(false);
    const [q, setQ] = React.useState("");
    const [loading, setLoading] = React.useState(false);
    const [results, setResults] = React.useState<SearchResult[]>([]);

    const [unreadCount, setUnreadCount] = React.useState(0);
    const [notifications, setNotifications] = React.useState<any[]>([]);

    // Manejo del montaje para evitar mismatch de IDs
    React.useEffect(() => {
        setMounted(true);
    }, []);

    // Atajo profesional: Ctrl/Cmd + K
    React.useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "k") {
                e.preventDefault();
                setOpen(true);
                searchInputRef.current?.focus();
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);

    // Búsqueda inteligente con Debounce
    React.useEffect(() => {
        if (!open) return;
        const t = setTimeout(() => {
            void runSearch(q);
        }, 250);
        return () => clearTimeout(t);
    }, [q, open, activeCompanyId]);

    async function runSearch(query: string) {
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

            const res = await fetch(url.toString(), { cache: "no-store" });
            const json = await res.json();
            if (!res.ok) {
                const errorMsg = json?.message || (typeof json?.error === 'object' ? json.error.message : json?.error) || "Search failed";
                throw new Error(errorMsg);
            }
            setResults((json?.data || []) as SearchResult[]);
        } catch (e) {
            console.error("[Header] search error:", e);
            setResults([]);
        } finally {
            setLoading(false);
        }
    }

    React.useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const res = await fetch(`/api/notifications?companyId=${activeCompanyId}`);
                if (res.ok) {
                    const data = await res.json();
                    setNotifications(data.notifications || []);
                    setUnreadCount(data.unreadCount || 0);
                }
            } catch (e) {
                // Fail gracefully
            }
        };
        if (mounted) fetchNotifications();
    }, [activeCompanyId, mounted]);

    const go = (href: string) => {
        setOpen(false);
        setQ("");
        router.push(href);
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push("/login");
    };

    const avatars = Array.from({ length: 5 }, (_, i) => ({
        id: (i + 1).toString().padStart(2, '0'),
        path: `/avatars/${(i + 1).toString().padStart(2, '0')}.png`
    }));

    // --- SAFE RENDER CHECK ---
    // Si no está montado, renderizamos una versión estática o vacía para evitar errores de hidratación
    if (!mounted) {
        return <div className="h-16 w-full border-b border-border bg-background/80" />;
    }

    return (
        <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-2xl transition-all duration-300">
            <div className="flex h-16 w-full items-center gap-4 px-4 md:px-8">

                {/* 1. SELECTOR DE EMPRESA - Moved to start as requested */}
                <div className="shrink-0 flex items-center gap-3">
                    <CompanySwitcher />
                </div>

                <div className="h-6 w-px bg-border/60 mx-2 hidden md:block" />

                {/* 2. BUSCADOR GENÉRICO POPOVER */}
                <div className="flex-1 flex justify-center px-4">
                    <Popover open={open} onOpenChange={setOpen} modal={false}>
                        <PopoverTrigger asChild>
                            <div
                                className={cn(
                                    "flex w-full max-w-[480px] items-center gap-3 rounded-2xl border border-border cursor-text",
                                    "bg-muted/30 px-4 py-2 text-left text-sm text-muted-foreground transition-all duration-200 shadow-inner group",
                                    open ? "bg-background border-primary/20 ring-4 ring-primary/5" : "hover:bg-muted/50 hover:border-primary/20"
                                )}
                                onClick={() => setOpen(true)}
                            >
                                <Search className="h-4 w-4 opacity-50 group-hover:scale-110 transition-transform" />
                                <input
                                    ref={searchInputRef}
                                    className="flex-1 bg-transparent border-none focus:ring-0 p-0 text-sm placeholder:text-muted-foreground/50 font-medium text-foreground outline-none"
                                    placeholder="Buscar en Lyntra..."
                                    value={q}
                                    onChange={(e) => {
                                        setQ(e.target.value);
                                        if (!open) setOpen(true);
                                    }}
                                    onFocus={(e) => {
                                        e.stopPropagation();
                                        setOpen(true);
                                    }}
                                />
                            </div>
                        </PopoverTrigger>
                        <PopoverContent
                            align="center"
                            className="w-[480px] p-0 rounded-3xl border-border bg-background/95 backdrop-blur-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2"
                            onOpenAutoFocus={(e) => e.preventDefault()}
                        >
                            <Command className="bg-transparent" shouldFilter={false}>
                                <CommandList className="max-h-[380px] custom-scrollbar">
                                    {loading && (
                                        <div className="p-8 flex flex-col items-center justify-center gap-3 text-muted-foreground">
                                            <div className="h-6 w-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                                            <span className="text-xs font-medium text-muted-foreground">Buscando...</span>
                                        </div>
                                    )}

                                    {!loading && results.length === 0 && q.trim() && (
                                        <div className="p-8 text-center">
                                            <p className="text-sm font-medium text-muted-foreground">Sin resultados</p>
                                        </div>
                                    )}

                                    {results.length > 0 && (
                                        <CommandGroup heading="Resultados" className="p-2">
                                            {results.map((r) => (
                                                <CommandItem
                                                    key={r.id}
                                                    onSelect={() => go(r.href)}
                                                    className="cursor-pointer p-3 rounded-2xl m-1 hover:bg-primary/5 transition-colors border border-transparent hover:border-primary/10"
                                                >
                                                    <div className="mr-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 border border-primary/10">
                                                        {r.type === "company" && <Building2 className="h-4 w-4 text-primary" />}
                                                        {r.type === "bank" && <Landmark className="h-4 w-4 text-primary" />}
                                                        {r.type === "project" && <LayoutGrid className="h-4 w-4 text-primary" />}
                                                    </div>
                                                    <div className="flex flex-col flex-1 truncate">
                                                        <span className="text-sm font-medium text-foreground truncate">{r.title}</span>
                                                        {r.subtitle && <span className="text-xs text-muted-foreground/60 truncate">{r.subtitle}</span>}
                                                    </div>
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    )}

                                    <CommandSeparator className="opacity-50" />

                                    <CommandGroup heading="Accesos Directos" className="p-2">
                                        {[
                                            { label: "Dashboard", icon: LayoutGrid, href: "/" },
                                            { label: "Empresas", icon: Building2, href: "/companies" },
                                            { label: "Tesorería", icon: Landmark, href: "/banks" },
                                            { label: "Kanban", icon: LayoutGrid, href: "/kanban" }
                                        ].map((item) => (
                                            <CommandItem key={item.href} onSelect={() => go(item.href)} className="cursor-pointer rounded-2xl p-3">
                                                <item.icon className="mr-3 h-4 w-4 text-muted-foreground/50" />
                                                <span className="font-medium text-sm">{item.label}</span>
                                            </CommandItem>
                                        ))}
                                    </CommandGroup>
                                </CommandList>
                            </Command>
                        </PopoverContent>
                    </Popover>
                </div>

                {/* 4. ACCIONES (Notif, Ayuda, Tema, Perfil) */}
                <div className="flex items-center gap-1 sm:gap-3 shrink-0">
                    <Popover open={notifOpen} onOpenChange={unreadCount === 0 ? undefined : setNotifOpen}>
                        <PopoverTrigger asChild>
                            <Button aria-label="Notificaciones" data-testid="notifications-button" variant="ghost" size="icon" className="rounded-xl relative hover:bg-muted transition-colors">
                                <Bell className="h-5 w-5" />
                                {unreadCount > 0 && (
                                    <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-primary border-2 border-background animate-pulse" />
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent align="end" className="w-[320px] rounded-3xl border-border bg-background/95 backdrop-blur-xl shadow-2xl p-0 overflow-hidden">
                            <div className="p-4 border-b border-border bg-muted/20">
                                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Notificaciones</h3>
                            </div>
                            <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
                                {notifications.length > 0 ? (
                                    notifications.map((n, i) => (
                                        <div key={i} className="p-4 border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer last:border-0">
                                            <p className="text-xs font-bold text-foreground leading-tight">{n.message}</p>
                                            <span className="text-xs text-muted-foreground/50 mt-1">{n.time}</span>
                                        </div>
                                    ))
                                ) : (
                                    <div className="py-12 px-4 text-center">
                                        <p className="text-sm font-medium text-muted-foreground/50">Sin notificaciones recientes</p>
                                    </div>
                                )}
                            </div>
                        </PopoverContent>
                    </Popover>

                    <Button
                        variant="ghost"
                        size="icon"
                        className="rounded-xl hover:bg-muted transition-colors"
                        onClick={() => openAssistant()}
                    >
                        <HelpCircle className="h-5 w-5" />
                    </Button>

                    <div className="w-px h-6 bg-border/60 mx-1 hidden sm:block" />

                    <ThemeToggle />

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button className="flex items-center gap-1 relative group outline-none">
                                <div className="h-10 w-10 rounded-2xl bg-card border border-border p-1 group-hover:border-primary/50 transition-all shadow-sm active:scale-95">
                                    <Avatar className="h-full w-full rounded-xl">
                                        <AvatarImage src={`/avatars/${String(user?.avatar_id || avatarId || "01").padStart(2, '0')}.png`} />
                                        <AvatarFallback className="bg-primary/10 text-primary font-black text-[10px]">
                                            {user?.name?.substring(0, 2).toUpperCase() || "EL"}
                                        </AvatarFallback>
                                    </Avatar>
                                </div>
                                <div className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-background border-2 border-background shadow-lg items-center justify-center flex">
                                    <ChevronDown className="h-2 w-2 text-muted-foreground group-hover:text-primary transition-colors" />
                                </div>
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            align="end"
                            className="w-[340px] rounded-3xl border-border bg-background/95 backdrop-blur-2xl shadow-2xl p-6 space-y-6"
                        >
                            {/* Identity Header */}
                            <div className="flex items-start gap-4">
                                <div className="h-16 w-16 rounded-3xl overflow-hidden border-2 border-primary/20 bg-card shadow-2xl">
                                    <Avatar className="h-full w-full">
                                        <AvatarImage src={`/avatars/${String(user?.avatar_id || avatarId || "01").padStart(2, '0')}.png`} />
                                        <AvatarFallback className="bg-primary text-primary-foreground font-black text-xl">
                                            {user?.name?.substring(0, 2).toUpperCase() || "EL"}
                                        </AvatarFallback>
                                    </Avatar>
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-lg font-semibold text-foreground leading-none">
                                        {user?.full_name || user?.name || "Elizabeth Q."}
                                    </h4>
                                    <p className="text-xs font-medium text-muted-foreground/60 mt-1">
                                        {user?.role || "Directora de Tesorería"}
                                    </p>
                                    <div className="mt-3 space-y-1.5">
                                        <div className="flex justify-between text-xs font-medium text-primary">
                                            <span>{user?.email || "elizabeth@lyntra.com"}</span>
                                            <span>Nivel {user?.security_level || 9}</span>
                                        </div>
                                        <Progress value={(user?.security_level || 9) * 10} className="h-1" />
                                    </div>
                                </div>
                            </div>

                            <DropdownMenuSeparator className="bg-border/50" />

                            {/* Personality Selector */}
                            <div className="space-y-4">
                                <h5 className="text-xs font-medium text-muted-foreground/60 px-1">Personalidad IA</h5>
                                <div className="grid grid-cols-3 gap-2">
                                    {(['analitico', 'ejecutivo', 'creativo'] as const).map((p) => (
                                        <button
                                            key={p}
                                            onClick={() => setPersonality(p)}
                                            className={cn(
                                                "py-2 rounded-xl text-xs font-semibold capitalize transition-all border",
                                                personality === p
                                                    ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20"
                                                    : "bg-muted/50 border-transparent text-muted-foreground hover:bg-muted"
                                            )}
                                        >
                                            {p}
                                        </button>
                                    ))}
                                </div>
                                <Button
                                    className="w-full h-11 rounded-2xl bg-primary/10 hover:bg-primary/20 text-primary border-none font-semibold text-xs gap-2 shadow-inner"
                                    onClick={() => openAssistant()}
                                >
                                    <Zap className="h-4 w-4 fill-primary" strokeWidth={2.5} />
                                    Iniciar Asistente IA
                                </Button>
                            </div>

                            {/* Avatar Grid */}
                            <div className="space-y-3">
                                <h5 className="text-xs font-medium text-muted-foreground/60 px-1">Avatar</h5>
                                <div className="grid grid-cols-6 gap-2">
                                    {avatars.slice(0, 6).map((av) => (
                                        <button
                                            key={av.id}
                                            onClick={() => setAvatarId(av.id)}
                                            className={cn(
                                                "h-10 rounded-lg overflow-hidden border-2 transition-all active:scale-90",
                                                avatarId === av.id ? "border-primary shadow-lg" : "border-transparent opacity-50 hover:opacity-100"
                                            )}
                                        >
                                            <img src={av.path} alt="" className="h-full w-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <DropdownMenuSeparator className="bg-border/50" />

                            <div className="grid grid-cols-2 gap-2">
                                <DropdownMenuItem
                                    className="rounded-xl flex items-center gap-3 py-3 cursor-pointer group hover:bg-muted transition-colors"
                                    onSelect={() => router.push("/settings/profile")}
                                >
                                    <SettingsIcon className="h-4 w-4 text-muted-foreground group-hover:text-foreground" />
                                    <span className="text-xs font-medium">Ajustes</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    className="rounded-xl flex items-center gap-3 py-3 cursor-pointer group hover:bg-muted transition-colors"
                                    onSelect={() => router.push("/settings/security")}
                                >
                                    <Shield className="h-4 w-4 text-muted-foreground group-hover:text-foreground" />
                                    <span className="text-xs font-medium">Seguridad</span>
                                </DropdownMenuItem>
                            </div>

                            <div className="pt-2">
                                <Button
                                    variant="outline"
                                    className="w-full h-12 rounded-2xl border-rose-500/10 bg-rose-500/5 text-rose-500 hover:bg-rose-500 hover:text-white transition-all flex items-center gap-3 group/logout"
                                    onClick={handleSignOut}
                                >
                                    <LogOut className="h-4 w-4 group-hover/logout:scale-110 transition-transform" />
                                    <span className="font-semibold text-xs">Cerrar Sesión</span>
                                </Button>
                            </div>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </header>
    );
}