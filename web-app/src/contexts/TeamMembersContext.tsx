"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import { useCompany } from "@/contexts/CompanyContext";

export interface TeamMember {
    user_id: string;
    full_name: string;
    avatar_url?: string;
    accent_color?: string; // HEX color from user_settings
    role?: string;
    security_level?: number;
}

interface TeamMembersContextType {
    membersMap: Record<string, TeamMember>;
    getMember: (userId: string) => TeamMember | undefined;
    refreshMembers: () => Promise<void>;
    setMemberOptimistic: (userId: string, patch: Partial<TeamMember>) => void;
    loading: boolean;
}

const TeamMembersContext = createContext<TeamMembersContextType | undefined>(undefined);

export function TeamMembersProvider({ children }: { children: ReactNode }) {
    const { activeCompanyId } = useCompany();
    const [membersMap, setMembersMap] = useState<Record<string, TeamMember>>({});
    const [loading, setLoading] = useState(false);

    const refreshMembers = async () => {
        if (!activeCompanyId) return;
        setLoading(true);
        try {
            // 1. Get user_ids from company linkage
            const { data: linkages, error: linkError } = await supabase
                .from("eth_user_companies")
                .select("user_id, role_in_co") // Corregido: era role
                .eq("company_id", activeCompanyId);

            if (linkError) throw linkError;

            const userIds = linkages?.map((l: any) => l.user_id) || [];

            if (userIds.length === 0) {
                setMembersMap({});
                return;
            }

            // 2. Get user details from eth_users
            const { data: users, error: userError } = await supabase
                .from("eth_users")
                .select("id, full_name, avatar_url, security_level, user_settings") // Corregidos campos name -> full_name, avatar_id -> avatar_url
                .in("id", userIds);

            if (userError) throw userError;

            // 3. Build map
            const newMap: Record<string, TeamMember> = {};
            users?.forEach((u: any) => {
                // user_settings should be a JSON object with accent_color
                const settings = typeof u.user_settings === 'string'
                    ? JSON.parse(u.user_settings)
                    : u.user_settings;

                newMap[u.id] = {
                    user_id: u.id,
                    full_name: u.full_name || "Unknown",
                    avatar_url: u.avatar_url || undefined,
                    accent_color: settings?.accent_color || "#6366f1", // Default Indigo
                    role: linkages.find((l: any) => l.user_id === u.id)?.role_in_co || "member",
                    security_level: u.security_level || 1,
                };
            });

            setMembersMap(newMap);
        } catch (error) {
            console.error("Error fetching team members:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        refreshMembers();
    }, [activeCompanyId]);

    const getMember = (userId: string) => membersMap[userId];

    const setMemberOptimistic = (userId: string, patch: Partial<TeamMember>) => {
        setMembersMap((prev) => {
            const current = prev[userId];
            if (!current) return prev;
            return {
                ...prev,
                [userId]: { ...current, ...patch },
            };
        });
    };

    return (
        <TeamMembersContext.Provider
            value={{ membersMap, getMember, refreshMembers, setMemberOptimistic, loading }}
        >
            {children}
        </TeamMembersContext.Provider>
    );
}

export function useTeamMembers() {
    const context = useContext(TeamMembersContext);
    if (context === undefined) {
        throw new Error("useTeamMembers must be used within a TeamMembersProvider");
    }
    return context;
}
