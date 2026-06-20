import { z } from 'zod';
import { companyScopeSchema, isoDateSchema, entityIdSchema } from './common';

export const bankTransactionListQuerySchema = companyScopeSchema.extend({
  start_date: isoDateSchema.optional(),
  end_date: isoDateSchema.optional(),
  account_id: entityIdSchema.optional(),
  is_reconciled: z.boolean().optional()
});
