import { z } from 'zod';
import { entityIdSchema, moneyAmountSchema, currencyCodeSchema } from './common';
import { LiquidityHorizon, LiquidityScenario } from '../enums';

export const liquidityPolicySchema = z.object({
    id: entityIdSchema,
    company_id: entityIdSchema,
    base_currency: currencyCodeSchema,
    min_operational_buffer: moneyAmountSchema.nonnegative("Buffer cannot be negative"),
    restricted_cash: moneyAmountSchema.nonnegative("Restricted cash cannot be negative"),
    max_mobilizable_pct: z.number().min(0).max(100),
    stress_multiplier: z.number().min(1)
});

export const liquidityEngineConfigSchema = z.object({
    horizon: z.nativeEnum(LiquidityHorizon),
    scenario: z.nativeEnum(LiquidityScenario)
});
