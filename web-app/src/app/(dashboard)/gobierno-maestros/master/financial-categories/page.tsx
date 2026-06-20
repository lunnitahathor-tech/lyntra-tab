import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function ConfigCategoriesPage() {
    return (
        <EnterprisePageTemplate
            title="Categorías Financieras"
            description="Jerarquía de conceptos para la clasificación automática de movimientos y reporteo."
            breadcrumb={["Configuración", "Maestro Global", "Categorías"]}
        >
            <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                Financial Schema Definition
            </div>
        </EnterprisePageTemplate>
    );
}
