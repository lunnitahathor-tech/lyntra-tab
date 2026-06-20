"use client";

import React from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
    ArrowUpRight,
    ArrowDownLeft,
    MoreHorizontal,
    Tag,
    FileText,
    CheckCircle2
} from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface Transaction {
    id: string;
    date: string;
    description: string;
    amount: number;
    currency: string;
    category?: string;
    tags?: { id: string, name: string, color: string }[];
    status?: "pending" | "reconciled";
    account?: { name: string, bank_name: string };
}

interface TransactionsTableProps {
    transactions: Transaction[];
    onTagClick: (tx: Transaction) => void;
    onInvoiceClick: (tx: Transaction) => void;
    onStatusClick: (tx: Transaction) => void;
}

export function TransactionsTable({ transactions, onTagClick, onInvoiceClick, onStatusClick }: TransactionsTableProps) {
    if (!transactions.length) {
        return (
            <div className="py-20 text-center bg-muted/5 rounded-3xl border border-dashed border-border/60">
                <p className="text-xs font-bold text-muted-foreground uppercase opacity-50">No hay movimientos que coincidan con los filtros</p>
            </div>
        );
    }

    return (
        <div className="rounded-[2rem] border border-border bg-card overflow-hidden shadow-sm">
            <Table>
                <TableHeader className="bg-muted/30">
                    <TableRow className="hover:bg-transparent border-border/50">
                        <TableHead className="w-[120px] text-[9px] font-black uppercase tracking-widest text-muted-foreground pl-6">Fecha</TableHead>
                        <TableHead className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Concepto & Entidad</TableHead>
                        <TableHead className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Etiquetas</TableHead>
                        <TableHead className="text-[9px] font-black uppercase tracking-widest text-muted-foreground text-right">Importe</TableHead>
                        <TableHead className="w-[80px]"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {transactions.map((tx) => (
                        <TableRow key={tx.id} className="group border-border/50 hover:bg-muted/20 transition-colors">
                            <TableCell className="pl-6 font-mono text-[10px] text-muted-foreground font-bold">
                                {format(new Date(tx.date), "dd MMM yy", { locale: es }).toUpperCase()}
                            </TableCell>
                            <TableCell>
                                <div className="space-y-1">
                                    <p className="text-[11px] font-bold text-foreground line-clamp-1">{tx.description}</p>
                                    <p className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-tight flex items-center gap-2">
                                        {tx.account?.bank_name} • {tx.account?.name}
                                    </p>
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-wrap gap-1">
                                    {tx.tags && tx.tags.length > 0 ? (
                                        tx.tags.map(tag => (
                                            <Badge
                                                key={tag.id}
                                                variant="outline"
                                                className="rounded-md border-border bg-background text-[9px] font-bold uppercase tracking-tight h-5 px-1.5"
                                                style={{ borderColor: tag.color ? `${tag.color}40` : undefined, color: tag.color }}
                                            >
                                                {tag.name}
                                            </Badge>
                                        ))
                                    ) : (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onTagClick(tx)}
                                            className="h-5 px-2 text-[8px] font-bold uppercase tracking-widest text-muted-foreground/40 hover:text-accent hover:bg-accent/10 rounded-md border border-dashed border-border"
                                        >
                                            <Tag className="h-3 w-3 mr-1" />
                                            Etiquetar
                                        </Button>
                                    )}
                                </div>
                            </TableCell>
                            <TableCell className="text-right">
                                <span className={cn(
                                    "text-xs font-black tracking-tight",
                                    tx.amount > 0 ? "text-emerald-500" : "text-foreground"
                                )}>
                                    {tx.amount > 0 ? "+" : ""}
                                    {new Intl.NumberFormat('es-ES', { style: 'currency', currency: tx.currency || 'EUR' }).format(tx.amount)}
                                </span>
                            </TableCell>
                            <TableCell>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-muted">
                                            <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-40 rounded-xl bg-card/95 backdrop-blur-xl border-border p-1">
                                        <DropdownMenuItem onClick={() => onTagClick(tx)} className="group cursor-pointer rounded-lg text-[10px] font-bold uppercase tracking-widest gap-2">
                                            <Tag className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground" />
                                            Gestionar Tags
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => onInvoiceClick(tx)} className="group cursor-pointer rounded-lg text-[10px] font-bold uppercase tracking-widest gap-2">
                                            <FileText className="h-3.5 w-3.5 text-muted-foreground group-hover:text-foreground" />
                                            Ver Factura
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => onStatusClick(tx)} className="group cursor-pointer rounded-lg text-[10px] font-bold uppercase tracking-widest gap-2">
                                            <CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground group-hover:text-emerald-500" />
                                            Conciliar
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
