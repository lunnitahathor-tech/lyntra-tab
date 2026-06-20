export interface RecoAuditLog {
  id: string;
  reconciliationId: string;
  action: string;
  userId: string;
  timestamp: Date;
  details?: Record<string, any>;
}

export interface ReconciliationCase {
  id: string;
  status: 'open' | 'resolved' | 'escalated';
  priority: 'low' | 'medium' | 'high';
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

export type RecoCase = ReconciliationCase;

export interface RecoCandidate {
  id: string;
  score: number;
  confidence: ConfidenceBand;
  matches: any[];
  targetType?: string;
  targetLabel?: string;
  counterparty?: string;
  amount?: number;
  currency?: string;
  reason?: string;
  ruleId?: string;
  featureHits?: string[];
}

export type ConfidenceBand = 'HIGH' | 'MED' | 'LOW';

export type AnomalySeverity = 'low' | 'medium' | 'high' | 'MED' | null;

export interface MatchingRule {
  id: string;
  name: string;
  criteria: Record<string, any>;
  enabled: boolean;
}
