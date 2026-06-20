import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function ConfigSessionsPage() {
    return (
        <EnterprisePageTemplate
            title="Sesiones / Accesos"
            description="Control de sesiones activas, historial de conexiones y geolocalización de accesos."
            breadcrumb={["Configuración", "Seguridad", "Sesiones"]}
        >
            <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                Active Session Monitor
            </div>
        </EnterprisePageTemplate>
    );
}
