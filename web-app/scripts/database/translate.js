const fs = require('fs');
const file = 'src/app/(dashboard)/treasury/command-center/page.tsx';
let content = fs.readFileSync(file, 'utf8');

const regexMap = {
    // 6 eslint unused imports
    'TrendingUp,': '',
    'Zap,': '',
    'Search,': '',
    'Target,': '',
    'Landmark,': '',
    'Briefcase': '',

    // Translations
    '>Treasury Command Center<': '>Centro de Control de Tesorería<',
    "01 Jan 2024 - 31 Jan 2024": '01 Ene 2024 - 31 Ene 2024',
    '>LIVE DATA<': '>DATOS EN VIVO<',
    '>Total Cash<': '>Efectivo Total<',
    '>13-Week Forecast<': '>Proyección 13 Semanas<',
    '>Runway<': '>Margen de Maniobra<',
    '>FX Exposure<': '>Exposición FX<',
    '>Bank Concentration<': '>Concentración Bancaria<',
    '>Working Capital<': '>Capital de Trabajo<',
    'High Risk': 'Riesgo Alto',
    'Months': 'Meses',
    'Alert: High': 'Alerta: Alta',
    '-3 days': '-3 días',

    '>Cash Flow Projection<': '>Proyección de Flujo de Caja<',
    'M Inflows': 'M Ingresos',
    '>13-Week Cash Forecast<': '>Pronóstico de Caja a 13 Semanas<',
    '>Moving Stress Simulator<': '>Simulador de Estrés Dinámico<',

    '>Revenue Flow Variance<': '>Variación de Ingresos<',
    '>Average Payment Delay<': '>Retraso Promedio de Pago<',
    ' Days<': ' Días<',
    '>FX Market Volatility Impact<': '>Impacto Volatilidad FX<',

    '>Bank Balances<': '>Saldos Bancarios<',
    '>Active Settlement<': '>Liquidación Activa<',
    '>FX Risk Exposure<': '>Exposición de Riesgo FX<',
    '>Hedged<': '>Cubierto<',
    '>Unhedged<': '>No Cubierto<',
    '>Upcoming Transactions<': '>Próximas Transacciones<',
    'Payment': 'Pago',
    'Income': 'Ingreso',
    'Supplier Invoice': 'Factura a Proveedor',
    'Client Receivable': 'Cuenta por Cobrar',
    'Loan Repayment': 'Pago de Préstamo',

    '>Audit Trail & System Integrity<': '>Registro de Auditoría e Integridad del Sistema<',
    'Last full sync: 2 mins ago': 'Última sinc. completa: hace 2 mins',

    // Fix unused variable "isRisk" error from Eslint
    'transition-all"': 'transition-all ${isRisk ? "ring-1 ring-red-500/50" : ""}"'
};

for (const [key, value] of Object.entries(regexMap)) {
    content = content.split(key).join(value);
}

fs.writeFileSync(file, content, 'utf8');
console.log('Done translating and fixing.');
