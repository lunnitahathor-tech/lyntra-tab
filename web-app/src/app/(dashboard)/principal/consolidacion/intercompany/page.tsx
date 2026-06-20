import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function IntercompanyPage() {
    return (
        <EnterprisePageTemplate
            title="Saldos Intercompany"
            description="Control de préstamos cruzados, facturación interna y reconciliación intragrupo."
            breadcrumb={["Consolidación", "Intercompany"]}
        >
            <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                Cross-Entity Settlement
            </div>
        </EnterprisePageTemplate>
    );
}
