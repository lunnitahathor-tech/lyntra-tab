import { z } from 'zod';
import { entityIdSchema } from './common';
import { ReconciliationTargetType } from '../enums';

export const confirmReconciliationSchema = z.object({
  movement_id: entityIdSchema,
  target_id: entityIdSchema,
  target_type: z.nativeEnum(ReconciliationTargetType),
  rule: z.string().optional(),
  confidence_score: z.number().min(0).max(100).optional()
});

export const revertReconciliationSchema = z.object({
  reconciliation_id: entityIdSchema,
  reason: z.string().optional()
});

export const engineInputSchema = z.object({
  target_type: z.nativeEnum(ReconciliationTargetType),
  movement_ids: z.array(entityIdSchema).optional(),
  candidate_ids: z.array(entityIdSchema).optional()
});
