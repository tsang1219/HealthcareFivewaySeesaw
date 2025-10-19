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

async function generatePowerRelationships(scenario: any) {
  const prompt = `You are analyzing healthcare power dynamics using zero-sum power transfer rules.

SCENARIO: ${scenario.name}
${scenario.description}

DEFAULT POWER LEVELS (1-10 scale):
- Patients: ${scenario.defaultPower.patients}
- Providers: ${scenario.defaultPower.providers}
- Payers: ${scenario.defaultPower.payers}
- Government: ${scenario.defaultPower.government}
- Suppliers: ${scenario.defaultPower.suppliers}

Generate zero-sum power relationship rules that define how power transfers when stakeholders gain or lose influence.

When a stakeholder's power INCREASES, which other stakeholders lose power? (gainsFrom)
When a stakeholder's power DECREASES, which other stakeholders gain power? (losesTo)

RELATIONSHIP RULES:
- gainsFrom: Array of stakeholders who LOSE power when this stakeholder gains
- losesTo: Array of stakeholders who GAIN power when this stakeholder loses
- transferRatio: Proportion of the power change that gets redistributed (0.0-1.0)

POWER JUSTIFICATIONS:
Explain why each stakeholder has their specific power level in this scenario. Focus on:
- Market structure and concentration
- Regulatory framework
- Political influence and lobbying
- Information asymmetries
- Collective action capabilities

Return ONLY valid JSON matching this structure:
{
  "powerScenarioId": "${scenario.id}",
  "powerJustifications": {
    "patients": "Explanation of why patients have power ${scenario.defaultPower.patients}/10...",
    "providers": "Explanation of why providers have power ${scenario.defaultPower.providers}/10...",
    "payers": "Explanation of why payers have power ${scenario.defaultPower.payers}/10...",
    "government": "Explanation of why government has power ${scenario.defaultPower.government}/10...",
    "suppliers": "Explanation of why suppliers have power ${scenario.defaultPower.suppliers}/10..."
  },
  "relationships": {
    "patients": {
      "gainsFrom": ["providers", "payers"],
      "losesTo": ["providers", "payers"],
      "transferRatio": 0.8
    },
    "providers": {
      "gainsFrom": ["patients", "payers"],
      "losesTo": ["patients", "government"],
      "transferRatio": 0.8
    },
    "payers": {
      "gainsFrom": ["patients", "providers"],
      "losesTo": ["patients", "government"],
      "transferRatio": 0.8
    },
    "government": {
      "gainsFrom": ["providers", "payers"],
      "losesTo": ["providers", "payers"],
      "transferRatio": 0.9
    },
    "suppliers": {
      "gainsFrom": ["payers"],
      "losesTo": ["government"],
      "transferRatio": 0.7
    }
  }
}

IMPORTANT:
- gainsFrom should list stakeholders that are politically opposed or in competitive tension
- losesTo should be the same or similar list (zero-sum dynamics)
- transferRatio should be higher (0.8-1.0) when power shifts are direct and immediate
- transferRatio should be lower (0.5-0.7) when power shifts are indirect or delayed`;

  try {
    console.log(`  Generating power relationships...`);
    
    const message = await rateLimitedCall(async () => {
      return client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 3000,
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

    const powerData = JSON.parse(jsonMatch[0]);
    
    return {
      scenarioId: scenario.id,
      scenarioName: scenario.name,
      ...powerData,
    };
  } catch (error) {
    console.error(`  Error generating power relationships:`, error);
    throw error;
  }
}

async function main() {
  console.log('=== Phase 2: Power Relationships Generation ===\n');

  // Load Phase 1 data
  const phase1Path = path.join(process.cwd(), 'seed-data', 'phase1-core-impacts.json');
  if (!fs.existsSync(phase1Path)) {
    console.error('ERROR: Phase 1 data not found. Run generatePhase1Impacts.ts first.');
    process.exit(1);
  }

  const phase1Data = JSON.parse(fs.readFileSync(phase1Path, 'utf-8'));
  console.log(`Loaded ${phase1Data.length} scenarios from Phase 1`);
  console.log(`Estimated time: ~${Math.ceil(phase1Data.length * 1.5 / 60)} minutes`);
  console.log(`Estimated cost: ~$${(phase1Data.length * 0.04).toFixed(2)}\n`);

  const powerRelationships: any[] = [];
  
  for (let i = 0; i < phase1Data.length; i++) {
    const scenario = phase1Data[i];
    console.log(`\n[${i + 1}/${phase1Data.length}] ${scenario.name}`);
    
    try {
      const powerData = await generatePowerRelationships(scenario);
      powerRelationships.push(powerData);
      console.log(`  ✓ Complete`);
    } catch (error) {
      console.error(`  ✗ Failed:`, error);
    }
  }

  const outputDir = path.join(process.cwd(), 'seed-data');
  fs.writeFileSync(
    path.join(outputDir, 'phase2-power-relationships.json'),
    JSON.stringify(powerRelationships, null, 2)
  );
  console.log(`\n✓ Saved ${powerRelationships.length} power relationship sets\n`);

  console.log('=== Phase 2 Complete ===');
  console.log(`Output: seed-data/phase2-power-relationships.json`);
  console.log(`\nNext: Run seeding script to load all data into database`);
}

main().catch(console.error);
