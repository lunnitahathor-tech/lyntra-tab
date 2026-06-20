'use client'

import React from 'react'
import { Filter, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ClientFiltersProps {
    currentFilter: string;
    onFilterChange: (filter: any) => void;
}

export function ClientFilters({ currentFilter, onFilterChange }: ClientFiltersProps) {
    const filters = ['todos', 'estable', 'vigilancia', 'critico']

    return (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
            <div className="p-1 bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-2xl flex gap-1">
                {filters.map((f) => (
                    <Button
                        key={f}
                        variant="ghost"
                        onClick={() => onFilterChange(f)}
                        className={cn(
                            "h-8 px-4 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all",
                            currentFilter === f
                                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                                : "text-slate-500 hover:text-slate-300"
                        )}
                    >
                        {f}
                    </Button>
                ))}
            </div>
        </div>
    )
}