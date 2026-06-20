import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function ConfigCompaniesPage() {
    return (
        <EnterprisePageTemplate
            title="Empresas (Master)"
            description="Creación y administración de las entidades legales que componen el grupo."
            breadcrumb={["Configuración", "Maestro Global", "Empresas"]}
        >
            <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                Legal Entity Repository
            </div>
        </EnterprisePageTemplate>
    );
}
