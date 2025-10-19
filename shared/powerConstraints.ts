// Power constraints for stakeholders - defines realistic min/max/default values

export interface PowerConstraint {
  min: number;
  max: number;
  default: number;
}

export const mainPowerConstraints: Record<string, PowerConstraint> = {
  patients: { min: 1, max: 7, default: 3 },
  providers: { min: 5, max: 10, default: 7 },
  payers: { min: 6, max: 10, default: 8 },
  government: { min: 4, max: 10, default: 9 },
  suppliers: { min: 4, max: 9, default: 7 }
};

export const subPowerConstraints: Record<string, PowerConstraint> = {
  // Patients sub-stakeholders
  employerCommercial: { min: 2, max: 6, default: 4 },
  medicare: { min: 5, max: 10, default: 8 },
  medicaid: { min: 1, max: 3, default: 2 },
  individualACA: { min: 1, max: 5, default: 3 },
  uninsured: { min: 1, max: 2, default: 1 },
  
  // Providers sub-stakeholders
  hospitalSystems: { min: 7, max: 10, default: 9 },
  independentPhysicians: { min: 4, max: 8, default: 6 },
  behavioralHealth: { min: 2, max: 6, default: 4 },
  postAcuteLTC: { min: 3, max: 7, default: 5 },
  ambulatoryCenters: { min: 4, max: 8, default: 6 },
  
  // Payers sub-stakeholders
  commercialInsurers: { min: 7, max: 10, default: 9 },
  employerSelfInsured: { min: 5, max: 9, default: 7 },
  pbms: { min: 7, max: 10, default: 8 },
  medicareAdvantage: { min: 6, max: 10, default: 8 },
  medicaidManagedCare: { min: 4, max: 8, default: 6 },
  
  // Government sub-stakeholders
  federalExecutive: { min: 6, max: 10, default: 9 },
  federalLegislative: { min: 5, max: 10, default: 10 },
  stateGovernment: { min: 4, max: 9, default: 7 },
  regulatoryBodies: { min: 4, max: 8, default: 6 },
  publicHealth: { min: 2, max: 7, default: 5 },
  
  // Suppliers sub-stakeholders
  pharmaBiotech: { min: 7, max: 10, default: 9 },
  medicalDevices: { min: 5, max: 9, default: 7 },
  healthIT: { min: 5, max: 9, default: 7 },
  digitalHealth: { min: 3, max: 7, default: 5 },
  businessServices: { min: 4, max: 8, default: 6 }
};
