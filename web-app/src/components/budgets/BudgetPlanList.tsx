"use client";

import React from 'react';
import { 
    Calendar, 
    ChevronRight, 
    MoreHorizontal, 
    Plus, 
    Archive,
    CheckCircle2,
    Clock
} from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BudgetPlan } from '@/lib/brain/contracts';
import { cn } from '@/lib/utils';

interface BudgetPlanListProps {
    plans: BudgetPlan[];
    onSelectPlan: (plan: BudgetPlan) => void;
    onCreatePlan: () => void;
    loading?: boolean;
}

export function BudgetPlanList({ plans, onSelectPlan, onCreatePlan, loading }: BudgetPlanListProps) {
    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                {[1, 2, 3].map(i => (
                    <div key={i} className="h-48 bg-slate-100 dark:bg-white/5 rounded-[2.5rem]" />
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70">
                    Planes Presupuestarios Activos
                </h2>
                <Button 
                    onClick={onCreatePlan}
                    className="h-10 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-4 text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-600/20"
                >
                    <Plus className="mr-2 h-4 w-4" /> Nuevo Plan
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {plans.length === 0 ? (
                    <Card className="col-span-full bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 border-dashed rounded-[2.5rem] p-12 flex flex-col items-center justify-center text-center space-y-4">
                        <div className="h-16 w-16 bg-slate-100 dark:bg-white/5 rounded-full flex items-center justify-center">
                            <Calendar className="h-8 w-8 text-slate-600" />
                        </div>
                        <div className="space-y-1">
                            <p className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight">No hay planes activos</p>
                            <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest italic">Comienza creando tu primer plan anual</p>
                        </div>
                        <Button 
                            variant="outline" 
                            onClick={onCreatePlan}
                            className="bg-transparent border-slate-300 dark:border-white/10 text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 text-[9px] font-black uppercase tracking-[0.2em]"
                        >
                            Crear ahora
                        </Button>
                    </Card>
                ) : (
                    plans.map((plan) => (
                        <Card 
                            key={plan.id}
                            onClick={() => onSelectPlan(plan)}
                            className="group bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 rounded-[2.5rem] p-7 shadow-2xl hover:bg-white/[0.04] hover:border-slate-300 dark:border-white/10 transition-all cursor-pointer relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 p-6 opacity-0 group-hover:opacity-100 transition-opacity">
                                <ChevronRight className="h-5 w-5 text-indigo-500" />
                            </div>

                            <div className="space-y-6">
                                <div className="flex justify-between items-start">
                                    <div className="h-12 w-12 bg-indigo-600/10 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <Calendar className="h-6 w-6 text-indigo-500" />
                                    </div>
                                    <Badge className={cn(
                                        "rounded-lg text-[9px] font-black uppercase tracking-widest border-none px-2 py-1",
                                        plan.status === 'ACTIVE' ? "bg-emerald-500/10 text-emerald-500" : 
                                        plan.status === 'DRAFT' ? "bg-amber-500/10 text-amber-500" : 
                                        "bg-slate-500/10 text-slate-500"
                                    )}>
                                        {plan.status === 'ACTIVE' ? <CheckCircle2 className="h-3 w-3 mr-1 inline" /> : <Clock className="h-3 w-3 mr-1 inline" />}
                                        {plan.status}
                                    </Badge>
                                </div>

                                <div className="space-y-2">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Plan Fiscal {plan.fiscal_year}</p>
                                    <h3 className="text-2xl font-black text-slate-800 dark:text-white italic tracking-tighter leading-tight">{plan.name}</h3>
                                    {plan.description && (
                                        <p className="text-[10px] text-slate-500 dark:text-white/70 italic line-clamp-2">{plan.description}</p>
                                    )}
                                </div>

                                <div className="pt-4 border-t border-slate-200 dark:border-white/5 flex justify-between items-center">
                                    <div className="space-y-1">
                                        <p className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.2em]">Moneda Base</p>
                                        <p className="text-xs font-black text-slate-800 dark:text-white italic">{plan.currency}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[9px] font-bold text-slate-600 uppercase tracking-[0.2em]">Actualizado</p>
                                        <p className="text-[10px] font-black text-slate-500 dark:text-white/70 italic">{new Date(plan.updated_at).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
