"use client";

import React from "react";
import { Check, X, Shield, Lock, Eye, Edit3, Trash2, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";

interface Resource {
    key: string;
    label: string;
}

interface PermissionMatrixProps {
    resources: Resource[];
    permissions: Record<string, { view: boolean, create: boolean, edit: boolean, delete: boolean }>;
    onPermissionChange: (resourceKey: string, action: string, value: boolean) => void;
}

export function PermissionMatrix({ resources, permissions, onPermissionChange }: PermissionMatrixProps) {
    const actions = [
        { id: 'view', label: 'Ver', icon: Eye },
        { id: 'create', label: 'Crear', icon: Plus },
        { id: 'edit', label: 'Editar', icon: Edit3 },
        { id: 'delete', label: 'Borrar', icon: Trash2 },
    ];

    return (
        <div className="rounded-[2rem] border border-border bg-card/30 backdrop-blur-md overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-muted/30 border-b border-border">
                            <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">Recurso / Módulo</th>
                            {actions.map(action => (
                                <th key={action.id} className="p-6 text-center text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
                                    <div className="flex flex-col items-center gap-2">
                                        <action.icon className="h-3.5 w-3.5" />
                                        {action.label}
                                        <button
                                            onClick={() => {
                                                const allChecked = resources.every(r => permissions[r.key]?.[action.id as keyof typeof permissions[string]]);
                                                resources.forEach(r => onPermissionChange(r.key, action.id, !allChecked));
                                            }}
                                            className="mt-1 px-1.5 py-0.5 rounded-md bg-muted hover:bg-accent hover:text-accent-foreground text-[7px] font-black transition-colors"
                                        >
                                            TODOS
                                        </button>
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border/50">
                        {resources.map(resource => (
                            <tr key={resource.key} className="hover:bg-muted/20 transition-colors group">
                                <td className="p-6">
                                    <div className="flex flex-col">
                                        <span className="text-xs font-black uppercase tracking-widest text-foreground group-hover:text-accent transition-colors">{resource.label}</span>
                                        <span className="text-[9px] font-bold text-muted-foreground/40 uppercase tracking-tighter italic">key: {resource.key}</span>
                                    </div>
                                </td>
                                {actions.map(action => (
                                    <td key={action.id} className="p-6 text-center">
                                        <div className="flex justify-center">
                                            <Switch
                                                checked={permissions[resource.key]?.[action.id as keyof typeof permissions[string]]}
                                                onCheckedChange={(val) => onPermissionChange(resource.key, action.id, val)}
                                                className="data-[state=checked]:bg-accent"
                                            />
                                        </div>
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
