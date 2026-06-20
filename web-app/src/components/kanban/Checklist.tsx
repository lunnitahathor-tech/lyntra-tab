"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface Subtask {
    id: string;
    title: string;
    completed: boolean;
}

interface ChecklistProps {
    subtasks: Subtask[];
    onChange: (subtasks: Subtask[]) => void;
}

// IDs robustos (browser): crypto.randomUUID(); fallback seguro
function makeId() {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
        return crypto.randomUUID();
    }
    return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function Checklist({ subtasks, onChange }: ChecklistProps) {
    const [newTitle, setNewTitle] = useState("");

    const progress = useMemo(() => {
        if (subtasks.length === 0) return 0;
        const done = subtasks.reduce((acc, s) => acc + (s.completed ? 1 : 0), 0);
        return Math.round((done / subtasks.length) * 100);
    }, [subtasks]);

    const toggleSubtask = (id: string) => {
        onChange(subtasks.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s)));
    };

    const addSubtask = () => {
        const title = newTitle.trim();
        if (!title) return;

        const newTask: Subtask = {
            id: makeId(),
            title,
            completed: false,
        };

        onChange([...subtasks, newTask]);
        setNewTitle("");
    };

    const deleteSubtask = (id: string) => {
        onChange(subtasks.filter((s) => s.id !== id));
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-500/10 rounded-lg">
                        <CheckCircle2 className="h-4 w-4 text-indigo-500" />
                    </div>
                    <h5 className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">
                        Progreso Checklist
                    </h5>
                </div>
                <span className="text-[10px] font-black text-indigo-400">{progress}%</span>
            </div>

            <Progress
                value={progress}
                className="h-1.5 bg-slate-100 dark:bg-white/5 [&>div]:bg-indigo-500 [&>div]:shadow-[0_0_10px_rgba(99,102,241,0.5)]"
            />

            <div className="space-y-3 pt-4">
                <AnimatePresence mode="popLayout">
                    {subtasks.map((task) => (
                        <motion.div
                            key={task.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className={cn(
                                "group flex items-center gap-4 p-4 rounded-2xl border transition-all duration-300",
                                task.completed
                                    ? "bg-emerald-500/5 border-emerald-500/10"
                                    : "bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 hover:border-slate-300 dark:border-white/10 hover:bg-white/[0.04]"
                            )}
                        >
                            <button
                                type="button"
                                onClick={() => toggleSubtask(task.id)}
                                aria-pressed={task.completed}
                                aria-label={task.completed ? "Marcar como pendiente" : "Marcar como completada"}
                                title={task.completed ? "Marcar como pendiente" : "Marcar como completada"}
                                className={cn(
                                    "h-5 w-5 rounded-full flex items-center justify-center transition-all",
                                    task.completed
                                        ? "bg-emerald-500 text-white"
                                        : "border-2 border-slate-700 text-transparent hover:border-indigo-500"
                                )}
                            >
                                <CheckCircle2 className="h-3 w-3" />
                            </button>

                            <span
                                className={cn(
                                    "flex-1 text-xs font-medium transition-all",
                                    task.completed ? "text-slate-500 line-through" : "text-slate-200"
                                )}
                            >
                                {task.title}
                            </span>

                            <button
                                type="button"
                                onClick={() => deleteSubtask(task.id)}
                                aria-label="Eliminar subtarea"
                                title="Eliminar subtarea"
                                className="opacity-0 group-hover:opacity-100 p-2 text-slate-600 hover:text-rose-500 transition-all"
                            >
                                <Trash2 size={14} />
                            </button>
                        </motion.div>
                    ))}
                </AnimatePresence>

                <div className="flex gap-2 pt-2">
                    <Input
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") addSubtask();
                        }}
                        placeholder="Añadir subtarea..."
                        className="bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 h-10 text-xs rounded-xl focus:ring-indigo-500/20"
                    />
                    <Button
                        type="button"
                        onClick={addSubtask}
                        size="sm"
                        className="bg-indigo-600 hover:bg-indigo-700 h-10 px-4 rounded-xl font-black text-[9px] uppercase tracking-widest"
                    >
                        Añadir
                    </Button>
                </div>
            </div>
        </div>
    );
}