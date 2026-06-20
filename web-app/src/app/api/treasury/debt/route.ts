import { NextResponse } from 'next/server';
import type { DebtSummary } from '@/lib/treasury/types';

export async function GET() {
  try {
    const data: DebtSummary = {
      facilities: [],
      covenants: [],
      total_outstanding: 0,
      next_maturity_date: '',
      covenant_breaches: 0,
      currency: 'EUR',
      last_updated: new Date().toISOString(),
    };
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching Debt data:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
