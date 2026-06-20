import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function ConfigAuditPage() {
    return (
        <EnterprisePageTemplate
            title="Auditoría de Cambios"
            description="Registro inmutable de acciones críticas, modificaciones de datos y accesos al sistema."
            breadcrumb={["Configuración", "Seguridad & Auditoría", "Auditoría"]}
        >
            <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                Immutable Audit Trail
            </div>
        </EnterprisePageTemplate>
    );
}
