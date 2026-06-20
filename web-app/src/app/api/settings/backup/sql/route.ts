import { NextResponse } from 'next/server';

export async function GET() {
    return NextResponse.json({
        error: 'SQL Export not available in this environment',
        message: 'Por favor, utiliza el exportador JSON o contacta con el administrador de sistemas para un dump nativo de PostgreSQL (pg_dump).'
    }, { status: 501 });
}
