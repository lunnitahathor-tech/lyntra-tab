'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { z } from 'zod';
import { useToast } from '@/contexts/ToastContext';
import { useCompany } from '@/contexts/CompanyContext';

// --- Zod Schemas per Tab ---
export const GeneralSchema = z.object({
    name: z.string().min(2, "Mínimo 2 caracteres"),
    legal_name: z.string().min(2, "Mínimo 2 caracteres"),
    tax_id: z.string().min(5, "CIF/NIF inválido").optional().or(z.literal('')),
    address: z.string().optional().or(z.literal('')),
    billing_email: z.string().email("Email inválido").optional().or(z.literal('')),
    billing_phone: z.string().optional().or(z.literal('')),
    is_active: z.boolean().default(true),
});

export const FiscalSchema = z.object({
    tax_regime: z.enum(['IVA', 'IGIC', 'Exento', 'Mixto']),
    default_tax_rate: z.number().min(0, "Mínimo 0%").max(30, "Máximo 30%"),
    invoice_prefix: z.string().max(10, "Prefijo demasiado largo").optional().or(z.literal('')),
    invoice_start_number: z.number().int().min(1, "Mínimo 1"),
    fiscal_periodicity: z.enum(['mensual', 'trimestral']),
});

export const CalendarSchema = z.object({
    timezone: z.string(),
    fiscal_start_month: z.number().int().min(1).max(12),
    date_format: z.string(),
});

export const CurrencySchema = z.object({
    base_currency: z.string().length(3, "Código ISO de 3 letras"),
    decimals: z.number().int().min(0).max(4),
    rounding_rule: z.enum(['nearest', 'up', 'down']),
    symbol_position: z.enum(['before', 'after']),
});

export const BrandingSchema = z.object({
    logo_light: z.string().optional().or(z.literal('')),
    logo_dark: z.string().optional().or(z.literal('')),
    primary_color: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Color hex inválido"),
    report_template: z.string().optional().or(z.literal('')),
});

const CombinedSchema = z.object({
    general: GeneralSchema,
    fiscal: FiscalSchema,
    calendar: CalendarSchema,
    currency: CurrencySchema,
    branding: BrandingSchema,
});

export type CompanySettings = z.infer<typeof CombinedSchema>;

export function useCompanySettings() {
    const { toast } = useToast();
    const { activeCompanyId } = useCompany();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<CompanySettings | null>(null);
    const [originalData, setOriginalData] = useState<CompanySettings | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    // Fetch from real API
    useEffect(() => {
        if (!activeCompanyId) return;

        let mounted = true;
        setLoading(true);

        fetch("/api/config/company")
            .then(res => {
                if (!res.ok) throw new Error("Failed to fetch settings");
                return res.json();
            })
            .then(data => {
                if (mounted) {
                    setData(data.settings);
                    setOriginalData(JSON.parse(JSON.stringify(data.settings)));
                    setLoading(false);
                }
            })
            .catch(err => {
                console.error("Error loading settings:", err);
                if (mounted) setLoading(false);
            });

        return () => {
            mounted = false;
        };
    }, [activeCompanyId]);

    const isDirty = useMemo(() => {
        if (!data || !originalData) return false;
        return JSON.stringify(data) !== JSON.stringify(originalData);
    }, [data, originalData]);

    const updateTab = useCallback((tab: keyof CompanySettings, partial: any) => {
        setData(prev => {
            if (!prev) return null;
            return {
                ...prev,
                [tab]: { ...prev[tab], ...partial }
            };
        });
    }, []);

    const saveSettings = async () => {
        if (!data) return;
        setIsSaving(true);
        try {
            // Validation
            CombinedSchema.parse(data);

            const res = await fetch("/api/config/company", {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ settings: data })
            });

            if (!res.ok) throw new Error("API Error");

            setOriginalData(JSON.parse(JSON.stringify(data)));
            toast("Cambios sincronizados correctamente", "success");
        } catch (error: any) {
            if (error instanceof z.ZodError) {
                toast("Error de validación en los campos", "error");
                console.error((error as any).errors);
            } else {
                toast("Error al guardar en el servidor", "error");
            }
        } finally {
            setIsSaving(false);
        }
    };

    return {
        data,
        loading,
        isSaving,
        isDirty,
        updateTab,
        saveSettings,
        rollback: () => setData(JSON.parse(JSON.stringify(originalData)))
    };
}
