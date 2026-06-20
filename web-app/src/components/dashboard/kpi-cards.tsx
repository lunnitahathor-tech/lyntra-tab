"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface GlobalKPIsProps {
    kpis: {
        totalBalance: number;
        accountCount: number;
        lastUpdate: string | null;
    } | null;
}

export function GlobalKPIs({ kpis }: GlobalKPIsProps) {
    if (!kpis) return null;

    return (
        <div className="grid gap-4 md:grid-cols-3">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Saldo Total</CardTitle>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        className="h-4 w-4 text-muted-foreground"
                    >
                        <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                    </svg>
                </CardHeader>
                <CardContent>
                    <div className={`text-2xl font-bold ${kpis.totalBalance >= 0 ? "text-green-600" : "text-red-500"}`}>
                        {new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(kpis.totalBalance)}
                    </div>
                    <p className="text-xs text-muted-foreground">Posición global consolidada</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Nº de Cuentas</CardTitle>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        className="h-4 w-4 text-muted-foreground"
                    >
                        <rect width="20" height="14" x="2" y="5" rx="2" />
                        <path d="M2 10h20" />
                    </svg>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{kpis.accountCount}</div>
                    <p className="text-xs text-muted-foreground">Cuentas activas en el filtro actual</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Última Actualización</CardTitle>
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        className="h-4 w-4 text-muted-foreground"
                    >
                        <path d="M12 2v10" />
                        <path d="M18.4 6.6a9 9 0 1 1-12.77.04" />
                    </svg>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold text-sm"> {/* Adjust font size for date */}
                        {kpis.lastUpdate
                            ? format(new Date(kpis.lastUpdate), "dd MMM yyyy HH:mm", { locale: es })
                            : "Sin datos"}
                    </div>
                    <p className="text-xs text-muted-foreground">Fecha del movimiento más reciente</p>
                </CardContent>
            </Card>
        </div>
    );
}
