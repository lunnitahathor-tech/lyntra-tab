"use client";

import React, { useState, useEffect } from 'react';
import { 
    Filter, 
    Layers, 
    Target, 
    Search,
    ChevronDown,
    Building2,
    Briefcase
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { BudgetScenario, OrganizationalNode } from '@/lib/brain/contracts';
import { OrganizationalService } from '@/lib/brain/organizational.service';
import { Badge } from '@/components/ui/badge';

interface BudgetMatrixFiltersProps {
    companyId: string;
    scenarios: BudgetScenario[];
    selectedScenarioId: string;
    onScenarioChange: (id: string) => void;
    onFilterChange: (filters: { search: string; nodeId?: string }) => void;
}

export function BudgetMatrixFilters({ 
    companyId, 
    scenarios, 
    selectedScenarioId, 
    onScenarioChange,
    onFilterChange 
}: BudgetMatrixFiltersProps) {
    const [nodes, setNodes] = useState<OrganizationalNode[]>([]);
    const [search, setSearch] = useState("");
    const [selectedNodeId, setSelectedNodeId] = useState<string>("ALL");

    useEffect(() => {
        async function load() {
            try {
                const hierarchy = await OrganizationalService.getCompanyHierarchy(companyId);
                setNodes(hierarchy);
            } catch (err) {
                console.error("Error loading hierarchy for filters:", err);
            }
        }
        load();
    }, [companyId]);

    useEffect(() => {
        onFilterChange({ 
            search, 
            nodeId: selectedNodeId === "ALL" ? undefined : selectedNodeId 
        });
    }, [search, selectedNodeId, onFilterChange]);

    return (
        <div className="flex flex-wrap items-center gap-4 p-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-3xl backdrop-blur-xl">
            {/* Buscador */}
            <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <Input 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Buscar línea o concepto..."
                    className="bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-xl h-11 pl-10 text-slate-800 dark:text-white placeholder:text-slate-600 focus:border-indigo-600 transition-all"
                />
            </div>

            {/* Selector de Escenario */}
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-white/5 p-1 rounded-xl border border-slate-300 dark:border-white/10">
                <div className="px-3 border-r border-slate-300 dark:border-white/10 h-6 flex items-center">
                    <Layers className="h-3.5 w-3.5 text-indigo-500" />
                </div>
                <Select value={selectedScenarioId} onValueChange={onScenarioChange}>
                    <SelectTrigger className="w-40 bg-transparent border-none text-[10px] font-black uppercase tracking-widest text-slate-800 dark:text-white focus:ring-0 h-9">
                        <SelectValue placeholder="Escenario" />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-[#0f0f0f] border-slate-300 dark:border-white/10">
                        {scenarios.map(s => (
                            <SelectItem key={s.id} value={s.id} className="text-[10px] font-black uppercase tracking-wider">
                                {s.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Selector de Organización (Dep/CC/Project) */}
            <div className="flex items-center gap-2 bg-slate-100 dark:bg-white/5 p-1 rounded-xl border border-slate-300 dark:border-white/10">
                <div className="px-3 border-r border-slate-300 dark:border-white/10 h-6 flex items-center">
                    <Building2 className="h-3.5 w-3.5 text-emerald-500" />
                </div>
                <Select value={selectedNodeId} onValueChange={setSelectedNodeId}>
                    <SelectTrigger className="w-56 bg-transparent border-none text-[10px] font-black uppercase tracking-widest text-slate-800 dark:text-white focus:ring-0 h-9">
                        <SelectValue placeholder="Toda la Organización" />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-[#0f0f0f] border-slate-300 dark:border-white/10">
                        <SelectItem value="ALL" className="text-[10px] font-black uppercase">VISTA CONSOLIDADA</SelectItem>
                        {nodes.map(node => (
                            <SelectItem key={node.id} value={node.id} className="text-[10px] font-black uppercase">
                                <span className="flex items-center gap-2">
                                    <Badge variant="outline" className="text-[8px] bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10">
                                        {node.type.substring(0, 4)}
                                    </Badge>
                                    {node.name}
                                </span>
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <Button variant="ghost" size="icon" className="rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-white/70">
                <Filter className="h-4 w-4" />
            </Button>
        </div>
    );
}
