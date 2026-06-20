"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    FileText, UploadCloud, FolderLock, Trash2, Edit2, Download,
    ArrowLeft, AlertTriangle, Loader2, Building2, CheckCircle2, Lock, Plus
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createClient } from "@/utils/supabase/client";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

import { DocumentService } from "@/lib/treasury/services/document.service";
import { StorageConnectorService } from "@/lib/treasury/services/storage-connector.service";
import { useDocuments } from "@/hooks/use-documents";
import { DocumentRecord, DocumentStatus, ExternalStorageProvider } from "@/lib/treasury/contracts/documents";

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────

interface Company {
    id: string;
    name: string;
    logo_url?: string | null;
    cif?: string | null;
    is_active?: boolean | null;
}

interface CorporateDocumentVaultProps {
    companies: Company[];
}

const FIXED_CATEGORIES = [
    { id: "incorporation_deed", label: "Escritura de Constitución", desc: "Copia notarial y registro mercantil." },
    { id: "tax_id_certificate", label: "Certificado CIF", desc: "Identificación fiscal vigente." },
    { id: "power_of_attorney", label: "Poderes Notariales", desc: "Asignación de representantes corporativos." },
    { id: "liability_insurance", label: "Seguro de Responsabilidad Civil (RC)", desc: "Póliza general activa." },
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

async function resolveVaultContext(companyId: string) {
    const supabase = createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        throw new Error("No session found");
    }

    const { data: appUser, error: appUserError } = await supabase
        .from("eth_users")
        .select("id, tenant_id")
        .eq("supabase_user_id", user.id)
        .maybeSingle();

    if (appUserError) {
        throw new Error(appUserError.message);
    }

    const tenantId = (appUser as any)?.tenant_id || user.app_metadata?.tenant_id;
    if (!tenantId) {
        throw new Error("No tenant context found for document vault.");
    }

    const { data: locations, error: locationsError } = await supabase
        .from("external_storage_locations")
        .select("id, connection_id, company_id, is_default")
        .or(`company_id.eq.${companyId},company_id.is.null`)
        .order("is_default", { ascending: false });

    if (locationsError) {
        throw new Error(locationsError.message);
    }

    const connectionIds = Array.from(
        new Set((locations || []).map((location: any) => location.connection_id).filter(Boolean))
    );

    if (connectionIds.length === 0) {
        throw new Error("No active storage locations are configured for this company.");
    }

    const { data: connections, error: connectionsError } = await supabase
        .from("external_storage_connections")
        .select("id, provider, is_active")
        .in("id", connectionIds);

    if (connectionsError) {
        throw new Error(connectionsError.message);
    }

    const activeConnectionIds = new Set(
        (connections || [])
            .filter((connection: any) => connection.provider === "LOCAL_SUPABASE" && connection.is_active)
            .map((connection: any) => connection.id)
    );

    const location = (locations || []).find((candidate: any) => activeConnectionIds.has(candidate.connection_id));
    if (!location) {
        throw new Error("No default LOCAL_SUPABASE storage location is configured for this company.");
    }

    return {
        actorId: user.id,
        tenantId,
        locationId: location.id as string,
    };
}

// ─────────────────────────────────────────────────────────────────────────────
// VAULT LEVEL 2 (SLOTS PER COMPANY)
// ─────────────────────────────────────────────────────────────────────────────

function CompanyVault({ company, onBack }: { company: Company; onBack: () => void }) {
    const { documents, loading, refresh } = useDocuments(company.id);
    const [uploadingCategory, setUploadingCategory] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [selectedCategoryForUpload, setSelectedCategoryForUpload] = useState<string | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<DocumentRecord | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const triggerFileInput = (categoryId: string) => {
        setSelectedCategoryForUpload(categoryId);
        if (fileInputRef.current) {
            fileInputRef.current.value = ""; // Reset input
            fileInputRef.current.click();
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !selectedCategoryForUpload) return;

        if (file.type !== "application/pdf") {
            return toast.error("Por favor, sube únicamente archivos en formato PDF.");
        }
        if (file.size > MAX_FILE_SIZE) {
            return toast.error("El archivo supera el límite máximo de 10 MB.");
        }

        const prevDoc = documents.find((d) => d.document_type_id === selectedCategoryForUpload);

        setUploadingCategory(selectedCategoryForUpload);
        try {
            // 1. Upload logic (Physical)
            const uploadResult = await StorageConnectorService.uploadFile(file, company.id);

            // 2. Metadata logic (Logical)
            const vaultContext = await resolveVaultContext(company.id);

            if (prevDoc) {
                // Upgrade Version
                await DocumentService.addVersion(prevDoc.id, {
                    external_provider: 'LOCAL_SUPABASE',
                    external_file_ref: uploadResult.external_file_ref,
                    mime_type: file.type,
                    location_id: vaultContext.locationId,
                    size_bytes: file.size,
                    change_notes: `Actualización de ${selectedCategoryForUpload}`,
                    created_by: vaultContext.actorId
                });
            } else {
                // Create New Document
                await DocumentService.createDocument({
                    tenant_id: vaultContext.tenantId,
                    company_id: company.id,
                    title: file.name,
                    document_type_id: selectedCategoryForUpload,
                    owner_id: vaultContext.actorId,
                    version: {
                        external_file_ref: uploadResult.external_file_ref,
                        location_id: vaultContext.locationId,
                        mime_type: 'application/pdf',
                        file_extension: 'pdf',
                        size_bytes: file.size,
                        created_by: vaultContext.actorId
                    }
                });
            }

            toast.success("Documento resguardado en la bóveda con éxito.");
            refresh();
        } catch (err: any) {
            console.error(err);
            toast.error(err.message || "Fallo en la carga del documento.");
        } finally {
            setUploadingCategory(null);
            setSelectedCategoryForUpload(null);
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        try {
            const vaultContext = await resolveVaultContext(company.id);
            await DocumentService.archiveDocument(deleteTarget.id, vaultContext.actorId, 'Archivado desde la bóveda corporativa.');
            
            toast.success("Documento archivado de la bóveda.");
            setDeleteTarget(null);
            refresh();
        } catch (err: any) {
            toast.error(err.message || "No se pudo archivar el documento.");
        } finally {
            setIsDeleting(false);
        }
    };

    // Derived slots
    const staticSlots = FIXED_CATEGORIES.map((cat) => ({
        ...cat,
        doc: documents.find((d) => d.document_type_id === cat.id && d.status !== 'ARCHIVED'),
    }));

    const otherDocs = documents.filter(
        (d) => !FIXED_CATEGORIES.find((c) => c.id === d.document_type_id) && d.status !== 'ARCHIVED'
    );

    return (
        <div className="h-full flex flex-col relative w-full">
            <input type="file" ref={fileInputRef} className="hidden" accept="application/pdf" onChange={handleFileChange} />

            {/* HEADER */}
            <div className="flex items-center gap-4 mb-6 border-b border-white/[0.04] pb-5 shrink-0">
                <Button variant="ghost" size="icon" onClick={onBack} className="h-10 w-10 shrink-0 rounded-xl hover:bg-white/[0.06] text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white transition-colors">
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <Lock className="h-5 w-5 text-violet-400 shrink-0" />
                        Bóveda de {company.name}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-white/70 font-medium">Repositorio encriptado de expedientes legales</p>
                </div>
            </div>

            {/* CONTENT */}
            <div className="flex-1 overflow-y-auto pr-2 space-y-8" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(139,92,246,0.2) transparent" }}>
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 className="h-8 w-8 text-violet-500 animate-spin mb-4" />
                        <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">Desencriptando Bóveda...</span>
                    </div>
                ) : (
                    <>
                        {/* ── MANDATORY SLOTS ── */}
                        <div className="space-y-4">
                            <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Documentación Corporativa Obligatoria</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {staticSlots.map((slot) => (
                                    <div key={slot.id} className="p-5 rounded-2xl bg-white dark:bg-slate-800/30 border border-slate-700/50 flex flex-col">
                                        <div className="flex-1 mb-4">
                                            <div className="flex items-center justify-between mb-1">
                                                <h4 className="text-sm font-bold text-slate-800 dark:text-white">{slot.label}</h4>
                                                {slot.doc && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                                            </div>
                                            <p className="text-xs text-slate-500">{slot.desc}</p>
                                        </div>

                                        {slot.doc ? (
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 shrink-0 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                                                        <FileText className="h-5 w-5 text-red-500" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-xs font-semibold text-slate-800 dark:text-white truncate" title={slot.doc.title}>
                                                            {slot.doc.title}
                                                        </p>
                                                        <p className="text-[10px] text-slate-500">{new Date(slot.doc.updated_at).toLocaleDateString()}</p>
                                                    </div>
                                                    <div className="flex items-center gap-1 shrink-0">
                                                        <Button variant="ghost" size="icon" onClick={() => {
                                                            const ver = (slot.doc as any).current_version;
                                                            if (ver) window.open(ver.url || '#', '_blank');
                                                        }} className="h-8 w-8 text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white hover:bg-white/[0.06]">
                                                            <Download className="h-4 w-4" />
                                                        </Button>
                                                        <Button variant="ghost" size="icon" onClick={() => triggerFileInput(slot.id)} disabled={uploadingCategory === slot.id} className="h-8 w-8 text-violet-400/80 hover:text-violet-400 hover:bg-violet-400/10">
                                                            <Edit2 className="h-4 w-4" />
                                                        </Button>
                                                        <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(slot.doc!)} className="h-8 w-8 text-rose-500/60 hover:text-rose-400 hover:bg-rose-500/10">
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                        ) : (
                                            <button
                                                onClick={() => triggerFileInput(slot.id)}
                                                disabled={uploadingCategory === slot.id}
                                                className="w-full flex items-center justify-center gap-2 py-4 rounded-xl border-2 border-dashed border-slate-700/60 hover:border-violet-500/50 hover:bg-violet-500/[0.02] text-slate-400 hover:text-violet-400 text-xs font-bold uppercase tracking-wider transition-all disabled:opacity-50"
                                            >
                                                {uploadingCategory === slot.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
                                                {uploadingCategory === slot.id ? "Subiendo..." : "Subir PDF"}
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* ── ADDITIONAL SLOTS (OTROS) ── */}
                        <div className="space-y-4 pt-6 border-t border-white/[0.04]">
                            <div className="flex items-center justify-between">
                                <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Expedientes Diversos</h3>
                                <Button onClick={() => triggerFileInput(`other_${Date.now()}`)} disabled={!!uploadingCategory} className="h-8 px-4 bg-white/[0.05] hover:bg-violet-600 border border-slate-200 dark:border-white/5 text-xs text-white uppercase tracking-wider font-bold rounded-lg transition-colors">
                                    <Plus className="h-3.5 w-3.5 mr-2" /> Añadir Archivo
                                </Button>
                            </div>

                            {otherDocs.length === 0 ? (
                                <div className="py-12 flex flex-col items-center justify-center text-center border border-dashed border-white/[0.05] rounded-2xl bg-white/[0.01]">
                                    <div className="h-14 w-14 rounded-xl mb-3 bg-white/[0.03] border border-white/[0.06] flex items-center justify-center">
                                        <FolderLock className="h-6 w-6 text-slate-600" />
                                    </div>
                                    <p className="text-sm font-semibold text-slate-800 dark:text-white">Sin archivos adicionales</p>
                                    <p className="text-xs text-slate-500 mt-1">Usa el botón superior para adjuntar otros PDFs al expediente de {company.name}.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {otherDocs.map((doc) => (
                                        <div key={doc.id} className="p-4 rounded-2xl bg-white dark:bg-slate-800/30 border border-slate-700/50 flex flex-col gap-3">
                                            <div className="flex items-start gap-3">
                                                <div className="h-10 w-10 shrink-0 rounded-lg bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                                                    <FileText className="h-5 w-5 text-red-500" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-semibold text-slate-800 dark:text-white truncate" title={doc.title || "Doc Adicional"}>
                                                        {doc.title || "Doc_Adicional.pdf"}
                                                    </p>
                                                    <p className="text-[10px] text-slate-500 mt-0.5">{new Date(doc.created_at).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                            <div className="mt-auto flex items-center gap-2 pt-2 border-t border-white/[0.04]">
                                                <Button variant="ghost" size="sm" onClick={() => {
                                                    const ver = (doc as any).current_version;
                                                    if (ver) window.open(ver.url || '#', '_blank');
                                                }} className="flex-1 h-8 bg-white/[0.03] hover:bg-violet-500/20 text-slate-300 hover:text-violet-400 text-xs">
                                                    <Download className="h-3.5 w-3.5 mr-1.5" /> Descargar
                                                </Button>
                                                <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(doc)} className="h-8 w-8 shrink-0 text-rose-500/60 hover:text-rose-400 hover:bg-rose-500/10">
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>

            {/* DELETE ALERT MODAL */}
            <AnimatePresence>
                {deleteTarget && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-white dark:bg-black/80 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="w-full max-w-md bg-white dark:bg-slate-900 border border-red-900/30 rounded-3xl shadow-2xl p-8"
                        >
                            <div className="flex justify-center mb-6">
                                <div className="h-16 w-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                                    <AlertTriangle className="h-8 w-8 text-rose-500" />
                                </div>
                            </div>
                            <h3 className="text-center text-xl font-bold text-slate-800 dark:text-white mb-2">Purgar Documento</h3>
                             <p className="text-center text-sm text-slate-500 dark:text-white/70 mb-6">
                                 ¿Estás seguro de que deseas archivar el archivo <span className="font-semibold text-slate-800 dark:text-white">{deleteTarget.title}</span>? El documento dejará de ser visible en la bóveda activa.
                             </p>
                            <div className="flex items-center gap-3">
                                <Button variant="outline" onClick={() => setDeleteTarget(null)} disabled={isDeleting} className="flex-1 h-12 bg-transparent border-white/[0.08] text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white rounded-xl">Cancelar</Button>
                                <Button variant="destructive" onClick={handleDelete} disabled={isDeleting} className="flex-1 h-12 bg-rose-600 hover:bg-rose-500 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-rose-900/30">
                                    {isDeleting ? <><Loader2 className="h-4 w-4 animate-spin" /> Purgando...</> : <><Trash2 className="h-4 w-4" /> Eliminar</>}
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT (LEVEL 1: DIRECTORY)
// ─────────────────────────────────────────────────────────────────────────────

export function CorporateDocumentVault({ companies }: CorporateDocumentVaultProps) {
    const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);

    const activeCompany = useMemo(
        () => companies.find((c) => c.id === selectedCompanyId),
        [companies, selectedCompanyId]
    );

    return (
        <div className="h-[calc(100vh-280px)] xl:h-[calc(100vh-250px)] w-full relative">
            <AnimatePresence mode="wait">
                {activeCompany ? (
                    <motion.div
                        key="vault"
                        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}
                        className="absolute inset-0 w-full h-full"
                    >
                        <CompanyVault company={activeCompany} onBack={() => setSelectedCompanyId(null)} />
                    </motion.div>
                ) : (
                    <motion.div
                        key="directory"
                        initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.2 }}
                        className="absolute inset-0 w-full h-full flex flex-col"
                    >
                        <div className="flex items-center justify-between mb-6 shrink-0">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                    <FolderLock className="h-6 w-6 text-violet-500" /> Directorio de Bóvedas Corporativas
                                </h2>
                                <p className="text-xs font-semibold text-slate-500 mt-1 uppercase tracking-wider">
                                    {companies.length} Entidades Protegidas Mapeadas
                                </p>
                            </div>
                        </div>

                        {companies.length === 0 ? (
                            <div className="flex-1 flex items-center justify-center flex-col text-center border border-white/[0.04] rounded-2xl bg-white/[0.01]">
                                <Building2 className="h-12 w-12 text-slate-700 mb-4" />
                                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">Ninguna Entidad Registrada</h3>
                                <p className="text-sm text-slate-500 mt-1 max-w-sm">Registra o activa corporaciones en la pestaña General para visualizar sus bóvedas documentales respectivas.</p>
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-white/[0.06] overflow-hidden flex flex-col bg-white dark:bg-slate-950/50 backdrop-blur-xl">
                                {/* Header Row */}
                                <div className="grid grid-cols-[1fr_80px_140px] px-6 py-4 border-b border-white/[0.06] bg-slate-50 dark:bg-white/[0.02]">
                                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Razones Sociales Mapeadas</span>
                                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 text-center">NIF/CIF</span>
                                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 text-right">Acceso</span>
                                </div>
                                <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: "thin", scrollbarColor: "rgba(139,92,246,0.2) transparent" }}>
                                    {companies.map((company, index) => {
                                        const initial = (company.name || "?").charAt(0).toUpperCase();
                                        return (
                                            <div key={company.id} className={cn("grid grid-cols-[1fr_80px_140px] items-center px-6 py-4 hover:bg-white/[0.03] transition-colors group", index < companies.length - 1 && "border-b border-white/[0.03]")}>
                                                <div className="flex items-center gap-4 min-w-0 pr-4">
                                                    <div className="h-10 w-10 shrink-0 rounded-[10px] bg-white dark:bg-slate-800 border border-slate-700/50 flex items-center justify-center overflow-hidden">
                                                        {company.logo_url ? (
                                                            <img src={company.logo_url} alt={company.name} className="h-full w-full object-cover" />
                                                        ) : (
                                                            <span className="text-xs font-bold text-slate-500 dark:text-white/70">{initial}</span>
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <h4 className="text-sm font-bold text-slate-800 dark:text-white truncate">{company.name}</h4>
                                                        <span className={cn("inline-flex items-center mt-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase", company.is_active ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400")}>
                                                            {company.is_active ? "Operativa" : "Inactiva"}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="text-xs font-semibold text-slate-500 dark:text-white/70 text-center">
                                                    {company.cif || "—"}
                                                </div>
                                                <div className="flex justify-end pl-4">
                                                    <Button onClick={() => setSelectedCompanyId(company.id)} className="h-8 md:h-9 bg-white text-black hover:bg-violet-600 hover:text-white font-bold text-xs rounded-lg transition-all px-4 shadow-lg shadow-white/5 opacity-80 group-hover:opacity-100 min-w-[120px]">
                                                        Abrir Bóveda
                                                    </Button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
