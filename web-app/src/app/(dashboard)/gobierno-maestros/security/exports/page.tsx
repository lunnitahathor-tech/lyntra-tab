import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function ConfigExportsPage() {
    return (
        <EnterprisePageTemplate
            title="Exportaciones"
            description="Registro y tracking de todas las descargas de datos sensibles realizadas desde el sistema."
            breadcrumb={["Configuración", "Seguridad", "Exportaciones"]}
        >
            <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                Data Exfiltration Guard
            </div>
        </EnterprisePageTemplate>
    );
}
