import { z } from 'zod';
import { entityIdSchema, companyScopeSchema } from './common';

export const snapshotCaptureInputSchema = companyScopeSchema.extend({
    period: z.string().regex(/^\\d{4}-W\\d{2}$/, "Period must be a valid ISO Week (e.g., 2026-W11)"),
    scenario_id: entityIdSchema.optional(),
    snapshot_type: z.enum(['WEEKLY_CLOSE', 'DAILY', 'MANUAL']).optional(),
    notes: z.string().optional()
});

export const accuracyQuerySchema = companyScopeSchema.extend({
    periodPrefix: z.string().optional(),
});
