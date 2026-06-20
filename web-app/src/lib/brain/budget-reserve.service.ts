import { lyntraSupabase } from '@/lib/supabase';
import { 
    BudgetReserveTransaction, 
    BudgetReserveSummary, 
    BudgetReserveTransactionType 
} from './contracts';

/**
 * BudgetReserveService
 * Motor de gestión de fondos de contingencia y reservas.
 */
export class BudgetReserveService {

    /**
     * Transfiere fondos desde una reserva a una línea operativa.
     */
    static async allocateFromReserve(
        companyId: string,
        reserveLineId: string,
        targetLineId: string,
        periodId: string,
        amount: number,
        reason: string,
        actorId?: string,
        client = lyntraSupabase
    ): Promise<BudgetReserveTransaction> {
        
        // 1. Validar disponibilidad en la reserva (vía RPC)
        const { data: available, error: availError } = await client
            .rpc('get_budget_reserve_available', {
                p_reserve_line_id: reserveLineId,
                p_period_id: periodId
            });

        if (availError) throw availError;
        if (available < amount) {
            throw new Error(`Fondos insuficientes en la reserva. Disponible: ${available}, Requerido: ${amount}`);
        }

        // 2. Registrar la transacción
        const { data: result, error } = await client
            .from('eth_budget_reserve_transactions')
            .insert({
                company_id: companyId,
                reserve_line_id: reserveLineId,
                target_line_id: targetLineId,
                period_id: periodId,
                transaction_type: 'ALLOCATION',
                amount: amount,
                reason: reason,
                actor_id: actorId
            })
            .select()
            .single();

        if (error) throw error;
        return result;
    }

    /**
     * Devuelve fondos no utilizados a la reserva.
     */
    static async releaseToReserve(
        companyId: string,
        reserveLineId: string,
        targetLineId: string,
        periodId: string,
        amount: number,
        reason: string,
        actorId?: string,
        client = lyntraSupabase
    ): Promise<BudgetReserveTransaction> {
        const { data: result, error } = await client
            .from('eth_budget_reserve_transactions')
            .insert({
                company_id: companyId,
                reserve_line_id: reserveLineId,
                target_line_id: targetLineId,
                period_id: periodId,
                transaction_type: 'RELEASE',
                amount: amount,
                reason: reason,
                actor_id: actorId
            })
            .select()
            .single();

        if (error) throw error;
        return result;
    }

    /**
     * Obtiene el historial de movimientos de reserva.
     */
    static async getReserveTransactions(lineId: string, client = lyntraSupabase): Promise<BudgetReserveTransaction[]> {
        const { data, error } = await client
            .from('eth_budget_reserve_transactions')
            .select('*')
            .or(`reserve_line_id.eq.${lineId},target_line_id.eq.${lineId}`)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
    }

    /**
     * Calcula el estado resumido de una reserva.
     */
    static async getReserveSummary(reserveLineId: string, client = lyntraSupabase): Promise<BudgetReserveSummary> {
        // Obtenemos el total planeado (capacidad)
        const { data: allocations, error: allocError } = await client
            .from('eth_budget_allocations')
            .select('amount')
            .eq('line_id', reserveLineId);

        if (allocError) throw allocError;
        const totalCapacity = allocations.reduce((acc, curr) => acc + Number(curr.amount), 0);

        // Obtenemos el disponible vía RPC
        const { data: available, error: availError } = await client
            .rpc('get_budget_reserve_available', {
                p_reserve_line_id: reserveLineId
            });

        if (availError) throw availError;

        // Contar transacciones
        const { count, error: countError } = await client
            .from('eth_budget_reserve_transactions')
            .select('*', { count: 'exact', head: true })
            .eq('reserve_line_id', reserveLineId);

        if (countError) throw countError;

        return {
            line_id: reserveLineId,
            total_capacity: totalCapacity,
            allocated_amount: totalCapacity - available,
            available_amount: available,
            transaction_count: count || 0
        };
    }
}



