import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function ConfigCatalogsPage() {
    return (
        <EnterprisePageTemplate
            title="Catálogos Globales"
            description="Definición de maestros transversales: centros de coste, unidades de negocio y tipos de gasto."
            breadcrumb={["Configuración", "Maestro Global", "Catálogos"]}
        >
            <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                Global Taxonomy Engine
            </div>
        </EnterprisePageTemplate>
    );
}
