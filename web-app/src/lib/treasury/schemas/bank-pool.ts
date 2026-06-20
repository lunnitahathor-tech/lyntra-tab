import { z } from 'zod';
import { entityIdSchema, currencyCodeSchema } from './common';
import { BankProductType } from '../enums';

export const bankPoolFilterSchema = z.object({
    company_id: entityIdSchema.optional(),
    group_id: entityIdSchema.optional(),
    bank_name: z.string().optional(),
    currency: currencyCodeSchema.optional(),
    product_type: z.nativeEnum(BankProductType).optional()
});

export const scenarioActionSchema = z.object({
    type: z.enum([
        'REFINANCE_PRODUCT',
        'EXTEND_MATURITY',
        'AMORTIZE_EXPOSURE',
        'SHIFT_BANK_EXPOSURE',
        'CONVERT_VARIABLE_TO_FIXED',
        'RATE_SHOCK'
    ]),
    product_id: entityIdSchema.optional(),
    target_bank_name: z.string().optional(),
    new_interest_rate: z.number().optional(),
    new_rate_type: z.enum(['FIXED', 'VARIABLE', 'MIXED', 'UNKNOWN']).optional(),
    new_maturity_date: z.string().optional(), // ISO format
    amortization_amount: z.number().optional(),
    bps_shock: z.number().optional()
});

export const scenarioInputSchema = z.object({
    name: z.string().min(3),
    description: z.string().optional(),
    company_id: entityIdSchema.optional(),
    group_id: entityIdSchema.optional(),
    actions: z.array(scenarioActionSchema),
    applied_at: z.string().optional()
});
