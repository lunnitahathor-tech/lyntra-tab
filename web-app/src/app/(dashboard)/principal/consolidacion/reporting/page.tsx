import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function ConsolidatedReportingPage() {
    return (
        <EnterprisePageTemplate
            title="Reporte Consolidado"
            description="Motor de generación de informes para la dirección y accionistas a nivel grupo."
            breadcrumb={["Consolidación", "Reporting"]}
        >
            <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                Executive Reporting Hub
            </div>
        </EnterprisePageTemplate>
    );
}
