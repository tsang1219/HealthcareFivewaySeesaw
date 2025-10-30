
/**
 * Baseline power profiles for all stakeholders
 * Each stakeholder has 4 power dimensions (0-10 scale):
 * - marketPower: pricing leverage, commercial control
 * - policyPower: lobbying, regulatory influence
 * - operationalPower: delivery control, infrastructure, tech
 * - publicPower: sympathy, legitimacy, media favor
 */

export interface PowerProfile {
  marketPower: number;
  policyPower: number;
  operationalPower: number;
  publicPower: number;
}

export interface StakeholderPowerProfile {
  main: PowerProfile;
  sub: Record<string, PowerProfile>;
}

export const POWER_PROFILES: Record<string, StakeholderPowerProfile> = {
  patients: {
    main: {
      marketPower: 2,
      policyPower: 3,
      operationalPower: 1,
      publicPower: 8,
    },
    sub: {
      commercial: {
        marketPower: 3,
        policyPower: 2,
        operationalPower: 1,
        publicPower: 6,
      },
      medicare: {
        marketPower: 2,
        policyPower: 5,
        operationalPower: 1,
        publicPower: 9,
      },
      medicaid: {
        marketPower: 1,
        policyPower: 2,
        operationalPower: 1,
        publicPower: 7,
      },
      uninsured: {
        marketPower: 1,
        policyPower: 1,
        operationalPower: 1,
        publicPower: 9,
      },
      advocacy: {
        marketPower: 2,
        policyPower: 4,
        operationalPower: 2,
        publicPower: 8,
      },
    },
  },
  providers: {
    main: {
      marketPower: 9,
      policyPower: 8,
      operationalPower: 9,
      publicPower: 4,
    },
    sub: {
      hospitals: {
        marketPower: 9,
        policyPower: 9,
        operationalPower: 8,
        publicPower: 4,
      },
      physicians: {
        marketPower: 6,
        policyPower: 7,
        operationalPower: 9,
        publicPower: 6,
      },
      behavioral: {
        marketPower: 4,
        policyPower: 3,
        operationalPower: 6,
        publicPower: 7,
      },
      postAcute: {
        marketPower: 5,
        policyPower: 4,
        operationalPower: 7,
        publicPower: 5,
      },
      ambulatory: {
        marketPower: 7,
        policyPower: 5,
        operationalPower: 8,
        publicPower: 4,
      },
    },
  },
  payers: {
    main: {
      marketPower: 8,
      policyPower: 9,
      operationalPower: 7,
      publicPower: 2,
    },
    sub: {
      insurers: {
        marketPower: 9,
        policyPower: 9,
        operationalPower: 8,
        publicPower: 2,
      },
      employers: {
        marketPower: 7,
        policyPower: 7,
        operationalPower: 5,
        publicPower: 5,
      },
      pbms: {
        marketPower: 9,
        policyPower: 8,
        operationalPower: 9,
        publicPower: 1,
      },
      govPrograms: {
        marketPower: 8,
        policyPower: 10,
        operationalPower: 6,
        publicPower: 6,
      },
      brokers: {
        marketPower: 4,
        policyPower: 5,
        operationalPower: 4,
        publicPower: 3,
      },
    },
  },
  government: {
    main: {
      marketPower: 6,
      policyPower: 10,
      operationalPower: 5,
      publicPower: 5,
    },
    sub: {
      programAdmin: {
        marketPower: 7,
        policyPower: 10,
        operationalPower: 6,
        publicPower: 5,
      },
      regulatory: {
        marketPower: 5,
        policyPower: 10,
        operationalPower: 7,
        publicPower: 6,
      },
      publicHealth: {
        marketPower: 3,
        policyPower: 7,
        operationalPower: 6,
        publicPower: 7,
      },
      policy: {
        marketPower: 6,
        policyPower: 10,
        operationalPower: 4,
        publicPower: 5,
      },
      stateLocal: {
        marketPower: 5,
        policyPower: 8,
        operationalPower: 6,
        publicPower: 6,
      },
    },
  },
  suppliers: {
    main: {
      marketPower: 7,
      policyPower: 9,
      operationalPower: 8,
      publicPower: 3,
    },
    sub: {
      pharma: {
        marketPower: 9,
        policyPower: 10,
        operationalPower: 8,
        publicPower: 2,
      },
      devices: {
        marketPower: 8,
        policyPower: 8,
        operationalPower: 9,
        publicPower: 4,
      },
      healthIT: {
        marketPower: 8,
        policyPower: 7,
        operationalPower: 10,
        publicPower: 4,
      },
      digital: {
        marketPower: 5,
        policyPower: 4,
        operationalPower: 7,
        publicPower: 6,
      },
      services: {
        marketPower: 6,
        policyPower: 6,
        operationalPower: 7,
        publicPower: 3,
      },
    },
  },
};

/**
 * Helper function to get a stakeholder's power profile
 */
export function getPowerProfile(
  stakeholder: string,
  isSubStakeholder = false,
  parentStakeholder?: string
): PowerProfile | null {
  if (isSubStakeholder && parentStakeholder) {
    return POWER_PROFILES[parentStakeholder]?.sub[stakeholder] || null;
  }
  return POWER_PROFILES[stakeholder]?.main || null;
}

/**
 * Helper function to calculate overall power score from 4 dimensions
 * Uses weighted average: policy (40%), market (30%), operational (20%), public (10%)
 */
export function calculateOverallPower(profile: PowerProfile): number {
  return Math.round(
    profile.policyPower * 0.4 +
      profile.marketPower * 0.3 +
      profile.operationalPower * 0.2 +
      profile.publicPower * 0.1
  );
}
