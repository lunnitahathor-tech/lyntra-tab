"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Building2, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCompany } from "@/contexts/CompanyContext";
import { useRouter, usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Skeleton } from "@/components/ui/skeleton";

function companyLabel(c: any) {
    return c?.display_name || c?.name || c?.legal_name || "Empresa";
}

export function CompanySwitcher() {
    const { companies, loading, activeCompany, activeCompanyId, setActiveCompanyId } = useCompany();
    const [open, setOpen] = React.useState(false);
    const router = useRouter();
    const pathname = usePathname();

    if (loading) {
        return <Skeleton className="h-10 w-[240px] rounded-2xl" />;
    }

    const selectedLabel =
        activeCompanyId === "all" ? "Todas las empresas" : activeCompany ? companyLabel(activeCompany) : "Selecciona empresa";

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="ghost"
                    className={cn(
                        "h-10 w-[240px] justify-between rounded-2xl border text-slate-800 dark:text-white",
                        "border-slate-200 bg-white shadow-sm hover:bg-slate-50 dark:border-white/10 dark:bg-white/5 dark:backdrop-blur-xl dark:hover:bg-slate-200 dark:bg-white/10 dark:hover:text-slate-800 dark:text-white"
                    )}
                >
                    <span className="flex items-center gap-2 truncate">
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-white">
                            {activeCompanyId === "all" ? <Layers className="h-4 w-4" /> : <Building2 className="h-4 w-4" />}
                        </span>
                        <span className="truncate text-sm font-semibold">{selectedLabel}</span>
                    </span>
                    <ChevronsUpDown className="h-4 w-4 opacity-70 text-slate-500 dark:text-white/70 dark:text-white" />
                </Button>
            </PopoverTrigger>

            <PopoverContent className="w-[340px] p-0 rounded-2xl" align="start">
                <Command>
                    <CommandInput placeholder="Buscar empresa…" />
                    <CommandList>
                        <CommandEmpty>No hay resultados.</CommandEmpty>

                        <CommandGroup heading="Empresas">
                            {/* ✅ NUEVO: Todas las empresas */}
                            <CommandItem
                                key="__all__"
                                value="Todas las empresas"
                                onSelect={() => {
                                    setActiveCompanyId("all");
                                    setOpen(false);
                                    if (pathname.includes("/principal/")) {
                                        router.push("/principal/global");
                                    }
                                }}
                                className="cursor-pointer"
                            >
                                <span className="mr-2 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-accent">
                                    <Layers className="h-4 w-4" />
                                </span>
                                <span className="flex-1 truncate">Todas las empresas</span>
                                <Check className={cn("h-4 w-4", activeCompanyId === "all" ? "opacity-100" : "opacity-0")} />
                            </CommandItem>

                            {/* Empresas normales */}
                            {companies.map((c) => (
                                <CommandItem
                                    key={c.id}
                                    value={companyLabel(c)}
                                    onSelect={() => {
                                        setActiveCompanyId(c.id);
                                        setOpen(false);
                                        if (pathname.includes("/principal/")) {
                                            router.push("/principal/individual");
                                        }
                                    }}
                                    className="cursor-pointer"
                                >
                                    <span className="mr-2 inline-flex h-8 w-8 items-center justify-center rounded-xl bg-accent">
                                        <Building2 className="h-4 w-4" />
                                    </span>
                                    <span className="flex-1 truncate">{companyLabel(c)}</span>
                                    <Check className={cn("h-4 w-4", c.id === activeCompanyId ? "opacity-100" : "opacity-0")} />
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}