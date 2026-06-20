export type FederatedCompanyHealth = {
  companyId: string;
  healthScore: number;
  lastSync: Date;
};

export type BrainFederatedIncident = {
  id: string;
  companyId: string;
  type: string;
  severity: 'low' | 'medium' | 'high';
  description: string;
  createdAt: Date;
};

export type OperationalContextSummary = {
  context: string;
  confidence: number;
  sources: string[];
};

export type OperationalRecommendation = {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  actions: string[];
};

export type BrainSuggestedPlaybook = {
  id: string;
  name: string;
  description: string;
  steps: string[];
};

export type BrainPlaybookRun = {
  id: string;
  playbookId: string;
  status: 'running' | 'completed' | 'failed';
  progress: number;
};

export type BrainPlaybook = {
  id: string;
  name: string;
  description: string;
  steps: any[];
};

export type BrainSimilarCaseMatch = {
  id: string;
  similarity: number;
  case: any;
};

