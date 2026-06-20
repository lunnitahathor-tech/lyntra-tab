"use client";

import React, { useState, useEffect } from "react";
import { 
    Plus, 
    X, 
    Target, 
    Layers, 
    Tag, 
    FileText,
    Building2,
    Briefcase,
    Zap
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { OrganizationalNode } from "@/lib/brain/contracts";
import { OrganizationalService } from "@/lib/brain/organizational.service";
import { Badge } from "@/components/ui/badge";

interface BudgetLineCreatorProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    companyId: string;
    onSubmit: (data: {
        name: string;
        category: string;
        code: string;
        cost_center_id?: string;
        project_id?: string;
        priority: number;
    }) => Promise<void>;
}

export function BudgetLineCreator({ open, onOpenChange, companyId, onSubmit }: BudgetLineCreatorProps) {
    const [loading, setLoading] = useState(false);
    const [nodes, setNodes] = useState<OrganizationalNode[]>([]);
    const [formData, setFormData] = useState({
        name: "",
        category: "OPEX",
        code: "",
        nodeId: "",
        priority: 1
    });

    useEffect(() => {
        if (open) {
            async function load() {
                try {
                    const hierarchy = await OrganizationalService.getCompanyHierarchy(companyId);
                    // Solo centros de coste y proyectos pueden tener líneas directas usualmente
                    setNodes(hierarchy.filter(n => n.type !== 'department'));
                } catch (err) {
                    console.error("Error loading hierarchy:", err);
                }
            }
            load();
        }
    }, [open, companyId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const selectedNode = nodes.find(n => n.id === formData.nodeId);
            await onSubmit({
                name: formData.name,
                category: formData.category,
                code: formData.code,
                cost_center_id: selectedNode?.type === 'team' ? selectedNode.id : undefined,
                project_id: selectedNode?.type === 'project' ? selectedNode.id : undefined,
                priority: Number(formData.priority)
            });
            onOpenChange(false);
            setFormData({ name: "", category: "OPEX", code: "", nodeId: "", priority: 1 });
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="bg-white dark:bg-[#050505] border-slate-300 dark:border-white/10 text-white rounded-[2.5rem] max-w-md p-0 overflow-hidden shadow-2xl">
                <div className="bg-gradient-to-br from-indigo-600/20 via-transparent to-transparent p-8">
                    <DialogHeader className="mb-8">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-indigo-600 rounded-xl">
                                <Plus className="h-5 w-5 text-slate-800 dark:text-white" />
                            </div>
                            <Badge variant="outline" className="text-[10px] bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 uppercase font-black tracking-widest text-indigo-400">
                                New Budget Item
                            </Badge>
                        </div>
                        <DialogTitle className="text-3xl font-black italic tracking-tighter uppercase leading-none">
                            Añadir <span className="text-indigo-600">Línea</span>
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Concepto / Nombre</Label>
                                <div className="relative">
                                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-indigo-500" />
                                    <Input 
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                                        className="bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-2xl h-14 pl-10 text-lg font-bold tracking-tight focus:border-indigo-600 transition-all placeholder:text-slate-700"
                                        placeholder="Ej: Licencias Cloud Computing"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Categoría</Label>
                                    <Select value={formData.category} onValueChange={(v) => setFormData({...formData, category: v})}>
                                        <SelectTrigger className="bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-2xl h-14 text-sm font-bold focus:ring-0">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white dark:bg-[#0f0f0f] border-slate-300 dark:border-white/10 text-white">
                                            <SelectItem value="OPEX">OPEX (Gasto Op.)</SelectItem>
                                            <SelectItem value="CAPEX">CAPEX (Inversión)</SelectItem>
                                            <SelectItem value="SALARY">SALARIOS</SelectItem>
                                            <SelectItem value="OTHER">OTROS</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Código Contable</Label>
                                    <Input 
                                        value={formData.code}
                                        onChange={(e) => setFormData({...formData, code: e.target.value})}
                                        className="bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-2xl h-14 text-sm font-bold focus:border-indigo-600"
                                        placeholder="Ej: 6290001"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Centro de Coste / Proyecto</Label>
                                <Select required value={formData.nodeId} onValueChange={(v) => setFormData({...formData, nodeId: v})}>
                                    <SelectTrigger className="bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-2xl h-14 text-sm font-bold focus:ring-0">
                                        <div className="flex items-center gap-2">
                                            {formData.nodeId ? (
                                                <>
                                                    {nodes.find(n => n.id === formData.nodeId)?.type === 'project' ? <Briefcase className="h-4 w-4 text-emerald-500" /> : <Building2 className="h-4 w-4 text-amber-500" />}
                                                    <span>{nodes.find(n => n.id === formData.nodeId)?.name}</span>
                                                </>
                                            ) : (
                                                <span className="text-slate-600 italic">Vincular a...</span>
                                            )}
                                        </div>
                                    </SelectTrigger>
                                    <SelectContent className="bg-white dark:bg-[#0f0f0f] border-slate-300 dark:border-white/10 text-white max-h-[200px]">
                                        {nodes.map(node => (
                                            <SelectItem key={node.id} value={node.id} className="text-xs uppercase font-bold">
                                                <div className="flex items-center gap-2">
                                                    {node.type === 'project' ? <Briefcase className="h-3 w-3 text-emerald-500" /> : <Building2 className="h-3 w-3 text-amber-500" />}
                                                    {node.name}
                                                </div>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <DialogFooter className="pt-4">
                            <Button 
                                type="submit" 
                                disabled={loading}
                                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl h-14 font-black uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl shadow-indigo-600/20"
                            >
                                {loading ? "Añadiendo..." : (
                                    <>
                                        Confirmar Línea <Zap className="h-4 w-4 fill-white" />
                                    </>
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
}
