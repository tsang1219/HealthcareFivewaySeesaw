import { POWER_PROFILES, type PowerProfile } from "../../shared/powerProfiles";
import { SCENARIO_TYPE_TO_POWER_DIMENSION } from "../../shared/powerAdjustment";

export const POWER_DIMENSION_COLORS = {
  policyPower: "hsl(217, 91%, 60%)", // blue
  marketPower: "hsl(142, 71%, 45%)", // green
  operationalPower: "hsl(271, 70%, 60%)", // purple
  publicPower: "hsl(25, 95%, 53%)", // orange
} as const;

export const POWER_DIMENSION_LABELS = {
  policyPower: "Policy Power",
  marketPower: "Market Power",
  operationalPower: "Operational Power",
  publicPower: "Public Power",
} as const;

export const POWER_DIMENSION_DESCRIPTIONS = {
  policyPower: "Influence over legislation, regulation, and government policy decisions",
  marketPower: "Ability to influence prices, contracts, and market dynamics",
  operationalPower: "Control over operations, workflows, and service delivery",
  publicPower: "Ability to shape public opinion and drive grassroots movements",
} as const;

/**
 * Calculate aggregate power for a main stakeholder by averaging its sub-stakeholders
 */
export function calculateAggregatePower(
  mainStakeholder: string,
  currentPower?: Record<string, any>
): PowerProfile {
  const stakeholderProfile = POWER_PROFILES[mainStakeholder];
  
  if (!stakeholderProfile || !stakeholderProfile.sub) {
    // Return main profile if no sub-stakeholders
    return stakeholderProfile?.main || {
      marketPower: 5,
      policyPower: 5,
      operationalPower: 5,
      publicPower: 5,
    };
  }

  const subStakeholders = Object.keys(stakeholderProfile.sub);
  
  // If currentPower is provided, use those values, otherwise use baseline profiles
  const aggregated: PowerProfile = {
    marketPower: 0,
    policyPower: 0,
    operationalPower: 0,
    publicPower: 0,
  };

  subStakeholders.forEach((subKey) => {
    const subProfile = currentPower?.[subKey] 
      ? {
          marketPower: currentPower[subKey].marketPower || stakeholderProfile.sub![subKey].marketPower,
          policyPower: currentPower[subKey].policyPower || stakeholderProfile.sub![subKey].policyPower,
          operationalPower: currentPower[subKey].operationalPower || stakeholderProfile.sub![subKey].operationalPower,
          publicPower: currentPower[subKey].publicPower || stakeholderProfile.sub![subKey].publicPower,
        }
      : stakeholderProfile.sub![subKey];

    aggregated.marketPower += subProfile.marketPower;
    aggregated.policyPower += subProfile.policyPower;
    aggregated.operationalPower += subProfile.operationalPower;
    aggregated.publicPower += subProfile.publicPower;
  });

  const count = subStakeholders.length;
  return {
    marketPower: Math.round((aggregated.marketPower / count) * 10) / 10,
    policyPower: Math.round((aggregated.policyPower / count) * 10) / 10,
    operationalPower: Math.round((aggregated.operationalPower / count) * 10) / 10,
    publicPower: Math.round((aggregated.publicPower / count) * 10) / 10,
  };
}

/**
 * Get the active power dimension based on scenario type
 */
export function getActivePowerDimension(scenarioType?: string): keyof PowerProfile {
  if (!scenarioType) return "policyPower";
  return SCENARIO_TYPE_TO_POWER_DIMENSION[scenarioType] || "policyPower";
}

/**
 * Get the scenario type badge label
 */
export function getScenarioTypeBadge(scenarioType?: string): string {
  const typeMap: Record<string, string> = {
    policy: "POLICY SCENARIO",
    market: "MARKET SCENARIO",
    technology: "TECH SCENARIO",
    crisis: "CRISIS SCENARIO",
  };
  return typeMap[scenarioType || "policy"] || "POLICY SCENARIO";
}

/**
 * Calculate impact reduction percentage
 */
export function calculateImpactReduction(theoretical: number, actual: number): string {
  if (theoretical === 0) return "No change";
  
  const reduction = Math.abs(((actual - theoretical) / theoretical) * 100);
  
  if (theoretical > 0 && actual < theoretical) {
    // Positive impact reduced
    return `reduces positive impact by ${Math.round(reduction)}%`;
  } else if (theoretical < 0 && actual > theoretical) {
    // Negative impact reduced
    return `reduces negative impact by ${Math.round(reduction)}%`;
  } else if (theoretical < 0 && actual < theoretical) {
    // Negative impact increased
    return `increases negative impact by ${Math.round(reduction)}%`;
  } else if (theoretical > 0 && actual > theoretical) {
    // Positive impact increased
    return `increases positive impact by ${Math.round(reduction)}%`;
  }
  
  return "No change";
}
