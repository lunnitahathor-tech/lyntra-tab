import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function ConfigCurrenciesPage() {
    return (
        <EnterprisePageTemplate
            title="Divisas"
            description="Administración de monedas activas en el sistema y configuración de precisión decimal."
            breadcrumb={["Configuración", "Maestro Global", "Divisas"]}
        >
            <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                Multi-Currency Matrix
            </div>
        </EnterprisePageTemplate>
    );
}
