export interface Scenario {
  id: string;
  name: string;
  description: string;
  scenarioType?: 'policy' | 'market' | 'technology' | 'crisis';
  changeType: 'policy' | 'technology' | 'business' | 'market';
  changeDrivers: string[];
  financialScale: string;
  confidenceLevel?: string;
  confidenceReasoning?: string;
  impacts: {
    immediate: StakeholderImpacts;
    fiveYear: StakeholderImpacts;
    tenYear: StakeholderImpacts;
  };
  justifications: {
    immediate: StakeholderJustifications;
    fiveYear: StakeholderJustifications;
    tenYear: StakeholderJustifications;
  };
  subStakeholders: {
    patients: SubStakeholderData;
    providers: SubStakeholderData;
    payers: SubStakeholderData;
    government: SubStakeholderData;
    suppliers: SubStakeholderData;
  };
  insights: Insight[];
}

export interface StakeholderImpacts {
  patients: { score: number; power: number; theoretical?: number };
  providers: { score: number; power: number; theoretical?: number };
  payers: { score: number; power: number; theoretical?: number };
  government: { score: number; power: number; theoretical?: number };
  suppliers: { score: number; power: number; theoretical?: number };
}

export interface StakeholderJustifications {
  patients: string;
  providers: string;
  payers: string;
  government: string;
  suppliers: string;
}

export interface SubStakeholderData {
  impacts: {
    immediate: Record<string, { score: number; power: number; theoretical?: number }>;
    fiveYear: Record<string, { score: number; power: number; theoretical?: number }>;
    tenYear: Record<string, { score: number; power: number; theoretical?: number }>;
  };
  justifications: {
    immediate: Record<string, string>;
    fiveYear: Record<string, string>;
    tenYear: Record<string, string>;
  };
}

export interface Insight {
  type: 'pattern' | 'second_order' | 'variance' | 'quality';
  description: string;
  significance: 'high' | 'medium' | 'low';
  timeframe?: string;
}

export interface ScenarioFormData {
  changeType: 'policy' | 'technology' | 'business' | 'market';
  description: string;
  changeDrivers: string[];
  financialScale: string;
}
