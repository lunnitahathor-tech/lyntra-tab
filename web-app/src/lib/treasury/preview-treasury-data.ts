import { CommercialRiskData } from "@/types/treasury";

export const MOCK_COMMERCIAL_RISK_DATA: CommercialRiskData = {
  debtors: [
    {
      id: '1',
      name: 'Nexum Capital SL',
      outstanding: { value: 450000, currency: 'EUR' },
      overdue_days: 45,
      risk_percentage: 90
    },
    {
      id: '2',
      name: 'Global Retail SL',
      outstanding: { value: 30000, currency: 'EUR' },
      overdue_days: 30,
      risk_percentage: 65
    },
    {
      id: '3',
      name: 'TechCorp Inc',
      outstanding: { value: 15000, currency: 'USD' },
      overdue_days: 15,
      risk_percentage: 40
    }
  ],
  obligations: [
    {
      id: '1',
      name: 'Pago Impuestos (IVA)',
      amount: { value: 60000, currency: 'EUR' },
      due_date: '2026-03-08',
      days_until_due: 1,
      category: 'tax',
      severity: 'critical'
    },
    {
      id: '2',
      name: 'Nóminas Febrero',
      amount: { value: 9000, currency: 'EUR' },
      due_date: '2026-03-10',
      days_until_due: 3,
      category: 'payroll',
      severity: 'warning'
    },
    {
      id: '3',
      name: 'Cuota Préstamo BBVA',
      amount: { value: 2700, currency: 'EUR' },
      due_date: '2026-03-12',
      days_until_due: 5,
      category: 'loan',
      severity: 'info'
    }
  ],
  last_updated: new Date().toISOString()
};

export const formatCurrency = (amount: number, currency: string = "EUR") => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: currency,
    maximumFractionDigits: 0
  }).format(amount);
};
