/**
 * LYNTRA OS — Config Contracts: Domain Specific
 * ----------------------------------------------
 */

import { EffectiveSettingResolution } from './settings';

// --- Treasury ---
export interface TreasuryConfig {
  matching: MatchingConfig;
  forecast: ForecastConfig;
  consolidation: ConsolidationConfig;
}

export interface MatchingConfig {
  confidenceThreshold: number; // e.g., 60
  amountTolerance: number;     // e.g., 0.05
  dateProximityDays: number;   // e.g., 2
  fuzzyMatchThreshold: number; // e.g., 0.6
}

export interface ForecastConfig {
  defaultHorizonDays: number;  // e.g., 30
  salesRecurrencePatterns: any;
  stressMultipliers: {
    optimistic: number;
    conservative: number;
    crisis: number;
  };
}

export interface ConsolidationConfig {
  baseCurrency: string;
  eliminationRules: any;
}

// --- Payments ---
export interface PaymentsConfig {
  approvalThresholds: {
    tier1: number;
    tier2: number;
    tier3: number;
  };
  enabledChannels: string[];
}

// --- Alerts & Risk ---
export interface RiskConfig {
  severityBands: {
    low: string;
    medium: string;
    high: string;
    critical: string;
  };
}
