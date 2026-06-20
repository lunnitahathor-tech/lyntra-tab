"use client";

import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, ShieldAlert, Key, Users, Settings, 
  Plus, Search, Info, Check, X, ChevronRight, 
  Loader2, Filter, Layers, Database, Lock, Eye,
  Building2, Globe, AlertCircle, Save, History,
  ArrowUpRight, UserCheck, Shield
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter 
} from "@/components/ui/dialog";
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

// --- Types ---
interface Role {
    id: string;
    code: string;
    name: string;
    description: string;
    scope: 'platform' | 'company' | 'module';
    is_system: boolean;
    is_active: boolean;
    security_level: number;
    permissions_count?: number;
}

interface Permission {
    id: string;
    module: string;
    action_key: string;
    name: string;
    description: string;
    min_sec_level: number;
    is_critical: boolean;
}

export default function RolesPermisosGovernancePage() {
    const [roles, setRoles] = useState<Role[]>([]);
    const [permissions, setPermissions] = useState<Permission[]>([]);
    const [rolePermissions, setRolePermissions] = useState<Record<string, string[]>>({});
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("explorer");
    
    // UI States
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
    const [isAddRoleOpen, setIsAddRoleOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    
    // Form States
    const [newRole, setNewRole] = useState({
        name: "",
        code: "",
        description: "",
        scope: "company",
        security_level: 3
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [rolesRes, permsRes] = await Promise.all([
                fetch("/api/governance/roles"),
                fetch("/api/governance/permissions")
            ]);
            
            const rolesData = await rolesRes.json();
            const permsData = await permsRes.json();
            
            if (rolesData.success) {
                setRoles(rolesData.data);
                if (rolesData.data.length > 0 && !selectedRoleId) {
                    setSelectedRoleId(rolesData.data[0].id);
                }
                
                // Map existing permissions for each role
                const rpMap: Record<string, string[]> = {};
                rolesData.data.forEach((r: any) => {
                    rpMap[r.id] = r.assigned_permissions || [];
                });
                setRolePermissions(rpMap);
            }
            
            if (permsData.success) {
                setPermissions(permsData.data);
            }
        } catch (error) {
            toast.error("Error al sincronizar catálogo de seguridad.");
        } finally {
            setLoading(false);
        }
    };

    const handleCreateRole = async () => {
        if (!newRole.name || !newRole.code) {
            toast.error("El nombre y código son obligatorios.");
            return;
        }
        setIsSaving(true);
        try {
            const res = await fetch("/api/governance/roles", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newRole)
            });
            const data = await res.json();
            if (data.success) {
                toast.success(`Rol '${newRole.name}' desplegado con éxito.`);
                setIsAddRoleOpen(false);
                fetchData();
            } else {
                toast.error(data.error);
            }
        } catch (err) {
            toast.error("Fallo de red.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleTogglePermission = (roleId: string, permissionId: string) => {
        setRolePermissions(prev => {
            const current = prev[roleId] || [];
            const updated = current.includes(permissionId) 
                ? current.filter(id => id !== permissionId)
                : [...current, permissionId];
            return { ...prev, [roleId]: updated };
        });
    };

    const handleSaveMatrix = async (roleId: string) => {
        setIsSaving(true);
        try {
            const res = await fetch("/api/governance/permissions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    roleId,
                    permissions: rolePermissions[roleId] || []
                })
            });
            const data = await res.json();
            if (data.success) {
                toast.success("Matriz sincronizada", {
                    description: "Los cambios tendrán efecto tras la próxima sesión de los usuarios vinculados.",
                    icon: <ShieldCheck className="text-emerald-500" />
                });
                fetchData();
            } else {
                toast.error(data.error);
            }
        } catch (err) {
            toast.error("Fallo de conexión.");
        } finally {
            setIsSaving(false);
        }
    };

    const filteredRoles = roles.filter(r => 
        r.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        r.code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const selectedRole = roles.find(r => r.id === selectedRoleId);

    // Group permissions by module
    const modules = Array.from(new Set(permissions.map(p => p.module)));

    if (loading) {
        return (
            <EnterprisePageTemplate title="Roles y Permisos" description="Sincronizando matriz institucional de acceso." status="loading">
                <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
                    <Loader2 className="animate-spin h-8 w-8 text-indigo-500" />
                    <p className="text-[10px] font-black uppercase tracking-widest text-mut">Nexus_Security_Stream</p>
                </div>
            </EnterprisePageTemplate>
        );
    }

    return (
        <EnterprisePageTemplate
            title="Gobierno de Acceso"
            description="Maestro de roles, matriz de permisos y políticas de herencia institucional"
            breadcrumb={["Gobierno & Maestros", "Roles y Permisos"]}
            actions={
                <div className="flex items-center gap-3">
                    <Button 
                        onClick={() => setIsAddRoleOpen(true)}
                        className="h-10 px-6 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all"
                    >
                        <Plus className="mr-2 h-3.5 w-3.5" /> Crear Rol Maestro
                    </Button>
                </div>
            }
        >
            <div className="space-y-6 pb-20">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <div className="flex items-center justify-between mb-8">
                        <TabsList className="bg-surf-2 p-1 rounded-2xl border border-border h-12">
                            <TabsTrigger value="explorer" className="rounded-xl px-6 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-surf data-[state=active]:text-indigo-500 data-[state=active]:shadow-sm">
                                <Database className="mr-2 h-3.5 w-3.5" /> Catálogo de Roles
                            </TabsTrigger>
                            <TabsTrigger value="matrix" className="rounded-xl px-6 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-surf data-[state=active]:text-indigo-500 data-[state=active]:shadow-sm">
                                <Layers className="mr-2 h-3.5 w-3.5" /> Matriz de Acceso
                            </TabsTrigger>
                            <TabsTrigger value="simulator" className="rounded-xl px-6 text-[10px] font-black uppercase tracking-widest data-[state=active]:bg-surf data-[state=active]:text-indigo-500 data-[state=active]:shadow-sm">
                                <Eye className="mr-2 h-3.5 w-3.5" /> Permiso Efectivo
                            </TabsTrigger>
                        </TabsList>
                        
                        <div className="flex items-center gap-4 text-[9px] font-black uppercase tracking-widest text-mut italic">
                            <span className="flex items-center gap-1.5"><Shield size={10} className="text-emerald-500" /> Matriz Hardened</span>
                            <span className="w-1 h-1 rounded-full bg-border" />
                            <span>V_3.5.2</span>
                        </div>
                    </div>

                    {/* EXPLORADOR DE ROLES */}
                    <TabsContent value="explorer" className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-8 items-start">
                            {/* Left Side: Role List */}
                            <div className="bg-surf border border-border rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col h-[700px]">
                                <div className="p-6 border-b border-border space-y-4">
                                    <div className="relative group">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-mut group-focus-within:text-indigo-500 transition-colors" />
                                        <input 
                                            type="text" 
                                            placeholder="Filtrar roles..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full h-12 bg-surf-2 border border-border rounded-xl pl-12 pr-4 text-[13px] font-bold text-prim focus:ring-1 focus:ring-indigo-500/30 transition-all"
                                        />
                                    </div>
                                </div>
                                
                                <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-glass">
                                    {filteredRoles.map(role => (
                                        <div 
                                            key={role.id}
                                            onClick={() => setSelectedRoleId(role.id)}
                                            className={cn(
                                                "p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between group",
                                                selectedRoleId === role.id 
                                                    ? "bg-indigo-500/5 border-indigo-500/20 shadow-lg" 
                                                    : "bg-transparent border-transparent hover:bg-surf-2/50"
                                            )}
                                        >
                                            <div className="flex items-center gap-4 min-w-0">
                                                <div className={cn(
                                                    "h-10 w-10 rounded-xl flex items-center justify-center text-xs font-black transition-all",
                                                    selectedRoleId === role.id ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20" : "bg-surf-2 text-sec border border-border"
                                                )}>
                                                    {role.code.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="min-w-0 space-y-1">
                                                    <h4 className={cn("text-[13px] font-black truncate leading-none italic tracking-tighter", selectedRoleId === role.id ? "text-prim" : "text-prim/80")}>
                                                        {role.name}
                                                    </h4>
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="outline" className="h-4 px-1 text-[7px] font-black uppercase tracking-widest border-indigo-500/20 text-indigo-500 bg-indigo-500/5">
                                                            {role.scope}
                                                        </Badge>
                                                        <span className="text-[9px] font-bold text-mut uppercase tracking-widest">
                                                            {role.permissions_count} PERMS
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <ChevronRight size={14} className={cn("transition-all", selectedRoleId === role.id ? "text-indigo-500 translate-x-1" : "text-mut opacity-0 group-hover:opacity-100")} />
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Right Side: Role Details */}
                            <div className="bg-surf border border-border rounded-[2.5rem] shadow-2xl p-10 h-[700px] flex flex-col">
                                {selectedRole ? (
                                    <div className="space-y-10 flex-col h-full overflow-y-auto no-scrollbar">
                                        <div className="flex items-start justify-between">
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-3">
                                                    <h2 className="text-3xl font-black italic tracking-tighter text-prim uppercase">{selectedRole.name}</h2>
                                                    {selectedRole.is_system && (
                                                        <div className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[8px] font-black uppercase tracking-widest flex items-center gap-1.5">
                                                            <ShieldAlert size={10} /> SISTEMA_INMUTABLE
                                                        </div>
                                                    )}
                                                </div>
                                                <p className="text-[11px] font-medium text-sec uppercase tracking-[0.2em] leading-relaxed max-w-xl italic">
                                                    {selectedRole.description || "Sin descripción institucional registrada."}
                                                </p>
                                            </div>
                                            <div className="flex flex-col items-end gap-2">
                                                <span className="text-[9px] font-black text-mut uppercase tracking-[0.3em]">ID_NODE: {selectedRole.id.slice(0,8)}</span>
                                                <div className="flex items-center gap-2">
                                                    <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 text-[9px] font-black h-6 px-3">LV.{selectedRole.security_level}</Badge>
                                                    <Badge className="bg-indigo-500/10 text-indigo-500 border-indigo-500/20 text-[9px] font-black h-6 px-3">SCOPE_{selectedRole.scope}</Badge>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            <div className="p-6 rounded-3xl bg-surf-2 border border-border space-y-3 hover:border-indigo-500/30 transition-all cursor-default group">
                                                <Settings size={20} className="text-indigo-500 opacity-40 group-hover:opacity-100 transition-all" />
                                                <div className="space-y-1">
                                                    <p className="text-[9px] font-black text-mut uppercase tracking-widest">Nivel de Seguridad</p>
                                                    <p className="text-sm font-black text-prim">{selectedRole.security_level} — {selectedRole.security_level >= 8 ? 'CRÍTICO' : 'ESTÁNDAR'}</p>
                                                </div>
                                            </div>
                                            <div className="p-6 rounded-3xl bg-surf-2 border border-border space-y-3 hover:border-emerald-500/30 transition-all cursor-default group">
                                                <UserCheck size={20} className="text-emerald-500 opacity-40 group-hover:opacity-100 transition-all" />
                                                <div className="space-y-1">
                                                    <p className="text-[9px] font-black text-mut uppercase tracking-widest">Estado Vital</p>
                                                    <p className="text-sm font-black text-prim">{selectedRole.is_active ? 'SINC_ACTIVO' : 'DEPRECADO'}</p>
                                                </div>
                                            </div>
                                            <div className="p-6 rounded-3xl bg-surf-2 border border-border space-y-3 hover:border-indigo-500/30 transition-all cursor-default group">
                                                <History size={20} className="text-indigo-500 opacity-40 group-hover:opacity-100 transition-all" />
                                                <div className="space-y-1">
                                                    <p className="text-[9px] font-black text-mut uppercase tracking-widest">Último Cambio</p>
                                                    <p className="text-sm font-black text-prim">14 Abr 2026</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-sm font-black uppercase tracking-[0.2em] italic flex items-center gap-3">
                                                    Resumen de Facultades <ArrowUpRight size={14} className="text-indigo-500" />
                                                </h3>
                                                <Button 
                                                    variant="ghost" 
                                                    onClick={() => setActiveTab("matrix")}
                                                    className="text-[10px] font-black text-indigo-500 hover:text-indigo-400 uppercase tracking-widest h-8"
                                                >
                                                    Gestionar en Matriz
                                                </Button>
                                            </div>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                                {permissions.slice(0, 8).map(p => {
                                                    const hasIt = rolePermissions[selectedRole.id]?.includes(p.id);
                                                    return (
                                                        <div key={p.id} className={cn(
                                                            "px-4 py-3 rounded-xl border flex items-center justify-between transition-all",
                                                            hasIt ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-500 font-bold" : "bg-surf-2 border-border text-mut opacity-40"
                                                        )}>
                                                            <span className="text-[10px] font-black uppercase tracking-widest truncate">{p.name}</span>
                                                            {hasIt && <Check size={12} />}
                                                        </div>
                                                    );
                                                })}
                                                <div className="px-4 py-3 rounded-xl border border-dashed border-border flex items-center justify-center text-[9px] font-black text-mut uppercase tracking-widest">
                                                    +{Math.max(0, (rolePermissions[selectedRole.id]?.length || 0) - 8)} Más Facultades
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="pt-10 border-t border-border flex items-center justify-between">
                                            <div className="flex items-center gap-3 text-[9px] font-bold text-mut uppercase tracking-widest">
                                                <AlertCircle size={14} className="text-amber-500" />
                                                Las modificaciones sobre roles de sistema requieren elevación de privilegios Nivel 9.
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <Button variant="ghost" className="text-[10px] font-black text-mut uppercase h-10 px-6 rounded-xl border border-border">Duplicar Configuración</Button>
                                                <Button className="text-[10px] font-black text-white bg-indigo-500 hover:bg-indigo-600 uppercase h-10 px-8 rounded-xl" onClick={() => setActiveTab("matrix")}>Editar Matriz</Button>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                                        <div className="p-12 rounded-full bg-surf-2 border border-border animate-pulse">
                                            <Shield size={60} strokeWidth={0.5} className="text-mut" />
                                        </div>
                                        <div className="space-y-2">
                                            <h3 className="text-[14px] font-black uppercase tracking-[0.4em] italic text-prim">Nexus Sec. Matrix</h3>
                                            <p className="text-[10px] font-bold uppercase tracking-widest text-mut">Seleccione un rol institucional para auditar su configuración</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </TabsContent>

                    {/* MATRIZ DE ACCESO */}
                    <TabsContent value="matrix" className="mt-0 animate-in fade-in slide-in-from-left-2 duration-500 pb-20">
                        <div className="bg-surf border border-border rounded-[3rem] shadow-2xl overflow-hidden flex flex-col min-h-[800px]">
                            <div className="p-8 border-b border-border bg-surf-2/50 backdrop-blur-md flex items-center justify-between sticky top-0 z-20">
                                <div className="space-y-1">
                                    <h3 className="text-xl font-black italic tracking-tighter text-prim uppercase flex items-center gap-3">
                                        <Layers className="text-indigo-500" size={20} /> Matriz de Privilegios <span className="text-indigo-500">Global</span>
                                    </h3>
                                    <p className="text-[10px] font-black text-mut italic uppercase tracking-widest">Definición de facultades operativas por rol institucional</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    {selectedRoleId && (
                                        <>
                                            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-500 text-[9px] font-black uppercase tracking-widest">
                                                <AlertCircle size={12} /> {rolePermissions[selectedRoleId]?.length || 0} Cambios Pendientes de Sincro
                                            </div>
                                            <Button 
                                                onClick={() => handleSaveMatrix(selectedRoleId)}
                                                disabled={isSaving}
                                                className="h-11 px-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase tracking-[0.2em] shadow-lg shadow-emerald-500/20 active:scale-95 transition-all flex items-center gap-2"
                                            >
                                                {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} 
                                                Sincronizar Matriz
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </div>

                            <div className="p-0 overflow-x-auto scrollbar-glass">
                                <table className="w-full border-collapse">
                                    <thead>
                                        <tr className="border-b border-border bg-surf-2/30">
                                            <th className="p-6 text-left w-[350px] sticky left-0 bg-surf z-10 border-r border-border shadow-md">
                                                <div className="space-y-1">
                                                    <span className="text-[9px] font-black text-mut uppercase tracking-widest">Módulo / Acción</span>
                                                </div>
                                            </th>
                                            {roles.map(role => (
                                                <th key={role.id} className={cn(
                                                    "p-6 text-center min-w-[160px] border-r border-border transition-all",
                                                    selectedRoleId === role.id ? "bg-indigo-500/5" : ""
                                                )}>
                                                    <div className="flex flex-col items-center gap-2 cursor-pointer" onClick={() => setSelectedRoleId(role.id)}>
                                                        <span className={cn(
                                                            "text-[10px] font-black uppercase tracking-[0.2em] italic truncate max-w-[120px]",
                                                            selectedRoleId === role.id ? "text-indigo-500" : "text-prim"
                                                        )}>
                                                            {role.name}
                                                        </span>
                                                        <Badge variant="outline" className="text-[7px] h-4 font-black uppercase border-border">{role.code}</Badge>
                                                    </div>
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {modules.map(module => (
                                            <React.Fragment key={module}>
                                                <tr className="bg-surf-2/50 border-b border-border">
                                                    <td colSpan={roles.length + 1} className="p-3 px-6 text-[10px] font-black text-indigo-500 uppercase tracking-[0.4em] italic bg-surf-2/80 sticky left-0">
                                                       📡 MÓDULO_{module}
                                                    </td>
                                                </tr>
                                                {permissions.filter(p => p.module === module).map(perm => (
                                                    <tr key={perm.id} className="border-b border-border hover:bg-surf-2/30 transition-colors group">
                                                        <td className="p-5 px-8 sticky left-0 bg-surf z-10 border-r border-border shadow-inner">
                                                            <div className="space-y-1 flex flex-col">
                                                                <span className="text-[12px] font-black text-prim flex items-center gap-2 italic">
                                                                   {perm.name} {perm.is_critical && <Shield size={10} className="text-rose-500" aria-label="Accion critica" />}
                                                                </span>
                                                                <span className="text-[8px] font-black text-mut uppercase tracking-widest">{perm.action_key}</span>
                                                            </div>
                                                        </td>
                                                        {roles.map(role => {
                                                            const isChecked = rolePermissions[role.id]?.includes(perm.id);
                                                            return (
                                                                <td 
                                                                    key={`${role.id}-${perm.id}`} 
                                                                    className={cn(
                                                                        "p-0 text-center border-r border-border cursor-pointer transition-all",
                                                                        selectedRoleId === role.id ? "bg-indigo-500/5 shadow-inner" : "",
                                                                        isChecked ? "bg-emerald-500/[0.02]" : "bg-rose-500/[0.01]"
                                                                    )}
                                                                    onClick={() => handleTogglePermission(role.id, perm.id)}
                                                                >
                                                                    <div className="flex items-center justify-center p-6 h-full transition-transform active:scale-90">
                                                                        <div className={cn(
                                                                            "h-7 w-7 rounded-xl flex items-center justify-center border transition-all duration-300",
                                                                            isChecked 
                                                                                ? "bg-emerald-500 border-emerald-500 shadow-lg shadow-emerald-500/20 text-white" 
                                                                                : "bg-surf-2 border-border text-mut opacity-30 hover:opacity-100"
                                                                        )}>
                                                                            {isChecked ? <Check size={14} strokeWidth={3} /> : <X size={12} />}
                                                                        </div>
                                                                    </div>
                                                                </td>
                                                            );
                                                        })}
                                                    </tr>
                                                ))}
                                            </React.Fragment>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            
                            <div className="p-8 border-t border-border bg-surf flex items-center justify-between text-[9px] font-black uppercase tracking-widest text-mut">
                                <div className="flex items-center gap-6">
                                    <div className="flex items-center gap-2">
                                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                                        <span>Permiso Concedido</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="h-2 w-2 rounded-full bg-border" />
                                        <span>Acceso Denegado</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Shield size={10} className="text-rose-500" />
                                        <span className="text-rose-500">Acción de Alta Criticidad (Auditoría Reforzada)</span>
                                    </div>
                                </div>
                                <div className="italic font-bold">Lyntra Security v3.5 // Roles Matrix Policy</div>
                            </div>
                        </div>
                    </TabsContent>

                    {/* SIMULADOR DE PERMISO EFECTIVO */}
                    <TabsContent value="simulator" className="mt-0 animate-in fade-in slide-in-from-right-2 duration-500">
                        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">
                            <div className="bg-surf border border-border rounded-[3rem] p-10 shadow-2xl space-y-8 h-fit min-h-[600px]">
                                <div className="space-y-1">
                                    <h3 className="text-2xl font-black italic tracking-tighter text-prim uppercase">Cálculo de Permiso Efectivo</h3>
                                    <p className="text-[10px] font-black text-mut uppercase tracking-widest italic leading-relaxed">Verificación de la verdad final del acceso tras resolver roles, grupos y overrides.</p>
                                </div>

                                <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-[2rem] p-8 flex items-center justify-between group overflow-hidden relative">
                                    <div className="absolute right-[-20px] top-[-20px] opacity-10 group-hover:rotate-12 transition-transform duration-700">
                                        <ShieldCheck size={150} />
                                    </div>
                                    <div className="space-y-4 relative z-10">
                                        <div className="flex items-center gap-3">
                                            <div className="h-12 w-12 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-lg">
                                                <UserCheck size={24} />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Estado de Identidad</p>
                                                <h4 className="text-xl font-black italic text-prim uppercase tracking-tighter">Acceso íntegro validado</h4>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-indigo-500 flex items-center gap-3">
                                        Facultades Finales <div className="h-px flex-1 bg-border/50" />
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {permissions.map(p => (
                                            <div key={p.id} className="p-5 rounded-2xl bg-surf-2 border border-border flex items-center justify-between group hover:border-indigo-500/30 transition-all">
                                                <div className="space-y-1">
                                                    <p className="text-[10px] font-black text-prim uppercase tracking-tighter italic">{p.name}</p>
                                                    <p className="text-[8px] font-bold text-mut uppercase tracking-widest">{p.module} // {p.action_key}</p>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <div className="flex flex-col items-end">
                                                        <span className="text-[7px] font-black text-emerald-500 uppercase tracking-tighter">Heredado</span>
                                                        <span className="text-[9px] font-black text-mut uppercase tracking-widest">Admin</span>
                                                    </div>
                                                    <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 shadow-sm">
                                                        <Check size={14} strokeWidth={3} />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-8">
                                <div className="p-8 rounded-[2.5rem] bg-indigo-500 text-white shadow-2xl relative overflow-hidden group">
                                     <div className="absolute right-[-30px] bottom-[-30px] opacity-10 group-hover:scale-110 transition-transform duration-700">
                                        <Lock size={180} />
                                     </div>
                                     <h3 className="text-xl font-black italic tracking-tighter uppercase mb-6 relative z-10">Selector de Contexto</h3>
                                     <div className="space-y-6 relative z-10">
                                         <div className="space-y-2">
                                             <label className="text-[9px] font-black uppercase tracking-widest opacity-60">Sujeto / Identidad</label>
                                             <Select defaultValue="user1">
                                                 <SelectTrigger className="h-12 bg-white/10 border-white/20 text-white text-[11px] font-bold uppercase rounded-xl">
                                                     <SelectValue placeholder="Seleccionar usuario" />
                                                 </SelectTrigger>
                                                 <SelectContent className="bg-slate-900 border-white/10 text-white">
                                                     <SelectItem value="user1">Administrador Local</SelectItem>
                                                     <SelectItem value="user2">Gestor de Tesorería</SelectItem>
                                                 </SelectContent>
                                             </Select>
                                         </div>
                                         <div className="space-y-2">
                                             <label className="text-[9px] font-black uppercase tracking-widest opacity-60">Entidad / Empresa</label>
                                             <Select defaultValue="all">
                                                 <SelectTrigger className="h-12 bg-white/10 border-white/20 text-white text-[11px] font-bold uppercase rounded-xl">
                                                     <div className="flex items-center gap-2">
                                                        <Globe size={14} />
                                                        <SelectValue placeholder="Sociedad" />
                                                     </div>
                                                 </SelectTrigger>
                                                 <SelectContent className="bg-slate-900 border-white/10 text-white">
                                                     <SelectItem value="all">Sede Central (Global)</SelectItem>
                                                     <SelectItem value="comp1">Lyntra Holding</SelectItem>
                                                 </SelectContent>
                                             </Select>
                                         </div>
                                         <Button className="w-full h-12 bg-white text-indigo-500 hover:bg-white/90 font-black text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-xl active:scale-[0.98]">Calcular Verdad de Acceso</Button>
                                     </div>
                                </div>

                                <div className="p-8 border border-border bg-surf-2 rounded-[2.5rem] space-y-6 shadow-sm border-dashed">
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-mut italic flex items-center gap-2">
                                        <Info size={14} className="text-indigo-500" /> Notas de Precedencia
                                    </h4>
                                    <div className="space-y-4">
                                        <div className="flex gap-4">
                                            <div className="h-6 w-6 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-500 font-black text-[10px] shrink-0 border border-indigo-500/20">1</div>
                                            <p className="text-[10px] font-medium leading-relaxed text-sec uppercase tracking-tight">El rol <b>PLATFORM_SUPER_ADMIN</b> ignora cualquier restricción.</p>
                                        </div>
                                        <div className="flex gap-4">
                                            <div className="h-6 w-6 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-500 font-black text-[10px] shrink-0 border border-indigo-500/20">2</div>
                                            <p className="text-[10px] font-medium leading-relaxed text-sec uppercase tracking-tight">Los <b>DENY OVERRIDES</b> individuales tienen prioridad sobre permisos de rol.</p>
                                        </div>
                                        <div className="flex gap-4">
                                            <div className="h-6 w-6 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-500 font-black text-[10px] shrink-0 border border-indigo-500/20">3</div>
                                            <p className="text-[10px] font-medium leading-relaxed text-sec uppercase tracking-tight">Cualquier facultad no concedida explícitamente se considera <b>BLOQUEADA</b> por defecto.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            {/* CREATE ROLE DIALOG */}
            <Dialog open={isAddRoleOpen} onOpenChange={setIsAddRoleOpen}>
                <DialogContent className="sm:max-w-[500px] bg-surf border border-border rounded-[2.5rem] p-0 shadow-3xl text-prim overflow-hidden">
                    <div className="p-8 space-y-8">
                        <DialogHeader className="space-y-4 text-left">
                            <div className="h-14 w-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 shadow-lg shadow-indigo-500/10">
                                <Key size={28} className="text-indigo-500"/>
                            </div>
                            <div className="space-y-1">
                                <DialogTitle className="text-2xl font-black italic tracking-tighter uppercase text-prim">Desplegar Nuevo Rol</DialogTitle>
                                <DialogDescription className="text-sec text-[11px] font-medium uppercase tracking-[0.15em]">
                                    Define un nuevo nodo de permiso maestro para el catálogo institucional.
                                </DialogDescription>
                            </div>
                        </DialogHeader>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[9px] font-black uppercase tracking-[0.2em] text-mut ml-1">Nombre Descriptivo *</label>
                                <Input 
                                    value={newRole.name} 
                                    onChange={(e) => setNewRole({...newRole, name: e.target.value})} 
                                    placeholder="Ej: Controller Financiero" 
                                    className="h-12 bg-surf-2 border-border rounded-xl text-[13px] font-bold text-prim focus:ring-1 focus:ring-indigo-500/30 transition-all" 
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[9px] font-black uppercase tracking-[0.2em] text-mut ml-1">Código Único (Identificador) *</label>
                                <Input 
                                    value={newRole.code} 
                                    onChange={(e) => setNewRole({...newRole, code: e.target.value})} 
                                    placeholder="Ej: finance_controller_v1" 
                                    className="h-12 bg-surf-2 border-border rounded-xl text-[13px] font-bold text-prim focus:ring-1 focus:ring-indigo-500/30 transition-all font-mono" 
                                />
                                <p className="text-[8px] font-bold text-mut uppercase tracking-widest pl-1 italic">Este código será inmutable tras la auditoría inicial.</p>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black uppercase tracking-[0.2em] text-mut ml-1">Ámbito (Scope)</label>
                                    <Select value={newRole.scope} onValueChange={(val: any) => setNewRole({...newRole, scope: val})}>
                                        <SelectTrigger className="h-12 bg-surf-2 border-border rounded-xl text-[11px] font-black uppercase tracking-widest">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="bg-surf border-border rounded-xl">
                                            <SelectItem value="platform" className="text-[9px] font-black uppercase tracking-widest">PLATAFORMA_GENERAL</SelectItem>
                                            <SelectItem value="company" className="text-[9px] font-black uppercase tracking-widest">ESPECÍFICO_EMPRESA</SelectItem>
                                            <SelectItem value="module" className="text-[9px] font-black uppercase tracking-widest">ESPECÍFICO_MÓDULO</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[9px] font-black uppercase tracking-[0.2em] text-mut ml-1">Nivel Seguridad</label>
                                    <Input 
                                        type="number"
                                        min={1} max={9}
                                        value={newRole.security_level} 
                                        onChange={(e) => setNewRole({...newRole, security_level: parseInt(e.target.value)})} 
                                        className="h-12 bg-surf-2 border-border rounded-xl text-[13px] font-bold text-prim focus:ring-1 focus:ring-indigo-500/30 transition-all" 
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[9px] font-black uppercase tracking-[0.2em] text-mut ml-1">Justificación Institucional</label>
                                <textarea 
                                    value={newRole.description}
                                    onChange={(e) => setNewRole({...newRole, description: e.target.value})}
                                    placeholder="Describe las facultades delegadas..."
                                    className="w-full min-h-[100px] bg-surf-2 border border-border rounded-xl p-4 text-[12px] font-medium text-sec focus:outline-none focus:ring-1 focus:ring-indigo-500/30 transition-all resize-none italic"
                                />
                            </div>
                        </div>

                        <DialogFooter className="gap-3 pt-4 border-t border-border">
                            <Button 
                                variant="outline" 
                                onClick={() => setIsAddRoleOpen(false)} 
                                className="flex-1 h-12 border-border bg-surf-2 text-sec text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-surf hover:text-prim"
                            >
                                Abortar
                            </Button>
                            <Button 
                                onClick={handleCreateRole} 
                                disabled={isSaving}
                                className="flex-[2] h-12 bg-indigo-500 hover:bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-xl shadow-indigo-500/20 active:scale-[0.98] transition-all"
                            >
                                {isSaving ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Save size={16} className="mr-2" />}
                                Desplegar Rol Maestro
                            </Button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>
        </EnterprisePageTemplate>
    );
}
