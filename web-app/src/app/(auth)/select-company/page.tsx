"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, ChevronRight, LogOut, Loader2, Crown } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";

export default function SelectCompanyPage() {
  const router = useRouter();
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("");

  const choose = useCallback((companyId: string) => {
    document.cookie = `company_id=${companyId}; path=/; max-age=86400; SameSite=Lax; Secure`;
    toast.success("Contexto empresarial validado");
    router.push("/banks");
  }, [router]);

  useEffect(() => {
    async function fetchCompanies() {
      try {
        const res = await fetch("/api/context");
        if (!res.ok) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        const userCompanies = data.companies || [];
        setCompanies(userCompanies);
        setUserName(data.user?.name || "Elizabeth Quintana");

        // Optimización Lyntra: Si solo hay una empresa, entrar automáticamente
        if (userCompanies.length === 1) {
          choose(userCompanies[0].company_id);
        }
      } catch (err) {
        toast.error("Error al cargar protocolos de empresa");
      } finally {
        setLoading(false);
      }
    }
    void fetchCompanies();
  }, [choose, router]);

  function handleLogout() {
    // Limpieza de rastros de sesión
    document.cookie = "session_email=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = "company_id=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    window.location.href = "/login";
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-[#050505]">
        <Loader2 className="h-10 w-10 text-indigo-500 animate-spin mb-4" />
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.5em] animate-pulse">
          Validando Credenciales de Empresa...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 sm:p-10 pb-32">
      
      {/* Header Estratégico (Match Hero Scale) */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="mb-14 text-center space-y-5"
      >
        <div className="relative group inline-flex">
          {/* Silver Metallic Container Style */}
          <div className="relative h-20 w-20 bg-gradient-to-br from-[#E0E0E0] via-[#A0A0A0] to-[#707070] rounded-2xl flex items-center justify-center shadow-2xl border border-white/20 transform hover:rotate-3 transition-transform">
              <Crown className="text-black h-10 w-10 mb-1" />
              <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent rounded-2xl" />
          </div>
        </div>
        <div className="space-y-2">
          <h1 className="text-5xl font-black text-slate-800 dark:text-white tracking-tighter italic uppercase drop-shadow-2xl">
            HOLA, <span className="text-violet-500">{userName.split(' ')[0]}</span>
          </h1>
          <p className="text-slate-500 dark:text-white/30 font-bold text-[10px] uppercase tracking-[0.5em] italic">
            Seleccione la entidad para operar
          </p>
        </div>
      </motion.div>

      {/* Listado de Empresas Refinado */}
      <div className="w-full max-w-[540px] space-y-6">
        {companies.map((c, index) => (
          <motion.button
            key={c.company_id}
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 + 0.3 }}
            onClick={() => choose(c.company_id)}
            className="w-full group outline-none"
          >
            <Card className="bg-white dark:bg-[#0C0816]/85 border border-slate-200 dark:border-white/5 group-hover:bg-[#140E25]/90 group-hover:border-violet-500/30 transition-all duration-400 rounded-[32px] overflow-hidden backdrop-blur-3xl shadow-sm dark:shadow-[0_0_80px_rgba(0,0,0,0.6)]">
              <CardContent className="p-8 flex items-center justify-between">
                <div className="flex items-center gap-7">
                  <div className="h-16 w-16 bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-2xl flex items-center justify-center group-hover:bg-violet-600/10 transition-colors">
                    <Building2 className="h-7 w-7 text-slate-500 dark:text-white/10 group-hover:text-violet-400 transition-colors" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-black text-slate-800 dark:text-white text-lg tracking-tight group-hover:text-violet-400 transition-colors uppercase italic">
                      {c.name}
                    </h3>
                    <div className="flex items-center gap-3 mt-1.5 px-3 py-1 bg-slate-50 dark:bg-white/[0.02] rounded-full border border-white/[0.05] w-fit">
                      <div className="h-1 w-1 rounded-full bg-violet-500 shadow-sm dark:shadow-[0_0_8px_rgba(139,92,246,0.6)]" />
                      <p className="text-[10px] font-black text-slate-500 dark:text-white/40 uppercase tracking-[0.2em]">
                        ID: {c.company_code || 'LYN-PRD-01'}
                      </p>
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-6 w-6 text-white/5 group-hover:text-violet-500 group-hover:translate-x-1 transition-all" />
              </CardContent>
            </Card>
          </motion.button>
        ))}

        {companies.length === 0 && (
          <div className="p-16 text-center border border-dashed border-slate-200 dark:border-white/5 rounded-[40px] bg-white/[0.01]">
            <p className="text-[10px] font-black text-slate-500 dark:text-white/20 uppercase tracking-[0.4em] italic leading-relaxed">
              No se detectan protocolos corporativos <br/> vinculados a su identidad
            </p>
          </div>
        )}

        {/* Footer de Acciones */}
        <div className="flex flex-col items-center pt-10 space-y-10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 text-[10px] font-black text-slate-500 dark:text-white/20 hover:text-red-500/60 transition-all uppercase tracking-[0.3em] group"
          >
            <LogOut className="h-3.5 w-3.5 group-hover:-translate-x-1 transition-transform" />
            Cerrar Terminal Maestra
          </button>
        </div>
      </div>
    </div>
  );
}
