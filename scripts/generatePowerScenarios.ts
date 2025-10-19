import Anthropic from '@anthropic-ai/sdk';
import fs from 'fs';
import path from 'path';

if (!process.env.ANTHROPIC_API_KEY) {
  console.error('ERROR: ANTHROPIC_API_KEY environment variable not set');
  process.exit(1);
}

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Rate limiting helper with exponential backoff
async function rateLimitedCall<T>(fn: () => Promise<T>, delayMs: number = 1200): Promise<T> {
  let retries = 0;
  const maxRetries = 3;
  
  while (retries < maxRetries) {
    try {
      const result = await fn();
      await new Promise(resolve => setTimeout(resolve, delayMs));
      return result;
    } catch (error: any) {
      if (error.status === 429 && retries < maxRetries - 1) {
        const backoffMs = delayMs * Math.pow(2, retries);
        console.log(`  Rate limited, waiting ${backoffMs}ms before retry...`);
        await new Promise(resolve => setTimeout(resolve, backoffMs));
        retries++;
      } else {
        throw error;
      }
    }
  }
  throw new Error('Max retries exceeded');
}

// Power scenario definitions with policy prompts
const POWER_SCENARIOS = [
  {
    id: 'status_quo',
    name: 'Status Quo',
    description: 'Current healthcare power distribution - hospitals and payers dominate',
    insight: 'Hospitals (7) and payers (8) control the system while patients (3) have minimal voice',
    powerLevels: { patients: 3, providers: 7, payers: 8, government: 9, suppliers: 7 },
    relationships: {
      patients: { gainsFrom: ['providers', 'payers'], losesTo: ['providers', 'payers'], transferRatio: 0.7 },
      providers: { gainsFrom: ['patients', 'payers'], losesTo: ['patients', 'government'], transferRatio: 0.8 },
      payers: { gainsFrom: ['patients', 'providers'], losesTo: ['patients', 'government'], transferRatio: 0.8 },
      government: { gainsFrom: ['providers', 'payers'], losesTo: ['providers', 'payers'], transferRatio: 1.0 },
      suppliers: { gainsFrom: ['payers'], losesTo: ['government', 'payers'], transferRatio: 0.6 },
    },
    policyPrompt: 'Analyze the current U.S. healthcare system with existing power dynamics where hospital systems have consolidated significantly (power 7), insurance companies control access (power 8), government has regulatory authority but limited enforcement (power 9), and patients have minimal organized power (power 3).',
  },
  {
    id: 'hospital_monopoly',
    name: 'Hospital Monopoly',
    description: 'Maximum hospital consolidation with regional monopolies',
    insight: 'Hospital systems at maximum power (10) dominate all other stakeholders',
    powerLevels: { patients: 1, providers: 10, payers: 5, government: 4, suppliers: 5 },
    relationships: {
      patients: { gainsFrom: ['providers'], losesTo: ['providers'], transferRatio: 1.0 },
      providers: { gainsFrom: ['patients', 'payers', 'government'], losesTo: ['patients'], transferRatio: 0.5 },
      payers: { gainsFrom: ['providers'], losesTo: ['providers'], transferRatio: 0.8 },
      government: { gainsFrom: ['providers'], losesTo: ['providers'], transferRatio: 1.0 },
      suppliers: { gainsFrom: [], losesTo: [], transferRatio: 0.0 },
    },
    policyPrompt: 'Analyze a healthcare system where hospital consolidation has reached its peak with regional monopolies controlling all aspects of care delivery. Hospitals have maximum bargaining power (10) over insurers, patients, and even government regulators. Patients have virtually no alternatives (power 1), government oversight is weak (power 4), and insurers struggle to negotiate (power 5).',
  },
  {
    id: 'patient_uprising',
    name: 'Patient Uprising',
    description: 'Organized patient advocacy achieves AARP-level power',
    insight: 'Patients gain significant power (7) through organization and advocacy',
    powerLevels: { patients: 7, providers: 6, payers: 7, government: 9, suppliers: 6 },
    relationships: {
      patients: { gainsFrom: ['providers', 'payers'], losesTo: ['providers', 'payers'], transferRatio: 1.0 },
      providers: { gainsFrom: ['patients'], losesTo: ['patients', 'government'], transferRatio: 0.9 },
      payers: { gainsFrom: ['patients'], losesTo: ['patients', 'government'], transferRatio: 0.9 },
      government: { gainsFrom: [], losesTo: ['providers', 'payers'], transferRatio: 0.7 },
      suppliers: { gainsFrom: ['payers'], losesTo: ['government'], transferRatio: 0.6 },
    },
    policyPrompt: 'Analyze a healthcare system where patients have organized into AARP-level advocacy groups with significant political power (7). Patient organizations successfully lobby for protections, transparency, and rights that meaningfully constrain both providers (power 6) and payers (power 7). Strong government enforcement (power 9) backs patient protections.',
  },
  {
    id: 'payer_dominance',
    name: 'Payer Dominance',
    description: 'Insurance/PBM consolidation reaches maximum concentration',
    insight: 'Payers at maximum power (10) control access and pricing for all',
    powerLevels: { patients: 2, providers: 6, payers: 10, government: 7, suppliers: 4 },
    relationships: {
      patients: { gainsFrom: ['payers', 'government'], losesTo: ['payers'], transferRatio: 0.8 },
      providers: { gainsFrom: ['payers'], losesTo: ['payers'], transferRatio: 0.9 },
      payers: { gainsFrom: ['patients', 'providers', 'suppliers'], losesTo: ['government'], transferRatio: 0.7 },
      government: { gainsFrom: ['payers'], losesTo: ['payers'], transferRatio: 1.0 },
      suppliers: { gainsFrom: ['providers'], losesTo: ['payers'], transferRatio: 0.8 },
    },
    policyPrompt: 'Analyze a healthcare system where insurance companies and PBMs have consolidated to maximum power (10), controlling access to care, reimbursement rates, and drug formularies. Patients (power 2) and suppliers (power 4) have little leverage. Even providers (power 6) must accept payer terms. Government has some regulatory power (7) but faces intense lobbying.',
  },
  {
    id: 'government_takeover',
    name: 'Government Takeover',
    description: 'Strong regulatory state with robust enforcement capacity',
    insight: 'Government at maximum power (10) with ability to enforce regulations',
    powerLevels: { patients: 4, providers: 6, payers: 3, government: 10, suppliers: 4 },
    relationships: {
      patients: { gainsFrom: ['government'], losesTo: ['government'], transferRatio: 0.9 },
      providers: { gainsFrom: ['government'], losesTo: ['government'], transferRatio: 0.8 },
      payers: { gainsFrom: ['government'], losesTo: ['government'], transferRatio: 1.0 },
      government: { gainsFrom: ['providers', 'payers', 'suppliers'], losesTo: ['providers', 'payers'], transferRatio: 0.8 },
      suppliers: { gainsFrom: ['government'], losesTo: ['government'], transferRatio: 0.9 },
    },
    policyPrompt: 'Analyze a healthcare system with a strong regulatory state that has maximum enforcement power (10). Government sets prices, quality standards, and coverage requirements with robust compliance mechanisms. Private payers are heavily regulated (power 3), while providers (power 6) and suppliers (power 4) must comply with strict government mandates. Patients (power 4) benefit from protections but have limited choice.',
  },
  {
    id: 'pharma_unchecked',
    name: 'Pharma Unchecked',
    description: 'Pharmaceutical industry with minimal pricing regulation',
    insight: 'Suppliers reach maximum power (10) through patent monopolies and weak regulation',
    powerLevels: { patients: 2, providers: 7, payers: 6, government: 5, suppliers: 10 },
    relationships: {
      patients: { gainsFrom: ['suppliers', 'government'], losesTo: ['suppliers'], transferRatio: 0.8 },
      providers: { gainsFrom: ['suppliers'], losesTo: ['suppliers'], transferRatio: 0.7 },
      payers: { gainsFrom: ['suppliers'], losesTo: ['suppliers'], transferRatio: 0.8 },
      government: { gainsFrom: ['suppliers'], losesTo: ['suppliers'], transferRatio: 0.9 },
      suppliers: { gainsFrom: ['patients', 'payers', 'government'], losesTo: ['government'], transferRatio: 0.6 },
    },
    policyPrompt: 'Analyze a healthcare system where pharmaceutical and device manufacturers have maximum pricing power (10) through patent monopolies and minimal regulation. Government oversight is weak (power 5), allowing suppliers to set prices unilaterally. Payers (power 6) and providers (power 7) struggle to negotiate, while patients (power 2) face high out-of-pocket costs with no alternatives.',
  },
  {
    id: 'tech_disruption',
    name: 'Tech Disruption',
    description: 'Big tech successfully enters healthcare at scale',
    insight: 'Technology companies gain major power (9) as new healthcare players',
    powerLevels: { patients: 4, providers: 5, payers: 6, government: 8, suppliers: 9 },
    relationships: {
      patients: { gainsFrom: ['suppliers'], losesTo: ['providers', 'payers'], transferRatio: 0.8 },
      providers: { gainsFrom: ['suppliers'], losesTo: ['suppliers'], transferRatio: 0.9 },
      payers: { gainsFrom: ['suppliers'], losesTo: ['suppliers'], transferRatio: 0.8 },
      government: { gainsFrom: ['suppliers'], losesTo: ['suppliers'], transferRatio: 0.7 },
      suppliers: { gainsFrom: ['providers', 'payers'], losesTo: ['government'], transferRatio: 0.7 },
    },
    policyPrompt: 'Analyze a healthcare system where major technology companies (Google, Amazon, Apple) have successfully entered healthcare at scale as suppliers (power 9). They provide AI diagnostics, virtual care platforms, and health data infrastructure that disrupts traditional providers (power 5) and payers (power 6). Government (power 8) tries to regulate big tech while patients (power 4) gain some benefits from innovation.',
  },
  {
    id: 'employer_coalition',
    name: 'Employer Coalition',
    description: 'Major employers coordinate to control healthcare costs',
    insight: 'Employers organize (boosting payer power to 6) to counter provider pricing',
    powerLevels: { patients: 4, providers: 6, payers: 6, government: 8, suppliers: 6 },
    relationships: {
      patients: { gainsFrom: ['payers'], losesTo: ['payers', 'providers'], transferRatio: 0.8 },
      providers: { gainsFrom: ['payers'], losesTo: ['patients', 'government'], transferRatio: 0.8 },
      payers: { gainsFrom: ['providers'], losesTo: ['providers', 'government'], transferRatio: 0.9 },
      government: { gainsFrom: ['providers', 'payers'], losesTo: ['providers', 'payers'], transferRatio: 0.8 },
      suppliers: { gainsFrom: ['payers'], losesTo: ['payers'], transferRatio: 0.7 },
    },
    policyPrompt: 'Analyze a healthcare system where large employers have formed coalitions to negotiate directly with providers and control costs. This employer organizing boosts effective payer power to 6, creating more balance with providers (power 6). Government provides moderate oversight (power 8). Patients (power 4) benefit from employer advocacy while suppliers (power 6) face coordinated purchasing.',
  },
  {
    id: 'regulatory_collapse',
    name: 'Regulatory Collapse',
    description: 'Government enforcement capability eliminated',
    insight: 'Weak government (3) allows providers (9) and payers (9) to dominate unchecked',
    powerLevels: { patients: 1, providers: 9, payers: 9, government: 3, suppliers: 8 },
    relationships: {
      patients: { gainsFrom: ['providers', 'payers'], losesTo: ['providers', 'payers'], transferRatio: 0.9 },
      providers: { gainsFrom: ['patients', 'government'], losesTo: ['government'], transferRatio: 0.8 },
      payers: { gainsFrom: ['patients', 'government'], losesTo: ['government'], transferRatio: 0.8 },
      government: { gainsFrom: ['providers', 'payers'], losesTo: ['providers', 'payers', 'suppliers'], transferRatio: 1.0 },
      suppliers: { gainsFrom: ['government'], losesTo: ['government'], transferRatio: 0.7 },
    },
    policyPrompt: 'Analyze a healthcare system where government regulatory enforcement has collapsed (power 3) due to budget cuts, political capture, or legislative restrictions. Providers (power 9) and payers (power 9) operate with minimal oversight, while suppliers (power 8) also gain power. Patients (power 1) have virtually no protections or recourse, facing the full market power of consolidated industries.',
  },
  {
    id: 'democratic_balance',
    name: 'Democratic Balance',
    description: 'Hypothetical equal power distribution across all stakeholders',
    insight: 'All stakeholders at equal power (6) - theoretical balanced state',
    powerLevels: { patients: 6, providers: 6, payers: 6, government: 6, suppliers: 6 },
    relationships: {
      patients: { gainsFrom: ['providers', 'payers'], losesTo: ['providers', 'payers'], transferRatio: 0.8 },
      providers: { gainsFrom: ['patients', 'payers'], losesTo: ['patients', 'government'], transferRatio: 0.8 },
      payers: { gainsFrom: ['patients', 'providers'], losesTo: ['patients', 'government'], transferRatio: 0.8 },
      government: { gainsFrom: ['providers', 'payers'], losesTo: ['providers', 'payers'], transferRatio: 0.8 },
      suppliers: { gainsFrom: ['payers'], losesTo: ['government'], transferRatio: 0.8 },
    },
    policyPrompt: 'Analyze a hypothetical healthcare system where all stakeholders have achieved equal power (6/10). Patients have strong advocacy organizations, providers have professional autonomy but not monopoly power, payers face balanced competition, government has effective but not excessive regulation, and suppliers operate in competitive markets. This represents a theoretical equilibrium where no single stakeholder can dominate.',
  },
];

async function generateFullScenario(powerScenario: typeof POWER_SCENARIOS[0]) {
  const prompt = `You are analyzing healthcare power dynamics. Generate a complete policy scenario analysis for the following power distribution.

${powerScenario.policyPrompt}

POWER LEVELS (1-10 scale):
- Patients: ${powerScenario.powerLevels.patients}
- Providers: ${powerScenario.powerLevels.providers}
- Payers: ${powerScenario.powerLevels.payers}
- Government: ${powerScenario.powerLevels.government}
- Suppliers: ${powerScenario.powerLevels.suppliers}

Generate a comprehensive analysis with:

1. MAIN STAKEHOLDER IMPACTS (-10 to +10 for each timeframe)
   - Immediate (0-1 year)
   - Five-year (2-7 years)
   - Ten-year (8-15 years)

2. MAIN STAKEHOLDER JUSTIFICATIONS
   Explain how each stakeholder's power level affects their outcomes in each timeframe.

3. SUB-STAKEHOLDER IMPACTS (all 25 sub-categories)
   - Patients: Medicaid Recipients, Medicare Beneficiaries, Privately Insured, Uninsured, High-Cost Patients
   - Providers: Hospitals, Primary Care, Specialists, Rural Providers, Safety-Net Providers
   - Payers: Commercial Insurance, Medicare Advantage, Medicaid MCOs, Pharmacy Benefit Managers, Self-Insured Employers
   - Government: CMS, State Medicaid, FDA, Congress, State Legislatures
   - Suppliers: Pharmaceutical, Medical Devices, Technology/IT, Diagnostics, Staffing Agencies

4. SUB-STAKEHOLDER JUSTIFICATIONS
   For each sub-stakeholder in each timeframe.

5. KEY INSIGHTS (3-5 insights)
   Focus on power dynamics, surprising winners/losers, and counter-intuitive findings.

Return ONLY valid JSON matching this structure:
{
  "impacts": {
    "immediate": {
      "patients": { "score": -5, "power": 3 },
      "providers": { "score": 8, "power": 7 },
      "payers": { "score": 6, "power": 8 },
      "government": { "score": -2, "power": 9 },
      "suppliers": { "score": 4, "power": 7 }
    },
    "fiveYear": { ... },
    "tenYear": { ... }
  },
  "justifications": {
    "immediate": {
      "patients": "Justification text...",
      "providers": "Justification text...",
      ...
    },
    "fiveYear": { ... },
    "tenYear": { ... }
  },
  "subStakeholders": {
    "patients": {
      "impacts": {
        "immediate": {
          "medicaid": { "score": -7, "power": 2 },
          "medicare": { "score": -3, "power": 4 },
          "privatelyInsured": { "score": -4, "power": 3 },
          "uninsured": { "score": -9, "power": 1 },
          "highCost": { "score": -6, "power": 2 }
        },
        "fiveYear": { ... },
        "tenYear": { ... }
      },
      "justifications": {
        "immediate": {
          "medicaid": "Justification...",
          "medicare": "Justification...",
          ...
        },
        "fiveYear": { ... },
        "tenYear": { ... }
      }
    },
    "providers": { ... },
    "payers": { ... },
    "government": { ... },
    "suppliers": { ... }
  },
  "insights": [
    {
      "type": "power_dynamic",
      "description": "Key finding about power relationships",
      "significance": "high",
      "timeframe": "immediate"
    }
  ]
}`;

  try {
    console.log(`Generating full scenario for: ${powerScenario.name}`);
    
    const message = await rateLimitedCall(async () => {
      return client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 8000,
        messages: [{ role: 'user', content: prompt }],
      });
    }, 1500); // 1.5 second delay between calls

    const content = message.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type');
    }

    // Parse the JSON response
    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const scenarioData = JSON.parse(jsonMatch[0]);
    
    return {
      id: powerScenario.id,
      name: powerScenario.name,
      description: powerScenario.description,
      changeType: 'system', // These are system-level power scenarios
      changeDrivers: ['power-dynamics', 'market-structure'],
      scope: 'national',
      powerScenarioId: powerScenario.id,
      ...scenarioData,
    };
  } catch (error) {
    console.error(`Error generating scenario for ${powerScenario.id}:`, error);
    throw error;
  }
}

async function main() {
  console.log('=== Power Scenario Generation Script ===\n');
  console.log(`Generating ${POWER_SCENARIOS.length} complete policy scenarios...`);
  console.log(`Estimated time: ${POWER_SCENARIOS.length * 2} minutes`);
  console.log(`Estimated cost: ~$${(POWER_SCENARIOS.length * 0.10).toFixed(2)}\n`);

  // Create output directory
  const outputDir = path.join(process.cwd(), 'seed-data');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Save power scenario metadata
  console.log('Saving power scenario metadata...');
  fs.writeFileSync(
    path.join(outputDir, 'powerScenarios.json'),
    JSON.stringify(
      POWER_SCENARIOS.map(s => ({
        id: s.id,
        name: s.name,
        description: s.description,
        insight: s.insight,
        powerLevels: s.powerLevels,
        relationships: s.relationships,
      })),
      null,
      2
    )
  );
  console.log(`✓ Saved power scenario metadata\n`);

  // Generate full scenarios
  const completeScenarios: any[] = [];
  
  for (let i = 0; i < POWER_SCENARIOS.length; i++) {
    const scenario = POWER_SCENARIOS[i];
    console.log(`\n[${i + 1}/${POWER_SCENARIOS.length}] Generating: ${scenario.name}`);
    
    try {
      const completeScenario = await generateFullScenario(scenario);
      completeScenarios.push(completeScenario);
      console.log(`  ✓ Complete`);
    } catch (error) {
      console.error(`  ✗ Failed:`, error);
      // Continue with other scenarios
    }
  }

  // Save complete scenarios
  fs.writeFileSync(
    path.join(outputDir, 'completeScenarios.json'),
    JSON.stringify(completeScenarios, null, 2)
  );
  console.log(`\n✓ Saved ${completeScenarios.length} complete scenarios\n`);

  console.log('=== Generation Complete ===');
  console.log(`Output directory: ${outputDir}`);
  console.log(`\nNext step: Run seeding script to load these scenarios into the database`);
}

main().catch(console.error);
