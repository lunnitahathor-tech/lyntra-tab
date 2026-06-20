import { z } from 'zod';

export const entityIdSchema = z.string().uuid();
export const moneyAmountSchema = z.number();
export const currencyCodeSchema = z.string().length(3).toUpperCase();
export const isoDateSchema = z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}/));

export const companyScopeSchema = z.object({
  company_id: entityIdSchema,
});
