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
  // Clean stepwise gradient: red → gray → green
  // Negative: #DC2626 (red)
  // Neutral (-3 to +3): #6B7280 (gray)
  // Positive: #047857 (dark green)
  
  const clampedScore = Math.max(-10, Math.min(10, score));
  
  if (clampedScore < -3) {
    // Red gradient for negative impacts (-10 to -3)
    const normalized = (clampedScore + 10) / 7; // 0 to 1
    // From dark red #B91C1C to lighter red #DC2626
    const red = Math.round(185 + (220 - 185) * normalized);
    const green = Math.round(28 + (38 - 28) * normalized);
    const blue = Math.round(28 + (38 - 28) * normalized);
    return `rgb(${red}, ${green}, ${blue})`;
  } else if (clampedScore <= 3) {
    // Gray for neutral (-3 to +3)
    return '#6B7280';
  } else {
    // Green gradient for positive impacts (+3 to +10)
    const normalized = (clampedScore - 3) / 7; // 0 to 1
    // From lighter green #10B981 to dark green #047857
    const red = Math.round(16 - (16 - 4) * normalized);
    const green = Math.round(185 - (185 - 120) * normalized);
    const blue = Math.round(129 - (129 - 87) * normalized);
    return `rgb(${red}, ${green}, ${blue})`;
  }
}

export function getImpactLabel(score: number): string {
  if (score >= 7) return 'Major Win';
  if (score >= 4) return 'Win';
  if (score >= 1) return 'Small Win';
  if (score >= -3) return 'Neutral';
  if (score >= -6) return 'Small Loss';
  if (score >= -9) return 'Loss';
  return 'Major Loss';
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
    return [
      { 
        stakeholder: 'Patients', 
        score: scenario.impacts[timeframe].patients.score,
        power: scenario.impacts[timeframe].patients.power || DEFAULT_MAIN_POWER.patients
      },
      { 
        stakeholder: 'Providers', 
        score: scenario.impacts[timeframe].providers.score,
        power: scenario.impacts[timeframe].providers.power || DEFAULT_MAIN_POWER.providers
      },
      { 
        stakeholder: 'Payers', 
        score: scenario.impacts[timeframe].payers.score,
        power: scenario.impacts[timeframe].payers.power || DEFAULT_MAIN_POWER.payers
      },
      { 
        stakeholder: 'Government', 
        score: scenario.impacts[timeframe].government.score,
        power: scenario.impacts[timeframe].government.power || DEFAULT_MAIN_POWER.government
      },
      { 
        stakeholder: 'Suppliers', 
        score: scenario.impacts[timeframe].suppliers.score,
        power: scenario.impacts[timeframe].suppliers.power || DEFAULT_MAIN_POWER.suppliers
      }
    ];
  }
  
  const subData = scenario.subStakeholders[viewMode];
  const subNames: Record<string, string[]> = {
    patients: ['Commercial', 'Medicare', 'Medicaid', 'Uninsured', 'Advocacy'],
    providers: ['Hospitals', 'Physicians', 'Behavioral', 'Post-Acute', 'Ambulatory'],
    payers: ['Insurers', 'Employers', 'PBMs', 'Gov Programs', 'Brokers'],
    government: ['Program Admin', 'Regulatory', 'Public Health', 'Policy', 'State/Local'],
    suppliers: ['Pharma', 'Devices', 'Health IT', 'Digital', 'Services']
  };
  
  const keys = Object.keys(subData.impacts[timeframe]);
  return keys.map((key, i) => ({
    stakeholder: subNames[viewMode][i],
    score: subData.impacts[timeframe][key].score,
    power: subData.impacts[timeframe][key].power || (DEFAULT_SUB_POWER as any)[viewMode][key] || 5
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
    keys: ['commercial', 'medicare', 'medicaid', 'uninsured', 'advocacy'],
    names: ['Commercial', 'Medicare', 'Medicaid', 'Uninsured', 'Advocacy']
  },
  providers: {
    keys: ['hospitals', 'physicians', 'behavioral', 'postAcute', 'ambulatory'],
    names: ['Hospitals', 'Physicians', 'Behavioral', 'Post-Acute', 'Ambulatory']
  },
  payers: {
    keys: ['insurers', 'employers', 'pbms', 'govPrograms', 'brokers'],
    names: ['Insurers', 'Employers', 'PBMs', 'Gov Programs', 'Brokers']
  },
  government: {
    keys: ['programAdmin', 'regulatory', 'publicHealth', 'policy', 'stateLocal'],
    names: ['Program Admin', 'Regulatory', 'Public Health', 'Policy', 'State/Local']
  },
  suppliers: {
    keys: ['pharma', 'devices', 'healthIT', 'digital', 'services'],
    names: ['Pharma', 'Devices', 'Health IT', 'Digital', 'Services']
  }
};
