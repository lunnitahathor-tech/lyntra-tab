import { z } from 'zod';
import { companyScopeSchema, moneyAmountSchema, currencyCodeSchema, isoDateSchema, entityIdSchema } from './common';

export const forecastLineInputSchema = companyScopeSchema.extend({
  category_id: entityIdSchema.optional(),
  amount: moneyAmountSchema,
  currency: currencyCodeSchema,
  expected_date: isoDateSchema,
  description: z.string().min(1),
  reference: z.string().optional(),
  probability: z.number().min(0).max(100).optional(),
  metadata: z.record(z.string(), z.any()).optional()
});

export const forecastLineMutationSchema = z.object({
  amount: moneyAmountSchema.optional(),
  expected_date: isoDateSchema.optional(),
  description: z.string().min(1).optional(),
  category_id: entityIdSchema.optional(),
  metadata: z.record(z.string(), z.any()).optional()
});
