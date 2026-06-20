"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
    SearchCode,
    Search,
    Filter,
    Zap,
    Database,
    Calendar,
    Tags,
    ChevronDown,
    Activity,
    Sparkles,
    ShieldCheck,
    Cpu
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

import { T } from "@/shared/components/v2/tokens";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

function FilterBox({ label, icon: Icon, value }: { label: string, icon: any, value: string }) {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>{label}</label>
            <div style={{
                height: 44, borderRadius: 12, background: "var(--bg-surface2)", 
                border: "0.5px solid var(--border-normal)", padding: "0 14px",
                display: "flex", alignItems: "center", justifyContent: "space-between",
                cursor: "pointer"
            }} className="filter-hover">
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Icon size={14} style={{ color: "var(--text-muted)" }} />
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 9, fontWeight: 700, color: "var(--foreground)", textTransform: "uppercase" }}>{value}</span>
                </div>
                <ChevronDown size={14} style={{ color: "var(--text-muted)" }} />
            </div>
        </div>
    );
}

export default function BusquedaAvanzadaDocumental() {
    return (
        <EnterprisePageTemplate
            title="BÚSQUEDA AVANZADA"
            description="Motor neural de descubrimiento sobre metadatos y contenido OCR indexado."
            breadcrumb={[{ label: "DOCUMENTAL", href: "/operativa/documental" }, "BÚSQUEDA"]}
            headerActions={
                <button style={{
                    height: 48, padding: "0 24px", borderRadius: 14, background: T.violet, color: "white", 
                    fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 700, textTransform: "uppercase", 
                    letterSpacing: "0.08em", display: "flex", alignItems: "center", gap: 12, cursor: "pointer", 
                    border: "none", boxShadow: `0 8px 24px color-mix(in srgb, var(--violet) 25%, transparent)`
                }}>
                    <Zap size={18} /> Iniciar Búsqueda IA
                </button>
            }
        >
            <div style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: 24 }}>
                {/* FILTERS SIDEPANEL */}
                <div style={{
                    background: "var(--color-card-bg)", border: "0.5px solid var(--border-normal)",
                    borderRadius: 24, padding: 32, display: "flex", flexDirection: "column", gap: 24,
                    boxShadow: "var(--card-shadow)"
                }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        <h4 style={{ fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 900, textTransform: "uppercase", color: "var(--foreground)", letterSpacing: "0.1em" }}>Filtros de Escaneo</h4>
                        <div style={{ width: 40, height: 3, background: T.violet, marginTop: 8 }} />
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                            <label style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.1em" }}>Texto o Metadato</label>
                            <div style={{ position: "relative" }}>
                                <Search size={14} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
                                <input 
                                    placeholder="QUERY DE CONTENIDO..." 
                                    style={{
                                        height: 48, width: "100%", borderRadius: 12, background: "var(--bg-surface2)", 
                                        border: "0.5px solid var(--border-normal)",
                                        paddingLeft: 42, fontSize: 10, fontFamily: "var(--font-mono)", textTransform: "uppercase", 
                                        letterSpacing: "0.08em", outline: "none", color: "var(--foreground)"
                                    }}
                                />
                            </div>
                        </div>

                        <FilterBox label="Tipo Documental" icon={Tags} value="Todos los tipos" />
                        <FilterBox label="Origen (Storage)" icon={Database} value="Global Scan" />
                        <FilterBox label="Rango Temporal" icon={Calendar} value="Histórico Completo" />
                        <FilterBox label="Estado GRC" icon={ShieldCheck} value="Cualquier Estado" />
                        
                        <button style={{
                            height: 52, width: "100%", borderRadius: 16, background: "var(--foreground)",
                            color: "var(--background)", fontFamily: "var(--font-mono)", fontSize: 10, fontWeight: 900,
                            textTransform: "uppercase", letterSpacing: "0.12em", cursor: "pointer", border: "none"
                        }}>Ejecutar Query</button>
                    </div>
                </div>

                {/* RESULTS AREA */}
                <div style={{
                    borderRadius: 24, border: "2.5px dashed var(--border-normal)",
                    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                    padding: 80, textAlign: "center", gap: 24, background: "var(--bg-surface1)"
                }}>
                     <div style={{ position: "relative" }}>
                          <div style={{ width: 80, height: 80, borderRadius: 20, background: "var(--bg-surface2)", border: "0.5px solid var(--border-normal)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)" }}>
                              <Cpu size={32} />
                          </div>
                          <motion.div 
                               animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.3, 0.1] }}
                               transition={{ duration: 3, repeat: Infinity }}
                               style={{ position: "absolute", inset: -20, background: T.violet, borderRadius: "50%", filter: "blur(40px)", zIndex: -1 }}
                          />
                     </div>
                     <div style={{ maxWidth: 400 }}>
                         <h3 style={{ fontFamily: "var(--font-mono)", fontSize: 12, fontWeight: 900, textTransform: "uppercase", color: "var(--foreground)", letterSpacing: "0.1em" }}>Discovery Engine Listo</h3>
                         <p style={{ fontFamily: "var(--font-mono)", fontSize: 9, color: "var(--text-muted)", marginTop: 10, lineHeight: 1.6, textTransform: "uppercase" }}>
                             Introduce parámetros de búsqueda para iniciar el escaneo paralelo sobre los conectores cloud y el repositorio local.
                         </p>
                     </div>
                     <div style={{ display: "flex", gap: 12 }}>
                         <span className="badge-v2">Búsqueda Exacta</span>
                         <span className="badge-v2">Fuzzy Matching</span>
                         <span className="badge-v2">OCR Full-Text</span>
                     </div>
                </div>
            </div>

            <style>{`
                .filter-hover:hover { border-color: var(--violet) !important; background: var(--bg-surface1) !important; }
                .badge-v2 {
                    padding: 5px 12px; borderRadius: 6px; background: var(--bg-surface2); 
                    border: 0.5px solid var(--border-normal); color: var(--text-muted);
                    font-family: var(--font-mono); fontSize: 8px; text-transform: uppercase;
                    letter-spacing: 0.08em; font-weight: 700;
                }
            `}</style>
        </EnterprisePageTemplate>
    );
}
