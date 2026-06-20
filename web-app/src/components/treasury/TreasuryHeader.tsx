"use client";

import React, { useState } from 'react';
import {
    Calendar,
    ChevronDown,
    Building2,
    Download,
    Bell,
    Settings,
    User,
    LayoutGrid,
    ExternalLink,
    Search,
    Layers
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar as CalendarUI } from '@/components/ui/calendar';
import { es } from 'date-fns/locale';
import { useTreasuryContext } from '@/context/TreasuryContext';
import { useCompany } from '@/contexts/CompanyContext';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';

export function TreasuryHeader() {
    const {
        selectedRange,
        setSelectedRange,
        customDate,
        setCustomDate,
        rangeLabels
    } = useTreasuryContext();

    const { companies, activeCompany, activeCompanyId, setActiveCompanyId } = useCompany();
    const [companyOpen, setCompanyOpen] = useState(false);

    const displayName = activeCompanyId === 'all'
        ? 'Nexum Holding SL (Consolidado)'
        : activeCompany?.display_name || activeCompany?.name || 'Seleccionar Empresa';

    return (
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-200 dark:border-white/5 bg-white dark:bg-black -mx-8 px-8 pt-2">
            <div className="flex items-center gap-6 flex-wrap">
                {/* 1. Identidad de Marca */}
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#00ECFF] to-[#BC13FE]/50 shadow-sm dark:shadow-[0_0_20px_rgba(0,236,255,0.2)]">
                        <LayoutGrid size={22} className="text-slate-800 dark:text-white" />
                    </div>
                    <div className="flex flex-col justify-center">
                        <h1 className="text-2xl font-black uppercase tracking-tighter leading-none text-slate-800 dark:text-white">Lyntra OS</h1>
                        <p className="text-[9px] font-black text-slate-500 dark:text-white/30 uppercase tracking-[0.3em] mt-1">Centro de Control de Tesorería</p>
                    </div>
                </div>

                {/* Divisor Vertical */}
                <div className="h-10 w-px bg-slate-200 dark:bg-white/10 hidden md:block mx-2" />

                {/* 2. Selector de Entidad */}
                <Popover open={companyOpen} onOpenChange={setCompanyOpen}>
                    <PopoverTrigger asChild>
                        <Button variant="ghost" className="h-12 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-xs font-black uppercase px-5 rounded-xl gap-3 hover:bg-slate-200 dark:bg-white/10 relative z-20 text-slate-800 dark:text-white">
                            <Building2 size={16} className="text-[#BC13FE]" />
                            <span className="truncate max-w-[180px]">{displayName}</span>
                            <ChevronDown size={14} className="opacity-30" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-0 bg-white dark:bg-slate-900 border-slate-300 dark:border-white/10 text-slate-800 dark:text-white z-[150]" align="start">
                        <Command className="bg-transparent text-slate-800 dark:text-white">
                            <CommandInput placeholder="Buscar empresa..." className="border-none focus:ring-0 text-slate-800 dark:text-white" />
                            <CommandList className="max-h-[300px]">
                                <CommandEmpty>No se encontraron empresas.</CommandEmpty>
                                <CommandGroup heading="Mis Entidades">
                                    <CommandItem
                                        onSelect={() => {
                                            setActiveCompanyId('all');
                                            setCompanyOpen(false);
                                        }}
                                        className="text-xs font-bold uppercase hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 cursor-pointer rounded-lg px-2 py-2 text-slate-800 dark:text-white data-[selected=true]:bg-slate-200 dark:bg-white/10"
                                    >
                                        <Layers size={12} className="mr-2 text-[#BC13FE]/50" />
                                        Nexum Holding SL (Consolidado)
                                    </CommandItem>
                                    {(companies || []).map((company: any) => (
                                        <CommandItem
                                            key={company.id}
                                            onSelect={() => {
                                                setActiveCompanyId(company.id);
                                                setCompanyOpen(false);
                                            }}
                                            className="text-xs font-bold uppercase hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 cursor-pointer rounded-lg px-2 py-2 text-slate-800 dark:text-white data-[selected=true]:bg-slate-200 dark:bg-white/10"
                                        >
                                            <Building2 size={12} className="mr-2 text-[#BC13FE]/50" />
                                            {company.display_name || company.name}
                                        </CommandItem>
                                    ))}
                                </CommandGroup>
                            </CommandList>
                        </Command>
                    </PopoverContent>
                </Popover>

                {/* Divisor Vertical */}
                <div className="h-10 w-px bg-slate-200 dark:bg-white/10 hidden md:block mx-1" />

                {/* 3. Selector de Periodo */}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-12 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl px-5 flex items-center gap-3 hover:bg-slate-200 dark:bg-white/10 relative z-20 text-slate-800 dark:text-white min-w-[280px]">
                            <Calendar size={16} className="text-[#00ECFF]" />
                            <span className="text-[10px] font-black uppercase tracking-widest italic">{rangeLabels[selectedRange]}</span>
                            <ChevronDown size={12} className="opacity-30 ml-auto" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="bg-white dark:bg-slate-900 border-slate-300 dark:border-white/10 text-slate-800 dark:text-white min-w-[220px] z-[150] p-1">
                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-white/20 px-3 py-2">Rango Temporal</p>
                        <div className="space-y-0.5">
                            {['Hoy', 'Esta Semana', 'Este Mes', 'Mes Pasado', 'Próximos 3 Meses', 'Este Año'].map((opt) => (
                                <DropdownMenuItem
                                    key={opt}
                                    onClick={() => setSelectedRange(opt)}
                                    className={cn(
                                        "text-xs font-bold uppercase hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 cursor-pointer rounded-lg px-2 py-2",
                                        selectedRange === opt && "bg-[#BC13FE]/20 text-[#BC13FE]"
                                    )}
                                >
                                    {opt}
                                </DropdownMenuItem>
                            ))}

                            <div className="border-t border-slate-200 dark:border-white/5 mt-1 pt-1">
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <div className="w-full">
                                            <DropdownMenuItem
                                                onSelect={(e) => e.preventDefault()}
                                                className={cn(
                                                    "text-xs font-bold uppercase hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 cursor-pointer flex justify-between items-center w-full rounded-lg px-2 py-2",
                                                    selectedRange === 'Personalizado' && "bg-[#BC13FE]/20 text-[#BC13FE]"
                                                )}
                                            >
                                                <span>Personalizado</span>
                                                <ExternalLink size={10} className="opacity-50" />
                                            </DropdownMenuItem>
                                        </div>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0 bg-white dark:bg-slate-950 border-slate-300 dark:border-white/10 z-[200]" align="end">
                                        <CalendarUI
                                            initialFocus
                                            mode="range"
                                            defaultMonth={customDate?.from || new Date(2026, 2, 1)}
                                            selected={customDate}
                                            onSelect={(range) => {
                                                setCustomDate(range);
                                                if (range?.from && range?.to) {
                                                    setSelectedRange('Personalizado');
                                                }
                                            }}
                                            numberOfMonths={2}
                                            locale={es as any}
                                            className="bg-white dark:bg-slate-950 text-slate-800 dark:text-white border-0"
                                        />
                                    </PopoverContent>
                                </Popover>
                            </div>
                        </div>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* 4. Indicadores y Herramientas */}
            <div className="flex items-center gap-4">
                <Badge className="bg-[#4DFF00]/5 text-[#4DFF00] border border-[#4DFF00]/10 text-[9px] font-black px-4 py-1.5 rounded-full flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#4DFF00] opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#4DFF00] shadow-sm dark:shadow-[0_0_5px_#4DFF00]"></span>
                    </span>
                    EN VIVO
                </Badge>

                {/* Divisor Vertical */}
                <div className="h-8 w-px bg-slate-200 dark:bg-white/10 hidden xl:block mx-1" />

                <div className="flex items-center gap-1.5">
                    <TooltipProvider>
                        <HeaderAction icon={Download} label="Exportar" />
                        <HeaderAction icon={Bell} label="Notificaciones" badge={3} />
                        <HeaderAction icon={Settings} label="Ajustes" />
                    </TooltipProvider>

                    <div className="h-6 w-px bg-slate-200 dark:bg-white/10 mx-2" />

                    <div className="h-10 w-10 rounded-xl bg-[#BC13FE]/20 flex items-center justify-center border border-[#BC13FE]/30 cursor-pointer hover:scale-105 transition-all shadow-sm dark:shadow-[0_0_15px_rgba(188,19,254,0.1)]">
                        <User size={18} className="text-[#BC13FE]" />
                    </div>
                </div>
            </div>
        </div>
    );
}

function HeaderAction({ icon: Icon, label, badge }: { icon: any, label: string, badge?: number }) {
    return (
        <div className="relative group">
            <Button size="icon" variant="ghost"
                className="h-10 w-10 text-slate-500 dark:text-white/30 hover:text-[#00ECFF] hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl transition-colors">
                <Icon size={18} />
                {badge && (
                    <span className="absolute top-1.5 right-1.5 w-3.5 h-3.5 bg-[#BC13FE] text-white text-[8px] font-black flex items-center justify-center rounded-full border border-black shadow-sm dark:shadow-[0_0_5px_rgba(188,19,254,0.5)]">
                        {badge}
                    </span>
                )}
            </Button>
            {/* Tooltip simple si no se quiere usar el de shadcn */}
        </div>
    );
}

import { TooltipProvider } from '@/components/ui/tooltip';
