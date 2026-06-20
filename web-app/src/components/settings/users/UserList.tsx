"use client";

import React, { useState } from "react";
import { IAMUser } from "@/types/iam";
import { Search, Plus, User as UserIcon, Trash2, AlertTriangle, ChevronRight, Filter, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

interface UserListProps {
    users: IAMUser[];
    selectedUserId?: string;
    onSelectUser: (user: IAMUser) => void;
    onAddUser?: () => void;
}

function relativeTime(iso: string | null): string {
    if (!iso) return "N/A";
    const date = new Date(iso);
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (diff < 60) return "Ahora";
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return `${Math.floor(diff / 86400)}d`;
}

const getRoleStyle = (role: IAMUser["role"]) => {
    switch (role) {
        case "SuperAdmin": return "bg-violet-500/10 border-violet-500/20 text-[#8B5CF6]";
        case "Gestor": return "bg-blue-500/10 border-blue-500/20 text-blue-400";
        case "Operador": return "bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
        case "Auditor": return "bg-amber-500/10 border-amber-500/20 text-amber-500";
        default: return "bg-white/5 border-white/10 text-slate-400";
    }
};

export function UserList({
    users,
    selectedUserId,
    onSelectUser,
    onAddUser,
}: UserListProps) {
    const [search, setSearch] = useState("");

    const filteredUsers = users.filter((u) => {
        const query = search.toLowerCase();
        return u.full_name?.toLowerCase().includes(query) || u.email.toLowerCase().includes(query);
    });

    return (
        <div className="flex flex-col h-full bg-[#09090b]">
            {/* Header / Actions Area */}
            <div className="p-6 md:p-8 space-y-6">
               <div className="flex items-center justify-between">
                  <div className="space-y-1">
                     <h3 className="text-xl font-bold text-white tracking-tight">Directorio</h3>
                     <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{users.length} operadores registrados</p>
                  </div>
                  <button onClick={onAddUser} className="h-10 w-10 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all">
                     <Plus size={18} />
                  </button>
               </div>

               <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-600 group-focus-within:text-[#8B5CF6] transition-colors" />
                  <input 
                    type="text" 
                    placeholder="Filtrar por metadatos..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full h-11 bg-white/[0.02] border border-white/5 rounded-xl pl-11 pr-4 text-[13px] font-medium text-white outline-none focus:ring-2 focus:ring-[#8B5CF6]/10 focus:border-[#8B5CF6]/40 transition-all placeholder:text-slate-800"
                  />
               </div>
            </div>

            {/* Scrollable List */}
            <div className="flex-1 overflow-y-auto px-4 pb-10 space-y-1 custom-scrollbar">
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((u) => (
                    <div
                        key={u.id}
                        role="button"
                        onClick={() => onSelectUser(u)}
                        className={cn(
                            "w-full rounded-2xl p-4 text-left transition-all cursor-pointer flex items-center justify-between group",
                            selectedUserId === u.id
                                ? "bg-white/[0.04] border border-white/10 shadow-lg"
                                : "bg-transparent border border-transparent hover:bg-white/[0.02] hover:border-white/5"
                        )}
                    >
                        <div className="flex items-center gap-4 min-w-0">
                            <div className={cn(
                                "h-11 w-11 shrink-0 rounded-2xl flex items-center justify-center text-sm font-black transition-all",
                                selectedUserId === u.id ? "bg-[#8B5CF6] text-white rotate-6" : "bg-white/[0.05] text-slate-500 group-hover:text-slate-200"
                            )}>
                                {u.full_name?.charAt(0) || u.email.charAt(0).toUpperCase()}
                            </div>

                            <div className="min-w-0 flex-1 space-y-1">
                                <h4 className={cn(
                                    "truncate text-[13px] font-bold tracking-tight transition-colors",
                                    selectedUserId === u.id ? "text-white" : "text-slate-400"
                                )}>
                                    {u.full_name || "Nexus Operator"}
                                </h4>
                                <div className="flex items-center gap-2">
                                   <span className={cn("px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest border", getRoleStyle(u.role))}>
                                      {u.role}
                                   </span>
                                   <span className="h-1 w-1 rounded-full bg-slate-800" />
                                   <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">{relativeTime(u.last_login)}</span>
                                </div>
                            </div>
                        </div>

                        <ChevronRight size={14} className={cn("transition-all", selectedUserId === u.id ? "text-[#8B5CF6] translate-x-1" : "text-slate-800")} />
                    </div>
                  ))
                ) : (
                  <div className="py-20 text-center space-y-4">
                      <div className="h-16 w-16 rounded-full bg-white/[0.01] border border-white/[0.02] flex items-center justify-center mx-auto transition-transform group-hover:rotate-12 duration-1000">
                         <UserIcon size={32} className="text-slate-800" />
                      </div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-slate-600">Registro Vacío</p>
                  </div>
                )}
            </div>
        </div>
    );
}