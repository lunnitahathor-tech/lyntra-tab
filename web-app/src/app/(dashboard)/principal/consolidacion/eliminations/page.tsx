import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function EliminationsPage() {
    return (
        <EnterprisePageTemplate
            title="Eliminaciones"
            description="Motor de ajuste para la eliminación de transacciones internas en la consolidación."
            breadcrumb={["Consolidación", "Eliminaciones"]}
        >
            <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                Auto-Elimination Protocol
            </div>
        </EnterprisePageTemplate>
    );
}
