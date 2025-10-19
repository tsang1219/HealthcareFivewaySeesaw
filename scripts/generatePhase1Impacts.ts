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

// 10 Healthcare Policy Scenarios
const SCENARIOS = [
  {
    id: 'ps_001',
    name: 'Current State (2025 Baseline)',
    description: 'The world as it exists today',
    details: `Hospital consolidation at ~70% employment of physicians
Top 5 insurers control 50%+ market
CMS administers 40%+ of healthcare spending
PhRMA spending $300M+/year on lobbying`,
    defaultPower: { patients: 3, providers: 7, payers: 8, government: 9, suppliers: 7 },
    characteristic: 'Status quo - established power structures',
  },
  {
    id: 'ps_002',
    name: 'Post-Merger Wave (Regional Monopolies)',
    description: 'Continued hospital M&A creates 3-system markets in most metros',
    details: `FTC loses major merger challenges
Top 10 health systems control 60%+ of urban markets
Certificate of Need laws prevent new hospital entry
Employed physician rate reaches 85%+`,
    defaultPower: { patients: 1, providers: 10, payers: 5, government: 4, suppliers: 5 },
    characteristic: 'Unchecked hospital consolidation wins',
  },
  {
    id: 'ps_003',
    name: 'Medicare Negotiation Expansion',
    description: 'IRA drug pricing expanded to top 100 drugs + commercial spillover',
    details: `Congress expands Medicare negotiation from 10 to 100 drugs
Commercial insurers use Medicare prices as benchmark
PhRMA legal challenges fail
International reference pricing implemented`,
    defaultPower: { patients: 4, providers: 7, payers: 8, government: 10, suppliers: 4 },
    characteristic: 'Government successfully regulates drug pricing',
  },
  {
    id: 'ps_004',
    name: 'PBM-Insurer Vertical Integration',
    description: 'Top 3 PBMs fully merge with top 3 insurers, 90%+ market control',
    details: `CVS-Aetna, Cigna-Express Scripts, UHG-OptumRx consolidate
Amazon-PillPack fails to disrupt
Spread pricing hidden in vertical integration
State-level PBM regulation preempted by ERISA`,
    defaultPower: { patients: 2, providers: 6, payers: 10, government: 7, suppliers: 4 },
    characteristic: 'Payer-PBM oligopoly achieves maximum power',
  },
  {
    id: 'ps_005',
    name: 'Public Option Launch (State-Federal Partnership)',
    description: '15 states launch public option, 20M enrollees in 3 years',
    details: `Public option passed via budget reconciliation
Medicare Advantage-style payment rates
Significant employer uptake (cheaper premiums)
Private insurers lose 20% commercial market share`,
    defaultPower: { patients: 5, providers: 6, payers: 5, government: 9, suppliers: 6 },
    characteristic: 'Government competes with private insurance',
  },
  {
    id: 'ps_006',
    name: 'Employer Direct Contracting',
    description: 'Fortune 500 coalition contracts directly with provider systems',
    details: `Major employers bypass insurers for primary/specialty care
Amazon, Walmart, GM form purchasing coalition
Reference-based pricing at 150% of Medicare
Insurers reduced to stop-loss only`,
    defaultPower: { patients: 4, providers: 6, payers: 4, government: 7, suppliers: 6 },
    characteristic: 'Employers disintermediate insurers',
  },
  {
    id: 'ps_007',
    name: 'Site-Neutral Payment Implementation',
    description: 'All services paid at ASC rates regardless of location',
    details: `CMS implements site-neutral payment across the board
Private insurers follow Medicare lead
Hospital outpatient revenue drops 30%
ASC market share doubles`,
    defaultPower: { patients: 4, providers: 5, payers: 8, government: 9, suppliers: 7 },
    characteristic: 'Government checks hospital facility fees',
  },
  {
    id: 'ps_008',
    name: 'Tech Platform Market Entry',
    description: 'Amazon, Apple, CVS build integrated primary care networks',
    details: `Amazon Clinic + One Medical reaches 10M members
Apple Health integrates with EHR, launches virtual care
CVS-MinuteClinic expands to full primary care
Traditional primary care loses 25% market share`,
    defaultPower: { patients: 5, providers: 5, payers: 6, government: 7, suppliers: 9 },
    characteristic: 'Tech disruption shifts power to new entrants',
  },
  {
    id: 'ps_009',
    name: 'Medicare Advantage Becomes Dominant',
    description: 'MA reaches 75% of Medicare, managed care spreads to traditional',
    details: `MA enrollment hits 50M (75% of Medicare)
Congress applies MA-style management to Traditional Medicare
Risk adjustment gaming normalized
Prior authorization becomes universal`,
    defaultPower: { patients: 2, providers: 6, payers: 9, government: 8, suppliers: 5 },
    characteristic: 'Private management of public dollars',
  },
  {
    id: 'ps_010',
    name: 'Scope of Practice Expansion',
    description: 'NPs/PAs gain full practice authority in 40+ states',
    details: `Physician shortage crisis forces scope expansion
NPs/PAs gain independent practice in majority of states
Retail health (CVS, Walgreens) expands via NP staffing
Physician employment model disrupted`,
    defaultPower: { patients: 4, providers: 6, payers: 7, government: 8, suppliers: 7 },
    characteristic: 'Workforce model shifts provider power dynamics',
  },
];

async function generateCoreImpacts(scenario: typeof SCENARIOS[0]) {
  const prompt = `You are analyzing healthcare policy scenarios using the "Health as Other People" framework with 5 stakeholders: Patients, Providers, Payers, Government, Suppliers.

SCENARIO: ${scenario.name}
${scenario.description}

DETAILS:
${scenario.details}

KEY CHARACTERISTIC: ${scenario.characteristic}

DEFAULT POWER DISTRIBUTION (1-10 scale):
- Patients: ${scenario.defaultPower.patients}
- Providers: ${scenario.defaultPower.providers}
- Payers: ${scenario.defaultPower.payers}
- Government: ${scenario.defaultPower.government}
- Suppliers: ${scenario.defaultPower.suppliers}

Generate stakeholder impact analysis with:

1. IMPACT SCORES (-10 to +10) for each stakeholder in three timeframes:
   - Immediate (0-1 year)
   - Five-year (2-7 years)  
   - Ten-year (8-15 years)

2. JUSTIFICATIONS explaining why each stakeholder wins or loses in each timeframe.
   - ULTRA-CONCISE: Max 150 characters per justification
   - NO power references, scores, or power level mentions
   - Focus only on direct impact explanation
   - Example: "Higher premiums offset by better preventive care access and reduced costs for chronic conditions."

3. CONFIDENCE LEVEL (low/medium/high) and reasoning for the overall scenario

4. KEY INSIGHTS (3-5 insights) highlighting:
   - Surprising winners or losers
   - Power dynamics affecting outcomes
   - Counter-intuitive findings
   - Time-dependent shifts

Return ONLY valid JSON matching this exact structure:
{
  "impacts": {
    "immediate": {
      "patients": { "score": -5, "power": 3 },
      "providers": { "score": 8, "power": 7 },
      "payers": { "score": 6, "power": 8 },
      "government": { "score": -2, "power": 9 },
      "suppliers": { "score": 4, "power": 7 }
    },
    "fiveYear": {
      "patients": { "score": -3, "power": 3 },
      "providers": { "score": 6, "power": 7 },
      "payers": { "score": 7, "power": 8 },
      "government": { "score": 0, "power": 9 },
      "suppliers": { "score": 5, "power": 7 }
    },
    "tenYear": {
      "patients": { "score": 0, "power": 3 },
      "providers": { "score": 4, "power": 7 },
      "payers": { "score": 8, "power": 8 },
      "government": { "score": 2, "power": 9 },
      "suppliers": { "score": 6, "power": 7 }
    }
  },
  "justifications": {
    "immediate": {
      "patients": "Explanation of patient impact in 0-1 year...",
      "providers": "Explanation of provider impact in 0-1 year...",
      "payers": "Explanation of payer impact in 0-1 year...",
      "government": "Explanation of government impact in 0-1 year...",
      "suppliers": "Explanation of supplier impact in 0-1 year..."
    },
    "fiveYear": {
      "patients": "Explanation of patient impact in 2-7 years...",
      "providers": "Explanation of provider impact in 2-7 years...",
      "payers": "Explanation of payer impact in 2-7 years...",
      "government": "Explanation of government impact in 2-7 years...",
      "suppliers": "Explanation of supplier impact in 2-7 years..."
    },
    "tenYear": {
      "patients": "Explanation of patient impact in 8-15 years...",
      "providers": "Explanation of provider impact in 8-15 years...",
      "payers": "Explanation of payer impact in 8-15 years...",
      "government": "Explanation of government impact in 8-15 years...",
      "suppliers": "Explanation of supplier impact in 8-15 years..."
    }
  },
  "confidenceLevel": "high",
  "confidenceReasoning": "Explanation of why this confidence level...",
  "insights": [
    {
      "type": "power_dynamic",
      "description": "Key finding about power relationships",
      "significance": "high"
    }
  ]
}`;

  try {
    console.log(`  Generating core impacts...`);
    
    const message = await rateLimitedCall(async () => {
      return client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4000,
        messages: [{ role: 'user', content: prompt }],
      });
    }, 1500);

    const content = message.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type');
    }

    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }

    const coreData = JSON.parse(jsonMatch[0]);
    
    return {
      id: scenario.id,
      name: scenario.name,
      description: scenario.description,
      changeType: 'policy',
      changeDrivers: ['market-dynamics', 'regulation'],
      defaultPower: scenario.defaultPower,
      theoreticalImpacts: coreData.impacts,
      ...coreData,
    };
  } catch (error) {
    console.error(`  Error generating core impacts:`, error);
    throw error;
  }
}

async function main() {
  console.log('=== Phase 1: Core Impacts Generation ===\n');
  console.log(`Generating core impacts for ${SCENARIOS.length} scenarios...`);
  console.log(`Estimated time: ~${Math.ceil(SCENARIOS.length * 1.5 / 60)} minutes`);
  console.log(`Estimated cost: ~$${(SCENARIOS.length * 0.05).toFixed(2)}\n`);

  const outputDir = path.join(process.cwd(), 'seed-data');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const coreImpacts: any[] = [];
  
  for (let i = 0; i < SCENARIOS.length; i++) {
    const scenario = SCENARIOS[i];
    console.log(`\n[${i + 1}/${SCENARIOS.length}] ${scenario.name}`);
    
    try {
      const coreData = await generateCoreImpacts(scenario);
      coreImpacts.push(coreData);
      console.log(`  ✓ Complete`);
    } catch (error) {
      console.error(`  ✗ Failed:`, error);
    }
  }

  fs.writeFileSync(
    path.join(outputDir, 'phase1-core-impacts.json'),
    JSON.stringify(coreImpacts, null, 2)
  );
  console.log(`\n✓ Saved ${coreImpacts.length} scenarios with core impacts\n`);

  console.log('=== Phase 1 Complete ===');
  console.log(`Output: seed-data/phase1-core-impacts.json`);
  console.log(`\nNext: Run Phase 2 script to generate power relationships`);
}

main().catch(console.error);
