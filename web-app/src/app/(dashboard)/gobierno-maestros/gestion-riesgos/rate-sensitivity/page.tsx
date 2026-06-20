import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function RateSensitivityPage() {
    return (
        <EnterprisePageTemplate
            title="Sensibilidad de Tipos"
            description="Impacto de variaciones en los tipos de interés (IRS) sobre la carga financiera global."
            breadcrumb={["Riesgos", "Sensibilidad Tipos"]}
        >
            <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                Interest Rate Shock Simulator
            </div>
        </EnterprisePageTemplate>
    );
}
