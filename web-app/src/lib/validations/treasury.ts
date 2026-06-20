
import { z } from "zod";

export const BankEntitySchema = z.object({
    bank_name: z.string().min(1, "El nombre del banco es obligatorio"),
    bank_code: z.string().optional(),
    country: z.string().default("ES"),
    bic: z.string().optional(),
    credit_limit: z.number().optional(),
    maintenance_fee: z.number().optional(),
    renewal_date: z.string().optional().transform(v => v ? new Date(v) : undefined),
    notes: z.string().optional(),
});

export const BankContactSchema = z.object({
    bank_entity_id: z.string().uuid(),
    name: z.string().min(1, "El nombre es obligatorio"),
    email: z.string().email("Email inválido"),
    phone: z.string().optional(),
    emergency_phone: z.string().optional(),
    role_title: z.string().optional(),
    is_primary: z.boolean().default(false),
});

export const BankAccountSchema = z.object({
    bank_entity_id: z.string().uuid().optional(),
    name: z.string().min(1, "Nombre de cuenta obligatorio"),
    bank_name: z.string(),
    iban: z.string().min(15, "IBAN demasiado corto"),
    currency: z.string().default("EUR"),
    type: z.enum(["ACCOUNT", "CREDIT", "CARD", "POLICY"]),
    opening_balance: z.number().default(0),
});

export const BankMovementSchema = z.object({
    account_id: z.string().uuid(),
    booking_date: z.string().transform(v => new Date(v)),
    value_date: z.string().optional().transform(v => v ? new Date(v) : undefined),
    description: z.string().min(1),
    reference: z.string().optional(),
    amount: z.number(),
    currency: z.string().default("EUR"),
    counterparty_name: z.string().optional(),
    counterparty_iban: z.string().optional(),
    is_recurring: z.boolean().default(false),
    recurrence_rule: z.string().optional(),
    forecast_impact: z.enum(["INFLOW", "OUTFLOW"]).optional(),
    forecast_bucket: z.string().optional(),
});

export const ReconciliationSchema = z.object({
    movement_id: z.string().uuid(),
    invoice_id: z.string().optional(),
    confirm: z.boolean().default(false),
});
