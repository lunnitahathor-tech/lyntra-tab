"use client";

import { useState } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { PencilLine, Landmark, ShieldCheck } from "lucide-react";
import { BalanceAdjustmentModal } from "./balance-adjustment-modal";
import { cn } from "@/lib/utils";

export function PositionTable({ accounts, onUpdate }: any) {
    const [selectedAccount, setSelectedAccount] = useState<any | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const groupedAccounts = accounts.reduce((acc: any, account: any) => {
        const bank = account.bank_name || "Otros Bancos";
        if (!acc[bank]) acc[bank] = [];
        acc[bank].push(account);
        return acc;
    }, {});

    const bankNames = Object.keys(groupedAccounts).sort();

    return (
        <div className="space-y-4">
            <div className="rounded-[2.5rem] border border-border bg-card backdrop-blur-md overflow-hidden shadow-sm">
                <Table>
                    <TableHeader className="bg-muted/40">
                        <TableRow className="hover:bg-transparent border-border">
                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground pl-8">Entidad</TableHead>
                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Descriptor de Cuenta</TableHead>
                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Iban</TableHead>
                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right">Saldo Consolidado</TableHead>
                            <TableHead className="text-right pr-8"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {bankNames.map((bankName) => (
                            <React.Fragment key={bankName}>
                                <TableRow className="bg-muted/10 hover:bg-muted/10 border-border">
                                    <TableCell colSpan={5} className="py-4 pl-8">
                                        <div className="flex items-center gap-3">
                                            <Landmark className="h-3 w-3 text-primary/50" />
                                            <span className="text-[10px] font-black text-foreground uppercase tracking-[0.2em]">{bankName}</span>
                                        </div>
                                    </TableCell>
                                </TableRow>
                                {groupedAccounts[bankName].map((account: any) => (
                                    <TableRow key={account.id} className="border-border hover:bg-muted/10 transition-colors group">
                                        <TableCell className="pl-8">
                                            <div className="text-[11px] font-black text-foreground italic">{account.company.company_code}</div>
                                            <div className="text-[9px] font-bold text-muted-foreground uppercase tracking-tighter">{account.company.name}</div>
                                        </TableCell>
                                        <TableCell className="text-xs font-bold text-muted-foreground">{account.name}</TableCell>
                                        <TableCell className="font-mono text-[10px] text-muted-foreground">
                                            {account.iban ? `•••• ${account.iban.slice(-4)}` : "PROTECTED"}
                                        </TableCell>
                                        <TableCell className={cn(
                                            "text-right font-black italic text-sm pr-4",
                                            Number(account.balance) >= 0 ? "text-emerald-500" : "text-rose-500"
                                        )}>
                                            {new Intl.NumberFormat("es-ES", { style: "currency", currency: account.currency }).format(account.balance)}
                                        </TableCell>
                                        <TableCell className="text-right pr-8">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => { setSelectedAccount(account); setIsModalOpen(true); }}
                                                className="h-8 w-8 rounded-lg opacity-0 group-hover:opacity-100 transition-all hover:bg-primary hover:text-primary-foreground"
                                            >
                                                <PencilLine className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </React.Fragment>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <BalanceAdjustmentModal
                account={selectedAccount}
                open={isModalOpen}
                onOpenChange={setIsModalOpen}
                onSuccess={onUpdate}
            />
        </div>
    );
}

import React from 'react'; // Asegúrate de tener React importado para Fragment