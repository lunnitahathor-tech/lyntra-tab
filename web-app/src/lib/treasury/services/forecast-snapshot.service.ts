import { supabaseAdmin } from "@/lib/supabase-admin";
import { SnapshotCaptureInput, SnapshotCaptureResult } from "../contracts/forecast";
import { getIsoWeekString } from "../utils/iso-period";

export class ForecastSnapshotService {

    /**
     * Captura el estado actual del forecast para el scope indicado y lo congela en un Snapshot oficial.
     * Solo las líneas que no estén ya atadas a un snapshot (snapshot_id IS NULL) son candidatas a congelarse en el tipo 'WEEKLY_CLOSE'.
     */
    static async captureSnapshot(input: SnapshotCaptureInput): Promise<SnapshotCaptureResult> {

        // 1. Verificar existencia del Snapshot oficial para el mismo scope para evitar dobles capturas.
        const snapshotType = input.snapshot_type || 'WEEKLY_CLOSE';

        const { data: existingSnapshot } = await supabaseAdmin
            .from('cf_snapshots')
            .select('id')
            .eq('company_id', input.company_id)
            .eq('period', input.period)
            .eq('snapshot_type', snapshotType)
            .eq('is_official', true)
            .eq('is_active', true)
            .single();

        if (existingSnapshot && snapshotType === 'WEEKLY_CLOSE') {
            throw new Error(`Snapshot of type ${snapshotType} already exists for period ${input.period}`);
        }

        // 2. Crear el nuevo Snapshot Record
        const { data: newSnapshot, error: snapErr } = await supabaseAdmin
            .from('cf_snapshots')
            .insert({
                company_id: input.company_id,
                period: input.period,
                snapshot_type: snapshotType,
                scenario_id: input.scenario_id || null, // default base scenario if null
                is_official: true,
                is_locked: snapshotType === 'WEEKLY_CLOSE',
                notes: input.notes
            })
            .select('id')
            .single();

        if (snapErr || !newSnapshot) {
            throw new Error("Failed to create snapshot header: " + snapErr?.message);
        }

        // 3. Obtener las líneas de forecast candidatas a la captura (due_date en ese periodo con snapshot_id nulo)
        // Para simplificar, congelamos las líneas de ese company_id para las fechas del periodo.
        // Aquí requerimos traducir periodo a rango de fechas. Pero podemos dejar que SQL decida o pasar el periodo.

        // In PostgreSQL we created public.to_iso_week_date. We can use SQL RPC or direct update.
        // Prisma overrides prevented us from using direct SQL via auth adapter easily here, 
        // we'll run a DB function or a blanket update on supabase.

        const { data: updateRes, error: updErr } = await supabaseAdmin.rpc('capture_forecast_snapshot', {
            p_company_id: input.company_id,
            p_snapshot_id: newSnapshot.id,
            p_period: input.period
        });

        if (updErr) {
            // Rollback (best effort since no native transactions in supabase-js)
            await supabaseAdmin.from('cf_snapshots').delete().eq('id', newSnapshot.id);
            throw new Error("Failed to freeze lines: " + updErr.message);
        }

        // Supabase rpc will return the number of affected lines
        const linesCaptured = typeof updateRes === 'number' ? updateRes : 0;

        return {
            success: true,
            snapshot_id: newSnapshot.id,
            lines_captured: linesCaptured
        };
    }
}
