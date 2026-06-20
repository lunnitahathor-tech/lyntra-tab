'use client'

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

interface User {
    id: string;
    name: string;
    email: string;
    role?: string;
    full_name?: string;
    department?: string;
    security_level: number;
    avatar_id: string;
    accent_color: string;
    settings_view_mode: string;
    metadata?: any;
}

interface UserContextType {
    user: User | null;
    loading: boolean;
    updateUser: (data: Partial<User>) => void;
    refreshUser: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    const refreshUser = useCallback(async () => {
        try {
            const res = await fetch('/api/user/me');
            if (res.ok) {
                const json = await res.json();
                if (json.success && json.data) {
                    setUser(json.data);
                    // Apply accent color to CSS variables
                    if (json.data.accent_color) {
                        document.documentElement.style.setProperty('--accent', json.data.accent_color);
                    }
                }
            }
        } catch (error) {
            console.error('Failed to fetch user:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    const updateUser = useCallback((data: Partial<User>) => {
        setUser(prev => {
            if (!prev) return null;
            const updated = { ...prev, ...data };
            if (data.accent_color) {
                document.documentElement.style.setProperty('--accent', data.accent_color);
            }
            return updated;
        });
    }, []);

    useEffect(() => {
        refreshUser();
    }, [refreshUser]);

    return (
        <UserContext.Provider value={{ user, loading, updateUser, refreshUser }}>
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
}
