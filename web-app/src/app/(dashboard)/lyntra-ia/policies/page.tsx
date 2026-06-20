'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    ShieldCheck,
    FileCode,
    History,
    ChevronRight,
    Search,
    Plus,
    Zap,
    Lock,
    Activity,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTenantSupabase } from '@/hooks/useTenantSupabase';
import { BrainPolicyVersion } from '@/lib/brain/contracts';

import { PolicyValidationSummary } from '@/lib/brain/policy-validation';
import { PolicyValidationPanel } from '@/components/brain/governance/PolicyValidationPanel';
import { PolicyApprovalPanel } from '@/components/brain/governance/PolicyApprovalPanel';
import { GovernanceAuditPanel } from '@/components/brain/governance/GovernanceAuditPanel';

type CurrentUserState = {
    id: string;
    roles: string[];
};

type UserPowers = {
    governance_roles?: string[];
};

type GovernanceAuditCategory = 'POLICY' | 'FEDERATED_ACCESS' | 'COMMAND_CENTER' | 'SANDBOX';

type PolicyRegistryRow = {
    id: string;
    label: string;
    policy_key: string;
    policy_type: string;
    status: string;
    updated_at: string;
};

type PolicyVersionDocument = BrainPolicyVersion['document'];

type PolicyVersionRow = Omit<BrainPolicyVersion, 'document'> & {
    policy_document?: PolicyVersionDocument;
};

const ERRORS = {
    registry: 'No se pudo cargar el registro de políticas.',
    versions: 'No se pudieron cargar las versiones de la política.',
    validation: 'No se pudo cargar la validación de esta versión.',
} as const;

function mapPolicyVersion(row: PolicyVersionRow): BrainPolicyVersion {
    return {
        ...row,
        document: row.policy_document ?? null,
    };
}

export default function BrainPoliciesPage() {
    const { supabase, loading: loadingTenant } = useTenantSupabase();
    const [currentUser, setCurrentUser] = useState<CurrentUserState | null>(null);


    const [policies, setPolicies] = useState<PolicyRegistryRow[]>([]);
    const [loadingRegistry, setLoadingRegistry] = useState(true);
    const [registryError, setRegistryError] = useState<string | null>(null);

    const [selectedPolicyId, setSelectedPolicyId] = useState<string | null>(null);
    const selectedPolicyIdRef = useRef<string | null>(null);

    const [versions, setVersions] = useState<BrainPolicyVersion[]>([]);
    const [loadingVersions, setLoadingVersions] = useState(false);
    const [versionsError, setVersionsError] = useState<string | null>(null);
    const [selectedVersion, setSelectedVersion] = useState<BrainPolicyVersion | null>(null);

    const [validation, setValidation] = useState<PolicyValidationSummary | null>(null);
    const [loadingValidation, setLoadingValidation] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(null);

    const [search, setSearch] = useState('');

    useEffect(() => {
        selectedPolicyIdRef.current = selectedPolicyId;
    }, [selectedPolicyId]);

    const selectedPolicy = useMemo(
        () => policies.find((p) => p.id === selectedPolicyId) ?? null,
        [policies, selectedPolicyId]
    );

    const filteredPolicies = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return policies;

        return policies.filter((policy) =>
            policy.label.toLowerCase().includes(q) ||
            policy.policy_key.toLowerCase().includes(q) ||
            policy.policy_type.toLowerCase().includes(q)
        );
    }, [policies, search]);

    const versionPriority = useMemo(() => {
        const documentValue = selectedVersion?.document;

        if (!documentValue || typeof documentValue !== 'object' || Array.isArray(documentValue)) {
            return 0;
        }

        const priority = (documentValue as { priority?: unknown }).priority;
        return typeof priority === 'number' ? priority : 0;
    }, [selectedVersion]);

    const loadProfile = useCallback(async () => {
        if (!supabase) return;
        const { data: authData, error: authError } = await supabase.auth.getUser();


        if (authError || !authData?.user) {
            setCurrentUser(null);
            return;
        }

        const { data: profile } = await supabase
            .from('eth_users')
            .select('id, powers')
            .eq('id', authData.user.id)
            .maybeSingle();

        const powers = (profile?.powers ?? {}) as UserPowers;

        setCurrentUser({
            id: authData.user.id,
            roles: Array.isArray(powers.governance_roles) ? powers.governance_roles : [],
        });
    }, []);

    const loadRegistry = useCallback(async (): Promise<PolicyRegistryRow[]> => {
        if (!supabase) return [];
        setLoadingRegistry(true);
        setRegistryError(null);

        try {
            const { data, error } = await supabase

                .from('brain_policy_registry')
                .select('id, label, policy_key, policy_type, status, updated_at')
                .order('updated_at', { ascending: false });

            if (error) throw error;

            const rows: PolicyRegistryRow[] = (data ?? []).map((row) => ({
                id: row.id,
                label: row.label,
                policy_key: row.policy_key,
                policy_type: row.policy_type,
                status: row.status,
                updated_at: row.updated_at,
            }));

            setPolicies(rows);

            if (!selectedPolicyIdRef.current && rows.length > 0) {
                setSelectedPolicyId(rows[0].id);
            }

            if (
                selectedPolicyIdRef.current &&
                !rows.some((row) => row.id === selectedPolicyIdRef.current)
            ) {
                setSelectedPolicyId(rows[0]?.id ?? null);
            }

            return rows;
        } catch (err) {
            console.error('[BrainPoliciesPage][loadRegistry]', err);
            setRegistryError(ERRORS.registry);
            setPolicies([]);
            return [];
        } finally {
            setLoadingRegistry(false);
        }
    }, []);

    const loadVersions = useCallback(async (policyId: string): Promise<BrainPolicyVersion | null> => {
        if (!supabase) return null;
        setLoadingVersions(true);
        setVersionsError(null);

        try {
            const { data, error } = await supabase

                .from('brain_policy_versions')
                .select('*')
                .eq('registry_id', policyId)
                .order('version_number', { ascending: false });

            if (error) throw error;

            const mapped = ((data ?? []) as PolicyVersionRow[]).map(mapPolicyVersion);
            const latestVersion = mapped[0] ?? null;

            setVersions(mapped);
            setSelectedVersion((prev) => {
                if (!prev) return latestVersion;
                const stillExists = mapped.find((v) => v.id === prev.id);
                return stillExists ?? latestVersion;
            });

            return latestVersion;
        } catch (err) {
            console.error('[BrainPoliciesPage][loadVersions]', err);
            setVersionsError(ERRORS.versions);
            setVersions([]);
            setSelectedVersion(null);
            return null;
        } finally {
            setLoadingVersions(false);
        }
    }, []);

    const loadValidation = useCallback(async (versionId: string): Promise<PolicyValidationSummary | null> => {
        if (!supabase) return null;
        setLoadingValidation(true);
        setValidationError(null);

        try {
            const { data, error } = await supabase

                .from('brain_policy_validations')
                .select('validation_result, validated_at')
                .eq('version_id', versionId)
                .order('validated_at', { ascending: false })
                .limit(1)
                .maybeSingle();

            if (error) throw error;

            const result = (data?.validation_result as PolicyValidationSummary) ?? null;
            setValidation(result);
            return result;
        } catch (err) {
            console.error('[BrainPoliciesPage][loadValidation]', err);
            setValidationError(ERRORS.validation);
            setValidation(null);
            return null;
        } finally {
            setLoadingValidation(false);
        }
    }, []);

    useEffect(() => {
        void loadProfile();
        void loadRegistry();
    }, [loadProfile, loadRegistry]);

    useEffect(() => {
        let cancelled = false;

        async function run() {
            if (!selectedPolicyId) {
                setVersions([]);
                setSelectedVersion(null);
                setValidation(null);
                setVersionsError(null);
                setValidationError(null);
                return;
            }

            setVersions([]);
            setSelectedVersion(null);
            setValidation(null);
            setVersionsError(null);
            setValidationError(null);

            const latest = await loadVersions(selectedPolicyId);

            if (cancelled) return;

            if (!latest) {
                setValidation(null);
            }
        }

        void run();

        return () => {
            cancelled = true;
        };
    }, [selectedPolicyId, loadVersions]);

    useEffect(() => {
        let cancelled = false;

        async function run() {
            if (!selectedVersion?.id) {
                setValidation(null);
                setValidationError(null);
                return;
            }

            const result = await loadValidation(selectedVersion.id);

            if (cancelled) return;

            if (!result) {
                setValidation(null);
            }
        }

        void run();

        return () => {
            cancelled = true;
        };
    }, [selectedVersion?.id, loadValidation]);

    const handleRefreshAfterApproval = useCallback(async () => {
        const currentPolicyId = selectedPolicyIdRef.current;

        await loadRegistry();

        if (!currentPolicyId) return;

        const nextVersion = await loadVersions(currentPolicyId);

        if (nextVersion?.id) {
            await loadValidation(nextVersion.id);
        } else {
            setValidation(null);
        }
    }, [loadRegistry, loadVersions, loadValidation]);

    return (
        <div className="flex-1 bg-white dark:bg-[#050505] p-8 overflow-y-auto no-scrollbar">
            <div className="mb-12 flex items-end justify-between">
                <div className="space-y-4">
                    <div className="flex items-center gap-2 text-[#C448FA]">
                        <ShieldCheck className="h-5 w-5" />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em]">
                            Governance Center
                        </span>
                    </div>

                    <div className="space-y-1">
                        <h1 className="text-4xl font-black text-slate-800 dark:text-white tracking-tighter">
                            POLICY-AS-CODE
                        </h1>
                        <p className="text-slate-500 dark:text-white/30 text-[13px] font-medium max-w-lg">
                            Gestión declarativa, versionada y simulada de políticas de gobierno operativo Lyntra.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        disabled
                        className="px-6 py-2.5 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-500 dark:text-white/30 text-[11px] font-black rounded-xl transition-all flex items-center gap-2 cursor-not-allowed"
                        title="Pendiente de conectar al flujo de creación"
                    >
                        <Plus className="h-4 w-4" />
                        NUEVA POLÍTICA
                    </button>

                    <div className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-emerald-500" />
                        <span className="text-[10px] font-black text-slate-700 dark:text-white/60 tracking-widest uppercase">
                            Motor Activo v4.2
                        </span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-12 xl:col-span-8 space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 pb-4">
                        <div className="flex items-center gap-2">
                            <FileCode className="h-5 w-5 text-[#C448FA]" />
                            <h2 className="text-[14px] font-black text-slate-800 dark:text-white uppercase tracking-tight">
                                Registro de Políticas
                            </h2>
                        </div>

                        <div className="relative">
                            <Search className="h-4 w-4 text-slate-500 dark:text-white/20 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="BUSCAR POR LLAVE O DOMINIO..."
                                className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-lg py-1.5 pl-9 pr-4 text-[11px] font-medium text-slate-800 dark:text-white focus:outline-none focus:border-[#C448FA]/50 w-64 transition-all"
                            />
                        </div>
                    </div>

                    {registryError && (
                        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 text-[12px] text-rose-300">
                            {registryError}
                        </div>
                    )}

                    <div className="space-y-3">
                        {loadingRegistry ? (
                            Array.from({ length: 4 }).map((_, i) => (
                                <div key={i} className="h-24 bg-slate-100 dark:bg-white/5 animate-pulse rounded-2xl" />
                            ))
                        ) : filteredPolicies.length === 0 ? (
                            <div className="rounded-2xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] p-6 text-[12px] text-slate-500 dark:text-white/40">
                                No hay políticas que coincidan con la búsqueda.
                            </div>
                        ) : (
                            filteredPolicies.map((policy) => (
                                <div
                                    key={policy.id}
                                    onClick={() => setSelectedPolicyId(policy.id)}
                                    className={cn(
                                        'p-5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border transition-all cursor-pointer group',
                                        selectedPolicyId === policy.id
                                            ? 'border-[#C448FA] bg-white/[0.04]'
                                            : 'border-slate-200 dark:border-white/5 hover:bg-white/[0.04]'
                                    )}
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-xl bg-[#C448FA]/10 flex items-center justify-center text-[#C448FA]">
                                                <Lock className="h-5 w-5" />
                                            </div>

                                            <div>
                                                <h3 className="text-[15px] font-bold text-slate-800 dark:text-white group-hover:text-[#C448FA] transition-colors">
                                                    {policy.label}
                                                </h3>
                                                <span className="text-[9px] font-black text-slate-500 dark:text-white/20 uppercase tracking-widest">
                                                    {policy.policy_key}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span
                                                className={cn(
                                                    'px-2 py-0.5 rounded text-[9px] font-black uppercase',
                                                    policy.status === 'active'
                                                        ? 'bg-emerald-500/10 text-emerald-500'
                                                        : 'bg-amber-500/10 text-amber-500'
                                                )}
                                            >
                                                {policy.status}
                                            </span>

                                            <div className="h-8 w-8 bg-slate-100 dark:bg-white/5 rounded-lg flex items-center justify-center text-white/20 group-hover:bg-[#C448FA] group-hover:text-white transition-all">
                                                <ChevronRight className="h-4 w-4" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-6">
                                        <div className="flex items-center gap-2">
                                            <Zap className="h-3.5 w-3.5 text-slate-500 dark:text-white/20" />
                                            <span className="text-[10px] font-bold text-slate-500 dark:text-white/40 uppercase">
                                                {String(policy.policy_type).replace(/_/g, ' ')}
                                            </span>
                                        </div>

                                        <div className="h-4 w-[1px] bg-slate-100 dark:bg-white/5" />

                                        <div className="flex items-center gap-2">
                                            <History className="h-3.5 w-3.5 text-slate-500 dark:text-white/20" />
                                            <span className="text-[10px] font-bold text-slate-500 dark:text-white/40 uppercase">
                                                Último cambio: {new Date(policy.updated_at).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="lg:col-span-12 xl:col-span-4 space-y-8">
                    {selectedPolicy ? (
                        <div className="space-y-6">
                            <div className="flex items-center gap-2 border-b border-slate-200 dark:border-white/5 pb-4">
                                <Activity className="h-5 w-5 text-[#C448FA]" />
                                <h2 className="text-[14px] font-black text-slate-800 dark:text-white uppercase tracking-tight">
                                    Detalle Operativo
                                </h2>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 dark:text-white/20 uppercase tracking-widest">
                                    Selector de Versión
                                </label>

                                <div className="flex flex-wrap gap-2">
                                    {loadingVersions ? (
                                        <span className="text-[11px] text-slate-500 dark:text-white/40">
                                            Cargando versiones...
                                        </span>
                                    ) : versions.length === 0 ? (
                                        <span className="text-[11px] text-slate-500 dark:text-white/40">
                                            Sin versiones disponibles.
                                        </span>
                                    ) : (
                                        versions.map((v) => (
                                            <button
                                                key={v.id}
                                                onClick={() => setSelectedVersion(v)}
                                                className={cn(
                                                    'px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all border',
                                                    selectedVersion?.id === v.id
                                                        ? 'bg-[#C448FA] text-white border-[#C448FA]'
                                                        : 'bg-slate-100 dark:bg-white/5 text-white/40 border-slate-300 dark:border-white/10 hover:border-white/20'
                                                )}
                                            >
                                                v{v.version_number} [{v.status}]
                                            </button>
                                        ))
                                    )}
                                </div>

                                {versionsError && (
                                    <p className="text-[11px] text-rose-400">{versionsError}</p>
                                )}
                            </div>

                            {selectedVersion && (
                                <>
                                    <div className="p-6 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 space-y-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-500 dark:text-white/20 uppercase tracking-widest italic">
                                                Cambios en v{selectedVersion.version_number}
                                            </label>
                                            <p className="text-[12px] font-medium text-slate-700 dark:text-white/60 leading-relaxed">
                                                {selectedVersion.change_summary || 'Sin resumen de cambios disponible.'}
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 space-y-1">
                                                <span className="text-[8px] font-black text-slate-500 dark:text-white/20 uppercase">
                                                    Prioridad
                                                </span>
                                                <p className="text-[14px] font-black text-slate-800 dark:text-white">
                                                    {versionPriority}
                                                </p>
                                            </div>

                                            <div className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 space-y-1">
                                                <span className="text-[8px] font-black text-slate-500 dark:text-white/20 uppercase">
                                                    Status
                                                </span>
                                                <p className="text-[14px] font-black text-slate-800 dark:text-white uppercase">
                                                    {selectedVersion.status}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <PolicyValidationPanel
                                        validation={validation}
                                        loading={loadingValidation}
                                    />

                                    {validationError && (
                                        <p className="text-[11px] text-rose-400">{validationError}</p>
                                    )}

                                    {currentUser && (
                                        <div className="space-y-8">
                                            <PolicyApprovalPanel
                                                version={selectedVersion}
                                                validation={validation ?? undefined}
                                                currentUserId={currentUser.id}
                                                currentUserRoles={currentUser.roles}
                                                onApproved={handleRefreshAfterApproval}
                                                onActivated={handleRefreshAfterApproval}
                                            />

                                            <GovernanceAuditPanel
                                                category="POLICY"
                                                targetId={selectedVersion.id}
                                                className="mt-8 pt-8 border-t border-slate-200 dark:border-white/5"
                                            />
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    ) : (
                        <div className="h-[400px] flex flex-col items-center justify-center bg-white/[0.01] rounded-2xl border border-dashed border-slate-200 dark:border-white/5 text-center p-8">
                            <ShieldCheck className="h-12 w-12 text-white/5 mb-4" />
                            <h3 className="text-[14px] font-black text-slate-500 dark:text-white/20 uppercase mb-2">
                                Selecciona una Política
                            </h3>
                            <p className="text-[11px] font-medium text-slate-500 dark:text-white/10 max-w-[200px]">
                                Selecciona un activo de gobierno para ver sus versiones, impacto y reglas declarativas.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
