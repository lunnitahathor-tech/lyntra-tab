import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function ConfigBanksCatalogPage() {
    return (
        <EnterprisePageTemplate
            title="Bancos (Catálogo)"
            description="Directorio maestro de entidades financieras, códigos BIC/SWIFT y configuraciones regionales."
            breadcrumb={["Configuración", "Maestro Global", "Bancos"]}
        >
            <div className="h-96 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 dark:text-white/20 uppercase font-black tracking-widest italic">
                Global Banking Directory
            </div>
        </EnterprisePageTemplate>
    );
}
