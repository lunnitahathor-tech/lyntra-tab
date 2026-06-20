import { NextResponse } from 'next/server';
import { ForecastEngine, ForecastItem, StressParameters } from '@/lib/treasury-engine/forecast-engine';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const params: StressParameters = {
            collectionDelayDays: body.collectionDelayDays || 0,
            paymentAccelerationDays: body.paymentAccelerationDays || 0,
            interestRateShiftBps: body.interestRateShiftBps || 0,
            salesScenario: body.salesScenario || 'BASE'
        };

        // Mock data that would normally come from DB (AR/AP)
        const directInflows: ForecastItem[] = [
            { date: '2026-03-05', amount: 125000, type: 'INFLOW', category: 'Clientes', isDirect: true, confidence: 95 },
            { date: '2026-03-15', amount: 64200, type: 'INFLOW', category: 'Clientes', isDirect: true, confidence: 90 }
        ];

        const directOutflows: ForecastItem[] = [
            { date: '2026-03-10', amount: -45000, type: 'OUTFLOW', category: 'Proveedores', isDirect: true, confidence: 100 },
            { date: '2026-03-25', amount: -250000, type: 'OUTFLOW', category: 'Nóminas', isDirect: true, confidence: 100 }
        ];

        const history: ForecastItem[] = []; // Simulating historical patterns

        const projection = ForecastEngine.generate(directInflows, directOutflows, history, params);

        return NextResponse.json({
            success: true,
            params,
            projection,
            summary: {
                totalNet: projection.reduce((acc, curr) => acc + curr.amount, 0),
                inflowCount: projection.filter(p => p.type === 'INFLOW').length,
                outflowCount: projection.filter(p => p.type === 'OUTFLOW').length
            }
        });

    } catch {
        return NextResponse.json({ success: false, error: 'Failed to generate forecast' }, { status: 500 });
    }
}
