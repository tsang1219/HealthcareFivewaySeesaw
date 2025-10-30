export interface SubStakeholderDetail {
  name: string;
  tagline: string;
  numbers: string;
  want: string;
  stopping: string;
}

export const SUB_STAKEHOLDER_DETAILS: Record<string, Record<string, SubStakeholderDetail>> = {
  patients: {
    employerCommercial: {
      name: "Commercially Insured",
      tagline: "The middle class of patients—decent coverage, decent access, quietly getting screwed on deductibles.",
      numbers: "157M covered lives (49% of US); average deductibles tripled from $500 to $1,500 in 15 years; high-deductible plans now 55% of employer coverage, up from 25%.",
      want: "Lower deductibles, price transparency that actually works, coverage that survives job changes.",
      stopping: "Employers pick the plans and want cheap. Insurers love high deductibles because people avoid care while paying premiums anyway."
    },
    medicare: {
      name: "Medicare Beneficiaries",
      tagline: "Main character energy. AARP makes hospital associations look polite.",
      numbers: "65M beneficiaries, $900B annually (21% of federal budget), 70%+ voter turnout.",
      want: "Dental/vision/hearing coverage and actual drug price negotiation.",
      stopping: "CBO scores kill anything expensive, providers won't take rate cuts to fund it, and Medicare Advantage insurers already captured half the market."
    },
    medicaid: {
      name: "Medicaid Recipients",
      tagline: "Largest patient group in America. Least political power. Left on read.",
      numbers: "85M enrollees (26% of US population), $800B annual spending; Medicaid pays 40-60% of commercial rates so doctors cap Medicaid patients or ghost them entirely.",
      want: "Reimbursement rates that get doctors to answer the phone. Enrollment systems that don't boot them for paperwork errors every six months.",
      stopping: "State budgets make Medicaid the easiest cut. Provider lobbies refuse higher reimbursement. Middle-class voters don't want their taxes funding 'other people's healthcare.'"
    },
    individualACA: {
      name: "Individual/ACA Exchange Market",
      tagline: "Freelancer life. Every premium increase hits different when there's no employer buffer.",
      numbers: "21M enrollees (6% of US population); earn $59K and get $400/month in subsidies, earn $61K and get $0—so your raise costs you $4,800/year.",
      want: "Subsidies that extend further up the income scale. Networks that include actual doctors, not just the ones who couldn't get hospital privileges.",
      stopping: "Too small for real political power. Republicans eliminated the individual mandate penalty, so healthy people bailed, premiums spiked, death spiral initiated."
    },
    uninsured: {
      name: "Uninsured",
      tagline: "NPC status. No organized voice, no political representation, no leverage.",
      numbers: "26M people (8% of US); face highest prices (hospitals charge 'chargemaster' rates with no negotiation); medical bankruptcy is leading cause of personal bankruptcy.",
      want: "Any coverage at all. Medicaid expansion, public option, subsidies that work. Literally any systematic solution.",
      stopping: "They don't vote at rates that matter. States refused Medicaid expansion specifically to avoid covering them. Employers keep workers under full-time to dodge benefit requirements."
    }
  },
  providers: {
    hospitalSystems: {
      name: "Hospital Systems",
      tagline: "Final boss energy. Regional monopolies with pricing power that makes payers sweat.",
      numbers: "5,200 hospitals, 6.5M employees, $1.3T revenue (5% of GDP), employ 70%+ of physicians.",
      want: "Higher commercial rates to cross-subsidize Medicare/Medicaid. Facility fees for hospital-owned clinics. Continuation of 340B drug program worth billions.",
      stopping: "Payers pushing narrow networks. Government moving toward site-neutral payment. Public anger about surprise billing despite being the biggest employer in most towns."
    },
    independentPhysicians: {
      name: "Independent Physician Practices",
      tagline: "Player Two Has Left the Game. Down from 60% to 30% of physicians in two decades.",
      numbers: "300K physicians still independent; Medicare cuts rates 2% while compliance costs rise 15% annually.",
      want: "Relief from administrative requirements designed for large systems. Prior authorization reform. Policy that stops accidentally incentivizing their extinction.",
      stopping: "Quality programs require IT infrastructure only large systems can afford. Hospital employment offers stability when your margins are 2-3%."
    },
    behavioralHealth: {
      name: "Behavioral Health Providers",
      tagline: "The group project member who actually cares. Everyone supports mental health until it's time to pay for it.",
      numbers: "600K active clinicians, severe workforce shortage, 6-month waits normal, ~50% don't accept insurance because reimbursement is 20-50% below other specialties.",
      want: "Reimbursement parity that's actually enforced. Prior authorization elimination. Workforce funding. Mental health parity laws that aren't just vibes.",
      stopping: "Payers treat mental health as discretionary cost to minimize. Nobody enforces parity laws because it would increase costs. Stigma affects policy despite public statements."
    },
    postAcuteLTC: {
      name: "Post-Acute & Long-Term Care",
      tagline: "Always the bridesmaid. Government-dependent means perpetually vulnerable to rate cuts.",
      numbers: "15K nursing homes, 12K home health agencies, 4M workers, 70%+ revenue from Medicare/Medicaid, 50-100% staff turnover.",
      want: "Medicare/Medicaid reimbursement covering actual costs. Relief from readmission penalties they can't control. Recognition that keeping people out of hospitals saves money.",
      stopping: "Easy targets for spending cuts. Quality problems undermine advocacy. Hospitals have more political power and shift blame downstream for readmissions."
    },
    ambulatoryCenters: {
      name: "Ambulatory Specialty Centers",
      tagline: "The streaming service to hospitals' cable. Cost 30-60% less, better experience, equal outcomes—somehow still losing.",
      numbers: "6K ASCs, 11K urgent care centers, 8K imaging centers; same service costs $1,000 at hospital, $400 at ASC, but Medicare pays hospital $1,200 and ASC $400.",
      want: "Site-neutral payment eliminating hospital facility fee advantage. Certificate-of-need law reform. Equal network access without arbitrary restrictions.",
      stopping: "Hospital lobbying to preserve billions in facility fees. CON laws in 35 states let hospitals block ASC construction by claiming 'community doesn't need more surgical capacity' (translation: we don't want competition)."
    }
  },
  payers: {
    commercialInsurers: {
      name: "Commercial Health Insurers",
      tagline: "The house always wins. Make money when people don't use healthcare.",
      numbers: "Top 5 control 50%+ market, ~157M covered lives, $1T+ revenue.",
      want: "Higher premiums (but not too high or employers revolt), narrow networks, PBM rebate opacity, continued Medicare Advantage overpayments.",
      stopping: "Employers pushing back on rate increases. Medical loss ratio requirements capping profits. Most hated industry means constant political heat."
    },
    employerSelfInsured: {
      name: "Employer Self-Insured Plans",
      tagline: "Quiet money. Your 'UnitedHealthcare' plan? That's actually your employer self-insured with United just processing paperwork.",
      numbers: "100M covered lives (60% of employer market), mostly Fortune 500; ERISA pre-emption lets them dodge state insurance regulations.",
      want: "Transparency on provider costs and PBM rebates. Reference-based pricing. Control over drug costs that keep spiking.",
      stopping: "Provider consolidation means hospitals can refuse network terms because they're the only game in town. Can't tell employees 'we don't cover the only hospital within 50 miles.'"
    },
    pbms: {
      name: "PBMs",
      tagline: "The black box. Nobody understands their pricing—including the employers and insurers who hire them.",
      numbers: "Top 3 control 80%+ market (CVS Caremark, Express Scripts, OptumRx); make money on spread pricing, rebates that may or may not pass through, and undisclosed fees.",
      want: "Preserve rebate opacity, maintain formulary control, expand mail-order mandates, avoid regulation (they're technically not insurance).",
      stopping: "FTC investigating. Employers demanding transparency. Bipartisan anger because the pricing model is genuinely incomprehensible and everyone's sure they're overpaying."
    },
    medicareAdvantage: {
      name: "Medicare Advantage Organizations",
      tagline: "The nepo baby. Captured half of Medicare in 20 years through '$0 premium! Gym membership!' marketing.",
      numbers: "32M enrollees (51% of Medicare), 8-12% margins, overpaid 6% per beneficiary vs Traditional Medicare; figured out how to game risk adjustment—document every diagnosis, code aggressively, watch government checks roll.",
      want: "Continuation of overpayments. Minimal oversight on prior auth denials. Ability to use narrow networks while marketing 'extra benefits.'",
      stopping: "Occasional CMS attempts to reduce overpayments. Prior auth denials creating backlash. Investigations into aggressive marketing. Too big to eliminate though—bipartisan support means bulletproof."
    },
    medicaidManagedCare: {
      name: "Medicaid Managed Care Plans",
      tagline: "Contract work. Thin margins, high-need populations, state budget pressures.",
      numbers: "72M enrollees (70%+ of Medicaid), 3-5% margins, state contract dependent; get fixed payment per member, manage care to stay under budget, hope volume makes up for it.",
      want: "Higher capitation rates from states. Multi-year contracts for stability. Flexibility in benefit design.",
      stopping: "State budget constraints make rate increases impossible. Provider networks are terrible because nobody wants Medicaid rates. They're the adjustment variable—when states face deficits, Medicaid MCO rates get cut first."
    }
  },
  government: {
    federalExecutive: {
      name: "Federal Executive Branch (HHS/CMS/FDA)",
      tagline: "Direct regulatory authority, controls 40%+ of healthcare spending. Administrative state has permanence, but political appointees redirect everything overnight.",
      numbers: "CMS sets payment rates for everything. FDA controls drug/device approvals. HHS writes implementing regulations. Medicare and Medicaid spending decisions happen here.",
      want: "Policy implementation that survives administration changes. Budget predictability. Authority to regulate without constant Congressional interference.",
      stopping: "Political override every four years. Congressional budget control. Lobbying shapes rule-making before it's finalized."
    },
    federalLegislative: {
      name: "Congress",
      tagline: "Ultimate lawmaking authority. Only body that can create programs, appropriate money, or restructure markets.",
      numbers: "Budget and appropriations control over Medicare/Medicaid. Last big reform was ACA in 2010 and we're still fighting about it.",
      want: "Incremental changes that don't blow up politically. Looking like they did something about healthcare costs without actually disrupting anything.",
      stopping: "Gridlock makes major reforms impossible. Healthcare lobbying ($600M+/year) means only incremental changes that keep donors happy."
    },
    stateGovernment: {
      name: "State Government",
      tagline: "Controls Medicaid (50% of funding), insurance regulation, professional licensing. Real power, constrained by federal rules and state budgets.",
      numbers: "Certificate of Need laws control facility expansion. Scope of practice battles (can NPs practice independently?). Insurance rate approvals and network adequacy standards. Medicaid expansion was their call—coverage varies wildly by geography.",
      want: "Medicaid flexibility without losing federal matching funds. Authority to regulate insurance without federal pre-emption. Budget relief from healthcare obligations.",
      stopping: "Federal Medicaid rules limit flexibility. State budget constraints make expansion expensive. Provider lobbying on CON laws and scope of practice protects incumbents."
    },
    regulatoryBodies: {
      name: "Regulatory/Accreditation Bodies (Joint Commission, NCQA)",
      tagline: "Quasi-governmental private organizations. Joint Commission accreditation equals Medicare participation—they effectively set quality standards for the entire industry.",
      numbers: "Standard-setting that influences behavior without legal authority. Private entities with limited enforcement beyond reputation, but reputation is everything when you need accreditation to get paid.",
      want: "Industry credibility as legitimate standard-setters. Authority expansion without government takeover. Revenue from accreditation fees.",
      stopping: "Private status means limited enforcement power. Industry pushback when standards get expensive. Government could eliminate their role anytime by creating public alternative."
    },
    publicHealth: {
      name: "Public Health System (CDC, state/local health departments)",
      tagline: "Chronically underfunded (3% of health spending), politically vulnerable. Gets attention during crises, forgotten immediately after.",
      numbers: "Disease surveillance, outbreak response, population health monitoring. NIH research funding drives innovation pipeline, but public health infrastructure itself is perpetually broke.",
      want: "Stable funding that doesn't disappear between crises. Authority that doesn't vary wildly by state. Recognition that prevention is cheaper than treatment.",
      stopping: "Budget dependency makes them easy targets for cuts. COVID showed their weakness—pandemic response powers vary by state, enforcement is limited. Prevention doesn't have a lobbying budget."
    }
  },
  suppliers: {
    pharmaBiotech: {
      name: "Pharmaceutical/Biotech Companies",
      tagline: "Final boss of healthcare lobbying. Patent monopolies mean pricing power that makes everyone else look cute.",
      numbers: "20-30%+ profit margins (highest in healthcare), PhRMA spends $300M+/year lobbying, fund 70% of FDA review costs.",
      want: "Patent protection extension. Pricing freedom. PBM rebate system preservation (hidden from public). Biologic exclusivity. FDA approval speed without safety compromise.",
      stopping: "Political target #1 for drug pricing anger. IRA lets Medicare negotiate on 10 whole drugs. Generic/biosimilar competition eventually. Insulin price spikes turn into election issues."
    },
    medicalDevices: {
      name: "Medical Device Manufacturers",
      tagline: "Less political heat than pharma because pricing is bundled into procedures. You don't see the bill for your hip implant.",
      numbers: "AdvaMed lobbying focuses on protecting device innovation and opposing site-neutral payment (devices used in hospitals paid more than ASC).",
      want: "Continued facility fee advantage (same device, higher payment in hospital). FDA approval pathway predictability. Hospital purchasing power limits via GPOs.",
      stopping: "Face more competition than pharma (fewer monopolies). Hospital GPO purchasing creates countervailing power. Generally fly under radar while pharma takes heat, which is the whole strategy."
    },
    healthIT: {
      name: "Health IT (EHR vendors, HIE platforms)",
      tagline: "Epic and Cerner control 50%+ of hospital market. Nobody rips out their EHR once it's in—costs hundreds of millions.",
      numbers: "Government HITECH subsidies built this market 2009-2014 ($30B+); high switching costs create vendor lock-in; effectively a duopoly.",
      want: "Preservation of vendor lock-in. Interoperability on their terms (not government mandates). Continued government subsidies for 'innovation.'",
      stopping: "Interoperability mandates threaten monopoly power, slowly. Hospitals complaining about implementation costs and usability. Government subsidies dried up but we're stuck with what we bought."
    },
    digitalHealth: {
      name: "Digital Health Platforms (telehealth, apps, remote monitoring)",
      tagline: "Fast-growing, fragmented, nobody knows who pays for what yet.",
      numbers: "COVID accelerated adoption dramatically but didn't solve fundamental questions—does FDA regulate apps? Does FTC regulate health data? Will payers cover telehealth at parity?",
      want: "Regulatory clarity without being regulated. Permanent telehealth reimbursement parity. Business model clarity (B2B? B2C? B2B2C?).",
      stopping: "Regulatory uncertainty on every front. Reimbursement uncertainty—COVID waivers expired. No dominant players means no lobbying power. Fragmented market, fragmented voice."
    },
    businessServices: {
      name: "Healthcare Business Services (GPOs, consulting, revenue cycle, staffing)",
      tagline: "The infrastructure layer nobody thinks about. Essential operational support that extracts rents from the system.",
      numbers: "GPOs are highly concentrated—Vizient, Premier, HealthTrust control 90%+ of hospital purchasing. McKinsey and Big 4 shape industry strategy through advisory work (influence without regulation).",
      want: "Opacity on fee structures. Continued market fragmentation requiring their services. Regulatory exemptions for 'business services' vs 'healthcare.'",
      stopping: "Hospital pressure on GPO fees during margin squeeze. Consulting firms occasionally get scandalized (opioid crisis, anyone?). Revenue cycle outsourcing growing because billing is impossibly complex—which keeps them employed."
    }
  }
};
