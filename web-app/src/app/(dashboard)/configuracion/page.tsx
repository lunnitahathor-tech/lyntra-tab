"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users,
  Building2,
  Landmark,
  Zap,
  DollarSign,
  Bell,
  History,
  Lock,
  X,
  ArrowUpRight,
  ShieldAlert,
  Fingerprint
} from "lucide-react";
import { cn } from "@/lib/utils";

import { T } from "@/shared/components/v2/tokens";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

interface ModuleConfigItem {
  id: string;
  title: string;
  icon: any;
  desc: string;
  href?: string;
  badge?: string;
  accent: string;
  metrica?: string;
}

function ModuleCard({ mod, onClick }: { mod: ModuleConfigItem, onClick: () => void }) {
  const Icon = mod.icon;
  const content = (
    <motion.div
        whileHover={{ y: -5, boxShadow: `0 20px 40px -15px color-mix(in srgb, ${mod.accent}, transparent 70%)` }}
        style={{
            position: "relative",
            background: `linear-gradient(135deg, color-mix(in srgb, ${mod.accent} 15%, var(--bg-surface)) 0%, color-mix(in srgb, ${mod.accent} 5%, var(--bg-surface)) 100%)`,
            backdropFilter: "blur(12px)",
            borderTop: `1px solid color-mix(in srgb, ${mod.accent}, transparent 70%)`,
            borderRight: `1px solid color-mix(in srgb, ${mod.accent}, transparent 80%)`,
            borderBottom: `1px solid color-mix(in srgb, ${mod.accent}, transparent 90%)`,
            borderLeft: `4px solid ${mod.accent}`,
            boxShadow: `0 10px 25px -10px color-mix(in srgb, ${mod.accent}, transparent 85%)`,
            borderRadius: 20,
            padding: "24px",
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            transition: "all 300ms cubic-bezier(0.23, 1, 0.32, 1)",
            overflow: "hidden",
            height: "100%"
        }}
        className="group"
    >
        <div className="space-y-4 relative z-10 flex flex-col h-full">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ width: 34, height: 34, borderRadius: 9, background: `${mod.accent}12`, border: `0.5px solid ${mod.accent}25`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon size={16} color={mod.accent} />
                </div>
                {mod.metrica && (
                    <span 
                      className="text-[8px] px-2 py-0.5 rounded-full border bg-primary/5 border-primary/10 text-primary font-bold tracking-widest uppercase italic"
                    >
                        {mod.metrica}
                    </span>
                )}
            </div>
            <div className="flex-1">
                <h4 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 13, color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.02em", lineHeight: 1.2 }}>{mod.title}</h4>
                <p style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "0.04em", lineHeight: 1.5, marginTop: 4, fontStyle: "italic" }}>
                    {mod.desc}
                </p>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: 12, borderTop: "0.5px solid var(--border-default)" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 8, fontWeight: 900, color: mod.accent, textTransform: "uppercase", letterSpacing: "0.2em" }}>{mod.href ? "ACCEDER" : "GESTIONAR"}</span>
                <ArrowUpRight className="h-3 w-3 text-sec group-hover:text-primary transition-colors" />
            </div>
        </div>
        <div className="absolute top-1/2 -translate-y-1/2 -right-6 opacity-[0.01] group-hover:opacity-[0.03] transition-opacity pointer-events-none">
            <Icon size={120} />
        </div>
    </motion.div>
  );

  if (mod.href) {
    return <Link href={mod.href} className="contents">{content}</Link>;
  }
  return <div onClick={onClick} className="contents text-left">{content}</div>;
}

export default function GobiernoMaestrosConfiguracionPage() {
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [metrics, setMetrics] = useState({
    companies: 0,
    banks: 0,
    users: 0,
    loading: true
  });

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const [companiesRes, banksRes, usersRes] = await Promise.all([
          fetch('/api/masters/companies').then(r => r.json()),
          fetch('/api/masters/bank-accounts').then(r => r.json()),
          fetch('/api/users').then(r => r.json())
        ]);

        setMetrics({
          companies: companiesRes.success ? (companiesRes.data?.length || 0) : 0,
          banks: Array.isArray(banksRes) ? banksRes.length : 0,
          users: usersRes.success ? (usersRes.data?.length || 0) : 0,
          loading: false
        });
      } catch (error) {
        console.error("Error fetching configuration metrics:", error);
        setMetrics(prev => ({ ...prev, loading: false }));
      }
    };

    fetchMetrics();
  }, []);

  const MODULE_CONFIG: ModuleConfigItem[] = [
    { id: "mi-perfil", title: "Mi Perfil", icon: Fingerprint, desc: "Identidad de operador y preferencias de seguridad.", href: "/configuracion/mi-perfil", accent: T.violet, metrica: "Nivel 4" },
    { id: "usuarios", title: "Usuarios y Roles", icon: Users, desc: "Control de jerarquías y privilegios operativos.", href: "/gobierno-maestros/users", accent: T.emerald, metrica: `${metrics.users} Activos` },
    { id: "holding", title: "Estructura Holding", icon: Building2, desc: "Gobernanza corporativa de entidades y filiales.", href: "/gobierno-maestros/empresa", accent: T.indigo, metrica: `${metrics.companies} Empresas` },
    { id: "banks", title: "Cuentas y Bancos", icon: Landmark, desc: "Gestión de nodos bancarios y firmas autorizadas.", href: "/gobierno-maestros/bancos-tesoreria", accent: T.green, metrica: `${metrics.banks} Nodos` },
    { id: "integrations", title: "Integraciones", icon: Zap, desc: "Ecosistema de datos (SWIFT, Stripe, ERP).", href: "/gobierno-maestros/integrations", accent: T.amber, metrica: "6 Online" },
    { id: "params", title: "Parámetros Globales", icon: DollarSign, desc: "Configuración de riesgos, límites y liquidez.", accent: T.rose, metrica: "GRC v5" },
    { id: "notifs", title: "Notificaciones", icon: Bell, desc: "Protocolos de alerta y canales institucionales.", accent: T.blue, metrica: "SLA 1m" },
    { id: "audit", title: "Auditoría GRC", icon: History, desc: "Trazabilidad inmutable de toda la operativa.", href: "/gobierno-maestros/security", accent: T.violet, metrica: "Logs OK" },
    { id: "security", title: "Ciberseguridad", icon: Lock, desc: "Políticas de MFA, sesiones y cifrado.", href: "/gobierno-maestros/security", accent: T.red, metrica: "Secure" },
  ];

  return (
    <EnterprisePageTemplate
        title="GOBIERNO DE MAESTROS"
        description="Gobernanza corporativa, gestión de entidades holding, nodos bancarios e integridad del ecosistema Treasury-OS."
        breadcrumb={[{ label: "GOBIERNO", href: "/gobierno-maestros" }, "CONFIGURACIÓN"]}
        headerMetrics={
            <>
                <div className="flex flex-col gap-1">
                    <span className="text-[8px] font-black text-mut uppercase tracking-widest leading-none">Entidades de Holding</span>
                    <span className="text-xl font-black text-prim leading-none italic tracking-tighter mt-1">{metrics.companies} Sociedades</span>
                </div>
                <div className="flex flex-col gap-1">
                    <span className="text-[8px] font-black text-mut uppercase tracking-widest leading-none">Bancos Conectados</span>
                    <span className="text-xl font-black text-emerald-500 leading-none italic tracking-tighter mt-1">{metrics.banks} Nodos OK</span>
                </div>
                <div className="flex flex-col gap-1">
                    <span className="text-[8px] font-black text-mut uppercase tracking-widest leading-none">Protocolo Global</span>
                    <span className="text-xl font-black text-primary leading-none italic tracking-tighter mt-1">LYNTRA CORE v5.2</span>
                </div>
            </>
        }
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {MODULE_CONFIG.map((mod) => (
          <ModuleCard key={mod.id} mod={mod} onClick={() => setActiveModal(mod.id)} />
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
              className="absolute inset-0 bg-black/60 backdrop-blur-3xl"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="z-10 w-full max-w-xl bg-[#0A0A0A] border border-white/10 rounded-[2rem] p-12 shadow-2xl"
            >
                <div className="flex items-center justify-between mb-10">
                    <h3 className="text-3xl font-black uppercase italic text-white tracking-tighter">
                        {MODULE_CONFIG.find(m => m.id === activeModal)?.title}
                    </h3>
                    <button onClick={() => setActiveModal(null)} className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-all">
                        <X size={20} />
                    </button>
                </div>
                
                <div className="space-y-8">
                    <div className="p-8 rounded-2xl bg-white/[0.02] border border-white/5 text-center">
                        <ShieldAlert size={48} className="mx-auto text-[#C448FA]/30 mb-6" />
                        <h5 className="text-[10px] font-black uppercase tracking-[0.3em] text-white italic mb-2">Módulo de Configuración Crítica</h5>
                        <p className="text-[9px] font-medium uppercase tracking-widest text-white/40 max-w-xs mx-auto italic leading-relaxed">
                            Este parámetro se gestiona vía contratos de infraestructura en la red Lyntra Core por razones de seguridad regulatoria.
                        </p>
                    </div>
                    
                    <button className="w-full py-4 rounded-xl bg-white text-black font-black text-[9px] uppercase tracking-[0.3em] hover:scale-105 active:scale-95 transition-all">
                        Solicitar Modificación GRC
                    </button>
                </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="mt-20 p-6 rounded-[1.5rem] bg-surf-2 border border-primary/20 shadow-2xl shadow-primary/5 flex items-center justify-between transition-all group hover:border-primary/40">
        <div className="flex items-center gap-8 text-[8px] font-black uppercase tracking-widest text-mut">
            <span className="hover:text-prim transition-colors">Governance Node: <span className="text-primary italic">0xF1A2</span></span>
            <span className="hover:text-prim transition-colors">Uptime: <span className="text-emerald-500 italic">99.998%</span></span>
            <span className="hover:text-prim transition-colors">Integrity: <span className="text-primary italic font-black">VERIFIED</span></span>
        </div>
        <div className="flex items-center gap-4 bg-surf px-4 py-2 rounded-xl border border-border-subtle shadow-sm">
            <div className="relative">
                <div className="h-1.5 w-1.5 rounded-full bg-primary animate-ping absolute inset-0" />
                <div className="h-1.5 w-1.5 rounded-full bg-primary relative z-10" />
            </div>
            <span className="text-[8px] font-black uppercase tracking-[0.2em] text-prim">Protocolo Lyntra Core v5.2</span>
        </div>
      </footer>
    </EnterprisePageTemplate>
  );
}
