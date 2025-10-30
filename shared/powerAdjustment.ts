
import { POWER_PROFILES, getPowerProfile, type PowerProfile } from './powerProfiles';

/**
 * Map scenario types to power dimensions
 */
export const SCENARIO_TYPE_TO_POWER_DIMENSION: Record<string, keyof PowerProfile> = {
  policy: 'policyPower',
  market: 'marketPower',
  technology: 'operationalPower',
  crisis: 'publicPower',
};

/**
 * Calculate actual impact based on theoretical impact and power level
 * @param theoreticalImpact The theoretical/intended impact score (-10 to +10)
 * @param powerLevel The stakeholder's power level (0-10)
 * @returns The power-adjusted actual impact
 */
export function calculateActualImpact(theoreticalImpact: number, powerLevel: number): number {
  // Ensure powerLevel is an integer
  const power = Math.round(powerLevel);
  
  if (theoreticalImpact > 0) {
    // Positive impacts: higher power captures more benefit
    return Math.round(theoreticalImpact * (power / 10));
  } else if (theoreticalImpact < 0) {
    // Negative impacts: higher power avoids more harm
    return Math.round(theoreticalImpact * (1 - power / 10));
  }
  return 0;
}

/**
 * Get the relevant power level for a stakeholder based on scenario type
 * @param stakeholder The stakeholder ID (e.g., 'patients', 'providers')
 * @param scenarioType The scenario type ('policy', 'market', 'technology', 'crisis')
 * @param isSubStakeholder Whether this is a sub-stakeholder
 * @param parentStakeholder The parent stakeholder if this is a sub-stakeholder
 * @returns The relevant power level (0-10)
 */
export function getRelevantPowerLevel(
  stakeholder: string,
  scenarioType: string | undefined,
  isSubStakeholder = false,
  parentStakeholder?: string
): number {
  // Get the power profile
  const profile = getPowerProfile(stakeholder, isSubStakeholder, parentStakeholder);
  
  if (!profile) {
    console.warn(`No power profile found for ${stakeholder}`);
    return 5; // Default to middle power
  }

  // If no scenario type, use overall weighted average
  if (!scenarioType || !SCENARIO_TYPE_TO_POWER_DIMENSION[scenarioType]) {
    // Use weighted average: policy (40%), market (30%), operational (20%), public (10%)
    const weightedAverage = 
      profile.policyPower * 0.4 +
      profile.marketPower * 0.3 +
      profile.operationalPower * 0.2 +
      profile.publicPower * 0.1;
    return Math.round(weightedAverage);
  }

  // Get the specific power dimension for this scenario type
  const powerDimension = SCENARIO_TYPE_TO_POWER_DIMENSION[scenarioType];
  return profile[powerDimension];
}

/**
 * Apply power adjustment to a full scenario's impacts
 * @param theoreticalImpacts The theoretical impacts for all stakeholders and timeframes
 * @param scenarioType The scenario type
 * @returns Object with both theoretical and actual impacts
 */
export function applyPowerAdjustment(
  theoreticalImpacts: any,
  scenarioType: string | undefined
): { theoretical: any; actual: any } {
  const actual: any = {
    immediate: {},
    fiveYear: {},
    tenYear: {},
  };

  const timeframes = ['immediate', 'fiveYear', 'tenYear'] as const;
  const mainStakeholders = ['patients', 'providers', 'payers', 'government', 'suppliers'];

  timeframes.forEach((timeframe) => {
    mainStakeholders.forEach((stakeholder) => {
      const theoreticalScore = theoreticalImpacts?.[timeframe]?.[stakeholder] || 0;
      const powerLevel = getRelevantPowerLevel(stakeholder, scenarioType);
      const actualScore = calculateActualImpact(theoreticalScore, powerLevel);

      actual[timeframe][stakeholder] = {
        score: actualScore,
        power: powerLevel,
        theoretical: theoreticalScore,
      };
    });
  });

  return {
    theoretical: theoreticalImpacts,
    actual,
  };
}

/**
 * Apply power adjustment to sub-stakeholder impacts
 */
export function applySubStakeholderPowerAdjustment(
  parentStakeholder: string,
  theoreticalImpacts: any,
  scenarioType: string | undefined
): { theoretical: any; actual: any } {
  const actual: any = {
    immediate: {},
    fiveYear: {},
    tenYear: {},
  };

  const timeframes = ['immediate', 'fiveYear', 'tenYear'] as const;

  timeframes.forEach((timeframe) => {
    const subStakeholders = Object.keys(theoreticalImpacts?.[timeframe] || {});
    
    subStakeholders.forEach((subStakeholder) => {
      const theoreticalScore = theoreticalImpacts[timeframe][subStakeholder] || 0;
      const powerLevel = getRelevantPowerLevel(subStakeholder, scenarioType, true, parentStakeholder);
      const actualScore = calculateActualImpact(theoreticalScore, powerLevel);

      actual[timeframe][subStakeholder] = {
        score: actualScore,
        power: powerLevel,
        theoretical: theoreticalScore,
      };
    });
  });

  return {
    theoretical: theoreticalImpacts,
    actual,
  };
}
