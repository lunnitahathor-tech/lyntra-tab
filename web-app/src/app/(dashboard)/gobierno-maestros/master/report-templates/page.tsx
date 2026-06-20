import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function ConfigReportTemplatesPage() {
    return (
        <EnterprisePageTemplate
            title="Plantillas de Reportes"
            description="Administración de formatos de salida (PDF, Excel, JSON) para informes corporativos."
            breadcrumb={["Configuración", "Maestro Global", "Plantillas"]}
        >
            <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                Document Generation Engine
            </div>
        </EnterprisePageTemplate>
    );
}
