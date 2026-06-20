import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function BankConcentrationPage() {
    return (
        <EnterprisePageTemplate
            title="Concentración Bancaria"
            description="Puntuación de riesgo de contrapartida y análisis de distribución de saldos por entidad."
            breadcrumb={["Riesgos", "Concentración Bancaria"]}
        >
            <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                Counterparty Risk Scorer
            </div>
        </EnterprisePageTemplate>
    );
}
