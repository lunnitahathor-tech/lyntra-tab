import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function ConfigPaymentMethodsPage() {
    return (
        <EnterprisePageTemplate
            title="Métodos de Pago"
            description="Configuración de vías de pago: Transferencias, Direct Debits, Confirming, Factoring."
            breadcrumb={["Configuración", "Maestro Global", "Métodos de Pago"]}
        >
            <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                Payment Rails Configuration
            </div>
        </EnterprisePageTemplate>
    );
}
