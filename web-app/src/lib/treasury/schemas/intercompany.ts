import { z } from 'zod';
import { entityIdSchema, moneyAmountSchema, currencyCodeSchema } from './common';
import { IntercompanyOperationType, IntercompanyPriority, IntercompanyStatus } from '../enums';

export const intercompanyProposalSchema = z.object({
    source_company_id: entityIdSchema,
    target_company_id: entityIdSchema,
    operation_type: z.nativeEnum(IntercompanyOperationType),
    currency: currencyCodeSchema,
    amount: moneyAmountSchema.positive("Amount must be greater than zero"),
    reason: z.string().optional(),
    notes: z.string().optional(),
    reference_code: z.string().optional(),
    priority: z.nativeEnum(IntercompanyPriority).optional(),
    metadata: z.record(z.string(), z.any()).optional()
}).refine(data => data.source_company_id !== data.target_company_id, {
    message: "Source and Target companies must be different",
    path: ["target_company_id"]
});

export const intercompanyApprovalSchema = z.object({
    operation_id: entityIdSchema,
    notes: z.string().optional()
});

export const intercompanyReversalSchema = z.object({
    operation_id: entityIdSchema,
    reason: z.string().min(1, "Reason is required for reversal")
});

export const intercompanyQuerySchema = z.object({
    status: z.nativeEnum(IntercompanyStatus).optional(),
    company_id: entityIdSchema.optional(),
    operation_type: z.nativeEnum(IntercompanyOperationType).optional()
});
