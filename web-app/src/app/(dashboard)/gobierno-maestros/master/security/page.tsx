import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function ConfigSecurityMasterPage() {
    return (
        <EnterprisePageTemplate
            title="Roles / Niveles / Permisos"
            description="Configuración de la jerarquía de seguridad 1-9 y políticas de acceso a módulos."
            breadcrumb={["Configuración", "Maestro Global", "Seguridad"]}
        >
            <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                Hierarchical Security Matrix
            </div>
        </EnterprisePageTemplate>
    );
}
