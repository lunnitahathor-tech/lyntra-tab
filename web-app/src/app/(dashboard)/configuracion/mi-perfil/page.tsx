"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { useUser } from "@/contexts/UserContext";
import { IAMUser } from "@/types/iam";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { GeneralTab } from "@/components/profile/tabs/GeneralTab";
import { PreferencesTab } from "@/components/profile/tabs/PreferencesTab";
import { PresenceTab } from "@/components/profile/tabs/PresenceTab";
import { SecurityTab } from "@/components/profile/tabs/SecurityTab";
import { AccessTab } from "@/components/profile/tabs/AccessTab";
import { ActivityTab } from "@/components/profile/tabs/ActivityTab";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { 
    User as UserIcon, Settings, MessageSquare, 
    Shield, Landmark, Activity as ActivityIcon 
} from "lucide-react";

type TabID = "perfil" | "preferencias" | "presencia" | "seguridad" | "acceso" | "actividad";

const TABS: { id: TabID; label: string; icon: any }[] = [
    { id: "perfil", label: "Perfil", icon: UserIcon },
    { id: "preferencias", label: "Preferencias", icon: Settings },
    { id: "presencia", label: "Chat y Presencia", icon: MessageSquare },
    { id: "seguridad", label: "Seguridad", icon: Shield },
    { id: "acceso", label: "Empresas y Acceso", icon: Landmark },
    { id: "actividad", label: "Actividad", icon: ActivityIcon },
];

export default function MiPerfilPage() {
    const { user, loading: userLoading, refreshUser } = useUser();
    const [activeTab, setActiveTab] = useState<TabID>("perfil");
    const [isSaving, setIsSaving] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    
    // Detailed profile data from API
    const [profileData, setProfileData] = useState<any>(null);
    const [isLoadingDetails, setIsLoadingDetails] = useState(true);
    
    // Local state for editing
    const [editedUser, setEditedUser] = useState<IAMUser | null>(null);

    const fetchProfileDetails = useCallback(async () => {
        setIsLoadingDetails(true);
        try {
            const res = await fetch("/api/user/profile");
            const json = await res.json();
            if (json.success && json.data) {
                setProfileData(json.data);
                
                // Initialize edited user from real data
                const u = json.data.user;
                setEditedUser({
                    id: u.id,
                    email: u.email,
                    full_name: u.full_name || u.name,
                    avatar_url: u.avatar_url || null,
                    status: (u.status as any) || u.metadata?.status || "ACTIVE",
                    role: u.role || "Operador",
                    team: u.department || null,
                    mfa_enabled: u.metadata?.mfa_enabled || false,
                    mfa_methods: u.metadata?.mfa_methods || [],
                    last_login: u.last_login_at || u.metadata?.last_login || new Date().toISOString(),
                    last_login_ip: u.metadata?.last_login_ip || "127.0.0.1",
                    last_login_location: u.metadata?.last_login_location || "Local",
                    password_age_days: u.metadata?.password_age_days || 0,
                    active_sessions: json.data.sessions?.length || 1,
                    risk_score: u.metadata?.risk_score || "LOW",
                    security_level: u.security_level || 1,
                    job_title: u.metadata?.job_title || "",
                    accent_color: u.profile_color || u.accent_color,
                    phone: u.phone || u.metadata?.phone || "",
                    // Attach real dynamic data for tabs
                    companies: json.data.companies || [],
                    sessions: json.data.sessions || [],
                    activity: json.data.activity || [],
                    ...((u.metadata as any) || {})
                } as any);
            }
        } catch (error) {
            console.error("Error fetching profile details:", error);
        } finally {
            setIsLoadingDetails(false);
        }
    }, []);

    useEffect(() => {
        fetchProfileDetails();
    }, [fetchProfileDetails]);

    const handleUpdateField = useCallback((field: keyof IAMUser, value: any) => {
        setEditedUser(prev => prev ? { ...prev, [field]: value } : null);
    }, []);

    const handleSave = async () => {
        if (!editedUser) return;
        setIsSaving(true);
        try {
            const res = await fetch("/api/user/profile", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: editedUser.id,
                    name: editedUser.full_name,
                    email: editedUser.email,
                    role: editedUser.role,
                    department: editedUser.team,
                    accent_color: editedUser.accent_color,
                    avatar_id: editedUser.avatar_url, // Using avatar_url field for now
                    metadata: {
                        phone: editedUser.phone,
                        job_title: editedUser.job_title,
                        status: editedUser.status,
                        mfa_enabled: editedUser.mfa_enabled,
                        bio: (editedUser as any).bio || "",
                        theme: (editedUser as any).theme || "dark",
                        language: (editedUser as any).language || "es",
                        timezone: (editedUser as any).timezone || "CET",
                        default_company: (editedUser as any).default_company || "all",
                        entry_view: (editedUser as any).entry_view || "dashboard",
                        chat_sound: (editedUser as any).chat_sound ?? true,
                        chat_preview: (editedUser as any).chat_preview ?? true,
                        chat_mention: (editedUser as any).chat_mention ?? true,
                    }
                })
            });

            if (res.ok) {
                await refreshUser();
                await fetchProfileDetails();
                toast.success("Perfil sincronizado", {
                    description: "Tus preferencias han sido actualizadas en el Nexus global.",
                    icon: "🧬"
                });
            } else {
                throw new Error("Failed to save profile");
            }
        } catch (error) {
            toast.error("Error de sincronización", {
                description: "No se pudo establecer conexión con el host de identidad."
            });
        } finally {
            setIsSaving(false);
        }
    };

    const handleSync = async () => {
        setIsSyncing(true);
        await refreshUser();
        await fetchProfileDetails();
        setIsSyncing(false);
        toast.info("Identidad validada", {
            description: "Los datos locales coinciden con el registro maestro.",
            icon: "🛰️"
        });
    };

    if (userLoading || isLoadingDetails || !editedUser) {
        return (
            <EnterprisePageTemplate title="Mi Perfil" description="Validando identidad operativa..." status="loading">
                <div className="h-[60vh] flex flex-col items-center justify-center">
                    <div className="h-12 w-12 rounded-2xl border-2 border-dashed border-primary/40 animate-spin" />
                    <p className="mt-4 text-[10px] font-black uppercase tracking-widest text-primary animate-pulse">Nexus_Identity_Stream</p>
                </div>
            </EnterprisePageTemplate>
        );
    }

    const userAccentColor = editedUser.accent_color || "#7c5cfc";

    return (
        <EnterprisePageTemplate
            title="MI PERFIL"
            description="Controlador de identidad, presencia y preferencias globales."
            breadcrumb={["Configuración", "Mi Perfil"]}
        >
            <div className="max-w-6xl mx-auto space-y-2">
                
                <ProfileHeader 
                    user={editedUser} 
                    onSave={handleSave} 
                    onSync={handleSync}
                    isSaving={isSaving}
                    isSyncing={isSyncing}
                />

                <div className="flex flex-wrap items-center gap-1.5 mb-8 bg-surf-2 p-2 rounded-2xl border border-primary/20 backdrop-blur-md shadow-lg shadow-primary/5">
                    {TABS.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={cn(
                                "relative flex items-center gap-3 px-6 py-3 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all group overflow-hidden",
                                activeTab === tab.id 
                                    ? "text-prim bg-surf shadow-xl border border-primary/10" 
                                    : "text-sec hover:bg-primary/5 hover:text-primary"
                            )}
                        >
                            <tab.icon 
                                size={12} 
                                className={cn("transition-colors", activeTab === tab.id ? "opacity-100" : "opacity-50 group-hover:opacity-100")} 
                                style={{ color: activeTab === tab.id ? userAccentColor : undefined }} 
                            />
                            <span className={cn(activeTab === tab.id ? "font-black" : "font-bold")}>
                                {tab.label}
                            </span>
                            {activeTab === tab.id && (
                                <motion.div 
                                    layoutId="activeTabUnderline"
                                    className="absolute bottom-1 left-6 right-6 h-0.5 rounded-full shadow-sm"
                                    style={{ backgroundColor: userAccentColor }}
                                />
                            )}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="relative min-h-[500px]">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                        >
                            {activeTab === "perfil" && <GeneralTab user={editedUser} onChange={handleUpdateField} />}
                            {activeTab === "preferencias" && <PreferencesTab user={editedUser} onChange={handleUpdateField} />}
                            {activeTab === "presencia" && <PresenceTab user={editedUser} onChange={handleUpdateField} />}
                            {activeTab === "seguridad" && <SecurityTab user={editedUser} />}
                            {activeTab === "acceso" && <AccessTab user={editedUser} />}
                            {activeTab === "actividad" && <ActivityTab user={editedUser} />}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </EnterprisePageTemplate>
    );
}
