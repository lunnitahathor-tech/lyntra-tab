"use client";

import React, { useState } from 'react';
import { BrainSidebar } from '@/components/brain/BrainSidebar';
import { BrainThreadList } from '@/components/brain/BrainThreadList';
import { BrainMessageList } from '@/components/brain/BrainMessageList';
import { BrainContextPanel } from '@/components/brain/BrainContextPanel';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { ChevronLeft, Menu, Hash } from "lucide-react";
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

export default function BrainDashboardPage() {
    const { allowedCompanyIds } = useAuth();
    const companyId = allowedCompanyIds?.[0] || null;
    const [selectedChannelId, setSelectedChannelId] = useState<string | null>("channels");
    const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
    const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
    const [refreshTick, setRefreshTick] = useState<number>(0);
    const isMobile = useIsMobile();
    const [mobileView, setMobileView] = useState<'list' | 'timeline'>('list');
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const handleSelectChannel = (channelId: string) => {
        setSelectedChannelId(channelId);
        setSelectedThreadId(null);
        setSelectedMessageId(null);
        setSidebarOpen(false);
    };

    const handleSelectThread = (threadId: string | null, messageId?: string) => {
        setSelectedThreadId(threadId);
        setSelectedMessageId(messageId || null);
        if (isMobile && threadId) {
            setMobileView('timeline');
        }
    };

    const handleMessageSent = () => {
        setRefreshTick(prev => prev + 1);
    };

    return (
        <div className="flex flex-1 w-full h-full overflow-hidden bg-white dark:bg-black">
            {/* Nav Lateral (Desktop) */}
            {!isMobile && (
                <BrainSidebar
                    companyId={companyId}
                    selectedChannelId={selectedChannelId}
                    onSelectChannel={handleSelectChannel}
                />
            )}

            <div className="flex-1 flex flex-col h-full min-w-0">
                {/* Mobile Top Header */}
                {isMobile && (
                    <div className="h-14 border-b border-slate-200 dark:border-white/5 flex items-center justify-between px-4 bg-white dark:bg-slate-900/20 backdrop-blur-sm z-30">
                        <div className="flex items-center gap-2">
                            {mobileView === 'timeline' && (
                                <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-700 dark:text-white/50 mr-2" onClick={() => setMobileView('list')}>
                                    <ChevronLeft className="h-5 w-5" />
                                </Button>
                            )}
                            {/* Mobile Sidebar Trigger */}
                            {isMobile && (
                                <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
                                    <SheetTrigger asChild>
                                        <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-lg text-slate-700 dark:text-white/60">
                                            <Hash className="h-5 w-5" />
                                        </button>
                                    </SheetTrigger>
                                    <SheetContent side="left" className="p-0 w-[280px] bg-white dark:bg-[#050505] border-r border-slate-200 dark:border-white/5">
                                        <BrainSidebar
                                            companyId={companyId}
                                            selectedChannelId={selectedChannelId}
                                            onSelectChannel={(id) => {
                                                setSelectedChannelId(id);
                                                setSidebarOpen(false);
                                            }}
                                            isMobile={true}
                                        />
                                    </SheetContent>
                                </Sheet>
                            )}
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-700 dark:text-white/80">
                                {mobileView === 'list' ? 'Threads' : 'Timeline'}
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            {/* Optional secondary mobile controls */}
                        </div>
                    </div>
                )}

                <div className="flex-1 flex overflow-hidden">
                    {/* Panel Central Izquierdo: Lista de Threads */}
                    {(!isMobile || mobileView === 'list') && (
                        <div className={isMobile ? "w-full" : "w-[320px]"}>
                            <BrainThreadList
                                companyId={companyId}
                                selectedChannelId={selectedChannelId}
                                selectedThreadId={selectedThreadId}
                                onSelectThread={handleSelectThread}
                                refreshTrigger={refreshTick}
                                isMobile={isMobile}
                            />
                        </div>
                    )}

                    {/* Panel Central Principal: Mensajes del Thread activo */}
                    {(!isMobile || mobileView === 'timeline') && (
                        <div className="flex-1">
                            <BrainMessageList
                                selectedThreadId={selectedThreadId}
                                selectedMessageId={selectedMessageId}
                                onMessageSent={handleMessageSent}
                            />
                        </div>
                    )}

                    {/* Panel Derecho: Detalles (Desktop only for now) */}
                    {!isMobile && (
                        <div className="hidden lg:flex shrink-0">
                            <BrainContextPanel
                                selectedThreadId={selectedThreadId}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
