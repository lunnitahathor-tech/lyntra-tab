import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function FXExposurePage() {
    return (
        <EnterprisePageTemplate
            title="FX Exposición"
            description="Motor de cálculo de exposición a divisa extranjera y análisis de volatilidad cambiaria."
            breadcrumb={["Riesgos", "FX Exposición"]}
        >
            <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                Currency Volatility Monitor
            </div>
        </EnterprisePageTemplate>
    );
}
