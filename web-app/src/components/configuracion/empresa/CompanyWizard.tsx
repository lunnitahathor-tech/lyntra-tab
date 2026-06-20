"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Building2,
    ChevronLeft,
    ChevronRight,
    Check,
    Upload,
    Shield,
    UserCheck,
    FileSignature,
    X,
    Camera,
    Info,
    Loader2,
    Phone,
    Globe
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ActionBtn } from "@/components/ui/ActionBtn";
import { toast } from "sonner";

interface CompanyWizardProps {
    onClose: () => void;
    onSuccess?: (companyData: any) => void;
}

const STEPS = [
    { id: "welcome", title: "Bienvenida", icon: Building2 },
    { id: "data", title: "Datos Empresa", icon: Info },
    { id: "rrsif", title: "Configuración RRSIF", icon: Shield },
    { id: "representative", title: "Representante Legal", icon: UserCheck },
    { id: "confirm", title: "Otorgar Representación", icon: FileSignature },
];

export function CompanyWizard({ onClose, onSuccess }: CompanyWizardProps) {
    const [currentStep, setCurrentStep] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        // Step 2: Data
        logo_url: "" as string,
        legalForm: "",
        taxId: "",
        legalName: "",
        commercialName: "",
        phone: "",
        email: "",
        address: {
            street: "",
            number: "",
            postalCode: "",
            city: "",
            region: "",
            country: "España",
        },
        // Step 3: RRSIF
        rrsif: {
            reportingAuto: true,
            riskControl: false,
            securityAudit: true,
            financeSync: true,
        },
        // Step 4: Representative
        representative: {
            name: "",
            taxId: "",
            position: "",
        },
        // Step 5: Confirmation
        confirmed: false,
    });

    const [isUploadingLogo, setIsUploadingLogo] = useState(false);
    const supabase = createClient();

    const updateField = (path: string, value: any) => {
        const parts = path.split(".");
        if (parts.length === 1) {
            setFormData(prev => ({ ...prev, [path]: value }));
        } else if (parts.length === 2) {
            setFormData(prev => ({
                ...prev,
                [parts[0]]: { ...(prev as any)[parts[0]], [parts[1]]: value }
            }));
        } else if (parts.length === 3) {
            setFormData(prev => ({
                ...prev,
                [parts[0]]: {
                    ...(prev as any)[parts[0]],
                    [parts[1]]: {
                        ...(prev as any)[parts[0]][parts[1]],
                        [parts[2]]: value
                    }
                }
            }));
        }
    };

    const handleLogoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Validation
        const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/svg+xml"];
        if (!allowedTypes.includes(file.type)) {
            toast.error("Formato no permitido. Usa JPG, PNG, WEBP o SVG.");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            toast.error("El archivo excede el límite de 2MB.");
            return;
        }

        setIsUploadingLogo(true);
        try {
            const fileName = `${Date.now()}-${crypto.randomUUID()}.${file.name.split('.').pop()}`;
            const { data, error: uploadError } = await supabase.storage
                .from("company_logos")
                .upload(fileName, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from("company_logos")
                .getPublicUrl(fileName);

            updateField("logo_url", publicUrl);
            toast.success("Logo subido correctamente");
        } catch (error: any) {
            console.error("Upload error:", error);
            toast.error("Error al subir el logo: " + error.message);
        } finally {
            setIsUploadingLogo(false);
        }
    };

    const handleNext = () => {
        if (currentStep === 1) {
            // Validate Step 2
            if (!formData.taxId || !formData.legalName || !formData.legalForm) {
                toast.error("Por favor, completa los campos obligatorios (NIF, Razón Social, Forma Jurídica)");
                return;
            }
        }
        if (currentStep < STEPS.length - 1) {
            setCurrentStep(prev => prev + 1);
        }
    };

    const handleBack = () => {
        if (currentStep > 0) {
            setCurrentStep(prev => prev - 1);
        }
    };

    const handleFinish = async () => {
        setIsLoading(true);
        try {
            // Simulation of Supabase call
            console.log("Finalizing Company Creation:", formData);

            // Fetch for the API
            const response = await fetch('/api/masters/companies', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.commercialName || formData.legalName,
                    legal_name: formData.legalName,
                    tax_id: formData.taxId,
                    address: `${formData.address.street} ${formData.address.number}, ${formData.address.postalCode} ${formData.address.city}`,
                    email: formData.email,
                    phone: formData.phone,
                    logo_url: formData.logo_url
                })
            });

            const result = await response.json();

            if (result.success) {
                toast.success("Empresa creada y configurada con éxito");
                onSuccess?.(result.data);
                onClose();
            } else {
                throw new Error(result.error || "Error al guardar");
            }
        } catch (error: any) {
            toast.error(error.message || "Error al procesar la solicitud");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white dark:bg-black/80 backdrop-blur-sm p-4 md:p-8">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-6xl h-[90vh] bg-white dark:bg-slate-900 border border-slate-800 rounded-[2rem] shadow-2xl flex flex-col overflow-hidden"
            >
                {/* Main Content Area */}
                <div className="flex-1 flex overflow-hidden">

                    {/* Sidebar */}
                    <aside className="w-1/4 bg-white dark:bg-slate-800/50 border-r border-slate-800 p-8 hidden md:block">
                        <div className="mb-12">
                            <h2 className="text-2xl font-black text-slate-800 dark:text-white italic tracking-tighter uppercase">Lyntra <span className="text-[#6B21A8]">OS</span></h2>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Wizard v2.4.0</p>
                        </div>

                        <nav className="space-y-4">
                            {STEPS.map((step, index) => (
                                <div
                                    key={step.id}
                                    className={cn(
                                        "flex items-center gap-4 group transition-all duration-300",
                                        index === currentStep ? "opacity-100" : "opacity-40"
                                    )}
                                >
                                    <div className={cn(
                                        "h-10 w-10 rounded-xl flex items-center justify-center border transition-all duration-500",
                                        index === currentStep
                                            ? "bg-[#6B21A8] border-[#6B21A8] shadow-sm dark:shadow-[0_0_20px_rgba(107,33,168,0.4)]"
                                            : index < currentStep
                                                ? "bg-slate-700 border-slate-600"
                                                : "bg-transparent border-slate-700"
                                    )}>
                                        {index < currentStep ? (
                                            <Check className="h-5 w-5 text-slate-800 dark:text-white" />
                                        ) : (
                                            <step.icon className={cn("h-5 w-5", index === currentStep ? "text-slate-800 dark:text-white" : "text-slate-500")} />
                                        )}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Paso 0{index + 1}</span>
                                        <span className={cn(
                                            "text-[11px] font-black uppercase tracking-widest",
                                            index === currentStep ? "text-slate-800 dark:text-white" : "text-slate-500 dark:text-white/70"
                                        )}>
                                            {step.title}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </nav>

                        <div className="absolute bottom-12 left-8 right-8">
                            <div className="bg-white dark:bg-slate-800/80 rounded-2xl p-4 border border-slate-700/50 backdrop-blur-sm">
                                <div className="flex items-center gap-3 mb-2">
                                    <div className="h-2 w-2 rounded-full bg-emerald-500" />
                                    <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Soporte Activo</span>
                                </div>
                                <p className="text-[10px] text-slate-500 dark:text-white/70 font-medium leading-relaxed">
                                    Si necesitas ayuda durante el proceso, contacta con nuestro equipo de onboarding.
                                </p>
                            </div>
                        </div>
                    </aside>

                    {/* Content Area */}
                    <main className="flex-1 flex flex-col bg-white dark:bg-slate-900 relative">
                        {/* Header Mobile / Close */}
                        <div className="p-6 md:p-8 flex items-center justify-between">
                            <div className="md:hidden">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                    Paso {currentStep + 1} de {STEPS.length}
                                </span>
                                <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">
                                    {STEPS[currentStep].title}
                                </h3>
                            </div>
                            <div className="hidden md:block" />
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={onClose}
                                className="h-10 w-10 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-700 text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white transition-all"
                            >
                                <X className="h-5 w-5" />
                            </Button>
                        </div>

                        {/* Transition Area */}
                        <div className="flex-1 overflow-y-auto px-6 md:px-12 pb-12 custom-scrollbar">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentStep}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.3 }}
                                    className="max-w-4xl mx-auto"
                                >
                                    {currentStep === 0 && <WelcomeStep />}
                                    {currentStep === 1 && (
                                        <DataStep
                                            formData={formData}
                                            updateField={updateField}
                                            onLogoUpload={handleLogoUpload}
                                            isUploadingLogo={isUploadingLogo}
                                        />
                                    )}
                                    {currentStep === 2 && (
                                        <RRSIFStep
                                            formData={formData}
                                            updateField={updateField}
                                        />
                                    )}
                                    {currentStep === 3 && (
                                        <RepresentativeStep
                                            formData={formData}
                                            updateField={updateField}
                                        />
                                    )}
                                    {currentStep === 4 && (
                                        <ConfirmStep
                                            formData={formData}
                                            updateField={updateField}
                                        />
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </main>
                </div>

                {/* Footer Navigation */}
                <footer className="h-24 bg-white dark:bg-slate-800 border-t border-slate-700 flex items-center justify-between px-8 md:px-12 shrink-0">
                    <Button
                        variant="ghost"
                        onClick={onClose}
                        className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 hover:text-slate-800 dark:text-white"
                    >
                        Cancelar
                    </Button>

                    <div className="flex items-center gap-4">
                        {currentStep > 0 && (
                            <Button
                                variant="outline"
                                onClick={handleBack}
                                className="h-12 px-6 border-slate-700 bg-transparent text-slate-500 dark:text-white/70 font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-slate-700"
                            >
                                <ChevronLeft className="mr-2 h-4 w-4" /> Anterior
                            </Button>
                        )}

                        {currentStep < STEPS.length - 1 ? (
                            <Button
                                onClick={handleNext}
                                className="h-12 px-10 bg-[#6B21A8] hover:bg-[#6B21A8]/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl shadow-lg shadow-sm dark:shadow-[#6B21A8]/20"
                            >
                                Siguiente <ChevronRight className="ml-2 h-4 w-4" />
                            </Button>
                        ) : (
                            <ActionBtn
                                isLoading={isLoading}
                                onClick={handleFinish}
                                loadingText="Guardando..."
                                className="h-12 px-10 bg-[#6B21A8] hover:bg-[#6B21A8]/90 text-white font-black uppercase text-[10px] tracking-widest rounded-xl shadow-lg shadow-sm dark:shadow-[#6B21A8]/20"
                            >
                                Guardar Empresa <Check className="ml-2 h-4 w-4" />
                            </ActionBtn>
                        )}
                    </div>
                </footer>
            </motion.div>
        </div>
    );
}

// --- SUB-COMPONENTS FOR STEPS ---

function WelcomeStep() {
    return (
        <div className="flex flex-col items-center justify-center text-center space-y-8 pt-12">
            <div className="h-24 w-24 rounded-3xl bg-[#6B21A8]/10 border border-[#6B21A8]/20 flex items-center justify-center relative">
                <Building2 className="h-12 w-12 text-[#6B21A8]" />
                <div className="absolute inset-0 bg-[#6B21A8]/20 blur-3xl rounded-full" />
            </div>

            <div className="space-y-4">
                <h2 className="text-4xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-none">
                    Configuración de <br /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#6B21A8] to-[#9333ea]">Nueva Entidad</span>
                </h2>
                <p className="text-slate-500 dark:text-white/70 max-w-lg mx-auto leading-relaxed">
                    Bienvenido al asistente de creación de empresas de Lyntra OS.
                    Este proceso te guiará para configurar la estructura base de tu sociedad,
                    parámetros fiscales y protocolos RRSIF.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-2xl mt-8">
                {[
                    { title: "Legal & NIF", desc: "Datos identificativos" },
                    { title: "Compliance", desc: "Protocolos de seguridad" },
                    { title: "Gobernanza", desc: "Representación legal" }
                ].map((item, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-700/50">
                        <span className="text-[8px] font-black text-[#6B21A8] uppercase tracking-[0.3em]">Módulo {i + 1}</span>
                        <h4 className="text-[11px] font-black text-slate-800 dark:text-white uppercase tracking-widest mt-1">{item.title}</h4>
                        <p className="text-[9px] text-slate-500 font-bold mt-1 uppercase">{item.desc}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

function DataStep({
    formData,
    updateField,
    onLogoUpload,
    isUploadingLogo
}: {
    formData: any,
    updateField: (p: string, v: any) => void,
    onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void,
    isUploadingLogo: boolean
}) {
    return (
        <div className="space-y-12">
            <div className="flex flex-col md:flex-row items-center gap-12">
                {/* Logo Upload */}
                <div className="flex flex-col items-center space-y-4">
                    <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 italic block w-full text-center">Logo Corporativo</Label>
                    <div className="h-40 w-40 rounded-[2.5rem] bg-white dark:bg-slate-800 border-2 border-dashed border-slate-700 flex flex-col items-center justify-center p-4 group hover:border-[#6B21A8] transition-all cursor-pointer relative overflow-hidden">
                        {isUploadingLogo ? (
                            <div className="flex flex-col items-center gap-2">
                                <Loader2 className="h-8 w-8 text-[#6B21A8] animate-spin" />
                                <span className="text-[8px] font-black text-slate-500 dark:text-white/40 uppercase tracking-widest">Subiendo...</span>
                            </div>
                        ) : formData.logo_url ? (
                            <img src={formData.logo_url} className="absolute inset-0 w-full h-full object-cover p-2" alt="Logo preview" />
                        ) : (
                            <>
                                <Upload className="h-10 w-10 text-slate-600 group-hover:text-[#6B21A8] mb-2" />
                                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest text-center">Arrastra o haz click</span>
                            </>
                        )}
                        <input
                            type="file"
                            className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                            onChange={onLogoUpload}
                            disabled={isUploadingLogo}
                            accept="image/jpeg,image/png,image/webp,image/svg+xml"
                        />
                    </div>
                </div>

                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70 italic">Forma Jurídica</Label>
                        <Select value={formData.legalForm} onValueChange={(v) => updateField("legalForm", v)}>
                            <SelectTrigger className="h-14 bg-white dark:bg-slate-800 border-slate-700 rounded-2xl text-xs font-black uppercase text-slate-800 dark:text-white">
                                <SelectValue placeholder="SELECCIONAR..." />
                            </SelectTrigger>
                            <SelectContent className="bg-white dark:bg-slate-800 border-slate-700 text-slate-800 dark:text-white">
                                <SelectItem value="SL">Sociedad Limitada (S.L.)</SelectItem>
                                <SelectItem value="SA">Sociedad Anónima (S.A.)</SelectItem>
                                <SelectItem value="AUT">Autónomo / Profesional</SelectItem>
                                <SelectItem value="SC">Sociedad Civil</SelectItem>
                                <SelectItem value="COOP">Cooperativa</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70 italic">CIF / NIF <span className="text-red-500">*</span></Label>
                        <Input
                            value={formData.taxId}
                            onChange={(e) => updateField("taxId", e.target.value)}
                            placeholder="EJ: B12345678"
                            className="h-14 bg-white dark:bg-slate-800 border-slate-700 rounded-2xl text-xs font-black uppercase text-slate-800 dark:text-white focus:border-[#6B21A8]"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70 italic">Razón Social <span className="text-red-500">*</span></Label>
                        <Input
                            value={formData.legalName}
                            onChange={(e) => updateField("legalName", e.target.value)}
                            placeholder="NOMBRE LEGAL COMPLETO"
                            className="h-14 bg-white dark:bg-slate-800 border-slate-700 rounded-2xl text-xs font-black uppercase text-slate-800 dark:text-white focus:border-[#6B21A8]"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70 italic">Nombre Comercial</Label>
                        <Input
                            value={formData.commercialName}
                            onChange={(e) => updateField("commercialName", e.target.value)}
                            placeholder="MARCA O NOMBRE FANTASÍA"
                            className="h-14 bg-white dark:bg-slate-800 border-slate-700 rounded-2xl text-xs font-black uppercase text-slate-800 dark:text-white focus:border-[#6B21A8]"
                        />
                    </div>
                </div>
            </div>

            <div className="h-px bg-white dark:bg-slate-800 w-full" />

            <div className="space-y-8">
                <div>
                    <h4 className="text-sm font-black text-slate-800 dark:text-white uppercase italic tracking-widest flex items-center gap-2">
                        <Phone className="h-4 w-4 text-[#6B21A8]" /> Contacto Corporativo
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70 italic">Teléfono</Label>
                            <Input
                                value={formData.phone}
                                onChange={(e) => updateField("phone", e.target.value)}
                                className="h-14 bg-white dark:bg-slate-800 border-slate-700 rounded-2xl text-xs font-black text-slate-800 dark:text-white"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70 italic">Email Corporativo</Label>
                            <Input
                                value={formData.email}
                                onChange={(e) => updateField("email", e.target.value)}
                                className="h-14 bg-white dark:bg-slate-800 border-slate-700 rounded-2xl text-xs font-black text-slate-800 dark:text-white"
                            />
                        </div>
                    </div>
                </div>

                <div>
                    <h4 className="text-sm font-black text-slate-800 dark:text-white uppercase italic tracking-widest flex items-center gap-2">
                        <Camera className="h-4 w-4 text-[#6B21A8]" /> Domicilio Fiscal
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-6">
                        <div className="md:col-span-8 space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70 italic">Calle / Avenida</Label>
                            <Input
                                value={formData.address.street}
                                onChange={(e) => updateField("address.street", e.target.value)}
                                className="h-14 bg-white dark:bg-slate-800 border-slate-700 rounded-2xl text-xs font-black text-slate-800 dark:text-white"
                            />
                        </div>
                        <div className="md:col-span-4 space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70 italic">Número / Piso</Label>
                            <Input
                                value={formData.address.number}
                                onChange={(e) => updateField("address.number", e.target.value)}
                                className="h-14 bg-white dark:bg-slate-800 border-slate-700 rounded-2xl text-xs font-black text-slate-800 dark:text-white"
                            />
                        </div>
                        <div className="md:col-span-4 space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70 italic">Código Postal</Label>
                            <Input
                                value={formData.address.postalCode}
                                onChange={(e) => updateField("address.postalCode", e.target.value)}
                                className="h-14 bg-white dark:bg-slate-800 border-slate-700 rounded-2xl text-xs font-black text-slate-800 dark:text-white"
                            />
                        </div>
                        <div className="md:col-span-8 space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70 italic">Población / Localidad</Label>
                            <Input
                                value={formData.address.city}
                                onChange={(e) => updateField("address.city", e.target.value)}
                                className="h-14 bg-white dark:bg-slate-800 border-slate-700 rounded-2xl text-xs font-black text-slate-800 dark:text-white"
                            />
                        </div>
                        <div className="md:col-span-6 space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70 italic">Comunidad / Región</Label>
                            <Input
                                value={formData.address.region}
                                onChange={(e) => updateField("address.region", e.target.value)}
                                className="h-14 bg-white dark:bg-slate-800 border-slate-700 rounded-2xl text-xs font-black text-slate-800 dark:text-white"
                            />
                        </div>
                        <div className="md:col-span-6 space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70 italic">País</Label>
                            <Select value={formData.address.country} onValueChange={(v) => updateField("address.country", v)}>
                                <SelectTrigger className="h-14 bg-white dark:bg-slate-800 border-slate-700 rounded-2xl text-xs font-black uppercase text-slate-800 dark:text-white">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-white dark:bg-slate-800 border-slate-700 text-slate-800 dark:text-white">
                                    <SelectItem value="España">España</SelectItem>
                                    <SelectItem value="Portugal">Portugal</SelectItem>
                                    <SelectItem value="Francia">Francia</SelectItem>
                                    <SelectItem value="Andorra">Andorra</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function RRSIFStep({ formData, updateField }: { formData: any, updateField: (p: string, v: any) => void }) {
    const features = [
        { id: "reportingAuto", title: "Autogeneración de Informes", desc: "Informes financieros bi-semanales automáticos vía email", icon: Building2 },
        { id: "riskControl", title: "Control de Riesgos Activo", desc: "Alertas tempranas sobre liquidez y exposición bancaria", icon: Shield },
        { id: "securityAudit", title: "Auditoría de Seguridad", desc: "Registro detallado de acciones y cambios de configuración", icon: UserCheck },
        { id: "financeSync", title: "Sincronización Bancaria", desc: "Integración automática con pasarelas de pago y bancos", icon: Globe },
    ];

    return (
        <div className="space-y-8 pt-8">
            <div className="space-y-2">
                <h3 className="text-2xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">Protocolos RRSIF</h3>
                <p className="text-slate-500 dark:text-white/70 text-sm">Define el nivel de automatización y seguridad operativa para esta nueva entidad.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {features.map((feature) => (
                    <div
                        key={feature.id}
                        className={cn(
                            "p-6 rounded-3xl border transition-all duration-300 flex items-start justify-between gap-4",
                            formData.rrsif[feature.id as keyof typeof formData.rrsif]
                                ? "bg-[#6B21A8]/10 border-[#6B21A8]/30 shadow-lg shadow-sm dark:shadow-[#6B21A8]/5"
                                : "bg-white dark:bg-slate-800/50 border-slate-700/50"
                        )}
                    >
                        <div className="flex gap-4">
                            <div className={cn(
                                "h-12 w-12 rounded-2xl flex items-center justify-center shrink-0",
                                formData.rrsif[feature.id as keyof typeof formData.rrsif] ? "bg-[#6B21A8] text-white" : "bg-slate-700 text-slate-500"
                            )}>
                                <feature.icon className="h-6 w-6" />
                            </div>
                            <div className="space-y-1">
                                <h4 className="text-[11px] font-black text-slate-800 dark:text-white uppercase tracking-widest">{feature.title}</h4>
                                <p className="text-[10px] text-slate-500 font-medium leading-relaxed">{feature.desc}</p>
                            </div>
                        </div>
                        <Switch
                            checked={formData.rrsif[feature.id as keyof typeof formData.rrsif]}
                            onCheckedChange={(checked) => updateField(`rrsif.${feature.id}`, checked)}
                            className="bg-slate-700 data-[state=checked]:bg-[#6B21A8]"
                        />
                    </div>
                ))}
            </div>

            <div className="p-8 rounded-[3rem] bg-indigo-500/5 border border-indigo-500/10 flex items-center gap-6 mt-12">
                <div className="h-12 w-12 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                    <Info className="h-6 w-6" />
                </div>
                <p className="text-xs text-indigo-400/80 font-medium italic">
                    "La configuración RRSIF se puede re-calibrar en cualquier momento desde el panel de Seguridad Avanzada, pero los defaults seleccionados aquí optimizarán el flujo de onboarding inicial."
                </p>
            </div>
        </div>
    );
}

function RepresentativeStep({ formData, updateField }: { formData: any, updateField: (p: string, v: any) => void }) {
    return (
        <div className="space-y-12 py-8">
            <div className="space-y-2">
                <h3 className="text-2xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">Representante Legal</h3>
                <p className="text-slate-500 dark:text-white/70 text-sm">Ingresa los datos de la persona física con poderes para representar a la sociedad.</p>
            </div>

            <div className="bg-white dark:bg-slate-800/50 border border-slate-700/50 rounded-[3rem] p-8 md:p-12 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70 italic">Nombre y Apellidos</Label>
                        <Input
                            value={formData.representative.name}
                            onChange={(e) => updateField("representative.name", e.target.value)}
                            placeholder="COMPLETO SEGÚN DNI/NIE"
                            className="h-14 bg-white dark:bg-slate-900 border-slate-700 rounded-2xl text-xs font-black uppercase text-slate-800 dark:text-white shadow-xl"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70 italic">NIF / DNI del Representante</Label>
                        <Input
                            value={formData.representative.taxId}
                            onChange={(e) => updateField("representative.taxId", e.target.value)}
                            placeholder="EJ: 00000000X"
                            className="h-14 bg-white dark:bg-slate-900 border-slate-700 rounded-2xl text-xs font-black uppercase text-slate-800 dark:text-white shadow-xl"
                        />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/70 italic">Cargo en la Sociedad</Label>
                        <Input
                            value={formData.representative.position}
                            onChange={(e) => updateField("representative.position", e.target.value)}
                            placeholder="EJ: ADMINISTRADOR ÚNICO / CEO"
                            className="h-14 bg-white dark:bg-slate-900 border-slate-700 rounded-2xl text-xs font-black uppercase text-slate-800 dark:text-white shadow-xl"
                        />
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-4 bg-[#6B21A8]/5 p-6 rounded-2xl border border-[#6B21A8]/20">
                <Shield className="h-6 w-6 text-[#6B21A8] shrink-0" />
                <p className="text-[10px] text-slate-700 dark:text-white/60 font-medium leading-relaxed uppercase tracking-wider">
                    Lyntra OS tratará estos datos conforme a la legalidad vigente para la verificación de KYC y gestión de poderes institucionales.
                </p>
            </div>
        </div>
    );
}

function ConfirmStep({ formData, updateField }: { formData: any, updateField: (p: string, v: any) => void }) {
    return (
        <div className="space-y-12 py-8">
            <div className="space-y-2 text-center">
                <h3 className="text-4xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">Otorgar Representación</h3>
                <p className="text-slate-500 dark:text-white/70 text-sm italic">Protocolo de firma final y vinculación institucional.</p>
            </div>

            <div className="max-w-xl mx-auto space-y-6">
                <div className="p-8 rounded-[2.5rem] bg-white dark:bg-slate-800/80 border border-slate-700/50 space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-700 pb-4">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Empresa</span>
                        <span className="text-xs font-black text-slate-800 dark:text-white uppercase italic">{formData.legalName}</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-slate-700 pb-4">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">NIF Sociedad</span>
                        <span className="text-xs font-black text-slate-800 dark:text-white uppercase tracking-tighter">{formData.taxId}</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-slate-700 pb-4">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Representante</span>
                        <span className="text-xs font-black text-slate-800 dark:text-white uppercase italic">{formData.representative.name}</span>
                    </div>

                    <div className="pt-4 flex items-start gap-4">
                        <Switch
                            checked={formData.confirmed}
                            onCheckedChange={(v) => updateField("confirmed", v)}
                            className="bg-slate-700 data-[state=checked]:bg-[#6B21A8] mt-1"
                        />
                        <p className="text-[10px] text-slate-500 dark:text-white/70 font-bold uppercase tracking-widest leading-relaxed">
                            Confirmo que los datos proporcionados son veraces y otorgo poderes de gestión operativa a Lyntra OS para los módulos seleccionados.
                        </p>
                    </div>
                </div>

                {formData.confirmed && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-6 rounded-2xl bg-[#6B21A8]/10 border border-[#6B21A8]/20 flex items-center justify-center gap-3"
                    >
                        <Check className="h-5 w-5 text-[#6B21A8]" />
                        <span className="text-[11px] font-black text-slate-800 dark:text-white uppercase tracking-[0.2em] italic">Consentimiento Verificado</span>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
