// Power rebalancing logic for zero-sum power transfers

export const POWER_STEPS = {
  patients: [1, 3, 7],
  providers: [5, 7, 10],
  payers: [6, 8, 10],
  government: [4, 7, 10],
  suppliers: [4, 6, 9],
} as const;

export type StakeholderId = 'patients' | 'providers' | 'payers' | 'government' | 'suppliers';

export interface PowerRelationship {
  gainsFrom: StakeholderId[];
  losesTo: StakeholderId[];
  transferRatio: number; // 0.0 to 1.0
}

export type PowerRelationships = Record<StakeholderId, PowerRelationship>;

export interface PowerLevels {
  patients: number;
  providers: number;
  payers: number;
  government: number;
  suppliers: number;
}

/**
 * Get the 3-state index (0=Low, 1=Mid, 2=High) for a stakeholder's current power level
 */
export function getPowerStateIndex(stakeholder: StakeholderId, currentPower: number): number {
  const steps = POWER_STEPS[stakeholder];
  
  // Find closest match
  const distances = steps.map(step => Math.abs(step - currentPower));
  const minIndex = distances.indexOf(Math.min(...distances));
  
  return minIndex;
}

/**
 * Cycle to the next power state (Low → Mid → High → Low)
 * Returns the new power level
 */
export function cycleToNextPowerState(stakeholder: StakeholderId, currentPower: number): number {
  const currentIndex = getPowerStateIndex(stakeholder, currentPower);
  const steps = POWER_STEPS[stakeholder];
  const nextIndex = (currentIndex + 1) % steps.length;
  
  return steps[nextIndex];
}

/**
 * Cycle to the previous power state (High → Mid → Low → High)
 * Returns the new power level
 */
export function cycleToPreviousPowerState(stakeholder: StakeholderId, currentPower: number): number {
  const currentIndex = getPowerStateIndex(stakeholder, currentPower);
  const steps = POWER_STEPS[stakeholder];
  const prevIndex = (currentIndex - 1 + steps.length) % steps.length;
  
  return steps[prevIndex];
}

/**
 * Snap a power value to the nearest discrete POWER_STEPS value
 */
function snapToPowerStep(stakeholder: StakeholderId, power: number): number {
  const steps = POWER_STEPS[stakeholder];
  
  // Find closest step
  let closestStep = steps[0];
  let minDistance = Math.abs(power - closestStep);
  
  for (const step of steps) {
    const distance = Math.abs(power - step);
    if (distance < minDistance) {
      minDistance = distance;
      closestStep = step;
    }
  }
  
  return closestStep;
}

/**
 * Apply zero-sum power rebalancing when one stakeholder's power changes
 * Returns updated power levels for all affected stakeholders
 * 
 * IMPORTANT: This function ensures:
 * 1. All power levels stay within valid POWER_STEPS
 * 2. Power transfers are zero-sum (what one gains, others lose)
 * 3. Final power levels are snapped to discrete POWER_STEPS
 */
export function applyPowerRebalancing(
  stakeholder: StakeholderId,
  newPower: number,
  currentPowerLevels: PowerLevels,
  relationships: PowerRelationships
): { newPowerLevels: PowerLevels; affected: StakeholderId[] } {
  const oldPower = currentPowerLevels[stakeholder];
  const delta = newPower - oldPower;
  
  if (delta === 0) {
    return { newPowerLevels: currentPowerLevels, affected: [] };
  }

  const newPowerLevels = { ...currentPowerLevels };
  newPowerLevels[stakeholder] = newPower;
  
  const affected: StakeholderId[] = [];
  const relationship = relationships[stakeholder];
  
  if (!relationship) {
    console.warn(`No relationship rules found for ${stakeholder}`);
    return { newPowerLevels, affected };
  }

  if (delta > 0) {
    // Stakeholder gaining power - take from gainsFrom stakeholders
    const { gainsFrom, transferRatio } = relationship;
    
    if (gainsFrom.length === 0) {
      return { newPowerLevels, affected };
    }

    // Calculate how much power to transfer (zero-sum)
    const totalTransfer = delta;
    const transferPerStakeholder = totalTransfer / gainsFrom.length;

    for (const targetStakeholder of gainsFrom) {
      const currentTargetPower = newPowerLevels[targetStakeholder];
      const rawNewPower = currentTargetPower - (transferPerStakeholder * transferRatio);
      
      // Snap to nearest discrete power step
      const newTargetPower = snapToPowerStep(targetStakeholder, rawNewPower);
      
      // Ensure minimum power
      const finalPower = Math.max(POWER_STEPS[targetStakeholder][0], newTargetPower);
      
      if (finalPower !== currentTargetPower) {
        newPowerLevels[targetStakeholder] = finalPower;
        affected.push(targetStakeholder);
      }
    }
  } else {
    // Stakeholder losing power - give to losesTo stakeholders
    const { losesTo, transferRatio } = relationship;
    
    if (losesTo.length === 0) {
      return { newPowerLevels, affected };
    }

    // Calculate how much power to transfer (zero-sum)
    const totalTransfer = Math.abs(delta);
    const transferPerStakeholder = totalTransfer / losesTo.length;

    for (const targetStakeholder of losesTo) {
      const currentTargetPower = newPowerLevels[targetStakeholder];
      const rawNewPower = currentTargetPower + (transferPerStakeholder * transferRatio);
      
      // Snap to nearest discrete power step
      const newTargetPower = snapToPowerStep(targetStakeholder, rawNewPower);
      
      // Ensure maximum power
      const finalPower = Math.min(POWER_STEPS[targetStakeholder][2], newTargetPower);
      
      if (finalPower !== currentTargetPower) {
        newPowerLevels[targetStakeholder] = finalPower;
        affected.push(targetStakeholder);
      }
    }
  }

  return { newPowerLevels, affected };
}

/**
 * Recalculate impact scores based on power levels
 * Uses the formula:
 * - Positive impacts: actual = theoretical × (power / 10)
 * - Negative impacts: actual = theoretical × (1 - power / 10)
 */
export function recalculateImpactScore(theoreticalImpact: number, power: number): number {
  if (theoreticalImpact > 0) {
    return Math.round(theoreticalImpact * (power / 10));
  } else if (theoreticalImpact < 0) {
    return Math.round(theoreticalImpact * (1 - power / 10));
  }
  return 0;
}

/**
 * Get power state label for display
 */
export function getPowerStateLabel(stakeholder: StakeholderId, power: number): string {
  const index = getPowerStateIndex(stakeholder, power);
  const labels = ['Low', 'Mid', 'High'];
  return labels[index];
}

/**
 * Check if stakeholder can increase power (not already at max)
 */
export function canIncreasePower(stakeholder: StakeholderId, currentPower: number): boolean {
  const steps = POWER_STEPS[stakeholder];
  const maxPower = steps[steps.length - 1];
  return currentPower < maxPower;
}

/**
 * Check if stakeholder can decrease power (not already at min)
 */
export function canDecreasePower(stakeholder: StakeholderId, currentPower: number): boolean {
  const steps = POWER_STEPS[stakeholder];
  const minPower = steps[0];
  return currentPower > minPower;
}
