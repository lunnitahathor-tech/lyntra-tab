"use client";

import React, { useState, useRef, useCallback } from "react";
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
    Phone,
    Globe,
    Info,
    Loader2,
    MapPin,
    Mail,
    Briefcase,
    Sparkles,
    FileText,
    AlertCircle,
    Zap,
    CheckCircle,
    AlertTriangle,
    Edit3,
    ArrowRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useCompany } from "@/contexts/CompanyContext";
import { useAuth } from "@/contexts/AuthContext";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

interface CompanyWizardModalProps {
    onClose: () => void;
    onSuccess?: (companyData: any) => void;
    initialData?: any;
}

interface FormData {
    // Step 2: Identification
    logo_url: string;
    legalForm: string;
    cif: string;
    legalName: string;
    commercialName: string;
    // Step 2: Contact
    phone: string;
    email: string;
    // Step 2: Address
    addressStreet: string;
    addressPostalCode: string;
    addressCity: string;
    addressProvince: string;
    addressCountry: string;
    // Step 3: Automation
    automationIntercompany: boolean;
    automationReports: boolean;
    automationAlerts: boolean;
    automationBankSync: boolean;
    intercompany_markup: number;
    // Step 4: Representative
    repName: string;
    repNif: string;
    repPosition: string;
    repEmail: string;
    repPhone: string;
    repIsAdmin: boolean;
    // Step 5
    confirmed: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// STEPS DEFINITION
// ─────────────────────────────────────────────────────────────────────────────

const STEPS = [
    { id: "welcome", title: "Bienvenida", subtitle: "Contexto", icon: Sparkles },
    { id: "data", title: "Legales & Fiscales", subtitle: "Identidad", icon: Building2 },
    { id: "automation", title: "Automatización", subtitle: "Operativa", icon: Zap },
    { id: "representative", title: "Representante", subtitle: "Gobernanza", icon: UserCheck },
    { id: "review", title: "Revisión & Alta", subtitle: "Finalizar", icon: CheckCircle },
];

const LEGAL_FORMS = [
    { value: "SL", label: "Sociedad Limitada (S.L.)" },
    { value: "SA", label: "Sociedad Anónima (S.A.)" },
    { value: "SLP", label: "Sociedad Limitada Profesional" },
    { value: "AUT", label: "Autónomo / Profesional" },
    { value: "SC", label: "Sociedad Civil" },
    { value: "CB", label: "Comunidad de Bienes" },
    { value: "COOP", label: "Cooperativa" },
    { value: "FUND", label: "Fundación" },
];

const PROVINCES = [
    "Álava", "Albacete", "Alicante", "Almería", "Asturias", "Ávila",
    "Badajoz", "Barcelona", "Burgos", "Cáceres", "Cádiz", "Cantabria",
    "Castellón", "Ciudad Real", "Córdoba", "A Coruña", "Cuenca",
    "Girona", "Granada", "Guadalajara", "Guipúzcoa", "Huelva", "Huesca",
    "Islas Baleares", "Jaén", "León", "Lleida", "Lugo", "Madrid",
    "Málaga", "Murcia", "Navarra", "Ourense", "Palencia", "Las Palmas",
    "Pontevedra", "La Rioja", "Salamanca", "Santa Cruz de Tenerife",
    "Segovia", "Sevilla", "Soria", "Tarragona", "Teruel", "Toledo",
    "Valencia", "Valladolid", "Vizcaya", "Zamora", "Zaragoza",
    "Ceuta", "Melilla"
];

const COUNTRIES = ["España", "Portugal", "Francia", "Andorra", "Italia", "Alemania", "Reino Unido", "Otro"];

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────

export function CompanyWizardModal({ onClose, onSuccess, initialData }: CompanyWizardModalProps) {
    const { refreshCompanies } = useCompany();
    const { refreshAuth } = useAuth();
    const isEditMode = !!initialData;
    const [currentStep, setCurrentStep] = useState(isEditMode ? 1 : 0);
    const [isLoading, setIsLoading] = useState(false);
    const [isUploadingLogo, setIsUploadingLogo] = useState(false);

    const [formData, setFormData] = useState<FormData>({
        logo_url: initialData?.logo_url || initialData?.metadata?.logo_url || "",
        legalForm: initialData?.metadata?.legal_form || initialData?.legal_form || "",
        cif: initialData?.cif || initialData?.tax_id || "",
        legalName: initialData?.legal_name || initialData?.name || "",
        commercialName: initialData?.name || initialData?.metadata?.commercial_name || "",
        phone: initialData?.phone || initialData?.metadata?.phone || "",
        email: initialData?.email || initialData?.metadata?.email || "",
        addressStreet: initialData?.metadata?.address_street || initialData?.address_street || initialData?.address || "",
        addressPostalCode: initialData?.metadata?.address_postal_code || initialData?.address_postal_code || "",
        addressCity: initialData?.metadata?.address_city || initialData?.address_city || "",
        addressProvince: initialData?.metadata?.address_province || initialData?.address_province || "",
        addressCountry: initialData?.metadata?.address_country || initialData?.address_country || "España",
        automationIntercompany: initialData?.metadata?.automation_intercompany ?? true,
        automationReports: initialData?.metadata?.automation_reports ?? initialData?.automation_reports ?? true,
        automationAlerts: initialData?.metadata?.automation_alerts ?? initialData?.automation_alerts ?? true,
        automationBankSync: initialData?.metadata?.automation_bank_sync ?? initialData?.automation_bank_sync ?? true,
        intercompany_markup: initialData?.metadata?.intercompany_markup || 5,
        repName: initialData?.metadata?.rep_name || initialData?.rep_name || "",
        repNif: initialData?.metadata?.rep_nif || initialData?.rep_nif || "",
        repPosition: initialData?.metadata?.rep_position || initialData?.rep_position || "",
        repEmail: initialData?.metadata?.rep_email || initialData?.rep_email || "",
        repPhone: initialData?.metadata?.rep_phone || initialData?.rep_phone || "",
        repIsAdmin: initialData?.metadata?.rep_is_admin ?? initialData?.rep_is_admin ?? true,
        confirmed: false,
    });

    // ─── Field updater ───────────────────────────────────────────────────────
    const updateField = useCallback(<K extends keyof FormData>(key: K, value: FormData[K]) => {
        setFormData(prev => ({ ...prev, [key]: value }));
    }, []);

    // ─── Logo Upload via Server API ─────────────────────────────────────────
    const handleLogoUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Frontend validations
        const allowedTypes = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
        if (!allowedTypes.includes(file.type)) {
            toast.error("Formato no permitido. Solo se aceptan PNG, JPG, WEBP o SVG.");
            return;
        }
        if (file.size > 2 * 1024 * 1024) {
            toast.error("El archivo excede el límite de 2 MB.");
            return;
        }

        setIsUploadingLogo(true);
        try {
            const body = new globalThis.FormData();
            body.append("file", file);

            const res = await fetch("/api/upload/logo", { method: "POST", body });
            const result = await res.json();

            if (!result.success) throw new Error(result.error);

            updateField("logo_url", result.url);
            toast.success("Logo subido correctamente.");
        } catch (err: any) {
            console.error("Logo upload error:", err);
            toast.error("Error al subir el logo: " + (err.message || "Error desconocido"));
        } finally {
            setIsUploadingLogo(false);
        }
    }, [updateField]);

    // ─── Navigation Handlers ─────────────────────────────────────────────────
    const handleNext = useCallback(() => {
        // Validate Step 2 — only in create mode
        if (currentStep === 1 && !isEditMode) {
            if (!formData.cif.trim()) {
                toast.error("El CIF/NIF es obligatorio.");
                return;
            }
            if (!formData.legalName.trim()) {
                toast.error("La Razón Social es obligatoria.");
                return;
            }
            if (!formData.legalForm) {
                toast.error("Selecciona la Forma Jurídica.");
                return;
            }
        }
        if (currentStep < STEPS.length - 1) {
            setCurrentStep(prev => prev + 1);
        }
    }, [currentStep, formData, isEditMode]);

    const handleBack = useCallback(() => {
        if (currentStep > 0) setCurrentStep(prev => prev - 1);
    }, [currentStep]);

    // ─── Final Save (CREATE or UPDATE) ─────────────────────────────────────
    const handleCreateEntity = useCallback(async () => {
        // 1. Validations first (before loading starts)
        if (!formData.confirmed) {
            toast.error("Debes confirmar la declaración antes de continuar.");
            return;
        }

        if (!formData.legalName || !formData.cif) {
            toast.error("El nombre legal y el CIF son obligatorios.");
            return;
        }

        const isMockId = isEditMode && typeof initialData?.id === 'string' && initialData.id.startsWith('C-');

        setIsLoading(true);
        try {
            // CASE: Mock Entity (Simulate success directly)
            if (isMockId) {
                // Wait briefly for UX feel
                await new Promise(resolve => setTimeout(resolve, 800));
                
                const mockResult = {
                    ...initialData,
                    name: formData.commercialName || formData.legalName,
                    legal_name: formData.legalName,
                    tax_id: formData.cif,
                    logo_url: formData.logo_url || null,
                    metadata: {
                        ...(initialData.metadata || {}),
                        intercompany_markup: formData.intercompany_markup
                    }
                };
                
                toast.success(`Entidad (Mock) "${formData.legalName}" actualizada correctamente.`);
                if (onSuccess) onSuccess(mockResult);
                onClose();
                return;
            }

            // CASE: Real Entity (API Call)
            const payload = {
                name: formData.commercialName || formData.legalName,
                legal_name: formData.legalName,
                tax_id: formData.cif,
                cif: formData.cif,
                logo_url: formData.logo_url || null,
                metadata: {
                    legal_form: formData.legalForm,
                    phone: formData.phone,
                    email: formData.email,
                    address_street: formData.addressStreet,
                    address_postal_code: formData.addressPostalCode,
                    address_city: formData.addressCity,
                    address_province: formData.addressProvince,
                    address_country: formData.addressCountry,
                    intercompany_markup: formData.intercompany_markup,
                    automation_intercompany: formData.automationIntercompany,
                    automation_reports: formData.automationReports,
                    automation_alerts: formData.automationAlerts,
                    automation_bank_sync: formData.automationBankSync,
                    rep_name: formData.repName,
                    rep_nif: formData.repNif,
                    rep_position: formData.repPosition,
                    rep_email: formData.repEmail,
                    rep_phone: formData.repPhone,
                    rep_is_admin: formData.repIsAdmin
                }
            };

            const url = isEditMode
                ? `/api/masters/companies/${initialData.id}`
                : "/api/masters/companies";
            const method = isEditMode ? "PATCH" : "POST";

            const response = await fetch(url, {
                method,
                headers: { 
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload),
            });

            if (response.status === 403) {
                throw new Error("No tienes permisos de administrador para realizar esta operación (Forbidden).");
            }

            const result = await response.json();

            if (result.success) {
                toast.success(
                    isEditMode
                        ? `Entidad "${formData.legalName}" actualizada con éxito.`
                        : `Entidad "${formData.legalName}" creada con éxito.`
                );

                // Re-sync global state
                try {
                    await Promise.allSettled([
                        refreshAuth?.(),
                        refreshCompanies?.()
                    ]);
                } catch (e) {
                    console.error("Context refresh failed", e);
                }

                if (onSuccess) onSuccess(result.data);
                onClose();
            } else {
                throw new Error(result.message || result.error || "Error al guardar la entidad.");
            }
        } catch (err: any) {
            console.error("Save entity error:", err);
            toast.error(err.message || "Error inesperado al guardar la entidad.");
        } finally {
            setIsLoading(false);
        }
    }, [formData, onClose, onSuccess, isEditMode, initialData, refreshAuth, refreshCompanies]);

    // ─── Render ──────────────────────────────────────────────────────────────
    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-white dark:bg-black/80 backdrop-blur-md">
            <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 12 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="relative w-full max-w-6xl h-[92vh] bg-white dark:bg-slate-900 border border-white/[0.06] rounded-[2.5rem] shadow-2xl shadow-violet-900/20 flex flex-col overflow-hidden"
            >
                {/* ━━━ MAIN BODY ━━━ */}
                <div className="flex-1 flex overflow-hidden">

                    {/* ── SIDEBAR ── */}
                    <aside className="hidden md:flex w-[240px] flex-col bg-white dark:bg-slate-950/60 border-r border-white/[0.04] p-8">
                        {/* Brand */}
                        <div className="mb-10">
                            <h2 className="text-xl font-black text-slate-800 dark:text-white italic tracking-tight uppercase leading-none">
                                Lyntra <span className="text-violet-500">OS</span>
                            </h2>
                            <p className="text-[9px] text-slate-500 dark:text-white/20 font-bold uppercase tracking-[0.25em] mt-1.5">
                                {isEditMode ? "Editar Entidad" : "Alta de Entidad"}
                            </p>
                        </div>

                        {/* Steps Nav */}
                        <nav className="flex-1 flex flex-col gap-2">
                            {STEPS.map((step, idx) => {
                                const isActive = idx === currentStep;
                                const isDone = idx < currentStep;
                                return (
                                    <button
                                        key={step.id}
                                        onClick={() => isDone && setCurrentStep(idx)}
                                        disabled={!isDone && !isActive}
                                        className={cn(
                                            "group flex items-center gap-3 text-left transition-all duration-300 rounded-xl px-3 py-2.5",
                                            isActive && "bg-violet-600/10 border border-violet-500/10",
                                            isDone && "cursor-pointer hover:bg-white/[0.03]",
                                            !isDone && !isActive && "opacity-30 cursor-default"
                                        )}
                                    >
                                        <div
                                            className={cn(
                                                "h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border transition-all duration-500",
                                                isActive
                                                    ? "bg-violet-600 border-violet-500 shadow-lg shadow-violet-600/20"
                                                    : isDone
                                                        ? "bg-violet-600/20 border-violet-500/30"
                                                        : "bg-transparent border-slate-300 dark:border-white/10"
                                            )}
                                        >
                                            {isDone ? (
                                                <Check className="h-3.5 w-3.5 text-violet-300" />
                                            ) : (
                                                <step.icon className={cn("h-3.5 w-3.5", isActive ? "text-white" : "text-slate-500 dark:text-white/30")} />
                                            )}
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <span className={cn(
                                                "text-[10px] font-bold uppercase tracking-wide truncate",
                                                isActive ? "text-white" : isDone ? "text-slate-700 dark:text-white/60" : "text-white/25"
                                            )}>
                                                {step.title}
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </nav>

                        {/* Sidebar footer */}
                        <div className="mt-auto pt-6 border-t border-white/[0.04] space-y-4">
                            <div className="space-y-1">
                                <p className="text-[10px] font-bold text-slate-500 dark:text-white/40 uppercase tracking-widest">Tiempo estimado</p>
                                <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest">~ 2 minutos</p>
                            </div>
                            <div className="p-3 rounded-xl bg-violet-600/5 border border-violet-500/10">
                                <p className="text-[9px] text-violet-400 font-bold uppercase leading-relaxed tracking-wider">
                                    Podrás editar todo después desde Gobierno & Maestros
                                </p>
                            </div>
                        </div>
                    </aside>

                    {/* ── CONTENT AREA ── */}
                    <main className="flex-1 flex flex-col min-w-0">
                        {/* Top bar */}
                        <div className="flex items-center justify-between px-8 py-5 border-b border-white/[0.04]">
                            <div className="md:hidden">
                                <span className="text-[9px] font-black text-slate-500 dark:text-white/20 uppercase tracking-[0.3em]">
                                    Paso {currentStep + 1}/{STEPS.length}
                                </span>
                                <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase italic tracking-tight">
                                    {STEPS[currentStep].title}
                                </h3>
                            </div>
                            <div className="hidden md:block">
                                {/* Progress bar */}
                                <div className="flex items-center gap-2">
                                    <span className="text-[9px] font-bold text-slate-500 dark:text-white/20 uppercase tracking-widest">Progreso</span>
                                    <div className="h-1.5 w-40 bg-white/[0.05] rounded-full overflow-hidden">
                                        <motion.div
                                            className="h-full bg-gradient-to-r from-violet-600 to-violet-400 rounded-full"
                                            animate={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
                                            transition={{ duration: 0.5, ease: "easeOut" }}
                                        />
                                    </div>
                                    <span className="text-[9px] font-black text-violet-400 tabular-nums">
                                        {Math.round(((currentStep + 1) / STEPS.length) * 100)}%
                                    </span>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="h-9 w-9 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] flex items-center justify-center text-slate-500 dark:text-white/40 hover:text-white transition-all"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Step content (scrollable) */}
                        <div className="flex-1 overflow-y-auto px-8 md:px-12 py-10 scroll-smooth" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(139,92,246,0.2) transparent" }}>
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentStep}
                                    initial={{ opacity: 0, x: 30 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -30 }}
                                    transition={{ duration: 0.25, ease: "easeOut" }}
                                    className="max-w-3xl mx-auto"
                                >
                                    {currentStep === 0 && <StepWelcome isEditMode={isEditMode} />}
                                    {currentStep === 1 && (
                                        <StepData
                                            formData={formData}
                                            updateField={updateField}
                                            onLogoUpload={handleLogoUpload}
                                            isUploadingLogo={isUploadingLogo}
                                        />
                                    )}
                                    {currentStep === 2 && <StepAutomation formData={formData} updateField={updateField} />}
                                    {currentStep === 3 && <StepRepresentative formData={formData} updateField={updateField} />}
                                    {currentStep === 4 && <StepReview formData={formData} updateField={updateField} onEditStep={setCurrentStep} isEditMode={isEditMode} />}
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </main>
                </div>

                {/* ━━━ FOOTER ━━━ */}
                <footer className="h-16 bg-white dark:bg-slate-950/60 border-t border-white/[0.04] flex items-center justify-between px-8 md:px-12 shrink-0">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={onClose}
                            className="text-[10px] font-bold uppercase tracking-widest text-white/25 hover:text-white/60 transition-colors"
                        >
                            Cancelar
                        </button>
                        <div className="h-4 w-px bg-white/10 hidden md:block" />
                        <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest hidden md:block">
                            Paso {currentStep + 1} de {STEPS.length}
                        </span>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        {currentStep > 0 && (
                            <button
                                onClick={handleBack}
                                className="h-10 px-5 rounded-lg border border-white/10 bg-transparent text-white/50 hover:text-white hover:border-white/20 text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2"
                            >
                                <ChevronLeft className="h-3 w-3" /> Anterior
                            </button>
                        )}
                        {currentStep < STEPS.length - 1 ? (
                            <button
                                onClick={handleNext}
                                className="h-10 px-8 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-violet-600/20 transition-all flex items-center gap-2"
                            >
                                Siguiente <ChevronRight className="h-3 w-3" />
                            </button>
                        ) : (
                            <button
                                onClick={handleCreateEntity}
                                disabled={isLoading || !formData.confirmed}
                                className={cn(
                                    "h-10 px-10 rounded-lg text-white text-[10px] font-bold uppercase tracking-widest shadow-lg transition-all flex items-center gap-2",
                                    formData.confirmed
                                        ? "bg-violet-600 hover:bg-violet-500 shadow-violet-600/20"
                                        : "bg-white/5 text-white/20 cursor-not-allowed shadow-none"
                                )}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="h-3 w-3 animate-spin" /> Guardando...
                                    </>
                                ) : (
                                    <>
                                        <Check className="h-3 w-3" /> {isEditMode ? "Guardar Cambios" : "Crear Entidad"}
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </footer>
            </motion.div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// SHARED UI ATOMS
// ─────────────────────────────────────────────────────────────────────────────

function SectionTitle({ icon: Icon, children }: { icon: React.ElementType; children: React.ReactNode }) {
    return (
        <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2.5 mb-5">
            <Icon className="h-4 w-4 text-violet-500" />
            {children}
        </h4>
    );
}

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
    return (
        <label className="block text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-white/40 mb-2">
            {children}{required && <span className="text-red-400 ml-1 font-bold">*</span>}
        </label>
    );
}

function InputField({
    value, onChange, placeholder, type = "text", required
}: {
    value: string; onChange: (v: string) => void; placeholder?: string; type?: string; required?: boolean;
}) {
    return (
        <input
            type={type}
            value={value}
            onChange={e => onChange(e.target.value)}
            placeholder={placeholder}
            required={required}
            className="w-full h-13 px-5 bg-white/[0.04] border border-white/[0.06] rounded-2xl text-[11px] font-bold text-white placeholder:text-slate-400 dark:placeholder:text-white/15 focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.06] transition-all uppercase tracking-wider"
        />
    );
}

function SelectField({
    value, onChange, options, placeholder
}: {
    value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; placeholder?: string;
}) {
    return (
        <select
            value={value}
            onChange={e => onChange(e.target.value)}
            className="w-full h-13 px-5 bg-white/[0.04] border border-white/[0.06] rounded-2xl text-[11px] font-bold text-slate-800 dark:text-white focus:outline-none focus:border-violet-500/40 focus:bg-white/[0.06] transition-all uppercase tracking-wider appearance-none cursor-pointer"
            style={{ backgroundImage: "url(\"data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='rgba(255,255,255,0.3)' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e\")", backgroundRepeat: "no-repeat", backgroundPosition: "right 16px center", backgroundSize: "14px" }}
        >
            {placeholder && <option value="" disabled>{placeholder}</option>}
            {options.map(opt => (
                <option key={opt.value} value={opt.value} className="bg-white dark:bg-slate-900">{opt.label}</option>
            ))}
        </select>
    );
}

function ToggleSwitch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={() => onChange(!checked)}
            className={cn(
                "relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 shrink-0",
                checked ? "bg-violet-600" : "bg-slate-200 dark:bg-white/10"
            )}
        >
            <span className={cn(
                "inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300",
                checked ? "translate-x-6" : "translate-x-1"
            )} />
        </button>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP 1: WELCOME
// ─────────────────────────────────────────────────────────────────────────────

function StepWelcome({ isEditMode }: { isEditMode?: boolean }) {
    return (
        <div className="flex flex-col items-center pt-4 pb-4">
            {/* Header */}
            <div className="w-full mb-10">
                <h2 className="text-3xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter leading-none mb-3">
                    {isEditMode ? "Editar Entidad" : "Nueva Entidad"}
                </h2>
                <p className="text-sm text-white/40 leading-relaxed max-w-xl">
                    Configura la sociedad en 5 pasos: datos legales, automatización inicial, representación y validación final.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 w-full">
                {/* Left: Info */}
                <div className="space-y-8">
                    <div className="space-y-4">
                        <FieldLabel>¿Qué vas a necesitar?</FieldLabel>
                        <div className="grid grid-cols-1 gap-2">
                            {[
                                "CIF/NIF de la sociedad",
                                "Razón social y forma jurídica",
                                "Dirección fiscal completa",
                                "Datos del representante legal"
                            ].map(item => (
                                <div key={item} className="flex items-center gap-3 py-1">
                                    <div className="h-1.5 w-1.5 rounded-full bg-violet-500" />
                                    <span className="text-[11px] font-bold text-white/60 uppercase tracking-widest">{item}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-4">
                        <FieldLabel>Podrás configurar después</FieldLabel>
                        <div className="flex flex-wrap gap-2">
                            {["Cuentas Bancarias", "Gestión de Usuarios", "Permisos", "Integraciones ERP"].map(tag => (
                                <span key={tag} className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[9px] font-bold text-white/40 uppercase tracking-widest">
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right: Modules summary */}
                <div className="space-y-3">
                    {[
                        { title: "Legal y Fiscal", desc: "Identificación corporativa y domicilio", icon: Building2 },
                        { title: "Automatización Inicial", desc: "Operativa intercompany y reportes", icon: Zap },
                        { title: "Gobernanza", desc: "Vinculación de representantes legales", icon: UserCheck }
                    ].map(mod => (
                        <div key={mod.title} className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.05] flex items-center gap-4 group hover:bg-white/[0.05] transition-all">
                            <div className="h-10 w-10 rounded-xl bg-violet-600/10 border border-violet-500/10 flex items-center justify-center">
                                <mod.icon className="h-4 w-4 text-violet-400" />
                            </div>
                            <div>
                                <h4 className="text-[10px] font-bold text-white uppercase tracking-widest">{mod.title}</h4>
                                <p className="text-[10px] text-white/20 font-medium mt-0.5">{mod.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP 2: COMPANY DATA
// ─────────────────────────────────────────────────────────────────────────────

function StepData({
    formData,
    updateField,
    onLogoUpload,
    isUploadingLogo,
}: {
    formData: FormData;
    updateField: <K extends keyof FormData>(k: K, v: FormData[K]) => void;
    onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    isUploadingLogo: boolean;
}) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    return (
        <div className="space-y-12">
            {/* ── Identidad Legal ── */}
            <div>
                <SectionTitle icon={Building2}>Identidad Legal</SectionTitle>
                <div className="flex flex-col md:flex-row items-start gap-8">
                    <div className="flex flex-col items-center shrink-0">
                        <div
                            onClick={() => !isUploadingLogo && fileInputRef.current?.click()}
                            className={cn(
                                "relative h-28 w-28 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden",
                                isUploadingLogo ? "border-violet-500/40 bg-violet-500/5" : formData.logo_url ? "border-transparent" : "border-white/10 hover:border-violet-500/30 bg-white/[0.02]"
                            )}
                        >
                            {isUploadingLogo ? (
                                <Loader2 className="h-5 w-5 text-violet-500 animate-spin" />
                            ) : formData.logo_url ? (
                                <img src={formData.logo_url} alt="Logo" className="absolute inset-0 w-full h-full object-cover rounded-2xl p-1" />
                            ) : (
                                <div className="text-center p-2">
                                    <Upload className="h-5 w-5 text-white/20 mx-auto mb-1" />
                                    <span className="text-[7px] font-bold text-white/40 uppercase tracking-widest">Logo (Opc)</span>
                                </div>
                            )}
                            <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={onLogoUpload} disabled={isUploadingLogo} />
                        </div>
                    </div>

                    <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <FieldLabel required>Forma Jurídica</FieldLabel>
                            <SelectField value={formData.legalForm} onChange={v => updateField("legalForm", v)} options={LEGAL_FORMS} placeholder="Seleccionar..." />
                        </div>
                        <div>
                            <FieldLabel required>CIF / NIF</FieldLabel>
                            <InputField value={formData.cif} onChange={v => updateField("cif", v)} placeholder="B12345678" />
                        </div>
                        <div className="md:col-span-2">
                            <FieldLabel required>Razón Social</FieldLabel>
                            <InputField value={formData.legalName} onChange={v => updateField("legalName", v)} placeholder="Nombre legal completo" />
                        </div>
                        <div className="md:col-span-2">
                            <FieldLabel>Nombre Comercial (Opcional)</FieldLabel>
                            <InputField value={formData.commercialName} onChange={v => updateField("commercialName", v)} placeholder="Marca corporativa" />
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Contacto Corporativo ── */}
            <div>
                <SectionTitle icon={Phone}>Contacto Corporativo</SectionTitle>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <FieldLabel>Teléfono</FieldLabel>
                        <InputField value={formData.phone} onChange={v => updateField("phone", v)} placeholder="+34 600 000 000" type="tel" />
                    </div>
                    <div>
                        <FieldLabel>Email Corporativo</FieldLabel>
                        <InputField value={formData.email} onChange={v => updateField("email", v)} placeholder="hq@empresa.com" type="email" />
                    </div>
                </div>
            </div>

            {/* ── Domicilio Fiscal ── */}
            <div>
                <SectionTitle icon={MapPin}>Domicilio Fiscal</SectionTitle>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-9">
                        <FieldLabel>Calle / Número</FieldLabel>
                        <InputField value={formData.addressStreet} onChange={v => updateField("addressStreet", v)} placeholder="Calle Principal, 123" />
                    </div>
                    <div className="md:col-span-3">
                        <FieldLabel>Código Postal</FieldLabel>
                        <InputField value={formData.addressPostalCode} onChange={v => updateField("addressPostalCode", v)} placeholder="28001" />
                    </div>
                    <div className="md:col-span-5">
                        <FieldLabel>Población</FieldLabel>
                        <InputField value={formData.addressCity} onChange={v => updateField("addressCity", v)} placeholder="Madrid" />
                    </div>
                    <div className="md:col-span-4">
                        <FieldLabel>Provincia</FieldLabel>
                        <SelectField value={formData.addressProvince} onChange={v => updateField("addressProvince", v)} options={PROVINCES.map(p => ({ value: p, label: p }))} placeholder="Seleccionar..." />
                    </div>
                    <div className="md:col-span-3">
                        <FieldLabel>País</FieldLabel>
                        <SelectField value={formData.addressCountry} onChange={v => updateField("addressCountry", v)} options={COUNTRIES.map(c => ({ value: c, label: c }))} />
                    </div>
                </div>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP 3: INITIAL AUTOMATION
// ─────────────────────────────────────────────────────────────────────────────

function StepAutomation({
    formData,
    updateField,
}: {
    formData: FormData;
    updateField: <K extends keyof FormData>(k: K, v: FormData[K]) => void;
}) {
    const toggles: { key: keyof FormData; title: string; desc: string; icon: React.ElementType }[] = [
        {
            key: "automationReports",
            title: "Generar informes automáticos",
            desc: "Reportes financieros semanales enviados al equipo directivo.",
            icon: FileText,
        },
        {
            key: "automationAlerts",
            title: "Activar alertas de riesgo básicas",
            desc: "Notificaciones sobre liquidez y umbrales de morosidad.",
            icon: AlertCircle,
        },
        {
            key: "automationBankSync",
            title: "Preparar sincronización bancaria",
            desc: "Habilita la conexión con pasarelas y entidades financieras.",
            icon: Globe,
        },
    ];

    return (
        <div className="space-y-8 pt-4">
            <div className="space-y-1">
                <h3 className="text-2xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">
                    Configuración Operativa Inicial
                </h3>
                <p className="text-sm text-white/25 leading-relaxed">
                    Define las decisiones operativas básicas para esta sociedad.
                </p>
            </div>

            <div className="space-y-4">
                {/* Intercompany Section */}
                <div className={cn(
                    "p-6 rounded-2xl border transition-all duration-300",
                    formData.automationIntercompany 
                        ? "bg-violet-600/[0.04] border-violet-500/20" 
                        : "bg-white/[0.02] border-white/5"
                )}>
                    <div className="flex items-center justify-between gap-4 mb-6">
                        <div className="flex items-center gap-3">
                            <div className={cn(
                                "h-10 w-10 rounded-xl flex items-center justify-center transition-colors",
                                formData.automationIntercompany ? "bg-violet-600 text-white" : "bg-white/5 text-white/20"
                            )}>
                                <Zap className="h-5 w-5" />
                            </div>
                            <div>
                                <h4 className="text-[11px] font-bold text-white uppercase tracking-widest">Operativa Intercompany</h4>
                                <p className="text-[10px] text-white/20 font-medium">Habilitar préstamos y operaciones con otras empresas del grupo</p>
                            </div>
                        </div>
                        <ToggleSwitch
                            checked={formData.automationIntercompany}
                            onChange={v => updateField("automationIntercompany", v)}
                        />
                    </div>
                    
                    {formData.automationIntercompany && (
                        <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            className="pt-6 border-t border-white/5 space-y-4"
                        >
                            <div className="flex items-center justify-between">
                                <FieldLabel>Markup Intercompany (%)</FieldLabel>
                                <span className="text-lg font-black text-violet-400">{formData.intercompany_markup}%</span>
                            </div>
                            <div className="flex items-center gap-6">
                                <input 
                                    type="range" 
                                    min="0" max="25" step="0.5" 
                                    value={formData.intercompany_markup} 
                                    onChange={(e) => updateField("intercompany_markup", parseFloat(e.target.value))}
                                    className="flex-1 h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-violet-500"
                                />
                                <div className="w-16">
                                    <input 
                                        type="number"
                                        value={formData.intercompany_markup}
                                        onChange={(e) => updateField("intercompany_markup", parseFloat(e.target.value) || 0)}
                                        className="w-full h-8 bg-white/5 border border-white/10 rounded-lg text-[11px] font-bold text-center text-white focus:outline-none focus:border-violet-500/40"
                                    />
                                </div>
                            </div>
                        </motion.div>
                    )}
                </div>

                {toggles.map(t => (
                    <div
                        key={t.key}
                        className={cn(
                            "p-5 rounded-2xl border flex items-center justify-between gap-5 transition-all duration-300",
                            formData[t.key]
                                ? "bg-violet-600/[0.04] border-violet-500/20"
                                : "bg-white/[0.02] border-white/5"
                        )}
                    >
                        <div className="flex gap-4 items-center">
                            <div className={cn(
                                "h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-300",
                                formData[t.key] ? "bg-violet-600 text-white" : "bg-white/5 text-white/20"
                            )}>
                                <t.icon className="h-4 w-4" />
                            </div>
                            <div>
                                <h4 className="text-[11px] font-bold text-white uppercase tracking-widest">{t.title}</h4>
                                <p className="text-[10px] text-white/20 font-medium">{t.desc}</p>
                            </div>
                        </div>
                        <ToggleSwitch
                            checked={formData[t.key] as boolean}
                            onChange={v => updateField(t.key, v as any)}
                        />
                    </div>
                ))}
            </div>

            <button className="text-[10px] font-bold text-violet-500 uppercase tracking-widest hover:text-violet-400 transition-colors flex items-center gap-2 px-1">
                Ver configuración operativa avanzada <ArrowRight className="h-3 w-3" />
            </button>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP 4: LEGAL REPRESENTATIVE
// ─────────────────────────────────────────────────────────────────────────────

function StepRepresentative({
    formData,
    updateField,
}: {
    formData: FormData;
    updateField: <K extends keyof FormData>(k: K, v: FormData[K]) => void;
}) {
    return (
        <div className="space-y-8 pt-4">
            <div className="space-y-1">
                <h3 className="text-2xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">
                    Representante Legal
                </h3>
                <p className="text-sm text-white/25 leading-relaxed">
                    Persona física con poderes para representar legalmente a la sociedad.
                </p>
            </div>

            <div className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                        <div className="flex items-center justify-between p-4 rounded-xl bg-violet-600/5 border border-violet-500/10 mb-2">
                            <div>
                                <h4 className="text-[10px] font-bold text-white uppercase tracking-widest">Administrador Principal</h4>
                                <p className="text-[9px] text-white/30 font-medium">Vincular representante como usuario administrador principal en Lyntra OS</p>
                            </div>
                            <ToggleSwitch checked={formData.repIsAdmin} onChange={v => updateField("repIsAdmin", v)} />
                        </div>
                    </div>
                    <div>
                        <FieldLabel required>Nombre y Apellidos</FieldLabel>
                        <InputField value={formData.repName} onChange={v => updateField("repName", v)} placeholder="Nombre completo" />
                    </div>
                    <div>
                        <FieldLabel required>NIF / DNI / NIE</FieldLabel>
                        <InputField value={formData.repNif} onChange={v => updateField("repNif", v)} placeholder="Documento identidad" />
                    </div>
                    <div className="md:col-span-2">
                        <FieldLabel required>Cargo en la Sociedad</FieldLabel>
                        <InputField value={formData.repPosition} onChange={v => updateField("repPosition", v)} placeholder="Admin Único / CEO / Apoderado" />
                    </div>
                </div>

                <div className="h-px bg-white/5" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <FieldLabel>Email de Contacto</FieldLabel>
                        <InputField value={formData.repEmail} onChange={v => updateField("repEmail", v)} placeholder="email@representante.com" type="email" />
                    </div>
                    <div>
                        <FieldLabel>Teléfono Directo</FieldLabel>
                        <InputField value={formData.repPhone} onChange={v => updateField("repPhone", v)} placeholder="+34 000 000 000" type="tel" />
                    </div>
                </div>
            </div>

            <div className="flex items-start gap-4 p-5 rounded-xl bg-violet-600/[0.04] border border-violet-500/10">
                <Shield className="h-4 w-4 text-violet-400 shrink-0 mt-0.5" />
                <p className="text-[10px] text-white/30 font-medium leading-relaxed uppercase tracking-widest">
                    Lyntra OS tratará estos datos conforme a la legalidad vigente para verificación y gestión de poderes. Estos datos podrán editarse más tarde.
                </p>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP 5: REVIEW & CREATE
// ─────────────────────────────────────────────────────────────────────────────

function StepReview({
    formData,
    updateField,
    onEditStep,
    isEditMode
}: {
    formData: FormData;
    updateField: <K extends keyof FormData>(k: K, v: FormData[K]) => void;
    onEditStep: (step: number) => void;
    isEditMode?: boolean;
}) {
    const sections = [
        {
            title: "Identidad & Fiscal",
            icon: Building2,
            step: 1,
            items: [
                { label: "Razón Social", value: formData.legalName },
                { label: "CIF / NIF", value: formData.cif },
                { label: "Forma Jurídica", value: LEGAL_FORMS.find(l => l.value === formData.legalForm)?.label || "No definido" }
            ]
        },
        {
            title: "Contacto & Domicilio",
            icon: MapPin,
            step: 1,
            items: [
                { label: "Email", value: formData.email || "—" },
                { label: "Dirección", value: `${formData.addressStreet}, ${formData.addressCity}` }
            ]
        },
        {
            title: "Configuración Inicial",
            icon: Zap,
            step: 2,
            items: [
                { label: "Intercompany", value: formData.automationIntercompany ? `SÍ (${formData.intercompany_markup}%)` : "NO" },
                { label: "Reportes Auto", value: formData.automationReports ? "SÍ" : "NO" },
                { label: "Sinc. Bancaria", value: formData.automationBankSync ? "SÍ" : "NO" }
            ]
        },
        {
            title: "Representación",
            icon: UserCheck,
            step: 3,
            items: [
                { label: "Representante", value: formData.repName || "—" },
                { label: "Cargo", value: formData.repPosition || "—" }
            ]
        }
    ];

    return (
        <div className="space-y-8 pt-4 pb-4">
            <div className="space-y-1">
                <h3 className="text-2xl font-black text-slate-800 dark:text-white uppercase italic tracking-tighter">
                    Revisión y Creación
                </h3>
                <p className="text-sm text-white/25 leading-relaxed">
                    Control final antes de dar de alta la entidad en el ecosistema Lyntra.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sections.map(section => (
                    <div key={section.title} className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <section.icon className="h-3.5 w-3.5 text-violet-500" />
                                <h4 className="text-[10px] font-bold text-white uppercase tracking-widest">{section.title}</h4>
                            </div>
                            <button 
                                onClick={() => onEditStep(section.step)}
                                className="h-7 w-7 rounded-lg bg-white/5 flex items-center justify-center hover:bg-violet-600/20 hover:text-violet-400 transition-all text-white/30"
                            >
                                <Edit3 className="h-3.5 w-3.5" />
                            </button>
                        </div>
                        <div className="space-y-2">
                            {section.items.map(item => (
                                <div key={item.label} className="flex justify-between items-center text-[10px] uppercase tracking-wide">
                                    <span className="text-white/20 font-bold">{item.label}</span>
                                    <span className={cn(
                                        "font-bold truncate max-w-[60%]",
                                        item.value === "No definido" || item.value === "—" ? "text-red-400" : "text-white/70"
                                    )}>
                                        {item.value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Checklist */}
            <div className="p-6 rounded-2xl bg-violet-600/[0.03] border border-violet-500/10 space-y-4">
                <h4 className="text-[10px] font-bold text-violet-400 uppercase tracking-widest">Validación de Calidad</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-3">
                    {[
                        { label: "CIF/NIF Identificado", ok: !!formData.cif },
                        { label: "Razón Social Definida", ok: !!formData.legalName },
                        { label: "Representante Asignado", ok: !!formData.repName },
                        { label: "Contacto Verificado", ok: !!formData.email }
                    ].map(check => (
                        <div key={check.label} className="flex items-center gap-3">
                            <div className={cn(
                                "h-4 w-4 rounded-full flex items-center justify-center",
                                check.ok ? "bg-emerald-500/20 text-emerald-500" : "bg-red-500/20 text-red-500"
                            )}>
                                {check.ok ? <Check className="h-2.5 w-2.5" /> : <X className="h-2.5 w-2.5" />}
                            </div>
                            <span className={cn("text-[10px] font-bold uppercase tracking-widest", check.ok ? "text-white/60" : "text-white/20")}>
                                {check.label}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Final Confirmation */}
            <div className="p-5 rounded-2xl border bg-white/[0.03] border-white/5">
                <div className="flex items-start gap-4">
                    <ToggleSwitch checked={formData.confirmed} onChange={v => updateField("confirmed", v)} />
                    <div className="space-y-1">
                        <p className="text-[10px] text-white/50 font-bold uppercase tracking-widest leading-relaxed">
                            Confirmo la veracidad de los datos y autorizo el alta.
                        </p>
                        <p className="text-[9px] text-white/20 font-medium">
                            Al crearla podrás completar bancos, usuarios e integraciones desde Gobierno & Maestros.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
