export function getImpactColor(score: number): string {
  if (score >= 7) return '#22c55e';
  if (score >= 4) return '#4ade80';
  if (score >= 1) return '#86efac';
  if (score >= -3) return '#6b7280';
  if (score >= -6) return '#fca5a5';
  if (score >= -9) return '#f87171';
  return '#ef4444';
}

export function getScoreGradientColor(score: number): string {
  // Updated gradient: narrower neutral range (only exactly 0), more vibrant colors
  // Minor loss/win now show colors instead of gray
  
  const clampedScore = Math.max(-10, Math.min(10, score));
  
  if (clampedScore < -6) {
    // Big loss (-10 to -6): Clear red #EF4444 to medium-light red
    const normalized = (clampedScore + 10) / 4; // 0 to 1
    // From darker red #DC2626 to clear red #EF4444
    return normalized < 0.5 
      ? `rgb(220, 38, 38)` 
      : `rgb(${Math.round(220 + (239 - 220) * (normalized - 0.5) * 2)}, ${Math.round(38 + (68 - 38) * (normalized - 0.5) * 2)}, ${Math.round(38 + (68 - 38) * (normalized - 0.5) * 2)})`;
  } else if (clampedScore < -3) {
    // Loss (-6 to -3): Medium red #F87171
    return '#F87171';
  } else if (clampedScore < 0) {
    // Minor loss (-3 to 0): Light red #FCA5A5
    return '#FCA5A5';
  } else if (clampedScore === 0) {
    // Pure neutral (exactly 0): Lighter gray #9CA3AF
    return '#9CA3AF';
  } else if (clampedScore <= 3) {
    // Minor win (0 to +3): Light mint green #A7F3D0
    return '#A7F3D0';
  } else if (clampedScore < 7) {
    // Win (+3 to +7): Medium green #34D399
    return '#34D399';
  } else {
    // Big win (+7 to +10): Vibrant green #10B981
    return '#10B981';
  }
}

export function getImpactLabel(score: number): string {
  if (score >= 7) return 'big win';
  if (score >= 4) return 'win';
  if (score >= 1) return 'minor win';
  if (score >= -3) return 'neutral';
  if (score >= -6) return 'minor loss';
  if (score >= -9) return 'loss';
  return 'big loss';
}

// Power score sanitization and utility functions

export function sanitizePowerScore(score: any): number {
  const num = Number(score);
  if (isNaN(num)) return 5; // Default to medium power
  return Math.max(1, Math.min(10, Math.round(num)));
}

export function getDotSize(powerScore: number): number {
  const sizeMap: { [key: number]: number } = {
    1: 12,   // Tiny - very weak stakeholders
    2: 14,
    3: 16,
    4: 18,
    5: 20,   // Medium (default/baseline)
    6: 22,
    7: 24,
    8: 26,
    9: 28,
    10: 30   // Huge - dominant stakeholders
  };
  const roundedScore = Math.round(powerScore);
  return sizeMap[roundedScore] || 20;
}

// Default power scores for main stakeholders
export const DEFAULT_MAIN_POWER = {
  patients: 2,      // Weak: diffuse, unorganized
  providers: 9,     // Dominant: hospital lobby, AHA
  payers: 7,        // Strong: AHIP, major insurers
  government: 6,    // Moderate: can regulate but captured
  suppliers: 5      // Moderate: varies by sector
};

// Main stakeholder descriptions (from AI prompts)
export const STAKEHOLDER_DESCRIPTIONS: Record<string, string> = {
  Patients: "Dispersed interests, voting power offset by complexity and information asymmetry",
  Providers: "Concentrated professional power, strong lobbying via AMA/AHA, essential workforce, credibility as 'experts'",
  Payers: "Financial gatekeeper role, market concentration, sophisticated lobbying apparatus, employer alignment",
  Government: "Monopoly on regulation, largest single payer 40%+ of spending, taxing authority, enforcement power",
  Suppliers: "Control of innovation pipeline, patent monopolies, high margins enable aggressive lobbying, essential inputs"
};

// Default power scores for sub-stakeholders
export const DEFAULT_SUB_POWER = {
  patients: {
    commercial: 2,
    medicare: 3,      // Slightly higher due to AARP
    medicaid: 1,      // Weakest
    uninsured: 1,     // No organization
    advocacy: 2       // Limited resources
  },
  providers: {
    hospitals: 10,    // Strongest: AHA, consolidation
    physicians: 7,    // Strong: AMA, specialty societies
    behavioral: 4,    // Weak: fragmented
    postAcute: 5,     // Moderate: AHCA
    ambulatory: 6     // Moderate: ASC associations
  },
  payers: {
    insurers: 7,      // Strong: AHIP
    employers: 6,     // Moderate: ERISA advantages
    pbms: 9,          // Dominant: oligopoly
    govPrograms: 6,   // Moderate: CMS
    brokers: 4        // Weak: fragmented
  },
  government: {
    programAdmin: 6,  // Moderate: CMS
    regulatory: 7,    // Strong: FDA
    publicHealth: 5,  // Moderate: CDC/NIH
    policy: 6,        // Moderate: Congress
    stateLocal: 5     // Moderate: varies by state
  },
  suppliers: {
    pharma: 8,        // Strong: PhRMA
    devices: 7,       // Strong: AdvaMed
    healthIT: 6,      // Moderate: HIMSS
    digital: 4,       // Weak: new entrants
    services: 5       // Moderate: varies
  }
};

export function getPowerLabel(power: number): string {
  if (power >= 9) return 'Dominant';
  if (power >= 7) return 'Strong';
  if (power >= 5) return 'Moderate';
  if (power >= 3) return 'Weak';
  return 'Very Weak';
}

export function formatChartData(scenario: any, timeframe: string, viewMode: string) {
  if (viewMode === 'main') {
    const impacts = scenario?.impacts?.[timeframe] || {};
    return [
      { 
        stakeholder: 'Patients', 
        score: impacts.patients?.score || 0,
        power: impacts.patients?.power || DEFAULT_MAIN_POWER.patients
      },
      { 
        stakeholder: 'Providers', 
        score: impacts.providers?.score || 0,
        power: impacts.providers?.power || DEFAULT_MAIN_POWER.providers
      },
      { 
        stakeholder: 'Payers', 
        score: impacts.payers?.score || 0,
        power: impacts.payers?.power || DEFAULT_MAIN_POWER.payers
      },
      { 
        stakeholder: 'Government', 
        score: impacts.government?.score || 0,
        power: impacts.government?.power || DEFAULT_MAIN_POWER.government
      },
      { 
        stakeholder: 'Suppliers', 
        score: impacts.suppliers?.score || 0,
        power: impacts.suppliers?.power || DEFAULT_MAIN_POWER.suppliers
      }
    ];
  }
  
  const subData = scenario?.subStakeholders?.[viewMode];
  const config = SUB_STAKEHOLDER_CONFIG[viewMode];
  
  if (!subData || !config) return [];
  
  // Use the defined key order from SUB_STAKEHOLDER_CONFIG to ensure consistent ordering
  return config.keys.map((key, i) => ({
    stakeholder: config.names[i],
    score: subData?.impacts?.[timeframe]?.[key]?.score || 0,
    power: subData?.impacts?.[timeframe]?.[key]?.power || (DEFAULT_SUB_POWER as any)?.[viewMode]?.[key] || 5
  }));
}

export const LOADING_QUOTES = [
  "Healthcare is simple. Said no one ever.",
  "In healthcare, everyone loses except the people making PowerPoints about how everyone can win.",
  "Five stakeholders, infinite ways to misalign incentives.",
  "Remember: The most expensive healthcare is the kind that doesn't make anyone healthy.",
  "Plot twist: The real villain is administrative overhead.",
  "Healthcare reform: Where good intentions go to die in committee.",
  "Analyzing stakeholder dynamics... finding creative ways to make everyone slightly unhappy.",
  "Fun fact: Healthcare spending goes up no matter what policy you implement.",
  "Calculating how many meetings it would take to implement this... answer: too many.",
  "If healthcare were easy, we wouldn't need five-sided charts to explain it."
];

export function getRandomQuote(): string {
  return LOADING_QUOTES[Math.floor(Math.random() * LOADING_QUOTES.length)];
}

export function validateAIResponse(data: any): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!data.impacts || !data.justifications) {
    errors.push('Missing impacts or justifications');
  }
  
  ['immediate', 'fiveYear', 'tenYear'].forEach(timeframe => {
    ['patients', 'providers', 'payers', 'government', 'suppliers'].forEach(stakeholder => {
      const score = data.impacts?.[timeframe]?.[stakeholder]?.score;
      if (typeof score !== 'number' || score < -10 || score > 10) {
        errors.push(`Invalid ${stakeholder} score for ${timeframe}: ${score}`);
      }
      
      const just = data.justifications?.[timeframe]?.[stakeholder];
      if (!just || typeof just !== 'string') {
        errors.push(`Missing justification for ${stakeholder} ${timeframe}`);
      }
    });
  });
  
  return { valid: errors.length === 0, errors };
}

export function sanitizeAIResponse(data: any): any {
  ['immediate', 'fiveYear', 'tenYear'].forEach(timeframe => {
    ['patients', 'providers', 'payers', 'government', 'suppliers'].forEach(stakeholder => {
      if (data.impacts?.[timeframe]?.[stakeholder]) {
        const score = data.impacts[timeframe][stakeholder].score;
        data.impacts[timeframe][stakeholder].score = Math.max(-10, Math.min(10, score));
      }
      
      if (data.justifications?.[timeframe]?.[stakeholder]) {
        let just = data.justifications[timeframe][stakeholder];
        if (just.length > 300) {
          data.justifications[timeframe][stakeholder] = just.substring(0, 297) + '...';
        }
      }
    });
  });
  
  return data;
}

export const SUB_STAKEHOLDER_CONFIG: Record<string, { keys: string[]; names: string[] }> = {
  patients: {
    keys: ['employerCommercial', 'medicare', 'medicaid', 'individualACA', 'uninsured'],
    names: ['Commercial', 'Medicare', 'Medicaid', 'Individual', 'Uninsured']
  },
  providers: {
    keys: ['hospitalSystems', 'independentPhysicians', 'behavioralHealth', 'postAcuteLTC', 'ambulatoryCenters'],
    names: ['Hospitals', 'Physicians', 'Behavioral', 'Post-Acute', 'Ambulatory']
  },
  payers: {
    keys: ['commercialInsurers', 'employerSelfInsured', 'pbms', 'medicareAdvantage', 'medicaidManagedCare'],
    names: ['Insurers', 'Employers', 'PBMs', 'Medicare Adv', 'Medicaid MCO']
  },
  government: {
    keys: ['federalExecutive', 'federalLegislative', 'stateGovernment', 'regulatoryBodies', 'publicHealth'],
    names: ['Federal Exec', 'Congress', 'State Gov', 'Regulatory', 'Public Health']
  },
  suppliers: {
    keys: ['pharmaBiotech', 'medicalDevices', 'healthIT', 'digitalHealth', 'businessServices'],
    names: ['Pharma', 'Devices', 'Health IT', 'Digital', 'Services']
  }
};
