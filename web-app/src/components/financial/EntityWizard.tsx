"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Landmark,
    ChevronLeft,
    ChevronRight,
    Check,
    Upload,
    Shield,
    Info,
    Loader2,
    Globe,
    X,
    Building2,
    ShieldCheck,
    Lock
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ActionBtn } from "@/components/ui/ActionBtn";
import { toast } from "sonner";

interface EntityWizardProps {
    onClose: () => void;
    onSuccess?: (entityData: any) => void;
}

const STEPS = [
    { id: "intro", title: "Bienvenida", icon: Landmark },
    { id: "basic", title: "Datos Entidad", icon: Info },
    { id: "technical", title: "Configuración SWIFT/País", icon: Globe },
    { id: "review", title: "Resumen y Alta", icon: ShieldCheck },
];

export function EntityWizard({ onClose, onSuccess }: EntityWizardProps) {
    const [currentStep, setCurrentStep] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [isUploadingLogo, setIsUploadingLogo] = useState(false);
    
    const [formData, setFormData] = useState({
        name: "",
        legal_name: "",
        country_code: "ES",
        bic_swift: "",
        logo_url: "",
        rating_internal: "B+",
        status: "ACTIVE",
        meta: {}
    });

    const supabase = createClient();

    const updateField = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/svg+xml"];
        if (!allowedTypes.includes(file.type)) {
            toast.error("Formato no permitido. Usa JPG, PNG, WEBP o SVG.");
            return;
        }

        setIsUploadingLogo(true);
        try {
            const fileName = `bank-logos/${Date.now()}-${file.name.replace(/\s/g, '_')}`;
            const { data, error: uploadError } = await supabase.storage
                .from("company_logos") // Reusing the storage bucket
                .upload(fileName, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from("company_logos")
                .getPublicUrl(fileName);

            updateField("logo_url", publicUrl);
            toast.success("Logo cargado correctamente");
        } catch (error: any) {
            toast.error("Error al subir el logo: " + error.message);
        } finally {
            setIsUploadingLogo(false);
        }
    };

    const handleNext = () => {
        if (currentStep === 1 && (!formData.name || !formData.legal_name)) {
            toast.error("Nombre y Razón Social son requeridos.");
            return;
        }
        if (currentStep < STEPS.length - 1) {
            setCurrentStep(prev => prev + 1);
        }
    };

    const handleBack = () => {
        if (currentStep > 0) setCurrentStep(prev => prev - 1);
    };

    const handleFinish = async () => {
        setIsLoading(true);
        try {
            const response = await fetch('/api/financial/entities', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (result.success) {
                toast.success("Entidad financiera creada con éxito");
                onSuccess?.(result.data);
                onClose();
            } else {
                throw new Error(result.error || "Error al procesar el alta");
            }
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 md:p-8">
            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-5xl h-[85vh] bg-slate-950 border border-white/10 rounded-[2.5rem] shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden"
            >
                <div className="flex-1 flex overflow-hidden">
                    {/* Sidebar */}
                    <aside className="w-1/3 bg-white/5 border-r border-white/5 p-10 hidden md:block">
                        <div className="mb-12">
                            <h2 className="text-2xl font-black text-white italic tracking-tighter uppercase leading-none">
                                Maestro <br /> <span className="text-[#BC13FE]">Entidades</span>
                            </h2>
                            <p className="text-[10px] text-white/40 font-black uppercase tracking-[0.3em] mt-3">Governance v2.1</p>
                        </div>

                        <nav className="space-y-6">
                            {STEPS.map((step, index) => (
                                <div
                                    key={step.id}
                                    className={cn(
                                        "flex items-center gap-5 transition-all duration-300",
                                        index === currentStep ? "opacity-100 translate-x-2" : "opacity-30"
                                    )}
                                >
                                    <div className={cn(
                                        "h-12 w-12 rounded-2xl flex items-center justify-center border-2 transition-all duration-500",
                                        index === currentStep
                                            ? "bg-[#BC13FE] border-white/20 shadow-[0_0_20px_rgba(188,19,254,0.4)]"
                                            : index < currentStep
                                                ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-500"
                                                : "bg-white/5 border-white/10 text-white/50"
                                    )}>
                                        {index < currentStep ? <Check className="h-6 w-6" /> : <step.icon className="h-6 w-6" />}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[9px] font-black text-white/30 uppercase tracking-widest">Nivel 0{index + 1}</span>
                                        <span className="text-[12px] font-black text-white uppercase tracking-widest">{step.title}</span>
                                    </div>
                                </div>
                            ))}
                        </nav>
                        
                        <div className="mt-auto pt-10 border-t border-white/5 mt-20 opacity-50">
                             <div className="flex items-center gap-3 text-white/60">
                                <Lock size={14} />
                                <span className="text-[9px] font-black uppercase tracking-widest">Secure Entry Protocol</span>
                             </div>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <main className="flex-1 flex flex-col relative bg-slate-950">
                        <div className="p-10 flex items-center justify-between">
                            <div className="md:hidden">
                                <h3 className="text-lg font-black text-white uppercase italic tracking-tighter">
                                    {STEPS[currentStep].title}
                                </h3>
                            </div>
                            <div className="hidden md:block" />
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={onClose}
                                className="h-10 w-10 rounded-xl bg-white/5 hover:bg-white/10 text-white/50 hover:text-white transition-all"
                            >
                                <X className="h-6 w-6" />
                            </Button>
                        </div>

                        <div className="flex-1 overflow-y-auto px-10 md:px-16 pb-16 custom-scrollbar">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentStep}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    {currentStep === 0 && <WelcomeStep />}
                                    {currentStep === 1 && (
                                        <BasicDataStep 
                                            formData={formData} 
                                            updateField={updateField} 
                                            onLogoUpload={handleLogoUpload}
                                            isUploadingLogo={isUploadingLogo}
                                        />
                                    )}
                                    {currentStep === 2 && <TechnicalStep formData={formData} updateField={updateField} />}
                                    {currentStep === 3 && <ReviewStep formData={formData} />}
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </main>
                </div>

                {/* Footer Nav */}
                <footer className="h-24 bg-white/5 border-t border-white/5 flex items-center justify-between px-10 md:px-16 shrink-0 backdrop-blur-xl">
                    <Button
                        variant="ghost"
                        onClick={onClose}
                        className="text-[11px] font-black uppercase tracking-[0.3em] text-white/30 hover:text-white"
                    >
                        Abortar
                    </Button>

                    <div className="flex items-center gap-5">
                        {currentStep > 0 && (
                            <Button
                                variant="outline"
                                onClick={handleBack}
                                className="h-12 px-8 border-white/10 bg-transparent text-white/60 font-black uppercase text-[11px] tracking-widest rounded-2xl hover:bg-white/5"
                            >
                                <ChevronLeft className="mr-2 h-4 w-4" /> Anterior
                            </Button>
                        )}

                        {currentStep < STEPS.length - 1 ? (
                            <Button
                                onClick={handleNext}
                                className="h-12 px-12 bg-[#BC13FE] hover:bg-[#BC13FE]/90 text-white font-black uppercase text-[11px] tracking-widest rounded-2xl shadow-[0_0_30px_rgba(188,19,254,0.3)] transition-all active:scale-95"
                            >
                                Continuar <ChevronRight className="ml-2 h-4 w-4" />
                            </Button>
                        ) : (
                            <ActionBtn
                                isLoading={isLoading}
                                onClick={handleFinish}
                                loadingText="PROCESANDO..."
                                className="h-12 px-12 bg-emerald-500 hover:bg-emerald-600 text-white font-black uppercase text-[11px] tracking-widest rounded-2xl shadow-[0_0_30px_rgba(16,185,129,0.3)]"
                            >
                                ALTA MAESTRA <Check className="ml-2 h-4 w-4" />
                            </ActionBtn>
                        )}
                    </div>
                </footer>
            </motion.div>
        </div>
    );
}

// --- Steps ---

function WelcomeStep() {
    return (
        <div className="flex flex-col items-center justify-center text-center space-y-10 pt-16">
            <div className="h-28 w-28 rounded-[2.5rem] bg-[#BC13FE]/10 border-2 border-[#BC13FE]/20 flex items-center justify-center relative group">
                <Landmark className="h-14 w-14 text-[#BC13FE] group-hover:scale-110 transition-transform" />
                <div className="absolute inset-0 bg-[#BC13FE]/20 blur-[60px] rounded-full animate-pulse" />
            </div>

            <div className="space-y-4">
                <h2 className="text-5xl font-black text-white uppercase italic tracking-tighter leading-none">
                    Nueva <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#BC13FE] to-white/80">Entidad Financiera</span>
                </h2>
                <p className="text-white/40 max-w-xl mx-auto leading-relaxed text-sm font-medium">
                    Iniciando protocolo de alta en el maestro financiero. Esta entidad servirá como anchor para cuentas bancarias, pólizas y programas de tarjetas.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-xl mt-10">
                <div className="p-6 rounded-3xl bg-white/5 border border-white/10 flex items-center gap-4">
                     <ShieldCheck className="text-[#BC13FE] h-6 w-6" />
                     <div className="text-left">
                        <span className="text-[10px] font-black text-white uppercase tracking-widest">Validación BIC</span>
                        <p className="text-[9px] text-white/30 uppercase font-black">Certificación ISO</p>
                     </div>
                </div>
                <div className="p-6 rounded-3xl bg-white/5 border border-white/10 flex items-center gap-4">
                     <Building2 className="text-[#BC13FE] h-6 w-6" />
                     <div className="text-left">
                        <span className="text-[10px] font-black text-white uppercase tracking-widest">Master Entity</span>
                        <p className="text-[9px] text-white/30 uppercase font-black">Lyntra Canonical</p>
                     </div>
                </div>
            </div>
        </div>
    );
}

function BasicDataStep({ formData, updateField, onLogoUpload, isUploadingLogo }: any) {
    return (
        <div className="space-y-12 pt-5">
            <div className="flex flex-col md:flex-row items-center gap-12">
                <div className="flex flex-col items-center space-y-4">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-white/40 italic">IDENTIDAD VISUAL</Label>
                    <div className="h-44 w-44 rounded-[3rem] bg-white/5 border-2 border-dashed border-white/10 flex flex-col items-center justify-center p-4 group hover:border-[#BC13FE]/50 transition-all cursor-pointer relative overflow-hidden">
                        {isUploadingLogo ? (
                             <div className="flex flex-col items-center gap-3">
                                <Loader2 className="h-10 w-10 text-[#BC13FE] animate-spin" />
                                <span className="text-[9px] font-black text-white/40 uppercase tracking-widest">ULTRASONIC...</span>
                             </div>
                        ) : formData.logo_url ? (
                             <img src={formData.logo_url} className="absolute inset-0 w-full h-full object-contain p-6" alt="Bank logo" />
                        ) : (
                             <>
                                <Upload className="h-12 w-12 text-white/20 group-hover:text-[#BC13FE] transition-colors" />
                                <span className="text-[10px] font-black text-white/30 uppercase tracking-widest mt-2">LOGO .PNG/SVG</span>
                             </>
                        )}
                        <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={onLogoUpload} accept="image/*" />
                    </div>
                </div>

                <div className="flex-1 grid grid-cols-1 gap-8 w-full">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                             <Label className="text-[11px] font-black uppercase tracking-widest text-white/50 italic">Nombre Comercial <span className="text-[#BC13FE]">*</span></Label>
                             <Input 
                                value={formData.name}
                                onChange={(e) => updateField("name", e.target.value)}
                                placeholder="EJ: SANTANDER, BBVA, REVOLUT"
                                className="h-14 bg-white/5 border-white/10 rounded-2xl text-[13px] font-black uppercase text-white focus:border-[#BC13FE] placeholder:text-white/10"
                             />
                        </div>
                        <div className="space-y-2">
                             <Label className="text-[11px] font-black uppercase tracking-widest text-white/50 italic">Estado Maestro</Label>
                             <Select value={formData.status} onValueChange={(v) => updateField("status", v)}>
                                <SelectTrigger className="h-14 bg-white/5 border-white/10 rounded-2xl text-[13px] font-black uppercase text-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-slate-900 border-white/10 text-white font-black uppercase">
                                    <SelectItem value="ACTIVE">ACTIVO / CANÓNICO</SelectItem>
                                    <SelectItem value="PENDING">PROVISIONAL</SelectItem>
                                    <SelectItem value="INACTIVE">SUSPENDIDO</SelectItem>
                                </SelectContent>
                             </Select>
                        </div>
                    </div>
                    <div className="space-y-2">
                         <Label className="text-[11px] font-black uppercase tracking-widest text-white/50 italic">Razón Social <span className="text-[#BC13FE]">*</span></Label>
                         <Input 
                            value={formData.legal_name}
                            onChange={(e) => updateField("legal_name", e.target.value)}
                            placeholder="EJ: BANCO SANTANDER S.A."
                            className="h-14 bg-white/5 border-white/10 rounded-2xl text-[13px] font-black uppercase text-white focus:border-[#BC13FE] placeholder:text-white/10"
                         />
                    </div>
                </div>
            </div>

            <div className="h-px bg-white/5 w-full" />
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-white/50 italic">Rating Interno</Label>
                      <Input 
                         value={formData.rating_internal}
                         onChange={(e) => updateField("rating_internal", e.target.value)}
                         className="h-14 bg-white/5 border-white/10 rounded-2xl text-[13px] font-black uppercase text-white"
                      />
                 </div>
                 <div className="md:col-span-2 p-6 rounded-3xl bg-emerald-500/5 border border-emerald-500/10 flex items-center gap-5">
                      <Shield className="text-emerald-500/60 h-6 w-6" />
                      <p className="text-[10px] text-emerald-500/80 font-black uppercase tracking-widest leading-relaxed">
                           Los datos maestros de la entidad se usarán para conciliación automática y generación de contratos bancarios.
                      </p>
                 </div>
            </div>
        </div>
    );
}

function TechnicalStep({ formData, updateField }: any) {
    return (
        <div className="space-y-10 pt-5">
             <div className="space-y-2">
                 <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter">Parámetros de Interoperabilidad</h3>
                 <p className="text-white/40 text-sm font-medium">Configuración técnica para transferencias internacionales y jurisdicción.</p>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-2">
                      <Label className="text-[11px] font-black uppercase tracking-widest text-white/50 italic">Código BIC / SWIFT <span className="text-[#BC13FE]">*</span></Label>
                      <Input 
                         value={formData.bic_swift}
                         onChange={(e) => updateField("bic_swift", e.target.value)}
                         placeholder="EJ: BSCH ES MM XXX"
                         className="h-16 bg-white/5 border-white/10 rounded-2xl text-xl font-black tracking-widest text-[#BC13FE] focus:border-[#BC13FE] placeholder:text-white/5"
                      />
                      <p className="text-[9px] text-white/20 font-black uppercase tracking-[0.2em] mt-2 italic">Fundamental para canalización vía Nexus API.</p>
                 </div>
                 <div className="space-y-2">
                      <Label className="text-[11px] font-black uppercase tracking-widest text-white/50 italic">Jurisdicción / País</Label>
                      <Select value={formData.country_code} onValueChange={(v) => updateField("country_code", v)}>
                         <SelectTrigger className="h-16 bg-white/5 border-white/10 rounded-2xl text-[14px] font-black uppercase text-white">
                             <SelectValue />
                         </SelectTrigger>
                         <SelectContent className="bg-slate-900 border-white/10 text-white font-black uppercase">
                             <SelectItem value="ES">ESPAÑA (ES)</SelectItem>
                             <SelectItem value="PT">PORTUGAL (PT)</SelectItem>
                             <SelectItem value="FR">FRANCIA (FR)</SelectItem>
                             <SelectItem value="DE">ALEMANIA (DE)</SelectItem>
                             <SelectItem value="UK">REINO UNIDO (UK)</SelectItem>
                             <SelectItem value="US">ESTADOS UNIDOS (US)</SelectItem>
                         </SelectContent>
                      </Select>
                 </div>
             </div>

             <div className="p-10 rounded-[2.5rem] bg-white/5 border border-white/10 flex flex-col md:flex-row items-center gap-10 mt-12">
                  <div className="h-20 w-20 rounded-full bg-[#BC13FE]/20 flex items-center justify-center text-[#BC13FE] shrink-0 border border-[#BC13FE]/30">
                       <Zap className="h-10 w-10 fill-current" />
                  </div>
                  <div className="space-y-3">
                       <h4 className="text-[13px] font-black text-white uppercase tracking-widest">Detección de Conector</h4>
                       <p className="text-[11px] text-white/40 font-medium leading-relaxed italic">
                           Lyntra OS intentará mapear automáticamente esta entidad con los conectores de Tink, Nordigen y Shopify Treasury si el SWIFT es reconocido en el Global Directory.
                       </p>
                  </div>
             </div>
        </div>
    );
}

function ReviewStep({ formData }: any) {
    return (
        <div className="space-y-12 pt-8 text-center">
             <div className="space-y-3">
                <h3 className="text-4xl font-black text-white uppercase italic tracking-tighter">Validación Final</h3>
                <p className="text-white/40 text-sm font-medium">Revisa la jerarquía de la entidad antes del commit en el maestro.</p>
             </div>

             <div className="max-w-xl mx-auto space-y-6">
                 <div className="p-10 rounded-[3rem] bg-white/5 border border-white/10 space-y-8 relative overflow-hidden group">
                     {/* Background Glow */}
                     <div className="absolute top-0 right-0 h-32 w-32 bg-[#BC13FE]/10 blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity" />
                     
                     <div className="flex flex-col items-center gap-6 mb-4">
                          {formData.logo_url ? (
                              <img src={formData.logo_url} className="h-20 w-20 object-contain p-2 bg-white rounded-2xl" alt="Preview" />
                          ) : (
                              <div className="h-20 w-20 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10">
                                  <Landmark className="text-white/20 h-10 w-10" />
                              </div>
                          )}
                          <div className="space-y-1">
                              <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em]">Entidad Canaria</span>
                              <h4 className="text-2xl font-black text-white uppercase italic tracking-tighter leading-none">{formData.name}</h4>
                          </div>
                     </div>

                     <div className="space-y-5">
                         <div className="flex items-center justify-between border-b border-white/5 pb-4">
                             <span className="text-[10px] font-black text-white/30 uppercase tracking-widest leading-none">Razón Social</span>
                             <span className="text-xs font-black text-white uppercase tracking-tighter leading-none">{formData.legal_name}</span>
                         </div>
                         <div className="flex items-center justify-between border-b border-white/5 pb-4">
                             <span className="text-[10px] font-black text-white/30 uppercase tracking-widest leading-none">Jurisdicción</span>
                             <span className="text-xs font-black text-white uppercase tracking-widest leading-none">{formData.country_code} / SWIFT: {formData.bic_swift || 'N/A'}</span>
                         </div>
                         <div className="flex items-center justify-between border-white/5 pb-2">
                             <span className="text-[10px] font-black text-white/30 uppercase tracking-widest leading-none">Estado Entrada</span>
                             <span className={cn(
                                 "text-[10px] font-black uppercase px-4 py-1.5 rounded-full tracking-widest leading-none",
                                 formData.status === 'ACTIVE' ? "bg-emerald-500 text-white" : "bg-orange-500 text-white"
                             )}>
                                 {formData.status}
                             </span>
                         </div>
                     </div>
                 </div>

                 <p className="text-[10px] text-white/20 font-black uppercase tracking-[0.3em] leading-relaxed italic px-10">
                     "Al confirmar el alta, esta entidad será visible globalmente en todos los selectores de productos financieros del sistema."
                 </p>
             </div>
        </div>
    );
}

// Reused icons
const Zap = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);
