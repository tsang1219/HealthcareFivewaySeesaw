import Anthropic from '@anthropic-ai/sdk';
import fs from 'fs';
import path from 'path';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

// Power scenario definitions from PRD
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
  },
];

// POWER_STEPS defines 3 power levels for each stakeholder type
const POWER_STEPS = {
  patients: [1, 3, 7],
  providers: [5, 7, 10],
  payers: [6, 8, 10],
  government: [4, 7, 10],
  suppliers: [4, 6, 9],
};

async function generateJustification(
  scenarioId: string,
  scenarioName: string,
  stakeholderId: string,
  powerLevel: number,
  timeframe: string
): Promise<string> {
  const timeframeLabels: Record<string, string> = {
    immediate: 'Immediate (0-1 year)',
    fiveYear: '5-Year (2-7 years)',
    tenYear: '10-Year (8-15 years)',
  };

  const prompt = `Scenario: ${scenarioName}
Stakeholder: ${stakeholderId}
Power Level: ${powerLevel}/10
Timeframe: ${timeframeLabels[timeframe]}

Generate a 2-3 sentence justification explaining how ${powerLevel}/10 power affects this stakeholder's outcomes in this power scenario.

Be specific about:
- Lobbying tactics enabled/disabled at this power level
- Exemptions or protections secured/lost
- Implementation influence or enforcement changes
- Ability to resist harm or protect benefits

Return ONLY the justification text, no JSON or markdown.`;

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 200,
      messages: [{ role: 'user', content: prompt }],
    });

    const content = message.content[0];
    return content.type === 'text' ? content.text.trim() : '';
  } catch (error) {
    console.error(`Error generating justification for ${scenarioId}/${stakeholderId}/${powerLevel}/${timeframe}:`, error);
    return `Justification pending for ${stakeholderId} at power ${powerLevel}`;
  }
}

async function generateAllJustifications() {
  const justifications: any[] = [];
  const timeframes = ['immediate', 'fiveYear', 'tenYear'];
  const stakeholders = ['patients', 'providers', 'payers', 'government', 'suppliers'];

  let totalCalls = 0;
  const totalExpected = POWER_SCENARIOS.length * stakeholders.length * 3 * timeframes.length; // 10 * 5 * 3 * 3 = 450

  console.log(`Starting justification generation...`);
  console.log(`Total API calls expected: ${totalExpected}`);
  console.log(`Estimated cost: ~$${(totalExpected * 0.0015).toFixed(2)}`);
  console.log('');

  for (const scenario of POWER_SCENARIOS) {
    console.log(`\nGenerating justifications for: ${scenario.name}`);

    for (const stakeholder of stakeholders) {
      const powerLevels = POWER_STEPS[stakeholder as keyof typeof POWER_STEPS];

      for (const powerLevel of powerLevels) {
        for (const timeframe of timeframes) {
          totalCalls++;
          console.log(`  [${totalCalls}/${totalExpected}] ${stakeholder} @ power ${powerLevel}, ${timeframe}...`);

          const justification = await generateJustification(
            scenario.id,
            scenario.name,
            stakeholder,
            powerLevel,
            timeframe
          );

          justifications.push({
            powerScenarioId: scenario.id,
            stakeholderId: stakeholder,
            powerLevel,
            timeframe,
            justification,
          });

          // Rate limiting: wait 100ms between calls
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }
    }
  }

  return justifications;
}

async function main() {
  console.log('=== Power Scenario Generation Script ===\n');

  // Create output directory
  const outputDir = path.join(process.cwd(), 'seed-data');
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Save power scenarios
  console.log('Saving power scenarios...');
  fs.writeFileSync(
    path.join(outputDir, 'powerScenarios.json'),
    JSON.stringify(POWER_SCENARIOS, null, 2)
  );
  console.log(`✓ Saved ${POWER_SCENARIOS.length} power scenarios\n`);

  // Generate and save justifications
  console.log('Generating power justifications (this will take ~45-60 minutes)...');
  const justifications = await generateAllJustifications();

  fs.writeFileSync(
    path.join(outputDir, 'powerJustifications.json'),
    JSON.stringify(justifications, null, 2)
  );
  console.log(`\n✓ Saved ${justifications.length} justifications\n`);

  console.log('=== Generation Complete ===');
  console.log(`Output directory: ${outputDir}`);
}

main().catch(console.error);
