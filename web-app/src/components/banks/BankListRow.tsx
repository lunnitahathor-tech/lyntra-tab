"use client";

import React from "react";
import {
    Banknote,
    CreditCard,
    ChevronRight,
    MoreVertical,
    RefreshCcw,
    Pencil,
    Trash2,
    CheckCircle2,
    AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface BankListRowProps {
    bank: any;
    onRefresh: (id: string) => void;
    onEdit: (bank: any) => void;
    onDelete: (id: string) => void;
    onView: (id: string) => void;
}

export function BankListRow({ bank, onRefresh, onEdit, onDelete, onView }: BankListRowProps) {
    const totalBalance = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(bank.totalBalance || 0);

    return (
        <div className="group relative overflow-hidden rounded-[2rem] border border-border bg-card p-6 transition-all hover:bg-muted/30 hover:shadow-lg">
            <div className="flex items-center justify-between gap-6">

                {/* Bank Identity */}
                <div className="flex items-center gap-6 flex-1">
                    <div className="h-16 w-16 rounded-3xl bg-background border border-border flex items-center justify-center p-3 shadow-sm group-hover:scale-110 transition-transform duration-500">
                        {/* Placeholder Logo logic */}
                        <Banknote className="h-8 w-8 text-muted-foreground/50" />
                    </div>
                    <div className="space-y-1">
                        <h3 className="text-xl font-black uppercase tracking-tighter italic text-foreground flex items-center gap-3">
                            {bank.name}
                            <span className={cn(
                                "text-[9px] font-black uppercase px-2 py-0.5 rounded-full border tracking-widest",
                                (bank.active ?? true) ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : "bg-rose-500/10 border-rose-500/20 text-rose-500"
                            )}>
                                {(bank.active ?? true) ? "Sincronizado" : "Desconectado"}
                            </span>
                        </h3>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                            {bank.company_count || 0} Empresa{(bank.company_count || 0) !== 1 ? 's' : ''} Vinculada{(bank.company_count || 0) !== 1 ? 's' : ''}
                            <span className="h-1 w-1 rounded-full bg-border" />
                            Actualizado: {new Date(bank.last_sync_at || new Date()).toLocaleDateString()}
                        </p>
                    </div>
                </div>

                {/* Stats & Actions */}
                <div className="flex items-center gap-8">
                    <div className="text-right hidden md:block">
                        <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60 mb-1">Posición Global</p>
                        <p className="text-2xl font-black italic tracking-tighter text-foreground">{totalBalance}</p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onRefresh(bank.id)}
                            className="h-10 w-10 rounded-xl hover:bg-accent/10 hover:text-accent transition-colors"
                        >
                            <RefreshCcw className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onView(bank.id)}
                            className="h-10 w-10 rounded-xl hover:bg-muted transition-colors text-muted-foreground"
                        >
                            <ChevronRight className="h-5 w-5" />
                        </Button>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-muted transition-colors">
                                    <MoreVertical className="h-4 w-4 text-muted-foreground" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48 rounded-2xl border-border bg-card/95 backdrop-blur-xl shadow-2xl p-2">
                                <DropdownMenuItem onClick={() => onEdit(bank)} className="rounded-xl cursor-pointer text-[10px] font-bold uppercase tracking-widest gap-2 py-2.5">
                                    <Pencil className="h-3.5 w-3.5" /> Editar Configuración
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => onDelete(bank.id)} className="rounded-xl cursor-pointer text-[10px] font-bold uppercase tracking-widest gap-2 py-2.5 text-rose-500 hover:text-rose-600 focus:text-rose-600 focus:bg-rose-500/10">
                                    <Trash2 className="h-3.5 w-3.5" /> Desconectar Banco
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </div>

            {/* Product Badges Strip */}
            <div className="mt-6 flex items-center gap-2 pt-6 border-t border-border/40">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-muted/30 border border-border/50">
                    <CreditCard className="h-3 w-3 text-muted-foreground" />
                    <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">
                        {bank.details?.length || 0} Productos
                    </span>
                </div>
                {/* Add more specific badges if data supports it e.g. "2 Tarjetas", "1 Préstamo" */}
            </div>
        </div>
    );
}
