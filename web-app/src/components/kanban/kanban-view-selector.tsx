'use client'

import React from 'react'
import { Layout, BarChart2, ListTodo, Layers } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ViewSelectorProps {
    currentView: "kanban" | "gantt" | "notes";
    onViewChange: (view: "kanban" | "gantt" | "notes") => void;
}

export function KanbanViewSelector({ currentView, onViewChange }: ViewSelectorProps) {
    const views = [
        { id: 'kanban', label: 'Tablero', icon: Layout },
        { id: 'gantt', label: 'Cronograma', icon: BarChart2 },
        { id: 'notes', label: 'Notas', icon: ListTodo }
    ] as const;

    return (
        <div className="flex items-center p-1.5 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/5 rounded-[1.5rem] shadow-2xl backdrop-blur-xl">
            {views.map((view) => {
                const isActive = currentView === view.id;
                return (
                    <button
                        key={view.id}
                        onClick={() => onViewChange(view.id)}
                        className={cn(
                            "relative flex items-center gap-2.5 px-6 py-2.5 rounded-xl transition-all duration-500",
                            isActive
                                ? "bg-white/[0.05] border border-slate-300 dark:border-white/10 shadow-lg"
                                : "hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 border border-transparent opacity-50 hover:opacity-100"
                        )}
                    >
                        {isActive && (
                            <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-8 h-[2px] bg-indigo-500 shadow-sm dark:shadow-[0_0_10px_rgba(99,102,241,0.8)] rounded-full animate-in fade-in zoom-in" />
                        )}
                        <view.icon size={14} className={isActive ? "text-indigo-400" : "text-slate-400"} />
                        <span className={cn(
                            "text-[9px] font-black uppercase tracking-[0.2em]",
                            isActive ? "text-slate-800 dark:text-white" : "text-slate-500"
                        )}>
                            {view.label}
                        </span>
                    </button>
                );
            })}
        </div>
    )
}