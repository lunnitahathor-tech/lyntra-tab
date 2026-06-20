import { NextResponse } from 'next/server';
import type { ScenarioSimulatorData } from '@/lib/treasury/types';

/**
 * SIMULADOR DE ESCENARIOS - API REAL
 * Actualmente en estado de "Pendiente de Integración" con el motor de cálculo.
 */
export async function GET() {
  try {
    const data: ScenarioSimulatorData = {
      input: {
        revenue_change_pct: 0,
        expense_change_pct: 0,
        delay_days: 0,
      },
      output: {
        projected_cash_impact: 0,
        projected_liquidity: 0,
        risk_level: 'low',
        summary: 'Pendiente de integración con el motor de proyección 13W',
        currency: 'EUR',
      },
      last_updated: new Date().toISOString(),
    };
    return NextResponse.json(data);
  } catch (error) {
    console.error('[API SIMULATOR] GET Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    // El motor de cálculo real no está disponible todavía en el entorno actual.
    return NextResponse.json({ 
      success: false, 
      error: 'Cálculo no disponible: motor de simulación pendiente de sincronización con backoffice.' 
    }, { status: 501 });
  } catch (error) {
    return NextResponse.json({ error: 'Error procesando solicitud' }, { status: 400 });
  }
}
