"use client";

import { useState } from "react";
import {
    Check,
    X,
    AlertCircle,
    Edit3,
    Trash2,
    Save,
    FileSpreadsheet
} from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface OcrResult {
    id: string;
    date: string;
    provider: string;
    taxId: string;
    amount: number;
    tax: number;
    category: string;
    confidence: number; // 0 a 100
}

export function OcrResultsTable() {
    const [results, setResults] = useState<OcrResult[]>([
        {
            id: "1",
            date: "2026-02-14",
            provider: "Amazon Web Services",
            taxId: "ESA12345678",
            amount: 1250.45,
            tax: 262.59,
            category: "Cloud Services",
            confidence: 98
        },
        {
            id: "2",
            date: "2026-02-15",
            provider: "Restaurante La Paz",
            taxId: "B87654321",
            amount: 45.00,
            tax: 4.50,
            category: "Meals",
            confidence: 65 // Confianza baja para disparar alerta visual
        }
    ]);

    const handleApprove = (id: string) => {
        setResults(prev => prev.filter(r => r.id !== id));
        toast.success("Documento validado y sincronizado con ProjectCosts");
    };

    const handleDelete = (id: string) => {
        setResults(prev => prev.filter(r => r.id !== id));
        toast.error("Documento descartado");
    };

    return (
        <div className="space-y-6">
            <div className="rounded-[2rem] border border-border bg-card overflow-hidden shadow-sm">
                <Table>
                    <TableHeader className="bg-muted/40">
                        <TableRow className="border-border hover:bg-transparent">
                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground pl-8 py-5">Fecha / Tax ID</TableHead>
                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Proveedor</TableHead>
                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Categoría</TableHead>
                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground text-right">Importe Total</TableHead>
                            <TableHead className="text-[10px] font-black uppercase tracking-widest text-muted-foreground text-center">Confianza</TableHead>
                            <TableHead className="text-right pr-8"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {results.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-40 text-center">
                                    <div className="flex flex-col items-center gap-3 opacity-20">
                                        <FileSpreadsheet size={40} />
                                        <span className="text-[10px] font-black uppercase tracking-[0.3em]">Cola de validación vacía</span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            results.map((result) => (
                                <TableRow key={result.id} className="border-border hover:bg-muted/10 transition-colors group">
                                    <TableCell className="pl-8">
                                        <div className="text-[11px] font-black text-foreground italic">{result.date}</div>
                                        <div className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{result.taxId}</div>
                                    </TableCell>
                                    <TableCell>
                                        <Input
                                            defaultValue={result.provider}
                                            className="h-8 bg-transparent border-none text-xs font-bold text-muted-foreground focus-visible:ring-primary/30 px-0"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className="text-[9px] font-black border-border bg-muted text-muted-foreground uppercase tracking-tighter">
                                            {result.category}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right font-black italic text-sm text-foreground">
                                        {new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(result.amount)}
                                    </TableCell>
                                    <TableCell className="text-center">
                                        <div className="flex flex-col items-center gap-1">
                                            <span className={cn(
                                                "text-[10px] font-black",
                                                result.confidence > 80 ? "text-emerald-500" : "text-amber-500"
                                            )}>
                                                {result.confidence}%
                                            </span>
                                            <div className="w-12 h-1 bg-muted rounded-full overflow-hidden">
                                                <div
                                                    className={cn("h-full", result.confidence > 80 ? "bg-emerald-500" : "bg-amber-500")}
                                                    style={{ width: `${result.confidence}%` }}
                                                />
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right pr-8">
                                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                onClick={() => handleApprove(result.id)}
                                                className="h-8 w-8 rounded-xl hover:bg-emerald-500/20 hover:text-emerald-500"
                                            >
                                                <Check size={16} />
                                            </Button>
                                            <Button
                                                size="icon"
                                                variant="ghost"
                                                onClick={() => handleDelete(result.id)}
                                                className="h-8 w-8 rounded-xl hover:bg-rose-500/20 hover:text-rose-500"
                                            >
                                                <Trash2 size={16} />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {results.length > 0 && (
                <div className="flex justify-end gap-4">
                    <Button variant="ghost" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground rounded-xl px-6">
                        Descartar Todo
                    </Button>
                    <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-black uppercase text-[10px] tracking-[0.2em] rounded-2xl px-8 h-12 shadow-lg">
                        Confirmar Lote de Documentos
                    </Button>
                </div>
            )}
        </div>
    );
}