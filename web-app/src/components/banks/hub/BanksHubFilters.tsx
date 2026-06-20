"use client";

import React from "react";
import { 
    Filter, 
    Building2, 
    CalendarDays, 
    Zap, 
    CheckSquare, 
    ChevronDown 
} from "lucide-react";
import { cn } from "@/lib/utils";

import { 
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";

interface FilterChipProps {
    icon: React.ElementType;
    label: string;
    value: string;
    options: string[];
    onSelect: (val: string) => void;
}

function FilterDropdown({ icon: Icon, label, value, options, onSelect }: FilterChipProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    className="flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/10 rounded-xl hover:border-[#c448fa]/40 transition-all group outline-none focus:ring-1 focus:ring-violet-500/50"
                >
                    <div className="h-7 w-7 rounded-lg bg-white/5 flex items-center justify-center text-white/40 group-hover:text-[#c448fa]">
                        <Icon size={12} />
                    </div>
                    <div className="flex flex-col items-start translate-y-[1px]">
                        <span className="text-[7px] font-black uppercase tracking-[0.2em] text-[#c448fa]/60 group-hover:text-[#c448fa] transition-colors" style={{ fontFamily: "var(--font-mono)" }}>{label}</span>
                        <span className="text-[10px] font-bold text-white uppercase flex items-center gap-2" style={{ fontFamily: "var(--font-mono)" }}>
                            {value}
                            <ChevronDown size={10} className="text-white/20 group-hover:translate-y-0.5 transition-transform" />
                        </span>
                    </div>
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-[200px] border-white/10 bg-slate-900/95 backdrop-blur-3xl rounded-2xl p-1 shadow-2xl">
                <div className="px-3 py-2 text-[8px] font-black uppercase tracking-widest text-[#c448fa]/40">Seleccionar {label}</div>
                <DropdownMenuSeparator className="bg-white/5" />
                {options.map((opt) => (
                    <DropdownMenuItem 
                        key={opt}
                        onClick={() => onSelect(opt)}
                        className={cn(
                            "rounded-xl py-2 px-3 text-[10px] font-bold uppercase tracking-tight gap-3 transition-colors cursor-pointer",
                            value === opt ? "bg-[#c448fa]/10 text-[#c448fa]" : "text-white/60 hover:bg-white/5 hover:text-white"
                        )}
                    >
                        {opt}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

interface BanksHubFiltersProps {
    companies?: { id: string, name: string }[];
    onFilterChange: (filters: { company_id?: string, period?: string, status?: string, conc?: string }) => void;
}

export function BanksHubFilters({ companies: externalCos, onFilterChange }: BanksHubFiltersProps) {
    const [companies, setCompanies] = React.useState<{ id: string, name: string }[]>(externalCos || []);
    const [selectedCompany, setSelectedCompany] = React.useState("Todas las Empresas");
    const [selectedPeriod, setSelectedPeriod] = React.useState("Año Actual (2026)");
    const [selectedStatus, setSelectedStatus] = React.useState("Todos los Estados");
    const [selectedConc, setSelectedConc] = React.useState("Ver Todo");

    React.useEffect(() => {
        if (!externalCos) {
            async function loadCompanies() {
                try {
                    const res = await fetch("/api/kanban/companies");
                    const data = await res.json();
                    if (data.success && Array.isArray(data.data)) {
                        setCompanies(data.data.map((c: any) => ({ id: c.id, name: c.name || c.legal_name })));
                    }
                } catch (err) {
                    console.error("Error loading filter companies:", err);
                }
            }
            loadCompanies();
        }
    }, [externalCos]);

    const handleSelectCompany = (name: string) => {
        setSelectedCompany(name);
        const coId = companies.find(c => c.name === name)?.id;
        onFilterChange({ company_id: coId, period: selectedPeriod, status: selectedStatus, conc: selectedConc });
    };

    const handleSelectPeriod = (val: string) => {
        setSelectedPeriod(val);
        const coId = companies.find(c => c.name === selectedCompany)?.id;
        onFilterChange({ company_id: coId, period: val, status: selectedStatus, conc: selectedConc });
    };

    const handleSelectStatus = (val: string) => {
        setSelectedStatus(val);
        const coId = companies.find(c => c.name === selectedCompany)?.id;
        onFilterChange({ company_id: coId, period: selectedPeriod, status: val, conc: selectedConc });
    };

    const handleSelectConc = (val: string) => {
        setSelectedConc(val);
        const coId = companies.find(c => c.name === selectedCompany)?.id;
        onFilterChange({ company_id: coId, period: selectedPeriod, status: selectedStatus, conc: val });
    };

    const resetFilters = () => {
        setSelectedCompany("Todas las Empresas");
        setSelectedPeriod("Año Actual (2026)");
        setSelectedStatus("Todos los Estados");
        setSelectedConc("Ver Todo");
        onFilterChange({});
    };

    const companyOptions = ["Todas las Empresas", ...companies.map(c => c.name)];

    return (
        <div 
            className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 p-5 px-7 animate-in fade-in duration-700 relative z-[50]"
            style={{
                background: "linear-gradient(135deg, color-mix(in srgb, var(--violet), transparent 82%) 0%, color-mix(in srgb, var(--sidebar), transparent 88%) 100%)",
                backdropFilter: "blur(12px)",
                border: "0.5px solid color-mix(in srgb, var(--violet), var(--color-card-border) 40%)",
                borderRadius: 18,
                boxShadow: "var(--card-shadow)",
            }}
        >
            <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-3 mr-4">
                    <div className="h-8 w-8 rounded-lg bg-[#C448FA]/10 flex items-center justify-center text-[#C448FA]">
                        <Filter size={14} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#7c5cfc] italic">Smart Filters</span>
                </div>

                <FilterDropdown 
                    icon={Building2} 
                    label="Empresa" 
                    value={selectedCompany} 
                    options={companyOptions}
                    onSelect={handleSelectCompany}
                />
                <FilterDropdown 
                    icon={CalendarDays} 
                    label="Periodo" 
                    value={selectedPeriod} 
                    options={["Este Mes", "Mes Anterior", "Trimestre Actual", "Semestre", "Año Actual (2026)", "2025 COMPLETO"]}
                    onSelect={handleSelectPeriod}
                />
                <FilterDropdown 
                    icon={Zap} 
                    label="Estado" 
                    value={selectedStatus} 
                    options={["Todos los Estados", "Activos", "Pendientes", "Error conexión"]}
                    onSelect={handleSelectStatus}
                />
                <FilterDropdown 
                    icon={CheckSquare} 
                    label="Conciliación" 
                    value={selectedConc} 
                    options={["Ver Todo", "Solo Conciliados", "Pendientes Conciliación"]}
                    onSelect={handleSelectConc}
                />
            </div>

            <div className="flex items-center gap-3 border-l border-white/10 pl-6">
                <button 
                    onClick={resetFilters}
                    className="h-10 px-4 rounded-xl bg-white/5 border border-white/10 text-[9px] font-black uppercase text-white/40 hover:text-white tracking-[0.2em] transition-all italic shadow-inner active:scale-95"
                >
                    Limpiar Filtros
                </button>
            </div>
        </div>
    );
}
