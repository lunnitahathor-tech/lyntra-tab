"use client";

import React, { useState, useEffect } from "react";
import { UserList } from "@/components/settings/users/UserList";
import { UserDetailPanel } from "@/components/settings/users/UserDetailPanel";
import { IAMUser } from "@/types/iam";
import { 
  Users, ShieldCheck, Fingerprint, AlertTriangle, UserPlus, 
  Shield, ShieldAlert, Plus, Search, Mail, Clock, Activity, Settings, 
  X, Check, Trash2, Edit3, UserCheck, ChevronRight, Loader2, Filter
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

// --- Types ---
interface ExtendedUser extends IAMUser {
  team: string;
  security_level: number;
}

export default function UsersConfigurationPage() {
  const { user: authUser, loading: authLoading } = useUser();
  const [users, setUsers] = useState<ExtendedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<ExtendedUser | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newUserData, setNewUserData] = useState({
    email: "",
    full_name: "",
    role: "Operador" as const,
    department: "Tesorería"
  });
  const [isCreating, setIsCreating] = useState(false);

  // Sync users
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/users");
      const data = await res.json();
      
      if (data.success) {
        const mappedUsers = data.data.map((u: any) => ({
          ...u,
          team: u.metadata?.department || u.department || "Tesorería",
          mfa_enabled: u.mfa_enabled || false,
          mfa_methods: u.mfa_methods || [],
          risk_score: u.risk_score || "LOW",
          security_level: u.security_level || 1,
          last_login: u.last_login || null,
        }));
        setUsers(mappedUsers);
        if (mappedUsers.length > 0 && !selectedUser) {
          setSelectedUser(mappedUsers[0]);
        }
      }
    } catch (error) {
      console.error("[Configuración] Fetch Error:", error);
      toast.error("Error de sincronización.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async () => {
    if (!newUserData.email || !newUserData.full_name) {
      toast.error("Datos insuficientes.");
      return;
    }
    setIsCreating(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUserData),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Usuario integrado.");
        fetchUsers();
        setIsAddModalOpen(false);
      } else {
        toast.error(data.error || "Fallo en registro.");
      }
    } catch (error) {
      toast.error("Fallo de red.");
    } finally {
      setIsCreating(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-4 bg-black text-white">
        <Loader2 className="animate-spin h-8 w-8 text-[#8B5CF6]" />
        <p className="text-[10px] font-bold uppercase tracking-[0.4em] opacity-40">Sincronizando Identidades...</p>
      </div>
    );
  }

  const filteredUsers = users.filter(u => 
    u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full min-h-screen bg-black text-slate-200 selection:bg-violet-500/30">
      <div className="max-w-[1600px] mx-auto px-6 py-10 space-y-10">
        
        {/* Superior Branding & Actions */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-[#8B5CF6] shadow-[0_0_10px_#8B5CF6]" />
              <p className="text-[10px] font-bold uppercase tracking-[0.5em] text-[#8B5CF6]">Panel de Configuración de Usuarios</p>
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Gestión administrativa</h1>
          </div>
          
          <Button 
            onClick={() => setIsAddModalOpen(true)} 
            className="h-12 px-8 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-[11px] font-bold uppercase tracking-widest shadow-lg shadow-violet-500/20 transition-all active:scale-95"
          >
            <Plus className="mr-2 h-4 w-4" /> Crear nuevo nodo
          </Button>
        </div>

        {/* Dynamic Grid Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-6 items-start h-[calc(100vh-280px)] min-h-[700px]">
          
          {/* Node Explorer Sidebar */}
          <div className="flex flex-col h-full rounded-3xl bg-[#09090b] border border-white/5 overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/5 space-y-4">
               <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 group-focus-within:text-[#8B5CF6] transition-colors" />
                  <input 
                    type="text" 
                    placeholder="Filtrar por nombre o email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full h-12 bg-white/[0.03] border border-white/5 rounded-xl pl-12 pr-4 text-[13px] font-medium text-white focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/20 focus:border-[#8B5CF6]/50 transition-all placeholder:text-slate-600"
                  />
               </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar scroll-smooth">
               {filteredUsers.map((user) => (
                  <motion.div
                    layout
                    key={user.id}
                    onClick={() => setSelectedUser(user)}
                    className={cn(
                      "p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between group",
                      selectedUser?.id === user.id 
                        ? "bg-violet-500/[0.07] border-violet-500/30 shadow-[0_0_20px_rgba(139,92,246,0.05)]" 
                        : "bg-transparent border-transparent hover:bg-white/[0.03] hover:border-white/5"
                    )}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className={cn(
                        "h-10 w-10 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 transition-all",
                        selectedUser?.id === user.id ? "bg-[#8B5CF6] text-white shadow-lg" : "bg-white/[0.05] text-slate-400"
                      )}>
                        {user.full_name?.charAt(0) || "U"}
                      </div>
                      <div className="min-w-0">
                        <h4 className={cn("text-[13px] font-bold truncate mb-0.5 transition-colors", selectedUser?.id === user.id ? "text-white" : "text-slate-300")}>
                          {user.full_name}
                        </h4>
                        <p className="text-[11px] font-medium text-slate-500 truncate">{user.email}</p>
                      </div>
                    </div>
                    <ChevronRight size={14} className={cn("transition-all", selectedUser?.id === user.id ? "text-[#8B5CF6] translate-x-1" : "text-slate-800 group-hover:text-slate-500")} />
                  </motion.div>
               ))}
            </div>
          </div>

          {/* Unified Detail Workspace */}
          <div className="h-full rounded-3xl bg-[#09090b] border border-white/5 overflow-hidden shadow-2xl">
            <AnimatePresence mode="wait">
              {selectedUser ? (
                <motion.div
                  key={selectedUser.id}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                  className="h-full"
                >
                  <UserDetailPanel
                    user={selectedUser as IAMUser}
                    currentUser={(authUser || selectedUser) as IAMUser}
                    onClose={() => setSelectedUser(null)}
                    onUpdateUser={(updated) => {
                      setUsers(prev => prev.map(u => u.id === updated.id ? (updated as ExtendedUser) : u));
                    }}
                  />
                </motion.div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-800 space-y-6">
                  <div className="p-10 rounded-full bg-white/[0.01] border border-white/[0.02] animate-pulse">
                    <ShieldCheck size={80} strokeWidth={1} />
                  </div>
                  <div className="text-center space-y-2">
                    <h3 className="text-[14px] font-bold text-slate-600 uppercase tracking-[0.4em]">Config Vault</h3>
                    <p className="text-[10px] font-medium text-slate-700 uppercase tracking-widest">Seleccione un operador para editar configuración</p>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </div>

      {/* CREATE DIALOG */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="sm:max-w-[500px] bg-[#09090b] border border-white/10 rounded-[2rem] p-10 shadow-3xl text-white">
          <DialogHeader className="mb-8 space-y-4">
             <div className="h-12 w-12 rounded-xl bg-violet-500/10 flex items-center justify-center border border-violet-500/20">
               <UserPlus size={24} className="text-[#8B5CF6]"/>
             </div>
             <DialogTitle className="text-2xl font-bold tracking-tight text-white italic tracking-tighter">Integrar Nuevo Operador</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            <div className="grid gap-5">
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 ml-1">Identidad Legal</label>
                <Input 
                  value={newUserData.full_name} 
                  onChange={(e) => setNewUserData({...newUserData, full_name: e.target.value})} 
                  placeholder="Ej. Marco Silva" 
                  className="h-12 bg-white/[0.03] border-white/10 rounded-xl text-[14px] font-medium text-white placeholder:text-slate-700" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 ml-1">Email Protocol</label>
                <Input 
                  type="email"
                  value={newUserData.email} 
                  onChange={(e) => setNewUserData({...newUserData, email: e.target.value})} 
                  placeholder="email@lyntra.io" 
                  className="h-12 bg-white/[0.03] border-white/10 rounded-xl text-[14px] font-medium text-white placeholder:text-slate-700" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                   <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 ml-1">Rol Operativo</label>
                   <Select value={newUserData.role} onValueChange={(val: any) => setNewUserData({...newUserData, role: val})}>
                    <SelectTrigger className="h-12 bg-white/[0.03] border-white/10 rounded-xl text-[13px] text-white">
                      <SelectValue placeholder="Rol" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#09090b] border-white/10 rounded-xl text-white">
                      <SelectItem value="SuperAdmin">SUPER ADMIN</SelectItem>
                      <SelectItem value="Gestor">GESTOR</SelectItem>
                      <SelectItem value="Operador">OPERADOR</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 ml-1">Unidad Fiscal</label>
                    <Select value={newUserData.department} onValueChange={(val) => setNewUserData({...newUserData, department: val})}>
                    <SelectTrigger className="h-12 bg-slate-100/5 border-white/10 rounded-xl text-[13px] text-white">
                      <SelectValue placeholder="Unidad" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#09090b] border-white/10 rounded-xl text-white">
                      <SelectItem value="Tesorería">TESORERÍA</SelectItem>
                      <SelectItem value="Riesgos">RIESGOS</SelectItem>
                      <SelectItem value="Compliance">COMPLIANCE</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="mt-10 gap-3">
             <Button variant="outline" onClick={() => setIsAddModalOpen(false)} className="flex-1 h-12 border-white/10 text-slate-400 rounded-xl hover:bg-white/[0.05]">Ignorar</Button>
             <Button onClick={handleCreateUser} disabled={isCreating} className="flex-[2] h-12 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white rounded-xl shadow-lg shadow-violet-500/20">{isCreating ? <Loader2 className="animate-spin" /> : "Ejecutar Alta"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
