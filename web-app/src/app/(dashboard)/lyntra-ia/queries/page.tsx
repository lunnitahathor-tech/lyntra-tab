import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { IntelligenceTerminal } from "./_components/IntelligenceTerminal";
import { LocalTrainingTerminal } from "./_components/LocalTrainingTerminal";

export default function AIQueriesPage() {
    return (
        <EnterprisePageTemplate
            title="Inteligencia & Consultas IA"
            description="Lyntra Brain: Orquestación neuronal sobre la liquidez del holding y motores de riesgo."
            breadcrumb={["AI Assistant", "Brain Terminal"]}
        >
            <div className="space-y-12 pb-20">
                <IntelligenceTerminal />
                <LocalTrainingTerminal />
            </div>
        </EnterprisePageTemplate>
    );
}
