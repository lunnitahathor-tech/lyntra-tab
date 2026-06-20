"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  Users,
  Building2,
  Landmark,
  Zap,
  DollarSign,
  Bell,
  History,
  Lock,
  X,
  Plus,
  RefreshCw,
  Activity,
  CreditCard,
  ArrowUpRight,
  Settings,
  ChevronRight,
  ShieldAlert,
  Fingerprint
} from "lucide-react";
import { cn } from "@/lib/utils";

type ModuleId =
  | "usuarios"
  | "holding"
  | "banks"
  | "integrations"
  | "params"
  | "notifs"
  | "audit"
  | "security";

interface ModuleConfigItem {
  id: ModuleId;
  title: string;
  icon: React.ComponentType<{ className?: string; size?: number }>;
  desc: string;
  href?: string;
  badge?: string;
}

const MODULE_CONFIG: ModuleConfigItem[] = [
  { id: "usuarios", title: "Usuarios y Roles", icon: Users, desc: "Control de jerarquías y privilegios operativos.", href: "/configuracion/gobierno-maestros/users" },
  { id: "holding", title: "Estructura Holding", icon: Building2, desc: "Gobernanza corporativa de entidades y filiales.", href: "/configuracion/gobierno-maestros/empresa" },
  { id: "banks", title: "Cuentas y Bancos", icon: Landmark, desc: "Gestión de nodos bancarios y firmas autorizadas.", href: "/configuracion/gobierno-maestros/bancos-tesoreria" },
  { id: "integrations", title: "Integraciones", icon: Zap, desc: "Ecosistema de datos (SWIFT, Stripe, ERP).", href: "/configuracion/gobierno-maestros/integrations" },
  { id: "params", title: "Parámetros Globales", icon: DollarSign, desc: "Configuración de riesgos, límites y liquidez." },
  { id: "notifs", title: "Notificaciones", icon: Bell, desc: "Protocolos de alerta y canales institucionales." },
  { id: "audit", title: "Auditoría GRC", icon: History, desc: "Trazabilidad inmutable de toda la operativa.", href: "/configuracion/gobierno-maestros/security" },
  { id: "security", title: "Ciberseguridad", icon: Lock, desc: "Políticas de MFA, sesiones y cifrado.", href: "/configuracion/gobierno-maestros/security" },
];

const STYLES = {
  card: cn("rounded-[2.5rem] border p-10 transition-all duration-500 bg-card border-border backdrop-blur-3xl relative overflow-hidden group"),
  buttonPrimary:
    "h-14 px-10 rounded-[1.5rem] bg-accent text-accent-foreground text-[11px] font-black uppercase italic tracking-[0.2em] shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-3",
} as const;

export default function GobiernoMaestrosConfiguracionPage() {
  const [activeModal, setActiveModal] = useState<ModuleId | null>(null);

  return (
    <div className="min-h-screen bg-app p-12 animate-in fade-in duration-1000">
      <header className="mb-20 flex flex-col md:flex-row items-end justify-between gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-accent/60">
            <Settings className="h-4 w-4" /> Centro de Control Institucional
          </div>
          <h1 className="text-7xl font-black uppercase italic leading-none tracking-tighter text-foreground">
            Configuración <span className="text-accent">Global</span>
          </h1>
          <p className="px-1 text-xs font-black uppercase italic tracking-[0.5em] text-muted-foreground">
            Node Registry & Governance Fabric
          </p>
        </div>

        <div className="flex items-center gap-6">
            <div className="text-right hidden xl:block">
                <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Estado del Clúster</p>
                <div className="flex items-center gap-2 justify-end mt-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-sm dark:shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                    <span className="text-[10px] font-black text-foreground uppercase italic tracking-tighter">Sincronizado</span>
                </div>
            </div>
            <button type="button" className={STYLES.buttonPrimary}>
                <RefreshCw className="h-4 w-4" />
                Validar Integridad
            </button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-4">
        {/* Profile Card */}
        <Link href="/profile" className="contents">
            <motion.div
                whileHover={{ y: -5 }}
                className={cn(STYLES.card, "border-dashed opacity-70 hover:opacity-100 hover:border-accent/40")}
            >
                <div className="space-y-6 relative z-10">
                    <div className="h-14 w-14 rounded-2xl bg-muted border border-border flex items-center justify-center">
                        <Users className="h-7 w-7 text-muted-foreground/20 group-hover:text-foreground transition-colors" />
                    </div>
                    <div>
                        <h4 className="text-lg font-black uppercase italic text-foreground leading-none">Mi Perfil</h4>
                        <p className="mt-2 text-[10px] uppercase tracking-widest text-accent font-bold">Identidad de Operador</p>
                    </div>
                </div>
                <div className="absolute top-0 right-0 p-8 opacity-5">
                    <Fingerprint size={80} />
                </div>
            </motion.div>
        </Link>

        {MODULE_CONFIG.map((mod) => (
          mod.href ? (
            <Link key={mod.id} href={mod.href} className="contents">
                <motion.div
                    whileHover={{ y: -5 }}
                    className={cn(STYLES.card, "hover:border-accent/40 shadow-xl")}
                >
                    <div className="space-y-8 relative z-10">
                        <div className="h-16 w-16 rounded-[1.5rem] bg-muted border border-border flex items-center justify-center group-hover:bg-accent/10 group-hover:border-accent/20 transition-all">
                            <mod.icon className="h-8 w-8 text-muted-foreground/40 group-hover:text-accent transition-colors" />
                        </div>
                        <div>
                            <h4 className="text-xl font-black uppercase italic text-foreground leading-none tracking-tighter">{mod.title}</h4>
                            <p className="mt-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground leading-relaxed">
                                {mod.desc}
                            </p>
                        </div>
                        <div className="flex justify-between items-center pt-4">
                            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-accent group-hover:translate-x-1 transition-transform">Acceder Módulo</span>
                            <ArrowUpRight className="h-5 w-5 text-muted-foreground/20 group-hover:text-accent transition-colors" />
                        </div>
                    </div>
                    <div className="absolute -bottom-10 -right-10 p-4 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity">
                        <mod.icon size={160} />
                    </div>
                </motion.div>
            </Link>
          ) : (
            <motion.div
                key={mod.id}
                whileHover={{ y: -5 }}
                onClick={() => setActiveModal(mod.id)}
                className={cn(STYLES.card, "cursor-pointer hover:border-accent/40")}
            >
                <div className="space-y-8 relative z-10">
                    <div className="h-16 w-16 rounded-[1.5rem] bg-muted border border-border flex items-center justify-center group-hover:bg-accent/10 group-hover:border-accent/20 transition-all">
                        <mod.icon className="h-8 w-8 text-muted-foreground/40 group-hover:text-accent transition-colors" />
                    </div>
                    <div>
                        <h4 className="text-xl font-black uppercase italic text-foreground leading-none tracking-tighter">{mod.title}</h4>
                        <p className="mt-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground leading-relaxed">
                            {mod.desc}
                        </p>
                    </div>
                    <div className="flex justify-between items-center pt-4 text-muted-foreground/20">
                        <span className="text-[9px] font-black uppercase tracking-[0.2em]">Configuración Rápida</span>
                        <ChevronRight className="h-5 w-5" />
                    </div>
                </div>
            </motion.div>
          )
        ))}
      </div>

      <AnimatePresence>
        {activeModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-12">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveModal(null)}
              className="absolute inset-0 bg-background/90 backdrop-blur-3xl"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="z-10 w-full max-w-2xl bg-card border border-border rounded-[3rem] p-12 shadow-2xl"
            >
                <div className="flex items-center justify-between mb-10">
                    <h3 className="text-3xl font-black uppercase italic text-foreground tracking-tighter">
                        {MODULE_CONFIG.find(m => m.id === activeModal)?.title}
                    </h3>
                    <button onClick={() => setActiveModal(null)} className="h-12 w-12 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground/40 hover:text-foreground transition-all">
                        <X size={24} />
                    </button>
                </div>
                
                <div className="space-y-8">
                    <div className="p-8 rounded-[2rem] bg-muted/20 border border-border text-center">
                        <ShieldAlert size={48} className="mx-auto text-accent/30 mb-6" />
                        <h5 className="text-[10px] font-black uppercase tracking-[0.3em] text-foreground italic mb-2">Módulo de Configuración Interna</h5>
                        <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground max-w-xs mx-auto">
                            Este parámetro se gestiona vía contratos de infraestructura en la red Lyntra Core.
                        </p>
                    </div>
                    
                    <button className="w-full py-5 rounded-[1.5rem] bg-accent text-accent-foreground font-black text-[10px] uppercase tracking-[0.3em] shadow-xl hover:scale-105 active:scale-95 transition-all">
                        Solicitar Modificación GRC
                    </button>
                </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="mt-20 border-t border-border pt-8 flex items-center justify-between text-[9px] font-black uppercase tracking-widest text-muted-foreground italic">
        <div className="flex items-center gap-6">
            <span>Lyntra OS Governance Node 0xF1A2</span>
            <span>Uptime: 99.998%</span>
        </div>
        <div className="flex items-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-accent/20" />
            <span>Protocolo de Capa 5 Activo</span>
        </div>
      </footer>
    </div>
  );
}
