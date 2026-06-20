import { z } from 'zod';
import { entityIdSchema, moneyAmountSchema, currencyCodeSchema } from './common';
import {
    TreasuryApprovalEntityType,
    TreasuryApprovalRequestType,
    TreasuryApprovalDecision,
    TreasuryRiskLevel,
    IntercompanyPriority
} from '../enums';

export const approvalCreateSchema = z.object({
    company_id: entityIdSchema,
    entity_type: z.nativeEnum(TreasuryApprovalEntityType),
    entity_id: entityIdSchema,
    request_type: z.nativeEnum(TreasuryApprovalRequestType),
    amount: moneyAmountSchema.nonnegative(),
    currency: currencyCodeSchema,
    priority: z.nativeEnum(IntercompanyPriority).optional(),
    risk_level: z.nativeEnum(TreasuryRiskLevel).optional(),
    reason: z.string().optional(),
    notes: z.string().optional(),
    metadata: z.record(z.string(), z.any()).optional()
});

export const approvalDecisionSchema = z.object({
    request_id: entityIdSchema,
    step_id: entityIdSchema,
    decision: z.nativeEnum(TreasuryApprovalDecision),
    comment: z.string().optional()
});
