"use client";

import useSWR from "swr";
import type {
  CommercialRiskData,
  TreasuryKPIsData,
  CashFlowData,
  ForecastData,
  LiquiditySummary,
  WorkingCapitalData,
  DebtSummary,
  ScenarioSimulatorData,
} from "@/lib/treasury/types";


// ─── SWR fetcher ─────────────────────────────────
const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

// ─── useCommercialRisk (SWR) ─────────────────────
/**
 * Single hook for the entire commercial risk block.
 * Consumes only /api/treasury/commercial-risk.
 */
export function useCommercialRisk(companyId?: string) {
  const url = companyId ? `/api/treasury/commercial-risk?company_id=${companyId}` : "/api/treasury/commercial-risk";
  const { data, error, isLoading, isValidating, mutate } = useSWR<CommercialRiskData>(
    url,
    fetcher,
    { refreshInterval: 45_000, keepPreviousData: true, dedupingInterval: 10_000 }
  );

  const safeData: CommercialRiskData =
    data ?? {
      debtors: [],
      obligations: [],
      last_updated: new Date().toISOString(),
    };

  return {
    data: safeData,
    isLoading,
    isError: !!error,
    isValidating,
    refresh: () => mutate(),
  };
}

// ─── Generic SWR fetcher for other widgets ───────
function useTreasuryWidget<T>(endpoint: string, fallback?: T) {
  const { data, error, isLoading, isValidating, mutate } = useSWR<T>(
    endpoint,
    fetcher,
    {
      refreshInterval: 60_000,
      revalidateOnFocus: false,
      keepPreviousData: true,
      dedupingInterval: 10_000,
    }
  );
  
  const safeData = data;

  return { data: safeData, isLoading, isError: !!error, isValidating, refresh: () => mutate() };
}

// ─── Other widget hooks ──────────────────────────
export function useTreasuryKPIs(companyId?: string) {
  const url = companyId ? `/api/treasury/kpis?company_id=${companyId}` : "/api/treasury/kpis";
  return useTreasuryWidget<TreasuryKPIsData>(url);
}

export function useCashFlow(companyId?: string) {
  const url = companyId ? `/api/treasury/cashflow?company_id=${companyId}` : "/api/treasury/cashflow";
  return useTreasuryWidget<CashFlowData>(url);
}

export function useForecast(companyId?: string) {
  const url = companyId ? `/api/treasury/forecast?company_id=${companyId}` : "/api/treasury/forecast";
  return useTreasuryWidget<ForecastData>(url);
}

export function useLiquidity(companyId?: string) {
  const url = companyId ? `/api/treasury/liquidity?company_id=${companyId}` : "/api/treasury/liquidity";
  return useTreasuryWidget<LiquiditySummary>(url);
}

export function useWorkingCapital(companyId?: string) {
  const url = companyId ? `/api/treasury/working-capital?company_id=${companyId}` : "/api/treasury/working-capital";
  return useTreasuryWidget<WorkingCapitalData>(url);
}

export function useDebt(companyId?: string) {
  const url = companyId ? `/api/treasury/debt?company_id=${companyId}` : "/api/treasury/debt";
  return useTreasuryWidget<DebtSummary>(url);
}

export function useSimulator(companyId?: string) {
  const url = companyId ? `/api/treasury/simulator?company_id=${companyId}` : "/api/treasury/simulator";
  return useTreasuryWidget<ScenarioSimulatorData>(url);
}

export function useRiskAnalysis(companyId?: string) {
  const url = companyId ? `/api/treasury/risk?company_id=${companyId}` : "/api/treasury/risk";
  return useTreasuryWidget<any>(url);
}

export function useReportingStats(companyId?: string) {
  const url = companyId ? `/api/treasury/reporting?company_id=${companyId}` : "/api/treasury/reporting";
  return useTreasuryWidget<any>(url);
}
