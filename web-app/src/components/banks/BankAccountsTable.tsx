
import React from "react";
import { 
    Table, 
    TableBody, 
    TableCell, 
    TableHead, 
    TableHeader, 
    TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface Account {
    id: string;
    name: string;
    bank_name: string;
    iban: string;
    currency: string;
    current_balance: number;
    account_type: string;
    updated_at: string;
    company_name?: string;
}

interface BankAccountsTableProps {
    accounts: Account[];
    loading?: boolean;
}

export function BankAccountsTable({ accounts, loading }: BankAccountsTableProps) {
    if (loading) {
        return (
            <div className="py-20 text-center border border-dashed border-white/10 rounded-3xl">
                <p className="text-[10px] font-black uppercase tracking-widest text-white/20 animate-pulse italic">
                    Recuperando bóveda de cuentas...
                </p>
            </div>
        );
    }

    if (!accounts.length) {
        return (
            <div className="py-20 text-center border border-dashed border-white/10 rounded-3xl">
                <p className="text-[10px] font-black uppercase tracking-widest text-white/20 italic">
                    No hay cuentas vinculadas en este contexto.
                </p>
            </div>
        );
    }

    return (
        <div className="rounded-[2rem] border border-white/5 bg-slate-900/40 overflow-hidden shadow-2xl">
            <Table>
                <TableHeader className="bg-white/[0.03]">
                    <TableRow className="hover:bg-transparent border-white/5">
                        <TableHead className="w-[250px] text-[9px] font-black uppercase tracking-widest text-white/40 pl-8">Producto / Entidad</TableHead>
                        <TableHead className="text-[9px] font-black uppercase tracking-widest text-white/40">IBAN / Referencia</TableHead>
                        <TableHead className="text-[9px] font-black uppercase tracking-widest text-white/40">Empresa / Propietario</TableHead>
                        <TableHead className="text-[9px] font-black uppercase tracking-widest text-white/40">Estado</TableHead>
                        <TableHead className="text-[9px] font-black uppercase tracking-widest text-white/40 text-right pr-8">Saldo Actual</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {accounts.map((acc) => (
                        <TableRow key={acc.id} className="group border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                            <TableCell className="pl-8">
                                <div className="space-y-1">
                                    <p className="text-sm font-black italic text-white uppercase tracking-tighter">{acc.name}</p>
                                    <p className="text-[10px] font-bold text-[#c448fa] uppercase tracking-widest">{acc.bank_name}</p>
                                </div>
                            </TableCell>
                            <TableCell>
                                <span className="font-mono text-[11px] text-white/60 tracking-wider font-bold">
                                    {acc.iban || "N/A"}
                                </span>
                            </TableCell>
                            <TableCell>
                                <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">
                                    {acc.company_name || "Lyntra Core"}
                                </span>
                            </TableCell>
                            <TableCell>
                                <Badge className="bg-emerald-500/10 text-emerald-500 border-none font-black text-[8px] uppercase px-2 py-0.5">
                                    Activa
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right pr-8">
                                <div className="space-y-0.5">
                                    <span className="text-lg font-black italic text-white tracking-widest tabular-nums">
                                        {new Intl.NumberFormat('es-ES', { style: 'currency', currency: acc.currency || 'EUR' }).format(acc.current_balance)}
                                    </span>
                                    <p className="text-[8px] font-bold text-white/20 uppercase tracking-widest">
                                        Sinc. {acc.updated_at ? format(new Date(acc.updated_at), "dd/MM/yy HH:mm", { locale: es }) : "N/A"}
                                    </p>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
