"use client";

import React, { useState } from "react";
import { IAMUser, CompanyPermission } from "@/types/iam";
import { 
  X, Shield, Fingerprint, Activity, Clock, Mail, 
  Settings, Save, MoreVertical, Trash2, ShieldAlert,
  UserCheck, Loader2, ChevronRight, Layers, Lock,
  Key, Radio, Database, Server
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { UserSummaryTab } from "./tabs/UserSummaryTab";
import { UserPermissionsTab } from "./tabs/UserPermissionsTab";
import { UserCompaniesTab } from "./tabs/UserCompaniesTab";
import { UserSecurityTab } from "./tabs/UserSecurityTab";
import { LinkCompanyModal } from "./modals/LinkCompanyModal";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface UserDetailPanelProps {
  user: IAMUser;
  currentUser: IAMUser;
  allCompanies?: any[];
  onClose: () => void;
  onUpdateUser: (user: IAMUser) => void;
}

type TabType = "summary" | "companies" | "permissions" | "security" | "audit";

const getRiskStyle = (score: string) => {
    switch (score) {
        case "CRITICAL": return "text-rose-500 bg-rose-500/10 border-rose-500/20";
        case "HIGH": return "text-orange-500 bg-orange-500/10 border-orange-500/20";
        case "MEDIUM": return "text-amber-500 bg-amber-500/10 border-amber-500/20";
        default: return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
    }
};

export function UserDetailPanel({
  user,
  currentUser,
  allCompanies = [],
  onClose,
  onUpdateUser,
}: UserDetailPanelProps) {
  const [activeTab, setActiveTab] = useState<TabType>("summary");
  const [isSaving, setIsSaving] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  
  // Extend IAMUser locally to support 'companies'
  const [editedUser, setEditedUser] = useState<any>({ 
    ...user,
    companies: (user as any).companies || []
  });

  // Debug: log when user changes
  React.useEffect(() => {
    console.log("[UserDetailPanel] User changed:", user.id, user.full_name);
    console.log("[UserDetailPanel] User companies data:", (user as any).companies);
    setEditedUser({
      ...user,
      companies: (user as any).companies || []
    });
  }, [user.id, user]);

  const tabs: { id: TabType; label: string; icon: any }[] = [
    { id: "summary", label: "RESUMEN", icon: Activity },
    { id: "companies", label: "EMPRESAS", icon: Database },
    { id: "permissions", label: "PERMISOS", icon: Layers },
    { id: "security", label: "SEGURIDAD", icon: Shield },
    { id: "audit", label: "AUDITORÍA", icon: Server },
  ];

  const isSuperior = (user?.security_level || 0) > (currentUser?.security_level || 0);
  const isSelf = user.id === currentUser.id;

  const persistCompanyLinks = async (companies: CompanyPermission[]) => {
    const directCompanies = companies.filter(company => company.origin !== "BYPASS");

    for (const company of directCompanies) {
        const res = await fetch("/api/users/companies", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                userId: user.id,
                companyId: company.company_id,
                roleInCompany: company.role_in_company || "Operator"
            })
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.error || `No se pudo guardar ${company.company_name}`);
        }
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
        await persistCompanyLinks(editedUser.companies || []);

        const res = await fetch("/api/users", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                id: editedUser.id,
                full_name: editedUser.full_name,
                role: editedUser.role,
                department: editedUser.team || editedUser.department,
                security_level: editedUser.security_level,
                status: editedUser.status
            })
        });
        const data = await res.json();
        if (data.success) {
            const updatedUser = { ...editedUser, ...data.data, companies: editedUser.companies || [] };
            setEditedUser(updatedUser);
            onUpdateUser(updatedUser);
            toast.success("Sincronización completa", {
                description: "La identidad ha sido actualizada en todos los nodos.",
                icon: "🧬"
            });
        } else {
            toast.error(data.error || "Error al actualizar");
        }
    } catch (err) {
        toast.error("Error de conexión");
    } finally {
        setIsSaving(false);
    }
  };

  const [isDeleting, setIsDeleting] = useState(false);
  const handleDelete = async () => {
    if (isSuperior) {
        toast.error("Protección de Rango: No puedes eliminar a un usuario con mayor nivel de seguridad.");
        return;
    }
    if (isSelf) {
        toast.error("Operación no válida: No puedes eliminar tu propia identidad desde este panel.");
        return;
    }
    if (!confirm(`¿Estás seguro de que deseas eliminar permanentemente a ${user.full_name}? Se recomienda DESACTIVAR el acceso en su lugar para mantener trazabilidad histórica.`)) return;
    
    setIsDeleting(true);
    try {
        const res = await fetch(`/api/users?id=${user.id}`, { method: "DELETE" });
        const data = await res.json();
        if (data.success) {
            toast.success("Identidad revocada con éxito");
            onClose();
            window.location.reload(); 
        } else {
            toast.error(data.error || "Error al eliminar");
        }
    } catch (err) {
        toast.error("Error de conexión");
    } finally {
        setIsDeleting(false);
    }
  };

  const handleToggleStatus = async () => {
    const isActivating = user.status?.toLowerCase() !== "active";
    const newStatus = isActivating ? "active" : "blocked";
    setIsSaving(true);
    try {
        const res = await fetch("/api/users", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: user.id, status: newStatus })
        });
        const data = await res.json();
        if (data.success) {
            onUpdateUser(data.data);
            toast.success(newStatus === "active" ? "Identidad reactivada" : "Identidad suspendida");
        }
    } catch (err) {
        toast.error("Error de conexión");
    } finally {
        setIsSaving(false);
    }
  };

  const handleResetPassword = async () => {
    try {
        const res = await fetch("/api/users/auth-actions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userId: user.id, action: "reset_password" })
        });
        const data = await res.json();
        if (data.success) {
            toast.success("Enlace de recuperación enviado", {
                description: "El usuario recibirá instrucciones en su correo corporativo.",
                icon: "📧"
            });
        } else {
            toast.error(data.error);
        }
    } catch (err) {
        toast.error("Error de conexión");
    }
  };

  const handleUpdateField = (field: string, value: any) => {
    setEditedUser(prev => ({ ...prev, [field]: value }));
  };

  const handleAddCompany = async (companiesToAdd: CompanyPermission | CompanyPermission[]) => {
    const list = Array.isArray(companiesToAdd) ? companiesToAdd : [companiesToAdd];
    console.log("[UserDetailPanel] handleAddCompany initiated for:", list.length, "companies");
    
    setIsSaving(true);
    let successCount = 0;
    const previousUser = editedUser;
    const optimisticCompanies = [...(editedUser.companies || []), ...list];
    const optimisticUser = { ...editedUser, companies: optimisticCompanies };
    setEditedUser(optimisticUser);
    onUpdateUser(optimisticUser);

    try {
        for (const company of list) {
            try {
                console.log(`[UserDetailPanel] Linking company: ${company.company_id} (${company.company_name})`);
                await persistCompanyLinks([company]);
                console.log(`[UserDetailPanel] Successfully linked: ${company.company_name}`);
                successCount++;
            } catch (err: any) {
                console.error(`[UserDetailPanel] Failed to link ${company.company_name}:`, err.message);
                toast.error(`Error vinculando ${company.company_name}: ${err.message || 'Fallo desconocido'}`);
            }
        }

        if (successCount > 0) {
            const res = await fetch(`/api/users?ts=${Date.now()}`, { cache: 'no-store' });
            const json = await res.json();
            const freshUser = json.success ? json.data.find((u: any) => u.id === user.id) : null;
            const updatedUser = freshUser || optimisticUser;
            setEditedUser(updatedUser);
            onUpdateUser(updatedUser);

            toast.success(`${successCount} ${successCount === 1 ? 'sociedad vinculada' : 'sociedades vinculadas'} correctamente`, {
                icon: "🔗"
            });
        } else {
            setEditedUser(previousUser);
            onUpdateUser(previousUser);
        }
    } finally {
        setIsSaving(false);
    }
  };

  const handleUpdateRole = async (companyId: string, role: string) => {
    try {
        const res = await fetch("/api/users/companies", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                userId: user.id,
                companyId,
                role
            })
        });
        const data = await res.json();
        if (data.success) {
            const updatedCompanies = (editedUser.companies || []).map((c: any) => 
                c.company_id === companyId ? { ...c, role_in_company: role } : c
            );
            const updatedUser = { ...editedUser, companies: updatedCompanies };
            
            setEditedUser(updatedUser);
            onUpdateUser(updatedUser);
            
            toast.success(`Rol actualizado a ${role.toUpperCase()}`);
        } else {
            toast.error(data.error);
        }
    } catch (err) {
        toast.error("Error de conexión");
    }
  };

  const handleRemoveCompany = async (id: string) => {
    try {
        const res = await fetch(`/api/users/companies?userId=${user.id}&companyId=${id}`, {
            method: "DELETE"
        });
        const data = await res.json();
        if (data.success) {
            const updatedCompanies = (editedUser.companies || []).filter((c: any) => c.company_id !== id);
            const updatedUser = { ...editedUser, companies: updatedCompanies };
            
            setEditedUser(updatedUser);
            onUpdateUser(updatedUser); // Update parent state
            
            toast.success(`Nodo desvinculado`);
        } else {
            toast.error(data.error);
        }
    } catch (err) {
        toast.error("Error de conexión");
    }
  };

  const userAccentColor = user.accent_color || "#7c5cfc";

  return (
    <div className="flex flex-col h-full bg-surf text-prim selection:bg-primary/30">
      {/* Header - Ultra Compact */}
      <div className="p-4 md:p-5 border-b border-border bg-surf-2/50 backdrop-blur-md">
         <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-5 min-w-0">
               <div className="relative group">
                  <div 
                    className="h-12 w-12 rounded-xl border flex items-center justify-center text-lg font-black shadow-xl transition-all group-hover:rotate-3 duration-500 bg-surf"
                    style={{ borderColor: `${userAccentColor}40`, color: userAccentColor }}
                  >
                     {editedUser.full_name?.charAt(0)}
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-lg bg-surf border border-emerald-500/30 flex items-center justify-center text-emerald-500 shadow-lg">
                     <UserCheck size={10} />
                  </div>
               </div>
               
               <div className="space-y-0.5">
                  <div className="flex items-center gap-2.5">
                     <h2 className="text-lg font-black tracking-tighter text-prim leading-none italic">{editedUser.full_name}</h2>
                     <span className={cn("px-1.5 py-0.5 rounded-md text-[6px] font-black uppercase tracking-widest border shadow-sm", getRiskStyle(editedUser.risk_score || "LOW"))}>
                        {editedUser.risk_score || "NORMAL"}
                     </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-mut text-[10px] font-black uppercase tracking-tight">
                     <span style={{ color: userAccentColor }}>{editedUser.role}</span>
                     <span className="h-0.5 w-0.5 rounded-full bg-border" />
                     <span>{editedUser.team || "UNIT_DEFAULT"}</span>
                     <span className="h-0.5 w-0.5 rounded-full bg-border" />
                     <span className="flex items-center gap-1"><Shield size={9} className="opacity-40" style={{ color: userAccentColor }}/> SEG_LV.{editedUser.security_level || 1}</span>
                     <span className="h-0.5 w-0.5 rounded-full bg-border" />
                     <div className="flex items-center gap-1.5">
                             <div className={cn("h-1 w-1 rounded-full", editedUser.status?.toLowerCase() === 'active' ? "bg-emerald-500" : "bg-rose-500")} />
                            {editedUser.status?.toLowerCase() === 'active' ? 'ACTIVO' : 'BLOQUEADO'}
                        </div>
                        <button 
                          onClick={handleToggleStatus}
                          disabled={isSaving || isSuperior}
                          className={cn(
                            "text-[8px] font-black text-mut hover:text-prim underline underline-offset-2 opacity-60 hover:opacity-100 transition-all font-mono",
                            isSuperior && "cursor-not-allowed opacity-20"
                          )}
                        >
                           {isSaving ? "..." : (editedUser.status?.toLowerCase() === 'active' ? '[DESAC]' : '[ACTIV]')}
                        </button>
                      </div>
                  </div>
               </div>
            
            <div className="flex items-center gap-2">

                <button 
                  onClick={handleDelete}
                  disabled={isDeleting || isSaving || isSuperior || isSelf}
                  className={cn(
                    "h-8 w-8 rounded-lg bg-surf-2 border border-border flex items-center justify-center text-mut hover:text-rose-500 hover:bg-rose-500/10 hover:border-rose-500/20 transition-all active:scale-95 group",
                    (isSuperior || isSelf) && "opacity-20 cursor-not-allowed pointer-events-none"
                  )}
                  title={isSuperior ? "Rango Insuficiente" : isSelf ? "No puedes eliminarte a ti mismo" : "Eliminar Usuario"}
               >
                  {isDeleting ? <Loader2 size={10} className="animate-spin" /> : <Trash2 size={12} className="group-hover:scale-110" />}
               </button>
               <div className="h-6 w-px bg-border mx-1" />
               <button 
                onClick={handleSave}
                disabled={isSaving || isDeleting || isSuperior}
                className={cn(
                    "group flex items-center gap-2 rounded-lg border border-border bg-surf-2 px-4 py-2 text-[10px] font-black uppercase tracking-widest text-sec transition-all hover:text-prim hover:bg-surf hover:border-primary/30 active:scale-95 shadow-sm",
                    isSuperior && "opacity-50 cursor-not-allowed"
                )}
               >
                  {isSaving ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} className="group-hover:text-primary" />} 
                  {isSuperior ? "Protección de Rango" : "Guardar Cambios"}
               </button>
               <button 
                 onClick={onClose}
                 className="h-8 w-8 rounded-lg bg-surf-2 border border-border flex items-center justify-center text-mut hover:text-prim hover:bg-surf-2 transition-all active:scale-95"
               >
                 <X size={12} />
               </button>
            </div>
         </div>

         {/* Navigation - Minimalist */}
         <div className="flex flex-wrap items-center gap-0.5 p-1 bg-surf-2 rounded-xl border border-border w-fit shadow-inner">
            {tabs.map((tab) => (
               <button
                 key={tab.id}
                 onClick={() => setActiveTab(tab.id)}
                 className={cn(
                    "relative flex items-center gap-2 px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-[0.1em] transition-all group overflow-hidden shadow-none",
                    activeTab === tab.id 
                      ? "text-prim bg-surf shadow-sm border border-border" 
                      : "text-mut hover:text-sec hover:bg-surf-2/50"
                 )}
               >
                  <tab.icon size={11} className={cn("transition-colors", activeTab === tab.id ? "opacity-100" : "opacity-30 group-hover:opacity-100")} style={{ color: activeTab === tab.id ? userAccentColor : undefined }} />
                  {tab.label}
               </button>
            ))}
         </div>
      </div>

      {/* Content Area - Optimized Padding */}
      <div className="scrollbar-glass flex-1 space-y-5 overflow-y-auto p-5 pb-20">
         <AnimatePresence mode="wait">
            {activeTab === "summary" && (
               <motion.div 
                 key="summary" 
                 initial={{ opacity: 0, x: 5 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -5 }}
               >
                  <UserSummaryTab user={editedUser} onChange={handleUpdateField} />
               </motion.div>
            )}

            {activeTab === "companies" && (
               <motion.div 
                 key="companies" 
                 initial={{ opacity: 0, x: 5 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -5 }}
               >
                  <UserCompaniesTab 
                    userId={user.id}
                    companies={editedUser.companies}
                    onAddCompany={() => setIsLinkModalOpen(true)}
                    onRemoveCompany={handleRemoveCompany}
                    onUpdateRole={handleUpdateRole}
                  />
               </motion.div>
            )}
            
            {activeTab === "permissions" && (
               <motion.div 
                 key="permissions" 
                 initial={{ opacity: 0, x: 5 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -5 }}
               >
                  <UserPermissionsTab user={editedUser} />
               </motion.div>
            )}

            {activeTab === "security" && (
               <motion.div 
                 key="security" 
                 initial={{ opacity: 0, x: 5 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -5 }}
               >
                  <UserSecurityTab 
                    user={editedUser} 
                    onUpdateUser={handleUpdateField}
                    onResetPassword={handleResetPassword}
                  />
               </motion.div>
            )}
            
            {!["summary", "companies", "permissions", "security"].includes(activeTab) && (
               <div className="py-20 text-center flex flex-col items-center gap-4">
                  <Database size={60} strokeWidth={0.5} className="text-mut opacity-20" />
                  <p className="text-[9px] font-black uppercase tracking-[0.3em] text-mut italic opacity-30">Módulo Restringido</p>
               </div>
            )}
         </AnimatePresence>
      </div>

      {/* Internal Context Bar */}
      <div className="p-2.5 border-t border-border bg-surf flex items-center justify-between text-[6.5px] font-black uppercase tracking-widest text-mut">
         <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5"><Key size={7} className="opacity-40" style={{ color: userAccentColor }}/> ID: {editedUser?.id?.substring(0,6)}-HUB</span>
            <span className="flex items-center gap-1.5 text-emerald-500/80"><Radio size={7} className="animate-pulse"/> SECURED_STREAM</span>
         </div>
         <div className="flex items-center gap-4">
            <span>V_2.0.6</span>
            <span className="italic opacity-60" style={{ color: userAccentColor }}>{currentUser?.full_name?.split(' ')[0] || "SYS"}_AUDIT</span>
         </div>
      </div>

      <LinkCompanyModal 
        isOpen={isLinkModalOpen}
        onClose={() => setIsLinkModalOpen(false)}
        onConfirm={handleAddCompany}
        availableCompanies={allCompanies.filter(c => !((editedUser.companies || []) as any[]).find(uc => uc.company_id === c.id))}
      />
    </div>
  );
}
