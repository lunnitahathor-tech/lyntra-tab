"use client";

import { useState, useEffect, useCallback } from 'react';
import { SupabaseClient } from '@supabase/supabase-js';
import { PolicyValidationSummary } from '@/lib/brain/policy-validation';
import { useTenantSupabase } from '@/hooks/useTenantSupabase';

/**
 * Hook to retrieve and subscribe to policy validation results.
 *
 * Refactored for BYOD multi-tenancy (V5.0):
 * - Accepts an optional `supabaseClient` parameter to allow callers to inject
 *   an already-resolved tenant client (useful for testing or composed hooks).
 * - Falls back to `useTenantSupabase()` internally when no client is provided.
 * - Business logic is unchanged from V4.x.
 */
export function usePolicyValidation(
    versionId?: string,
    /** Optional: inject a pre-resolved tenant client. If omitted, the hook resolves it internally. */
    supabaseClient?: SupabaseClient | null
) {
    const [validation, setValidation] = useState<PolicyValidationSummary | undefined>();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Resolve tenant client if not injected
    const { supabase: tenantSupabase, loading: tenantLoading } = useTenantSupabase();
    const supabase = supabaseClient ?? tenantSupabase;

    const fetchValidation = useCallback(async () => {
        if (!versionId || !supabase) return;

        setLoading(true);
        try {
            const { data, error: fetchError } = await supabase
                .from('brain_policy_validations')
                .select('*')
                .eq('version_id', versionId)
                .order('validated_at', { ascending: false })
                .limit(1)
                .single();

            if (fetchError && fetchError.code !== 'PGRST116') {
                throw fetchError;
            }

            if (data) {
                setValidation({
                    is_valid: data.is_valid,
                    readiness: data.readiness as any,
                    errors: data.result_payload.errors || [],
                    conflicts: data.result_payload.conflicts || [],
                    reference_checks: data.result_payload.reference_checks || [],
                    effect_preview: data.result_payload.effect_preview || [],
                    validation_at: data.validated_at,
                    validator_version: data.validator_version
                });
            } else {
                setValidation(undefined);
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [versionId, supabase]);

    useEffect(() => {
        if (!versionId || !supabase || tenantLoading) return;

        fetchValidation();

        // Real-time subscription — unchanged business logic
        const channel = supabase
            .channel(`policy-validation-${versionId}`)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'brain_policy_validations',
                filter: `version_id=eq.${versionId}`
            }, () => {
                fetchValidation();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [versionId, supabase, tenantLoading, fetchValidation]);

    return {
        validation,
        loading: loading || tenantLoading,
        error,
        refetch: fetchValidation,
    };
}
