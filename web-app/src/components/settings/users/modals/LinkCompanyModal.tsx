"use client";

import React, { useState } from "react";
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, 
  DialogDescription, DialogFooter 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { 
  Building2, Search, Check, Building
} from "lucide-react";
import { cn } from "@/lib/utils";

interface LinkCompanyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (company: any) => void;
  availableCompanies: any[];
}

export function LinkCompanyModal({ isOpen, onClose, onConfirm, availableCompanies }: LinkCompanyModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
 
  const filtered = (availableCompanies || []).filter(c => 
    (c.name || c.display_name || c.legal_name || "").toLowerCase().includes(searchTerm.toLowerCase()) || 
    (c.code || c.company_code || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.id || "").toLowerCase().includes(searchTerm.toLowerCase())
  );
 
  const toggleSelection = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };
 
  const handleConfirm = () => {
    const selectedCompanies = availableCompanies.filter(c => selectedIds.includes(c.id));
    
    if (selectedCompanies.length > 0) {
      // Send as array
      onConfirm(selectedCompanies.map(selected => ({
        company_id: selected.id,
        company_name: selected.name || selected.display_name || selected.legal_name || "Sociedad",
        company_code: selected.company_code || selected.code || selected.name?.substring(0,3).toUpperCase() || "LNT",
        role_in_company: "Operator",
        origin: "DIRECT",
        modules: { banks: "READ", treasury: "READ", payments: "READ", risks: "NONE", config: "NONE" },
        exceptions: 0
      })));
      setSelectedIds([]);
      onClose();
    }
  };
 
  const toggleAll = () => {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map(c => c.id));
    }
  };
 
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { 
        if (!open) {
            setSelectedIds([]);
            onClose();
        }
    }}>
      <DialogContent className="sm:max-w-[450px] bg-[#09090b] border border-[#C448FA]/20 rounded-[2.5rem] p-8 shadow-3xl text-white">
        <DialogHeader className="mb-6 space-y-4">
           <div className="h-10 w-10 rounded-xl bg-[#C448FA]/10 flex items-center justify-center border border-[#C448FA]/20">
              <Building2 size={20} className="text-[#C448FA]"/>
           </div>
           <div className="space-y-1">
              <DialogTitle className="text-xl font-black italic tracking-tighter uppercase">Vincular Sociedades</DialogTitle>
              <DialogDescription className="text-white/40 text-[11px] font-medium uppercase tracking-[0.1em] leading-relaxed">Seleccione una o varias entidades para expandir el alcance operativo.</DialogDescription>
           </div>
        </DialogHeader>
 
        <div className="space-y-4">
           <div className="flex items-center justify-between gap-3">
              <div className="relative group flex-1">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/10 group-focus-within:text-[#C448FA] transition-colors" />
                 <input 
                   type="text" 
                   placeholder="Filtrar sociedades..."
                   value={searchTerm}
                   onChange={(e) => setSearchTerm(e.target.value)}
                   className="w-full h-10 bg-white/[0.03] border border-white/5 rounded-xl pl-10 pr-4 text-[12px] font-bold text-white focus:outline-none focus:ring-1 focus:ring-[#C448FA]/20 focus:border-[#C448FA]/50 transition-all placeholder:text-white/10"
                 />
              </div>
              <Button 
                variant="ghost" 
                onClick={toggleAll}
                className="h-10 px-4 rounded-xl border border-white/5 text-[9px] font-black uppercase tracking-widest text-[#C448FA] hover:bg-[#C448FA]/10"
              >
                {selectedIds.length === filtered.length ? "Ninguna" : "Todas"}
              </Button>
           </div>
 
           <div className="max-h-[300px] overflow-y-auto space-y-1.5 scrollbar-glass pr-2">
              {filtered.map((company) => {
                 const isSelected = selectedIds.includes(company.id);
                 return (
                  <div
                    key={company.id}
                    onClick={() => toggleSelection(company.id)}
                    className={cn(
                      "p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between group",
                      isSelected 
                        ? "bg-[#C448FA]/10 border-[#C448FA]/30 shadow-lg" 
                        : "bg-transparent border-white/5 hover:bg-white/[0.03]"
                    )}
                  >
                     <div className="flex items-center gap-4">
                        <div className={cn(
                          "h-5 w-5 rounded-md border flex items-center justify-center transition-all",
                          isSelected ? "bg-[#C448FA] border-[#C448FA]" : "bg-white/5 border-white/10"
                        )}>
                           {isSelected && <Check size={12} className="text-white" strokeWidth={4} />}
                        </div>
                        <div className="space-y-0.5">
                           <p className={cn("text-[11px] font-black italic tracking-tighter truncate leading-none", isSelected ? "text-white" : "text-white/60")}>{company.name || company.display_name || company.legal_name || "Sociedad"}</p>
                           <p className="text-[8px] font-bold text-white/20 uppercase tracking-widest">{company.code || company.company_code || company.id?.substring(0,8)}</p>
                        </div>
                     </div>
                  </div>
                 );
              })}
              {filtered.length === 0 && (
                 <div className="py-12 text-center opacity-10">
                    <Building size={32} strokeWidth={1} className="mx-auto" />
                    <p className="text-[9px] font-black uppercase tracking-widest mt-2">Sin Coincidencias</p>
                 </div>
              )}
           </div>
        </div>
 
        <DialogFooter className="mt-8 gap-3">
           <Button 
             variant="outline" 
             onClick={onClose} 
             className="flex-1 h-11 border-white/5 bg-white/[0.02] text-white/40 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-white/5 hover:text-white"
           >
             Cancelar
           </Button>
           <Button 
             onClick={handleConfirm}
             disabled={selectedIds.length === 0}
             className="flex-[2] h-11 bg-[#C448FA] hover:bg-[#b040e0] text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-xl active:scale-[0.98] transition-all disabled:opacity-20"
           >
             Vincular {selectedIds.length} {selectedIds.length === 1 ? 'Sociedad' : 'Sociedades'}
           </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
