"use client";

import React, { useState } from "react";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { GlobalDashboardContainer } from "./components/GlobalDashboardContainer";
import { GeneralDashboard } from "./views/GeneralDashboard";
import { CashFlowDashboard } from "./views/CashFlowDashboard";
import { BalancesDashboard } from "./views/BalancesDashboard";
import { CollectionsDashboard } from "./views/CollectionsDashboard";
import { ExpensesDashboard } from "./views/ExpensesDashboard";
import { BudgetDashboard } from "./views/BudgetDashboard";
import { OperatingResultDashboard } from "./views/OperatingResultDashboard";

import { GlobalHeaderMetrics } from "./components/GlobalHeaderMetrics";

export default function GlobalDashboardPage() {
    const [activeTab, setActiveTab] = useState("general");
    const [dateRange, setDateRange] = useState({ from: "2026-02-15", to: "2026-03-17" }); // Placeholder real state

    const renderDashboard = () => {
        const commonProps = { dateRange };
        switch (activeTab) {
            case "general": return <GeneralDashboard {...commonProps} />;
            case "flujo_caja": return <CashFlowDashboard {...commonProps} />;
            case "saldos": return <BalancesDashboard {...commonProps} />;
            case "cobros": return <CollectionsDashboard {...commonProps} />;
            case "gastos": return <ExpensesDashboard {...commonProps} />;
            case "presupuestos": return <BudgetDashboard {...commonProps} />;
            case "resultado_operativo": return <OperatingResultDashboard {...commonProps} />;
            default: return <GeneralDashboard {...commonProps} />;
        }
    };

    const tabLabels: Record<string, string> = {
        general: "Visión General",
        flujo_caja: "Flujo de Caja",
        saldos: "Saldos Bancarios",
        cobros: "Análisis de Cobros",
        gastos: "Gestión de Gastos",
        presupuestos: "Control Presupuestario",
        resultado_operativo: "Resultado Operativo"
    };

    return (
        <EnterprisePageTemplate
            title={`Dashboard Global: ${tabLabels[activeTab]}`}
            description="Consola ejecutiva consolidada de todo el holding empresarial."
            breadcrumb={["Dashboard", "Global", tabLabels[activeTab]]}
            headerMetrics={<GlobalHeaderMetrics tab={activeTab} dateRange={dateRange} />}
        >
            <div>
                <GlobalDashboardContainer 
                    activeTab={activeTab} 
                    onTabChange={setActiveTab}
                    dateRange={dateRange}
                    onDateRangeChange={setDateRange}
                >
                    {renderDashboard()}
                </GlobalDashboardContainer>
            </div>
        </EnterprisePageTemplate>
    );
}
