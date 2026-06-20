"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
    Plus,
    Layout,
    Sparkles,
    Building2,
    ShieldCheck,
    Check,
    Palette,
    Users as UsersIcon,
    X,
    Cpu
} from "lucide-react";
import { useCompany } from "@/contexts/CompanyContext";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const BOARD_COLORS = [
    { id: "violet", value: "#BC13FE", label: "Violeta" },
    { id: "blue", value: "#3B82F6", label: "Azul Eléctrico" },
    { id: "emerald", value: "#10B981", label: "Esmeralda" },
    { id: "rose", value: "#F43F5E", label: "Rosa" },
    { id: "amber", value: "#F59E0B", label: "Ámbar" },
    { id: "cyan", value: "#06B6D4", label: "Cian" },
];

export function CreateBoardModal({ variant = "default" }: { variant?: "default" | "compact" }) {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState("");
    const [color, setColor] = useState(BOARD_COLORS[0].value);
    const [loading, setLoading] = useState(false);
    const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
    const [members, setMembers] = useState<any[]>([]);
    const router = useRouter();
    const { activeCompanyId } = useCompany();

    useEffect(() => {
        const fetchMembers = async () => {
            if (!activeCompanyId || activeCompanyId === "all") return;
            try {
                const res = await fetch('/api/settings/team');
                if (res.ok) {
                    const json = await res.json();
                    setMembers(json.data || json || []);
                }
            } catch (err) {
                console.error("Error fetching team members:", err);
            }
        };
        fetchMembers();
    }, [activeCompanyId]);

    async function handleCreate() {
        if (loading) return;
        setLoading(true);
        const trimmed = name.trim();
        if (!trimmed) {
            toast.error("El nombre es obligatorio");
            setLoading(false);
            return;
        }
        if (!activeCompanyId) {
            toast.error("Seleccione una entidad primero");
            setLoading(false);
            return;
        }

        try {
            const res = await fetch(`/api/kanban/boards?companyId=${activeCompanyId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: trimmed,
                    accessible_users: selectedMembers,
                    color: color
                }),
            });
            const data = await res.json().catch(() => ({} as any));
            if (!res.ok) throw new Error(data?.error || "Error al crear el tablero");

            toast.success("Arquitectura de tablero desplegada");
            setOpen(false);
            setName("");
            setSelectedMembers([]);
            router.refresh();
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(v) => {
                if (loading) return;
                setOpen(v);
                if (!v) {
                    setName("");
                    setColor(BOARD_COLORS[0].value);
                }
            }}
        >
            <DialogTrigger asChild>
                {variant === "compact" ? (
                    <Button
                        variant="outline"
                        className="h-8 border-slate-300 dark:border-white/10 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:bg-white/10 text-slate-800 dark:text-white text-[9px] font-black uppercase tracking-widest px-4 rounded-lg gap-2 transition-all flex items-center"
                    >
                        <Plus className="h-3 w-3" /> Crear Tablero
                    </Button>
                ) : (
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="bg-[#BC13FE] hover:bg-[#A310E0] text-white font-black uppercase tracking-[0.2em] text-[10px] gap-3 shadow-sm dark:shadow-[0_10px_30px_rgba(188,19,254,0.3)] rounded-2xl px-8 h-12 transition-all flex items-center"
                    >
                        <Plus className="h-4 w-4" />
                        Nuevo Tablero
                    </motion.button>
                )}
            </DialogTrigger>

            <DialogContent className="sm:max-w-[550px] bg-white dark:bg-[#0A0A0B] border border-slate-300 dark:border-white/10 rounded-[2.5rem] shadow-2xl p-0 overflow-hidden backdrop-blur-3xl">
                {/* Dynamic color line */}
                <motion.div
                    animate={{ backgroundColor: color }}
                    className="h-2 w-full transition-colors duration-500"
                />

                <div className="p-10 space-y-8">
                    <DialogHeader className="space-y-4 text-left">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <motion.div
                                    animate={{
                                        backgroundColor: `${color}1A`,
                                        borderColor: `${color}33`,
                                        color: color
                                    }}
                                    className="p-4 rounded-2xl border flex items-center justify-center"
                                >
                                    <Layout className="h-6 w-6" />
                                </motion.div>
                                <div>
                                    <DialogTitle className="text-3xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase leading-none">
                                        Configuración <br />
                                        <span className="text-slate-500 dark:text-white/40">de Tablero</span>
                                    </DialogTitle>
                                </div>
                            </div>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setOpen(false)}
                                className="h-10 w-10 p-0 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-full text-slate-500 dark:text-white/20 hover:text-white"
                            >
                                <X className="h-5 w-5" />
                            </Button>
                        </div>
                    </DialogHeader>

                    <div className="space-y-8">
                        {/* Name Input */}
                        <div className="space-y-3">
                            <div className="flex items-center justify-between ml-1">
                                <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-white/30">
                                    Identificador
                                </Label>
                                <span className="text-[9px] font-bold uppercase tracking-widest text-[#BC13FE]">
                                    {name.length}/40
                                </span>
                            </div>
                            <div className="relative group">
                                <Input
                                    placeholder="EJ: CONTROL DE TESORERÍA Q2"
                                    className="h-14 bg-white/[0.03] border-slate-200 dark:border-white/5 rounded-2xl focus-visible:ring-0 focus-visible:border-[#BC13FE]/50 text-slate-800 dark:text-white font-black uppercase tracking-widest px-6 transition-all group-hover:bg-white/[0.05]"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    disabled={loading}
                                    autoFocus
                                    maxLength={40}
                                />
                                <Sparkles className="absolute right-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 dark:text-white/10 pointer-events-none" />
                            </div>
                        </div>

                        {/* Color Selector */}
                        <div className="space-y-4">
                            <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-white/30 ml-1">
                                Identidad Visual
                            </Label>
                            <div className="flex flex-wrap gap-3">
                                {BOARD_COLORS.map((c) => (
                                    <button
                                        key={c.id}
                                        onClick={() => setColor(c.value)}
                                        className={cn(
                                            "group relative flex flex-col items-center gap-2 px-3 py-4 rounded-2xl border transition-all duration-300",
                                            color === c.value
                                                ? "bg-white/[0.05] border-white/20"
                                                : "bg-transparent border-transparent grayscale opacity-40 hover:grayscale-0 hover:opacity-100 hover:bg-slate-50 dark:bg-white/[0.02]"
                                        )}
                                    >
                                        <div
                                            style={{ backgroundColor: c.value }}
                                            className="h-6 w-6 rounded-full shadow-lg"
                                        />
                                        <span className="text-[8px] font-black uppercase tracking-widest text-slate-700 dark:text-white/60">
                                            {c.label}
                                        </span>
                                        {color === c.value && (
                                            <motion.div
                                                layoutId="selected-color"
                                                className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-white flex items-center justify-center text-black"
                                            >
                                                <Check className="h-2.5 w-2.5" strokeWidth={5} />
                                            </motion.div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Access Management */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between ml-1">
                                <Label className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-white/30">
                                    Control de Acceso
                                </Label>
                                <span className="text-[10px] font-black text-[#BC13FE]">
                                    {selectedMembers.length} SELECCIONADOS
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-3 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar no-scrollbar">
                                {members.length === 0 ? (
                                    <div className="col-span-2 p-6 rounded-2xl border border-dashed border-slate-200 dark:border-white/5 bg-white/[0.01] flex items-center justify-center">
                                        <p className="text-[10px] text-slate-500 dark:text-white/20 font-black uppercase tracking-widest">No hay miembros vinculados</p>
                                    </div>
                                ) : (
                                    members.map(m => (
                                        <button
                                            key={m.id || m.user_id}
                                            onClick={() => {
                                                const memberId = m.id || m.user_id;
                                                setSelectedMembers(prev =>
                                                    prev.includes(memberId) ? prev.filter(id => id !== memberId) : [...prev, memberId]
                                                );
                                            }}
                                            className={cn(
                                                "flex items-center gap-3 p-3 rounded-xl border text-left transition-all duration-300 group/member",
                                                selectedMembers.includes(m.id || m.user_id)
                                                    ? "bg-slate-200 dark:bg-white/10 border-white/20"
                                                    : "bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 hover:border-slate-300 dark:border-white/10"
                                            )}
                                        >
                                            <div className={cn(
                                                "h-8 w-8 rounded-lg flex items-center justify-center text-[10px] font-black transition-colors",
                                                selectedMembers.includes(m.id || m.user_id) ? "bg-[#BC13FE] text-white" : "bg-slate-100 dark:bg-white/5 text-white/30 group-hover/member:bg-slate-200 dark:bg-white/10"
                                            )}>
                                                {m.full_name?.split(' ').map((n: string) => n[0]).join('')}
                                            </div>
                                            <div className="truncate">
                                                <p className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-tight truncate">{m.full_name}</p>
                                                <p className="text-[8px] font-bold text-slate-500 dark:text-white/20 uppercase tracking-widest truncate">{m.role || 'GUEST'}</p>
                                            </div>
                                        </button>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="pt-2">
                        <motion.button
                            disabled={!name.trim() || loading}
                            onClick={handleCreate}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className={cn(
                                "w-full h-16 rounded-[1.5rem] font-black uppercase text-[11px] tracking-[0.4em] transition-all flex items-center justify-center gap-4 disabled:opacity-20 disabled:cursor-not-allowed",
                                "bg-white text-black shadow-sm dark:shadow-[0_20px_40px_rgba(255,255,255,0.1)] hover:bg-[#BC13FE] hover:text-white"
                            )}
                        >
                            {loading ? (
                                <div className="h-5 w-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                            ) : (
                                <>
                                    <Cpu className="h-4 w-4" />
                                    Desplegar Tablero
                                </>
                            )}
                        </motion.button>
                        <p className="text-center text-[8px] font-black text-slate-500 dark:text-white/10 uppercase mt-4 tracking-[0.5em]">
                            Protocolo de Inicialización Quantum Lyntra
                        </p>
                    </div>
                </div>
            </DialogContent>
        </Dialog>

    );
}