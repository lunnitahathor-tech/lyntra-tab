import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function ConfigExchangeRatesPage() {
    return (
        <EnterprisePageTemplate
            title="Tipos de Cambio"
            description="Histórico de paridades y configuración de feeds automáticos (ECB, Bloomberg, Reuters)."
            breadcrumb={["Configuración", "Maestro Global", "Tipos de Cambio"]}
        >
            <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                FX Rate Stream Active
            </div>
        </EnterprisePageTemplate>
    );
}
