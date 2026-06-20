import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function CompanyDashboardPage() {
    return (
        <EnterprisePageTemplate
            title="Dashboard de Empresa"
            description="Métricas operativas y financieras detalladas por entidad individual."
            breadcrumb={["Dashboard", "Empresa"]}
        >
            <div className="space-y-6">
                <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest">
                    Telemetry Engine Ready
                </div>
            </div>
        </EnterprisePageTemplate>
    );
}
