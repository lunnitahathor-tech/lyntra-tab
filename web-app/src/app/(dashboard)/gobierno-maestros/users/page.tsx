"use client";

import React, { useState, useEffect, useMemo } from "react";
import { UserDetailPanel } from "@/components/settings/users/UserDetailPanel";
import { IAMUser } from "@/types/iam";
import { 
  Users, ShieldCheck, Fingerprint, AlertTriangle, UserPlus, 
  Shield, Plus, Search, Mail, Clock, Activity, Settings, 
  X, Check, Trash2, Edit3, UserCheck, ChevronRight, Loader2, Filter, Copy, Key,
  Building2, Globe, ShieldAlert, ShieldX, RefreshCw
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useUser } from "@/contexts/UserContext";
import { cn } from "@/lib/utils";
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { useCompany } from "@/contexts/CompanyContext";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

// --- Types ---
interface ExtendedUser extends IAMUser {
  team: string;
  security_level: number;
}

export default function UsersGovernancePage() {
  const { user: authUser, loading: authLoading } = useUser();
  const [users, setUsers] = useState<ExtendedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<ExtendedUser | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  
  // Modals
  const { companies: allCompanies } = useCompany();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newUserData, setNewUserData] = useState({
    email: "",
    username: "",
    full_name: "",
    role: "Operador",
    department: "Tesorería",
    company_id: "all",
    manual_password: "",
    send_invitation: true,
    activate_immediately: true,
    internal_note: ""
  });
  const [isCreating, setIsCreating] = useState(false);
  
  // Handoff Dialog State
  const [handoffData, setHandoffData] = useState<{ email: string, username?: string, temp_password: string } | null>(null);

  // Validation Errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Catalogs
  const [catalogs, setCatalogs] = useState<{ roles: any[], departments: any[], companies: any[] }>({ 
    roles: [], 
    departments: [],
    companies: []
  });

  // Map authUser to IAMUser — must be declared BEFORE any early return
  const mappedAuthUser: IAMUser | null = useMemo(() => {
    if (!authUser) return null;
    return {
      id: authUser.id,
      email: authUser.email,
      full_name: authUser.full_name || authUser.name || null,
      avatar_url: null,
      status: "ACTIVE",
      role: authUser.role || "Operador",
      team: authUser.department || "Tesorería",
      mfa_enabled: false,
      mfa_methods: [],
      last_login: null,
      last_login_ip: null,
      last_login_location: null,
      password_age_days: 0,
      active_sessions: 1,
      risk_score: "LOW",
      security_level: authUser.security_level || 1,
      accent_color: authUser.accent_color,
    };
  }, [authUser]);

  // Sync users
  useEffect(() => {
    fetchUsers();
    fetchCatalogs();
  }, []);

  const fetchCatalogs = async () => {
    try {
        const res = await fetch("/api/governance/catalogs");
        const data = await res.json();
        if (data.success) {
            // Apply fallbacks if empty
            const roles = data.data.roles?.length > 0 ? data.data.roles : [
                { id: "r1", name: "Operador" },
                { id: "r2", name: "Administrador" },
                { id: "r3", name: "Auditor" }
            ];
            const departments = data.data.departments?.length > 0 ? data.data.departments : [
                { id: "d1", name: "Tesorería" },
                { id: "d2", name: "Finanzas" },
                { id: "d3", name: "Sistemas" }
            ];
            console.log("[Governance] Catalogs sync complete:", {
                roles: roles.length,
                depts: departments.length,
                companies: data.data.companies?.length
            });
            setCatalogs({ 
                roles, 
                departments,
                companies: data.data.companies || []
            });
        } else {
            console.warn("[Governance] Catalogs API returned success:false", data.error);
        }
    } catch (err) {
        console.error("Catalog fetch error:", err);
        // Secure fallbacks while preserving structure
        setCatalogs(prev => ({
            ...prev,
            roles: prev.roles?.length ? prev.roles : [{ id: "r1", name: "Operador" }],
            departments: prev.departments?.length ? prev.departments : [{ id: "d1", name: "Tesorería" }]
        }));
    }
  };

  const fetchUsers = async () => {
    try {
      console.log("[Governance] Syncing users...");
      setLoading(true);
      const res = await fetch(`/api/users?ts=${Date.now()}`);
      
      if (!res.ok) {
        const errorText = await res.text();
        console.error("[Governance] Fetch Error Status:", res.status, errorText);
        toast.error(`Error de servidor (${res.status})`, { description: "No se pudo obtener la lista de usuarios." });
        setLoading(false);
        return;
      }

      const data = await res.json();
      console.log("[Governance] Received data:", data);
      
      if (data.success) {
        const mappedUsers = data.data.map((u: any) => ({
          ...u,
          team: u.metadata?.department || u.department || "Tesorería",
          mfa_enabled: u.mfa_enabled || false,
          mfa_methods: u.mfa_methods || [],
          risk_score: u.risk_score || "LOW",
          security_level: u.security_level || 1,
          last_login: u.last_login || null
        }));
        
        console.log("[Governance] First user companies sample:", mappedUsers[0]?.companies);
        setUsers(mappedUsers);
        console.log(`[Governance] Mapped ${mappedUsers.length} users.`);

        // If a user was selected, try to find their updated version in the new list
        if (selectedUser) {
          const updated = mappedUsers.find((u: ExtendedUser) => u.id === selectedUser.id);
          if (updated) setSelectedUser(updated);
        } else if (mappedUsers.length > 0) {
          setSelectedUser(mappedUsers[0]);
        }
      } else {
        toast.error("Error en respuesta", { description: data.error || "La API devolvió un estado fallido." });
      }
    } catch (error: any) {
      console.error("[Governance] Fetch Exception:", error);
      toast.error("Fallo de conexión", { description: "Verifica tu red o el estado del servidor." });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async () => {
    console.log("[Governance] Attempting to create user:", newUserData);
    
    // Clear previous errors
    const newErrors: Record<string, string> = {};
    
    if (!newUserData.full_name) newErrors.full_name = "El nombre es obligatorio";
    if (!newUserData.email) {
      newErrors.email = "El email es obligatorio";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(newUserData.email)) {
        newErrors.email = "Formato de email inválido";
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error("Datos insuficientes", { description: "Por favor corrige los errores resaltados en rojo." });
      return;
    }

    setErrors({});
    setIsCreating(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newUserData,
          company_id: newUserData.company_id === "all" ? null : newUserData.company_id
        }),
      });
      const data = await res.json();
      if (data.success) {
        // Refresh full list to ensure server-sync
        await fetchUsers();
        
        // Reset filters
        setSearchTerm("");
        setStatusFilter("ALL");
        setRoleFilter("ALL");
        
        // Explicitly found and select the new user in the fresh list
        setUsers(prev => {
          const created = prev.find(u => u.email.toLowerCase() === newUserData.email.toLowerCase());
          if (created) setSelectedUser(created);
          return prev;
        });

        setIsAddModalOpen(false);
        
        if (newUserData.send_invitation) {
           toast.success("Invitación enviada correctamente.");
        } else {
           toast.success("Usuario creado correctamente.");
        }
        
        if (data.temp_password) {
          setHandoffData({ 
            email: newUserData.email, 
            username: newUserData.username,
            temp_password: data.temp_password 
          });
        }

        setNewUserData({ 
            email: "", 
            username: "",
            full_name: "", 
            role: "Operador", 
            department: "Tesorería",
            company_id: "all",
            manual_password: "",
            send_invitation: true,
            activate_immediately: true,
            internal_note: ""
        });

      } else {
        toast.error(data.error || "Fallo en registro.");
      }
    } catch (error) {
      console.error("Create error:", error);
      toast.error("Fallo de red.");
    } finally {
      setIsCreating(false);
    }
  };

  if (authLoading || loading) {
    return (
        <EnterprisePageTemplate title="Usuarios" description="Sincronizando identidades..." status="loading">
            <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
                <Loader2 className="animate-spin h-8 w-8 text-primary" />
                <p className="text-[10px] font-black uppercase tracking-widest text-mut">Nexus_Identity_Stream</p>
            </div>
        </EnterprisePageTemplate>
    );
  }

  const activeCount = users.filter(u => u.status?.toLowerCase() === "active").length;
  const companyCatalog = catalogs.companies.length > 0 ? catalogs.companies : allCompanies;
  const filteredUsers = users.filter(u => {
    const matchesSearch = u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         u.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || u.status?.toLowerCase() === statusFilter.toLowerCase();
    const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
    
    return matchesSearch && matchesStatus && matchesRole;
  });

  // mappedAuthUser is declared above the early-return guard (hook order fix)

  return (
    <EnterprisePageTemplate
        title="Gestión de Usuarios"
        description="Control de usuarios, privilegios y auditoría de accesos"
        breadcrumb={["Gobierno & Maestros", "Usuarios"]}
        actions={
            <div className="flex items-center gap-3 relative z-20">
                <div className="flex items-center gap-4 px-4 py-2 rounded-xl bg-surf border border-border shadow-sm">
                    <div className="flex flex-col">
                        <span className="text-[8px] font-black text-mut uppercase tracking-widest leading-none">Activos</span>
                        <span className="text-xs font-black text-emerald-500 italic tracking-tighter mt-1">{activeCount}</span>
                    </div>
                    <div className="h-6 w-px bg-border" />
                    <div className="flex flex-col">
                        <span className="text-[8px] font-black text-mut uppercase tracking-widest leading-none">Totales</span>
                        <span className="text-xs font-black text-prim italic tracking-tighter mt-1">{users.length}</span>
                    </div>
                </div>
                <Button 
                    onClick={() => {
                        console.log("Opening Add Modal...");
                        setIsAddModalOpen(true);
                    }} 
                    className="h-10 px-6 rounded-xl bg-primary hover:bg-primary/90 text-on-accent text-[10px] font-black uppercase tracking-widest shadow-xl transition-all active:scale-95"
                >
                    <Plus className="mr-2 h-3 w-3" /> Nuevo Usuario
                </Button>
            </div>
        }
    >
      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6 items-start h-[calc(100vh-280px)] min-h-[700px] animate-in fade-in slide-in-from-bottom-4 duration-1000 pb-10">
          
          {/* User Explorer Sidebar */}
          <div className="flex flex-col h-full rounded-[2.5rem] bg-surf border border-border overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-border space-y-3">
               <div className="relative group">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-mut group-focus-within:text-primary transition-colors" />
                  <input 
                    type="text" 
                    placeholder="Buscar por nombre o email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full h-10 bg-surf-2 border border-border rounded-xl pl-10 pr-4 text-[12px] font-medium text-prim focus:outline-none focus:ring-1 focus:ring-primary/20 focus:border-primary/50 transition-all placeholder:text-mut"
                  />
               </div>
               <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-mut uppercase tracking-widest leading-none tracking-tighter italic">Resultados: {filteredUsers.length}</span>
                    <button 
                      onClick={() => fetchUsers()} 
                      disabled={loading}
                      className="p-1 hover:bg-surf-2 rounded-md transition-all active:scale-95 disabled:opacity-50"
                      title="Sincronizar"
                    >
                      <RefreshCw className={cn("h-3 w-3 text-mut", loading && "animate-spin text-primary")} />
                    </button>
                  </div>
                   <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="h-7 w-fit text-[9px] font-black tracking-widest uppercase border-border bg-surf-2 rounded-lg px-2">
                        <Filter className="mr-1.5 h-3 w-3 opacity-60" /> 
                        <SelectValue placeholder="Estado" />
                      </SelectTrigger>
                      <SelectContent className="bg-surf border-border rounded-xl">
                        <SelectItem value="ALL" className="text-[9px] font-black uppercase">TODOS</SelectItem>
                        <SelectItem value="ACTIVE" className="text-[9px] font-black uppercase text-emerald-500">ACTIVOS</SelectItem>
                        <SelectItem value="BLOCKED" className="text-[9px] font-black uppercase text-rose-500">BLOQUEADOS</SelectItem>
                      </SelectContent>
                   </Select>
               </div>
            </div>
            
            <div className="scrollbar-glass flex-1 space-y-1 overflow-y-auto p-3 scroll-smooth">
               {filteredUsers.length > 0 ? (
                 <>
                   {filteredUsers.map((user) => (
                      <motion.div
                        layout
                        key={user.id}
                        onClick={() => setSelectedUser(user)}
                        className={cn(
                          "p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between group",
                          selectedUser?.id === user.id 
                            ? "bg-primary/5 border-primary/20 shadow-lg" 
                            : "bg-transparent border-transparent hover:bg-surf-2/50"
                        )}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={cn(
                            "h-10 w-10 rounded-xl flex items-center justify-center text-sm font-black shrink-0 transition-all",
                            selectedUser?.id === user.id ? "bg-primary text-on-accent shadow-lg shadow-primary/20" : "bg-surf-2 text-sec"
                          )}>
                            {user.full_name?.charAt(0) || "U"}
                          </div>
                          <div className="min-w-0 space-y-1">
                            <h4 className={cn("text-[13px] font-black truncate leading-none transition-colors italic tracking-tighter", selectedUser?.id === user.id ? "text-prim" : "text-prim/80")}>
                              {user.full_name}
                            </h4>
                            <p className={cn("text-[10px] font-bold truncate uppercase tracking-widest leading-none", selectedUser?.id === user.id ? "text-sec" : "text-mut")}>
                              {user.email}
                            </p>
                          </div>
                        </div>
                        <ChevronRight size={14} className={cn("transition-all", selectedUser?.id === user.id ? "text-primary translate-x-1" : "text-mut opacity-0 group-hover:opacity-100")} />
                      </motion.div>
                   ))}
                 </>
               ) : (
                 <div className="py-20 text-center space-y-3">
                    <Users size={40} className="mx-auto text-mut opacity-20" />
                    <p className="text-[11px] font-black uppercase tracking-[0.3em] text-mut opacity-30">Vault Vacío</p>
                 </div>
               )}
            </div>
          </div>

          {/* Unified Detail Workspace */}
          <div className="h-full rounded-[2.5rem] border border-border overflow-hidden shadow-2xl bg-surf">
            <AnimatePresence mode="wait">
              {selectedUser ? (
                <motion.div
                  key={selectedUser.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.5 }}
                  className="h-full"
                >
                  <UserDetailPanel
                    user={selectedUser}
                    currentUser={mappedAuthUser || selectedUser}
                    allCompanies={companyCatalog}
                    onClose={() => setSelectedUser(null)}
                    onUpdateUser={(updated) => {
                      setUsers(prev => prev.map(u => u.id === updated.id ? (updated as ExtendedUser) : u));
                      setSelectedUser(updated as ExtendedUser);
                      toast.success("Usuario actualizado.");
                    }}
                  />
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-sec space-y-6">
                  <div className="p-10 rounded-full bg-surf-2 border border-border animate-pulse shadow-inner">
                    <ShieldCheck size={80} strokeWidth={0.5} className="text-mut" />
                  </div>
                  <div className="text-center space-y-1">
                    <h3 className="text-[12px] font-black text-prim uppercase tracking-[0.5em] italic">Detalle de Usuario</h3>
                    <p className="text-[9px] font-black text-mut uppercase tracking-widest">Seleccione un perfil para ver su configuración</p>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>
      </div>

      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="sm:max-w-[550px] bg-surf border border-border rounded-[2.5rem] p-0 shadow-3xl text-prim overflow-hidden">
          <div className="p-8 space-y-8">
            <DialogHeader className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center border border-primary/20 shadow-lg shadow-primary/10">
                  <UserPlus size={24} className="text-primary"/>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-full hover:bg-surf-2 text-sec"
                >
                  <X size={20} />
                </Button>
              </div>
              <div className="space-y-1">
                <DialogTitle className="text-2xl font-black italic tracking-tighter uppercase text-prim">Crear usuario</DialogTitle>
                <DialogDescription className="text-sec text-[11px] font-medium uppercase tracking-[0.15em]">
                  Configura los datos básicos y el acceso inicial del usuario.
                </DialogDescription>
              </div>
            </DialogHeader>

            <div className="space-y-8 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
              {/* BLOQUE 1 — DATOS BÁSICOS */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 border-b border-border pb-2">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">01. Datos Básicos</h4>
                </div>
                <div className="grid gap-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-[0.2em] text-mut ml-1">Nombre completo *</label>
                    <Input 
                      value={newUserData.full_name} 
                      onChange={(e) => {
                        setNewUserData({...newUserData, full_name: e.target.value});
                        if (errors.full_name) setErrors(prev => ({ ...prev, full_name: "" }));
                      }} 
                      placeholder="Nombre y apellidos" 
                      className={cn(
                        "h-12 bg-surf-2 border-border rounded-xl text-[13px] font-bold text-prim focus:ring-primary/20 focus:border-primary/50 transition-all placeholder:text-mut/40",
                        errors.full_name && "border-rose-500/50 ring-1 ring-rose-500/20"
                      )} 
                    />
                    {errors.full_name && <p className="text-[9px] font-black text-rose-500 uppercase italic tracking-widest ml-1 animate-in fade-in slide-in-from-left-2">{errors.full_name}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-[0.2em] text-mut ml-1">Correo corporativo *</label>
                    <Input 
                      type="email"
                      value={newUserData.email} 
                      onChange={(e) => {
                        setNewUserData({...newUserData, email: e.target.value});
                        if (errors.email) setErrors(prev => ({ ...prev, email: "" }));
                      }} 
                      placeholder="usuario@empresa.com" 
                      className={cn(
                        "h-12 bg-surf-2 border-border rounded-xl text-[13px] font-bold text-prim focus:ring-primary/20 focus:border-primary/50 transition-all placeholder:text-mut/40",
                        errors.email && "border-rose-500/50 ring-1 ring-rose-500/20"
                      )} 
                    />
                    {errors.email && <p className="text-[9px] font-black text-rose-500 uppercase italic tracking-widest ml-1 animate-in fade-in slide-in-from-left-2">{errors.email}</p>}
                  </div>
                </div>
              </section>

              {/* BLOQUE 2 — ACCESO INICIAL */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 border-b border-border pb-2">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">02. Acceso Inicial</h4>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-[0.2em] text-mut ml-1">Rol *</label>
                    <Select value={newUserData.role} onValueChange={(val: any) => setNewUserData({...newUserData, role: val})}>
                      <SelectTrigger className="h-12 bg-surf-2 border-border rounded-xl text-[12px] font-bold text-prim uppercase tracking-widest">
                        <SelectValue placeholder="Seleccionar rol" />
                      </SelectTrigger>
                      <SelectContent className="bg-surf border-border rounded-2xl text-prim z-[10005]">
                        {Array.isArray(catalogs?.roles) && catalogs.roles.map(r => (
                          <SelectItem key={r.id} value={r.name} className="text-[10px] font-black uppercase tracking-widest italic">{r.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-[0.2em] text-mut ml-1">Área *</label>
                     <Select value={newUserData.department} onValueChange={(val) => setNewUserData({...newUserData, department: val})}>
                      <SelectTrigger className="h-12 bg-surf-2 border-border rounded-xl text-[12px] font-bold text-prim uppercase tracking-widest">
                        <SelectValue placeholder="Seleccionar área" />
                      </SelectTrigger>
                      <SelectContent className="bg-surf border-border rounded-2xl text-prim z-[10005]">
                        {Array.isArray(catalogs?.departments) && catalogs.departments.map(d => (
                           <SelectItem key={d.id} value={d.name} className="text-[10px] font-black uppercase tracking-widest italic">{d.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-[0.2em] text-mut ml-1">Empresa / Sociedad</label>
                  <Select value={newUserData.company_id} onValueChange={(val) => setNewUserData({...newUserData, company_id: val})}>
                    <SelectTrigger className="h-12 bg-surf-2 border-border rounded-xl text-[12px] font-bold text-prim uppercase tracking-widest">
                      <div className="flex items-center gap-2">
                        {newUserData.company_id === "all" ? <Globe size={14} className="text-primary" /> : <Building2 size={14} className="text-primary" />}
                        <SelectValue placeholder={allCompanies.length === 0 ? "Cargando..." : "Seleccionar empresa"} />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="bg-surf border-border rounded-2xl text-prim max-h-[200px] z-[10005]">
                      <SelectItem value="all" className="text-[10px] font-black uppercase tracking-widest italic">GLOBAL / HOLDING</SelectItem>
                      {allCompanies.map(c => (
                        <SelectItem key={c.id} value={c.id} className="text-[10px] font-black uppercase tracking-widest italic">
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </section>

              {/* BLOQUE 3 — CREDENCIALES */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 border-b border-border pb-2">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">03. Credenciales de Acceso</h4>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-[0.2em] text-mut ml-1">Username (Nodo Alias)</label>
                    <Input 
                      value={newUserData.username} 
                      onChange={(e) => setNewUserData({...newUserData, username: e.target.value})} 
                      placeholder="Ej: jsmith_01" 
                      className="h-12 bg-surf-2 border-border rounded-xl text-[13px] font-bold text-prim focus:ring-primary/20 focus:border-primary/50 transition-all placeholder:text-mut/40" 
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-[0.2em] text-mut ml-1">Password Manual (Opcional)</label>
                    <Input 
                      type="password"
                      value={newUserData.manual_password} 
                      onChange={(e) => setNewUserData({...newUserData, manual_password: e.target.value})} 
                      placeholder="Clave personalizada" 
                      className="h-12 bg-surf-2 border-border rounded-xl text-[13px] font-bold text-prim focus:ring-primary/20 focus:border-primary/50 transition-all placeholder:text-mut/40" 
                    />
                    <p className="text-[7.5px] font-bold text-mut uppercase tracking-widest opacity-60 ml-1">Si se deja vacío, se generará una automática.</p>
                  </div>
                </div>
              </section>

              {/* BLOQUE 4 — OPCIONES ADICIONALES */}
              <section className="space-y-6">
                <div className="flex items-center gap-2 border-b border-border pb-2">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">04. Opciones de Activación</h4>
                </div>
                
                <div className="grid grid-cols-2 gap-8">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-surf-2 border border-border shadow-sm">
                    <div className="space-y-0.5">
                      <p className="text-[10px] font-black text-prim uppercase italic tracking-tighter">Enviar invitación</p>
                      <p className="text-[7.5px] font-bold text-mut uppercase tracking-widest">Notificar por email</p>
                    </div>
                    <Switch 
                      checked={newUserData.send_invitation}
                      onCheckedChange={(checked) => setNewUserData({...newUserData, send_invitation: checked})}
                      className="data-[state=checked]:bg-primary"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl bg-surf-2 border border-border shadow-sm">
                    <div className="space-y-0.5">
                      <p className="text-[10px] font-black text-prim uppercase italic tracking-tighter">Activar ahora</p>
                      <p className="text-[7.5px] font-bold text-mut uppercase tracking-widest">Acceso inmediato</p>
                    </div>
                    <Switch 
                      checked={newUserData.activate_immediately}
                      onCheckedChange={(checked) => setNewUserData({...newUserData, activate_immediately: checked})}
                      className="data-[state=checked]:bg-primary"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-[0.2em] text-mut ml-1">Nota interna (Opcional)</label>
                  <Textarea 
                    value={newUserData.internal_note}
                    onChange={(e) => setNewUserData({...newUserData, internal_note: e.target.value})}
                    placeholder="Escribe una breve observación operativa..."
                    className="min-h-[80px] bg-surf-2 border-border rounded-xl text-[11px] font-medium text-sec focus:ring-primary/20 focus:border-primary/50 transition-all placeholder:text-mut/40 leading-relaxed"
                  />
                </div>
              </section>
            </div>

            <DialogFooter className="gap-3 pt-4 border-t border-border">
              <Button 
                variant="outline" 
                onClick={() => setIsAddModalOpen(false)} 
                className="flex-1 h-12 border-border bg-surf-2 text-sec text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-surf hover:text-prim"
              >
                Cancelar
              </Button>
              <Button 
                onClick={handleCreateUser} 
                disabled={isCreating}
                className="flex-[2] h-12 bg-primary hover:bg-primary/90 text-on-accent text-[10px] font-black uppercase tracking-widest rounded-xl shadow-xl shadow-primary/20 active:scale-[0.98] transition-all"
              >
                {isCreating ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="animate-spin h-4 w-4" />
                    <span>{newUserData.send_invitation ? "Sincronizando acceso..." : "Creando usuario..."}</span>
                  </div>
                ) : (
                  <span>{newUserData.send_invitation ? "Sincronizar e Invitar" : "Forzar Creación Nodo"}</span>
                )}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!handoffData} onOpenChange={(open) => { if (!open) setHandoffData(null); }}>
          <DialogContent className="sm:max-w-[450px] bg-surf border border-emerald-500/20 rounded-[2.5rem] p-8 shadow-[0_20px_50px_rgba(16,185,129,0.15)] text-prim">
              <DialogHeader className="mb-6 space-y-4">
                  <div className="h-12 w-12 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                      <ShieldCheck size={24} className="text-emerald-500" />
                  </div>
                  <div className="space-y-1">
                      <DialogTitle className="text-xl font-black italic tracking-tighter text-prim flex items-center gap-2">Credenciales Generadas <Check size={18} className="text-emerald-500"/></DialogTitle>
                      <DialogDescription className="text-sec text-[11px] uppercase tracking-widest leading-relaxed">Identidad aprovisionada con éxito en el Nexus de datos.</DialogDescription>
                  </div>
              </DialogHeader>

              <div className="bg-rose-500/5 border border-rose-500/20 rounded-xl p-4 mb-2 flex items-start gap-3">
                  <AlertTriangle size={16} className="text-rose-500 mt-0.5 shrink-0" />
                  <p className="text-[10px] font-black text-rose-500 uppercase tracking-widest leading-relaxed">
                      Copia estas credenciales ahora. Nodo inmutable.
                  </p>
              </div>

              <div className="bg-surf-2 border border-border rounded-xl p-4 flex flex-col gap-4 relative shadow-inner mt-4">
                  <div className="space-y-1">
                      <span className="text-[9px] font-black text-mut uppercase tracking-widest">Usuario / Email</span>
                      <div className="flex items-center justify-between bg-surf/50 px-3 py-2 rounded-lg border border-border">
                          <span className="text-xs font-bold text-prim">{handoffData?.username || handoffData?.email}</span>
                          <Button 
                            variant="ghost" size="icon" className="h-6 w-6 text-mut hover:text-prim"
                            onClick={() => {
                                navigator.clipboard.writeText(handoffData?.username || handoffData?.email || "");
                                toast.success("Usuario copiado");
                            }}
                          >
                             <Copy size={12} />
                          </Button>
                      </div>
                  </div>

                  <div className="space-y-1">
                      <span className="text-[9px] font-black text-mut uppercase tracking-widest">Contraseña Temporal</span>
                      <div className="flex items-center justify-between bg-emerald-500/5 px-3 py-2 rounded-lg border border-emerald-500/20">
                         <span className="font-mono text-emerald-500 tracking-widest text-sm select-all">{handoffData?.temp_password}</span>
                         <Button 
                             variant="ghost" 
                             size="icon"
                             className="h-6 w-6 text-emerald-500 hover:bg-emerald-500/10 rounded-lg transition-all"
                             onClick={() => {
                                 if (handoffData?.temp_password) {
                                     navigator.clipboard.writeText(handoffData.temp_password);
                                     toast.success("Clave copiada", { icon: "📋" });
                                 }
                             }}
                         >
                             <Copy size={12} />
                         </Button>
                      </div>
                  </div>
              </div>

              <DialogFooter className="mt-8">
                  <Button 
                      onClick={() => setHandoffData(null)} 
                      className="w-full h-11 bg-surf-2 hover:bg-surf border border-border text-prim text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-sm"
                  >
                      Confirmar Resguardo
                  </Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>
    </EnterprisePageTemplate>
  );
}
