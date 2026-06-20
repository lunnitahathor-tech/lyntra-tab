"use client";

import React from "react";
import { cn } from "@/lib/utils";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

interface Column<T> {
    header: string;
    accessorKey: keyof T | string;
    render?: (value: any, row: T) => React.ReactNode;
}

interface MasterTableProps<T> {
    columns: Column<T>[];
    data: T[];
    onRowClick?: (row: T) => void;
    loading?: boolean;
}

export function MasterTable<T extends { id: string | number }>({
    columns,
    data,
    onRowClick,
    loading = false
}: MasterTableProps<T>) {
    if (loading) {
        return (
            <div className="w-full space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="h-16 w-full bg-muted/20 animate-pulse rounded-2xl" />
                ))}
            </div>
        );
    }

    if (!data.length) {
        return (
            <div className="py-20 text-center bg-muted/5 rounded-[2.5rem] border border-dashed border-border">
                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/40 italic">No se encontraron registros en el maestro operativo</p>
            </div>
        );
    }

    return (
        <div className="rounded-[2.5rem] border border-border bg-card shadow-sm overflow-hidden">
            <Table>
                <TableHeader className="bg-muted/30">
                    <TableRow className="hover:bg-transparent border-border">
                        {columns.map((column, idx) => (
                            <TableHead key={idx} className="h-14 px-8 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                                {column.header}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.map((row, rowIdx) => (
                        <TableRow
                            key={row.id}
                            onClick={() => onRowClick?.(row)}
                            className={cn(
                                "group border-border transition-colors hover:bg-muted/30",
                                onRowClick && "cursor-pointer"
                            )}
                        >
                            {columns.map((column, colIdx) => {
                                const value = (row as any)[column.accessorKey];
                                return (
                                    <TableCell key={colIdx} className="px-8 py-6 h-20 text-[11px] font-bold text-foreground/80 tracking-tight">
                                        {column.render ? column.render(value, row) : (value?.toString() || "-")}
                                    </TableCell>
                                );
                            })}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
