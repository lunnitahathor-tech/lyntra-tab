"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Box,
    ChevronLeft,
    ChevronRight,
    Check,
    Building2,
    Landmark,
    ShieldCheck,
    Info,
    Loader2,
    X,
    CreditCard,
    Wallet,
    ArrowRightLeft,
    Banknote,
    Lock,
    TrendingUp
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from "@/components/ui/select";
import { ActionBtn } from "@/components/ui/ActionBtn";
import { toast } from "sonner";

const PRODUCT_TYPES = [
    { id: 'BANK_ACCOUNT', title: 'Cuenta Bancaria', icon: Wallet, desc: 'Cuentas corrientes, vista o ahorros.' },
    { id: 'CREDIT_ACCOUNT', title: 'Línea de Crédito', icon: ArrowRightLeft, desc: 'Cuentas con límite de crédito concedido.' },
    { id: 'LOAN', title: 'Préstamo L/P', icon: Banknote, desc: 'Financiación estructural con amortización.' },
    { id: 'CREDIT_POLICY', title: 'Póliza de Crédito', icon: ShieldCheck, desc: 'Marco de financiación a corto plazo.' },
    { id: 'CARD', title: 'Tarjeta Corporativa', icon: CreditCard, desc: 'Tarjetas de crédito o débito de empresa.' },
    { id: 'DEPOSIT', title: 'Depósito / Inversión', icon: TrendingUp, desc: 'Gestión de excedentes de caja y rentabilidad.' }
];

interface ProductWizardProps {
    onClose: () => void;
    onSuccess?: (productData: any) => void;
}

const STEPS = [
    { id: "context", title: "Contexto Sociedad", icon: Building2 },
    { id: "type", title: "Tipo de Instrumento", icon: Box },
    { id: "details", title: "Detalles Específicos", icon: Info },
    { id: "audit", title: "Confirmación", icon: ShieldCheck },
];

export function ProductWizard({ onClose, onSuccess }: ProductWizardProps) {
    const [currentStep, setCurrentStep] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    
    const [companies, setCompanies] = useState<any[]>([]);
    const [entities, setEntities] = useState<any[]>([]);
    
    const [formData, setFormData] = useState({
        company_id: "",
        entity_id: "",
        product_type: "",
        alias: "",
        currency: "EUR",
        opening_date: "",
        expiry_date: "",
        meta: {
            exposure_amount: 0,
            account_number: "",
            iban: ""
        }
    });

    useEffect(() => {
        // Fetch base masters for the wizard
        const loadMasters = async () => {
            const [compRes, entRes] = await Promise.all([
                fetch('/api/masters/companies'),
                fetch('/api/financial/entities')
            ]);
            const [compData, entData] = await Promise.all([compRes.json(), entRes.json()]);
            
            if (compData.success) setCompanies(compData.data);
            if (entData.success) setEntities(entData.data);
        };
        loadMasters();
    }, []);

    const updateField = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const updateMeta = (field: string, value: any) => {
        setFormData(prev => ({ 
            ...prev, 
            meta: { ...prev.meta, [field]: value } 
        }));
    };

    const handleNext = () => {
        if (currentStep === 0 && (!formData.company_id || !formData.entity_id)) {
            toast.error("Selecciona la sociedad y la entidad financiera.");
            return;
        }
        if (currentStep === 1 && !formData.product_type) {
            toast.error("Selecciona un tipo de producto.");
            return;
        }
        if (currentStep < STEPS.length - 1) {
            setCurrentStep(prev => prev + 1);
        }
    };

    const handleFinish = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/financial/products', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const result = await response.json();
            if (result.success) {
                toast.success("Instrumento registrado con éxito en el inventario.");
                onSuccess?.(result.data);
                onClose();
            } else {
                throw new Error(result.error);
            }
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-6xl h-[85vh] bg-slate-950 border border-white/10 rounded-[3rem] shadow-2xl flex flex-col overflow-hidden"
            >
                <div className="flex-1 flex overflow-hidden">
                    {/* Sidebar */}
                    <aside className="w-1/3 bg-white/5 border-r border-white/5 p-12 hidden md:block">
                        <div className="mb-14">
                            <h2 className="text-3xl font-black text-white italic tracking-tighter uppercase leading-none">
                                Registro <br /> <span className="text-[#BC13FE]">Financiero</span>
                            </h2>
                            <p className="text-[10px] text-white/30 font-black uppercase tracking-[0.4em] mt-4">Security Nexus v4.0</p>
                        </div>

                        <nav className="space-y-8">
                            {STEPS.map((step, index) => (
                                <div
                                    key={step.id}
                                    className={cn(
                                        "flex items-center gap-6 transition-all duration-500",
                                        index === currentStep ? "opacity-100 translate-x-3" : "opacity-20"
                                    )}
                                >
                                    <div className={cn(
                                        "h-14 w-14 rounded-2xl flex items-center justify-center border-2 transition-all duration-700",
                                        index === currentStep
                                            ? "bg-[#BC13FE] border-white/20 shadow-[0_0_40px_rgba(188,19,254,0.4)]"
                                            : index < currentStep
                                                ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-500"
                                                : "bg-white/5 border-white/10 text-white/50"
                                    )}>
                                        {index < currentStep ? <Check className="h-6 w-6" /> : <step.icon className="h-7 w-7" />}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Paso 0{index + 1}</span>
                                        <span className="text-[14px] font-black text-white uppercase tracking-widest">{step.title}</span>
                                    </div>
                                </div>
                            ))}
                        </nav>
                        
                        <div className="mt-auto pt-10 border-t border-white/5 opacity-50">
                             <div className="flex items-center gap-3 text-white/40">
                                <Lock size={14} className="text-[#BC13FE]" />
                                <span className="text-[9px] font-black uppercase tracking-[0.3em]">Protocolo ISO-20022 Ready</span>
                             </div>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <main className="flex-1 flex flex-col relative bg-slate-950">
                        <div className="p-12 flex items-center justify-between">
                            <div className="md:hidden">
                                <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">
                                    {STEPS[currentStep].title}
                                </h3>
                            </div>
                            <div className="hidden md:block" />
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={onClose}
                                className="h-12 w-12 rounded-2xl bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all shadow-xl"
                            >
                                <X className="h-7 w-7" />
                            </Button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-12 md:px-20 pb-20 custom-scrollbar">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentStep}
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -15 }}
                                    transition={{ duration: 0.4 }}
                                >
                                    {currentStep === 0 && (
                                        <ContextStep 
                                            formData={formData} 
                                            updateField={updateField} 
                                            companies={companies} 
                                            entities={entities} 
                                        />
                                    )}
                                    {currentStep === 1 && (
                                        <TypeStep 
                                            formData={formData} 
                                            updateField={updateField} 
                                        />
                                    )}
                                    {currentStep === 2 && (
                                        <DetailsStep 
                                            formData={formData} 
                                            updateField={updateField} 
                                            updateMeta={updateMeta}
                                        />
                                    )}
                                    {currentStep === 3 && (
                                        <ReviewStep 
                                            formData={formData} 
                                            companies={companies} 
                                            entities={entities} 
                                        />
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </main>
                </div>

                {/* Footer */}
                <footer className="h-28 bg-white/5 border-t border-white/5 flex items-center justify-between px-12 md:px-20 shrink-0 backdrop-blur-xl relative z-10">
                    <Button
                        variant="ghost"
                        onClick={onClose}
                        className="text-[12px] font-black uppercase tracking-[0.4em] text-white/20 hover:text-white transition-colors"
                    >
                        Cancelar
                    </Button>

                    <div className="flex items-center gap-6">
                        {currentStep > 0 && (
                            <Button
                                variant="outline"
                                onClick={() => setCurrentStep(currentStep - 1)}
                                className="h-14 px-10 border-white/10 bg-transparent text-white/60 font-black uppercase text-[12px] tracking-widest rounded-2xl hover:bg-white/5"
                            >
                                <ChevronLeft className="mr-2 h-5 w-5" /> Regresar
                            </Button>
                        )}

                        {currentStep < STEPS.length - 1 ? (
                            <Button
                                onClick={handleNext}
                                className="h-14 px-14 bg-[#BC13FE] hover:bg-[#BC13FE]/90 text-white font-black uppercase text-[12px] tracking-widest rounded-2xl shadow-[0_0_40px_rgba(188,19,254,0.3)] transition-all active:scale-95 group"
                            >
                                Confirmar y Avanzar <ChevronRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        ) : (
                            <ActionBtn
                                isLoading={isLoading}
                                onClick={handleFinish}
                                loadingText="REGISTRANDO..."
                                className="h-14 px-14 bg-emerald-500 hover:bg-emerald-600 text-white font-black uppercase text-[12px] tracking-widest rounded-2xl shadow-[0_0_40px_rgba(16,185,129,0.3)]"
                            >
                                SELLAR INSTRUMENTO <Check className="ml-2 h-5 w-5" />
                            </ActionBtn>
                        )}
                    </div>
                </footer>
            </motion.div>
        </div>
    );
}

// --- Sub-Components ---

function ContextStep({ formData, updateField, companies, entities }: any) {
    return (
        <div className="space-y-12">
            <div className="space-y-2">
                <h3 className="text-4xl font-black text-white uppercase italic tracking-tighter">Ownership & Emisor</h3>
                <p className="text-white/40 text-sm font-medium">Define qué sociedad es propietaria del producto y con qué entidad financiera se vincula.</p>
            </div>

            <div className="grid grid-cols-1 gap-10">
                <div className="space-y-4">
                    <Label className="text-[11px] font-black uppercase tracking-[0.3em] text-white/40 italic">Sociedad Propietaria <span className="text-[#BC13FE]">*</span></Label>
                    <Select value={formData.company_id} onValueChange={(v) => updateField("company_id", v)}>
                        <SelectTrigger className="h-16 bg-white/5 border-white/10 rounded-3xl text-[14px] font-black uppercase text-white px-8 focus:border-[#BC13FE]">
                            <SelectValue placeholder="SELECCIONAR EMPRESA..." />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-white/10 text-white font-black uppercase">
                            {companies.map((c: any) => (
                                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-4">
                    <Label className="text-[11px] font-black uppercase tracking-[0.3em] text-white/40 italic">Entidad Financiera <span className="text-[#BC13FE]">*</span></Label>
                    <Select value={formData.entity_id} onValueChange={(v) => updateField("entity_id", v)}>
                        <SelectTrigger className="h-16 bg-white/5 border-white/10 rounded-3xl text-[14px] font-black uppercase text-white px-8 focus:border-[#BC13FE]">
                            <SelectValue placeholder="SELECCIONAR BANCO..." />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-900 border-white/10 text-white font-black uppercase">
                            {entities.map((e: any) => (
                                <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="p-8 rounded-[2.5rem] bg-[#BC13FE]/5 border border-[#BC13FE]/10 flex items-center gap-6 mt-10">
                 <div className="h-14 w-14 rounded-full bg-[#BC13FE]/20 flex items-center justify-center text-[#BC13FE] shrink-0 border border-[#BC13FE]/30 shadow-lg">
                      <Landmark className="h-7 w-7" />
                 </div>
                 <p className="text-[11px] text-[#BC13FE]/80 font-black uppercase tracking-widest leading-relaxed">
                      "La combinación de Sociedad/Entidad determina el canal de conciliación y el protocolo de seguridad aplicable."
                 </p>
            </div>
        </div>
    );
}

function TypeStep({ formData, updateField }: any) {
    return (
        <div className="space-y-10">
            <div className="space-y-2">
                <h3 className="text-4xl font-black text-white uppercase italic tracking-tighter">Categoría del Producto</h3>
                <p className="text-white/40 text-sm font-medium">El tipo de instrumento define los campos adicionales y el comportamiento contable.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {PRODUCT_TYPES.map((type) => (
                    <button
                        key={type.id}
                        onClick={() => updateField("product_type", type.id)}
                        className={cn(
                            "p-8 rounded-[2.5rem] border transition-all duration-500 text-left group relative overflow-hidden",
                            formData.product_type === type.id
                                ? "bg-[#BC13FE]/10 border-[#BC13FE] shadow-[0_0_30px_rgba(188,19,254,0.15)]"
                                : "bg-white/5 border-white/5 hover:border-white/20 hover:bg-white/10"
                        )}
                    >
                        <div className="flex items-start gap-6 relative z-10">
                            <div className={cn(
                                "h-14 w-14 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-xl",
                                formData.product_type === type.id ? "bg-[#BC13FE] text-white" : "bg-white/5 text-white/30 group-hover:text-white"
                            )}>
                                <type.icon className="h-7 w-7" />
                            </div>
                            <div className="flex-1">
                                <h4 className="text-[15px] font-black text-white uppercase italic tracking-widest mb-1">{type.title}</h4>
                                <p className="text-[10px] text-white/30 font-black uppercase tracking-widest leading-relaxed">
                                    {type.desc}
                                </p>
                            </div>
                            {formData.product_type === type.id && (
                                <div className="h-6 w-6 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg">
                                    <Check className="h-4 w-4 text-white" />
                                </div>
                            )}
                        </div>
                        {formData.product_type === type.id && (
                             <div className="absolute top-0 right-0 h-32 w-32 bg-[#BC13FE]/10 blur-[50px] opacity-100" />
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
}

function DetailsStep({ formData, updateField, updateMeta }: any) {
    return (
        <div className="space-y-12 overflow-hidden">
             <div className="space-y-2">
                 <h3 className="text-4xl font-black text-white uppercase italic tracking-tighter">Datos Específicos</h3>
                 <p className="text-white/40 text-sm font-medium">Información técnica del instrumento para visualización e inventario.</p>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                 <div className="space-y-4">
                      <Label className="text-[11px] font-black uppercase tracking-[0.3em] text-white/40 italic">Alias del Producto (UI) <span className="text-[#BC13FE]">*</span></Label>
                      <Input 
                         value={formData.alias}
                         onChange={(e) => updateField("alias", e.target.value)}
                         placeholder="EJ: CUENTA PRINCIPAL REVOLUT, PRÉSTAMO ICO BANESTO"
                         className="h-16 bg-white/5 border-white/10 rounded-3xl text-[14px] font-black uppercase text-white focus:border-[#BC13FE] placeholder:text-white/5"
                      />
                 </div>

                 <div className="space-y-4">
                      <Label className="text-[11px] font-black uppercase tracking-[0.3em] text-white/40 italic">Divisa Canonical</Label>
                      <Select value={formData.currency} onValueChange={(v) => updateField("currency", v)}>
                         <SelectTrigger className="h-16 bg-white/5 border-white/10 rounded-3xl text-[14px] font-black uppercase text-white px-8 focus:border-[#BC13FE]">
                             <SelectValue />
                         </SelectTrigger>
                         <SelectContent className="bg-slate-900 border-white/10 text-white font-black uppercase">
                             <SelectItem value="EUR">EURO (EUR)</SelectItem>
                             <SelectItem value="USD">DÓLAR (USD)</SelectItem>
                             <SelectItem value="GBP">LIBRA (GBP)</SelectItem>
                             <SelectItem value="CHF">FRANCO (CHF)</SelectItem>
                         </SelectContent>
                      </Select>
                 </div>

                 <div className="space-y-4">
                      <Label className="text-[11px] font-black uppercase tracking-[0.3em] text-white/40 italic">ID Técnico (IBAN / Nº Póliza)</Label>
                      <Input 
                         value={formData.meta.iban}
                         onChange={(e) => updateMeta("iban", e.target.value)}
                         placeholder="ES00 0000 0000 0000 0000"
                         className="h-16 bg-white/5 border-white/10 rounded-3xl text-[14px] font-black uppercase text-white focus:border-[#BC13FE] placeholder:text-white/5"
                      />
                 </div>

                 <div className="space-y-4">
                      <Label className="text-[11px] font-black uppercase tracking-[0.3em] text-white/40 italic">Exposición Estimada (EUR)</Label>
                      <Input 
                         type="number"
                         value={formData.meta.exposure_amount}
                         onChange={(e) => updateMeta("exposure_amount", parseFloat(e.target.value))}
                         className="h-16 bg-white/5 border-white/10 rounded-3xl text-[20px] font-black uppercase text-[#BC13FE] focus:border-[#BC13FE]"
                      />
                 </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                 <div className="space-y-4">
                      <Label className="text-[11px] font-black uppercase tracking-[0.3em] text-white/40 italic">Fecha Apertura</Label>
                      <Input 
                         type="date"
                         value={formData.opening_date}
                         onChange={(e) => updateField("opening_date", e.target.value)}
                         className="h-16 bg-white/5 border-white/10 rounded-3xl text-[14px] font-black uppercase text-white focus:border-[#BC13FE]"
                      />
                 </div>
                 <div className="space-y-4">
                      <Label className="text-[11px] font-black uppercase tracking-[0.3em] text-white/40 italic">Fecha Vencimiento (Si aplica)</Label>
                      <Input 
                         type="date"
                         value={formData.expiry_date}
                         onChange={(e) => updateField("expiry_date", e.target.value)}
                         className="h-16 bg-white/5 border-white/10 rounded-3xl text-[14px] font-black uppercase text-white focus:border-[#BC13FE]"
                      />
                 </div>
             </div>
        </div>
    );
}

function ReviewStep({ formData, companies, entities }: any) {
    const company = companies.find((c: any) => c.id === formData.company_id);
    const entity = entities.find((e: any) => e.id === formData.entity_id);
    const productType = PRODUCT_TYPES.find(t => t.id === formData.product_type);

    return (
        <div className="space-y-12 pt-8 text-center">
             <div className="space-y-3">
                <h3 className="text-5xl font-black text-white uppercase italic tracking-tighter">Validación de Registro</h3>
                <p className="text-white/40 text-sm font-medium italic uppercase tracking-widest">Procediendo a la inyección de datos en el inventario maestro.</p>
             </div>

             <div className="max-w-2xl mx-auto space-y-8">
                 <div className="p-12 rounded-[3.5rem] bg-white/5 border border-white/10 space-y-8 relative overflow-hidden group shadow-2xl">
                     <div className="absolute top-0 right-0 h-48 w-48 bg-[#BC13FE]/10 blur-[80px] opacity-0 group-hover:opacity-100 transition-opacity" />
                     
                     <div className="flex flex-col items-center gap-6 mb-4 relative z-10">
                          <div className="h-24 w-24 rounded-3xl bg-white/10 flex items-center justify-center border border-white/20 shadow-2xl">
                              {productType && <productType.icon className="text-[#BC13FE] h-12 w-12" />}
                          </div>
                          <div className="space-y-2">
                              <span className="text-[12px] font-black text-[#BC13FE] uppercase tracking-[0.5em]">{productType?.title}</span>
                              <h4 className="text-3xl font-black text-white uppercase italic tracking-tighter leading-none">{formData.alias}</h4>
                          </div>
                     </div>

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                         <div className="p-5 rounded-3xl bg-white/5 border border-white/5 text-left">
                              <span className="text-[9px] font-black text-white/30 uppercase tracking-widest block mb-1">Entidad Bancaria</span>
                              <span className="text-[13px] font-black text-white uppercase italic">{entity?.name || '---'}</span>
                         </div>
                         <div className="p-5 rounded-3xl bg-white/5 border border-white/5 text-left">
                              <span className="text-[9px] font-black text-white/30 uppercase tracking-widest block mb-1">Sociedad Propietaria</span>
                              <span className="text-[13px] font-black text-white uppercase italic">{company?.name || '---'}</span>
                         </div>
                         <div className="p-5 rounded-3xl bg-white/5 border border-white/5 text-left">
                              <span className="text-[9px] font-black text-white/30 uppercase tracking-widest block mb-1">Exposición Estimada</span>
                              <span className="text-[18px] font-black text-[#BC13FE] uppercase italic tracking-tighter">
                                   {formData.meta.exposure_amount.toLocaleString()} <span className="text-[10px] tracking-normal">{formData.currency}</span>
                              </span>
                         </div>
                         <div className="p-5 rounded-3xl bg-white/5 border border-white/5 text-left">
                              <span className="text-[9px] font-black text-white/30 uppercase tracking-widest block mb-1">Vencimiento</span>
                              <span className="text-[13px] font-black text-white uppercase italic">{formData.expiry_date || 'INDEFINIDO'}</span>
                         </div>
                     </div>
                 </div>

                 <div className="flex items-center gap-4 bg-white/5 p-8 rounded-[2.5rem] border border-white/10">
                      <ShieldCheck className="h-8 w-8 text-emerald-500 shrink-0" />
                      <p className="text-[11px] text-white/40 font-black uppercase tracking-widest leading-relaxed text-left">
                          "Al confirmar, el instrumento quedará bajo auditoría continua. Se generará un Nexus ID único para referencia externa."
                      </p>
                 </div>
             </div>
        </div>
    );
}

// Custom Scrollbar Style in CSS or separate file
