"use client";

import React from 'react';
import { TreasuryProvider } from '@/context/TreasuryContext';
import { ModuleSubNav } from "@/shared/components/ModuleSubNav";
import { 
    Wallet, 
    Landmark, 
    Layers, 
    TrendingUp, 
    RefreshCw, 
    CreditCard, 
    Settings 
} from "lucide-react";

import { PermissionGuard } from "@/shared/ui/guards/PermissionGuard";

export default function TreasuryGroupLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <TreasuryProvider>
            <PermissionGuard module="treasury" action="treasury.view">
                <div className="flex flex-col min-h-screen">
                    <main className="flex-1">
                        {children}
                    </main>
                </div>
            </PermissionGuard>
        </TreasuryProvider>
    );
}
