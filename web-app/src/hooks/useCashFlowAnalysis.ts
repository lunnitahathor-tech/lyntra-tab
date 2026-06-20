import { useState, useEffect, useCallback } from 'react';
import { 
    CashFlowAnalysisFilters, 
    CashFlowAnalysisResponse, 
    CashFlowAnalysisError 
} from '../lib/treasury/contracts/analysis';
import { CashFlowAnalysisService } from '../lib/analysis/cash-flow-analysis.service';

export function useCashFlowAnalysis(filters: CashFlowAnalysisFilters) {
    const [data, setData] = useState<CashFlowAnalysisResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<CashFlowAnalysisError | null>(null);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await CashFlowAnalysisService.getAnalysis(filters);
            setData(result);
        } catch (err: any) {
            console.error("[useCashFlowAnalysis] Fatal Load Error:", err);
            
            // Normalizar error de Supabase/JS a contrato legible para la UI
            setError({
                message: err.message || "Error desconocido al cargar Cash Flow",
                details: err.details || null,
                code: err.code || null
            });
        } finally {
            setIsLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        if (filters.company_id && filters.start_date && filters.end_date) {
            fetchData();
        }
    }, [fetchData, filters.company_id, filters.start_date, filters.end_date]);

    return {
        data,
        isLoading,
        error,
        refetch: fetchData
    };
}
