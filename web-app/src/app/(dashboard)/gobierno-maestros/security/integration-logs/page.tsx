import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function ConfigIntegrationLogsPage() {
    return (
        <EnterprisePageTemplate
            title="Logs de Integraciones"
            description="Seguimiento técnico y funcional de las llamadas API y procesos de sincronización externa."
            breadcrumb={["Configuración", "Seguridad", "Logs"]}
        >
            <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                Integration Telemetry Log
            </div>
        </EnterprisePageTemplate>
    );
}
