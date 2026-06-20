"use client";

import React from "react";
import { User, Monitor, Smartphone, Globe, Clock, ShieldCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface ActiveSession {
    user_id: string;
    name: string;
    email: string;
    device: string;
    ip: string;
    last_seen: string;
    is_me?: boolean;
}

interface ActiveUsersGridProps {
    sessions: ActiveSession[];
}

export function ActiveUsersGrid({ sessions }: ActiveUsersGridProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sessions.map((session, idx) => (
                <Card key={idx} className={cn(
                    "rounded-3xl border border-border bg-card/40 backdrop-blur-sm overflow-hidden group transition-all hover:bg-muted/30",
                    session.is_me && "border-accent/40 bg-accent/5 ring-1 ring-accent/20"
                )}>
                    <CardContent className="p-5 space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className={cn(
                                    "h-10 w-10 rounded-xl flex items-center justify-center",
                                    session.is_me ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"
                                )}>
                                    <User className="h-4 w-4" />
                                </div>
                                <div>
                                    <h4 className="text-[10px] font-black uppercase tracking-widest text-foreground flex items-center gap-2">
                                        {session.name}
                                        {session.is_me && (
                                            <span className="text-[8px] bg-accent/20 text-accent px-1.5 py-0.5 rounded-full">Tú</span>
                                        )}
                                    </h4>
                                    <p className="text-[8px] font-bold text-muted-foreground uppercase opacity-60 truncate w-32">{session.email}</p>
                                </div>
                            </div>
                            <div className="relative">
                                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                <div className="absolute inset-0 h-2 w-2 rounded-full bg-emerald-500 animate-ping opacity-20" />
                            </div>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-border/50">
                            <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">
                                    {session.device.toLowerCase().includes('phone') ? <Smartphone className="h-3 w-3" /> : <Monitor className="h-3 w-3" />}
                                    {session.device}
                                </div>
                                <div className="flex items-center gap-2 text-[8px] font-bold text-muted-foreground/40 uppercase tracking-tighter">
                                    <Clock className="h-3 w-3" />
                                    {session.last_seen}
                                </div>
                            </div>
                            {!session.is_me && (
                                <button className="h-8 px-3 rounded-xl bg-rose-500/10 text-rose-500 text-[8px] font-black uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all">
                                    Cerrar
                                </button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
