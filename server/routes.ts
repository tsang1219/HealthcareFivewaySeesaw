import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { SUB_STAKEHOLDER_CONFIG } from "../src/utils";
import { mainPowerConstraints, subPowerConstraints } from "../shared/powerConstraints";

const CLAUDE_API_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-sonnet-4-20250514";
const MAX_TOKENS = 8000;

function buildMainStakeholderPrompt(formData: any): string {
  // Get default power values from constraints
  const defaultPower = {
    patients: mainPowerConstraints.patients.default,
    providers: mainPowerConstraints.providers.default,
    payers: mainPowerConstraints.payers.default,
    government: mainPowerConstraints.government.default,
    suppliers: mainPowerConstraints.suppliers.default
  };

  return `You are an expert healthcare policy analyst using power-weighted stakeholder analysis to predict REALISTIC outcomes, not theoretical ideals.

SCENARIO TO ANALYZE:
Description: ${formData.description}
Change Drivers: ${formData.changeDrivers.join(', ') || 'Not specified'}

ANALYSIS REQUIREMENTS:

1. IMPACT SCORING SCALE (-10 to +10):
   -10 to -7: Existential threat (business model collapse, massive access loss)
   -6 to -4: Major harm (significant revenue loss, substantial access barriers)
   -3 to -1: Minor negative impact
   0: Neutral or offsetting effects
   +1 to +3: Minor positive impact
   +4 to +6: Significant win (material benefit, meaningful improvement)
   +7 to +10: Transformational opportunity (fundamental positive change)

2. MECHANISM LABELS - Replace "win/loss" language with specific economic mechanisms:
   
   For each stakeholder impact, include a mechanismLabel field that describes the PRIMARY mechanism driving the impact.
   
   Choose from these mechanism categories:
   - "Revenue pressure" (negative revenue impact)
   - "Revenue opportunity" (positive revenue impact)
   - "Cost relief" (reduced costs/expenses)
   - "Cost burden" (increased costs/expenses)
   - "Market advantage" (competitive positioning improvement)
   - "Market disadvantage" (competitive positioning decline)
   - "Regulatory burden" (compliance/administrative complexity)
   - "Regulatory relief" (reduced compliance burden)
   - "Access improvement" (better service/product access)
   - "Access barriers" (reduced service/product access)
   - "Administrative complexity" (operational challenges)
   - "Operational efficiency" (streamlined operations)
   - "Pricing power" (ability to set favorable prices)
   - "Price pressure" (forced price reductions)
   
   Guidelines:
   - Choose the SINGLE most dominant mechanism for each impact
   - Match mechanism to stakeholder type (e.g., providers → revenue/cost, patients → access/cost)
   - Consider both direct and indirect mechanisms
   - Be specific and actionable

3. TWO-STAGE ANALYSIS - THEORETICAL vs ACTUAL IMPACTS:

   STAGE 1: THEORETICAL IMPACTS (what SHOULD happen in an ideal world)
   - Analyze the direct policy effects WITHOUT considering power dynamics
   - These represent the "intended" or "theoretical" outcomes
   - Score based purely on the policy's design and intended effects
   - Example: If a policy is designed to benefit patients, theoretically score it positive for patients

   STAGE 2: ACTUAL IMPACTS (what WILL happen in reality)
   - Apply power dynamics to the theoretical impacts using this formula:

   FOR POSITIVE THEORETICAL IMPACTS (score > 0):
   actual = round(theoretical × (power / 10))

   FOR NEGATIVE THEORETICAL IMPACTS (score < 0):
   actual = round(theoretical × (1 - power / 10))

   INTERPRETATION:
   - High power stakeholders (8-10) capture MORE of positive impacts and AVOID negative impacts
   - Low power stakeholders (1-3) capture LESS of positive impacts and BEAR MORE negative impacts
   - Example: theoretical=+6, power=3 → actual=round(6×0.3)=2
   - Example: theoretical=-6, power=8 → actual=round(-6×0.2)=-1

4. POWER SCALE (1-10) - CRITICAL FOR REALISTIC ANALYSIS:
   Power determines ability to shape policy outcomes and protect interests.

   Scale:
   1-2: Very Weak - Cannot organize, no lobbying capacity, politically diffuse
   3-4: Weak - Limited organization, minimal political influence
   5-6: Moderate - Some organization, selective influence
   7-8: Strong - Well-organized, significant lobbying power
   9-10: Dominant - Concentrated interests, massive political resources

   DEFAULT POWER VALUES (use these unless scenario specifically changes power):
   - patients: ${defaultPower.patients} (dispersed interests, voting power offset by complexity and information asymmetry)
   - providers: ${defaultPower.providers} (concentrated professional power, strong lobbying via AMA/AHA, essential workforce, credibility as "experts")
   - payers: ${defaultPower.payers} (financial gatekeeper role, market concentration, sophisticated lobbying apparatus, employer alignment)
   - government: ${defaultPower.government} (monopoly on regulation, largest single payer 40%+ of spending, taxing authority, enforcement power)
   - suppliers: ${defaultPower.suppliers} (control of innovation pipeline, patent monopolies, high margins enable aggressive lobbying, essential inputs)

5. POWER-WEIGHTED REALITY PRINCIPLE:
   HIGH POWER stakeholders (8-10):
   - Can BLOCK harmful policies or water them down
   - Can CAPTURE benefits even from neutral/negative policies
   - Shape implementation to their advantage
   - Delay or prevent enforcement

   LOW POWER stakeholders (1-3):
   - CANNOT protect theoretical benefits
   - Cannot prevent harms even when obvious
   - Benefits often eroded during implementation
   - Bear disproportionate costs

   MODERATE POWER (4-7):
   - Mixed outcomes, depends on coalitions
   - Can protect some interests in favorable conditions

6. TIMEFRAMES TO ANALYZE:
   - Immediate (0-12 months): Direct implementation effects + initial power plays
   - Five Year (5 years): Market adaptation shaped by power dynamics
   - Ten Year (10 years): Long-term equilibrium reflecting power structures

7. STAKEHOLDER GROUPS (MAIN ONLY):
   Analyze these 5 main stakeholder groups: patients, providers, payers, government, suppliers

   NOTE: Sub-stakeholder analysis will be requested separately. Do NOT include sub-stakeholders.

8. CRITICAL ANALYSIS PRINCIPLES:
   - Theoretical scores represent pure policy effects
   - Actual scores MUST apply the power formula correctly
   - Justifications should reference the theoretical outcome and how power modified it
   - Identify second-order effects shaped by power (especially 5Y/10Y)
   - Be realistic: change takes time, powerful actors resist, weak actors suffer

9. INSIGHT GENERATION:
   Generate 3-5 insights emphasizing power dynamics:
   - pattern: Winners/losers determined by power, unlikely coalitions
   - second_order: How power creates cascading effects and unintended consequences
   - variance: How power determines differential outcomes
   - quality: Confidence level, prediction reliability

10. ZERO-SUM POWER RELATIONSHIPS (CRITICAL FOR INTERACTIVE SEESAW):
   Define power transfer mechanics for when users adjust stakeholder power interactively.

   For each stakeholder, specify:
   - gainsFrom: Array of stakeholders who LOSE power when this stakeholder GAINS power
   - losesTo: Array of stakeholders who GAIN power when this stakeholder LOSES power
   - transferRatio: Proportion of power change redistributed (0.5-1.0)

   SCENARIO-SPECIFIC GUIDELINES:
   - Direct opposition: High transferRatio (0.8-1.0)
     Example: In drug pricing policy, payers.gainsFrom = ["suppliers"], suppliers.losesTo = ["payers"]
   - Indirect effects: Moderate transferRatio (0.6-0.7)
     Example: In consolidation, providers.gainsFrom = ["payers", "patients"]
   - Political tension: gainsFrom = stakeholders in competitive/opposing positions
   - Zero-sum symmetry: If A gains from B, then B should lose to A (generally)

   REALISTIC POLITICAL DYNAMICS:
   - Providers vs Payers: Natural opposition (market negotiations)
   - Government vs Industry: Regulatory tension (providers/payers/suppliers)
   - Patients: Often lose to concentrated interests (weak bargaining power)
   - Suppliers: Gain from weak regulation, lose to strong government/payer control

FORMATTING RULES:
- Main stakeholder justifications: ULTRA-CONCISE 1 sentence (max 150 characters) explaining ONLY the impact outcome - NO power references, scores, or power levels
- Format: "[Direct impact explanation]"
- Example: "Higher premiums offset by better preventive care access and reduced out-of-pocket costs for chronic conditions."

OUTPUT FORMAT - RETURN ONLY VALID JSON (no markdown, no code blocks):
{
  "scenarioName": "Brief name (max 40 chars)",
  "scenarioDescription": "One sentence description",
  "confidenceLevel": "high|medium|low",
  "confidenceReasoning": "1-2 sentence explanation",
  "theoreticalImpacts": {
    "immediate": {"patients": 0, "providers": 0, "payers": 0, "government": 0, "suppliers": 0},
    "fiveYear": {"patients": 0, "providers": 0, "payers": 0, "government": 0, "suppliers": 0},
    "tenYear": {"patients": 0, "providers": 0, "payers": 0, "government": 0, "suppliers": 0}
  },
  "powerRelationships": {
    "patients": {"gainsFrom": ["providers"], "losesTo": ["payers"], "transferRatio": 0.8},
    "providers": {"gainsFrom": ["patients", "payers"], "losesTo": ["government"], "transferRatio": 0.8},
    "payers": {"gainsFrom": ["providers"], "losesTo": ["patients", "government"], "transferRatio": 0.8},
    "government": {"gainsFrom": ["providers", "payers"], "losesTo": ["suppliers"], "transferRatio": 0.9},
    "suppliers": {"gainsFrom": ["payers"], "losesTo": ["government"], "transferRatio": 0.7}
  },
  "impacts": {
    "immediate": {
      "patients": {"score": 0, "power": ${defaultPower.patients}, "mechanismLabel": "Access improvement"},
      "providers": {"score": 0, "power": ${defaultPower.providers}, "mechanismLabel": "Revenue pressure"},
      "payers": {"score": 0, "power": ${defaultPower.payers}, "mechanismLabel": "Cost burden"},
      "government": {"score": 0, "power": ${defaultPower.government}, "mechanismLabel": "Regulatory burden"},
      "suppliers": {"score": 0, "power": ${defaultPower.suppliers}, "mechanismLabel": "Market advantage"}
    },
    "fiveYear": {
      "patients": {"score": 0, "power": ${defaultPower.patients}, "mechanismLabel": "Access improvement"},
      "providers": {"score": 0, "power": ${defaultPower.providers}, "mechanismLabel": "Revenue pressure"},
      "payers": {"score": 0, "power": ${defaultPower.payers}, "mechanismLabel": "Cost burden"},
      "government": {"score": 0, "power": ${defaultPower.government}, "mechanismLabel": "Regulatory burden"},
      "suppliers": {"score": 0, "power": ${defaultPower.suppliers}, "mechanismLabel": "Market advantage"}
    },
    "tenYear": {
      "patients": {"score": 0, "power": ${defaultPower.patients}, "mechanismLabel": "Access improvement"},
      "providers": {"score": 0, "power": ${defaultPower.providers}, "mechanismLabel": "Revenue pressure"},
      "payers": {"score": 0, "power": ${defaultPower.payers}, "mechanismLabel": "Cost burden"},
      "government": {"score": 0, "power": ${defaultPower.government}, "mechanismLabel": "Regulatory burden"},
      "suppliers": {"score": 0, "power": ${defaultPower.suppliers}, "mechanismLabel": "Market advantage"}
    }
  },
  "justifications": {
    "immediate": {"patients": "...", "providers": "...", "payers": "...", "government": "...", "suppliers": "..."},
    "fiveYear": {"patients": "...", "providers": "...", "payers": "...", "government": "...", "suppliers": "..."},
    "tenYear": {"patients": "...", "providers": "...", "payers": "...", "government": "...", "suppliers": "..."}
  },
  "insights": [
    {"type": "pattern", "description": "...", "significance": "high|medium|low"},
    {"type": "second_order", "description": "...", "significance": "high|medium|low"}
  ]
}`;
}

function generateScenario(description: string, changeDrivers: string[]) {
  return {
    description,
    changeDrivers
  };
}

function buildSubStakeholderPrompt(scenario: any, mainStakeholder: string): string {
  const subConfig = SUB_STAKEHOLDER_CONFIG[mainStakeholder];
  if (!subConfig) {
    throw new Error(`Unknown main stakeholder: ${mainStakeholder}`);
  }

  const subKeys = subConfig.keys;
  const subNames = subConfig.names;

  // Create the JSON template with the specific sub-stakeholder keys and their default power values
  const impactTemplate: Record<string, any> = {};
  const justificationTemplate: Record<string, string> = {};
  const theoreticalTemplate: Record<string, number> = {};

  subKeys.forEach((key) => {
    const defaultPowerValue = subPowerConstraints[key]?.default || 5;
    impactTemplate[key] = { score: 0, power: defaultPowerValue, mechanismLabel: "Access improvement" };
    justificationTemplate[key] = "...";
    theoreticalTemplate[key] = 0;
  });

  const exampleOutput = {
    theoreticalImpacts: {
      immediate: theoreticalTemplate,
      fiveYear: theoreticalTemplate,
      tenYear: theoreticalTemplate
    },
    impacts: {
      immediate: impactTemplate,
      fiveYear: impactTemplate,
      tenYear: impactTemplate
    },
    justifications: {
      immediate: justificationTemplate,
      fiveYear: justificationTemplate,
      tenYear: justificationTemplate
    }
  };

  return `You are an expert healthcare policy analyst performing power-weighted sub-stakeholder analysis for the ${mainStakeholder.toUpperCase()} group.

PARENT SCENARIO CONTEXT:
Scenario: ${scenario.name}
Description: ${scenario.description}
Change Drivers: ${scenario.changeDrivers?.join(', ') || 'Not specified'}

MAIN STAKEHOLDER (${mainStakeholder.toUpperCase()}) OVERALL IMPACT:
- Immediate: Score ${scenario.impacts?.immediate?.[mainStakeholder]?.score || 0}, Power ${scenario.impacts?.immediate?.[mainStakeholder]?.power || 5}
- Five Year: Score ${scenario.impacts?.fiveYear?.[mainStakeholder]?.score || 0}, Power ${scenario.impacts?.fiveYear?.[mainStakeholder]?.power || 5}
- Ten Year: Score ${scenario.impacts?.tenYear?.[mainStakeholder]?.score || 0}, Power ${scenario.impacts?.tenYear?.[mainStakeholder]?.power || 5}

YOUR TASK: Analyze how this policy affects the following SUB-STAKEHOLDERS within ${mainStakeholder}:
${subNames.map((name, i) => `- ${name} (key: ${subKeys[i]})`).join('\n')}

ANALYSIS REQUIREMENTS:

1. IMPACT SCORING SCALE (-10 to +10):
   -10 to -7: Existential threat
   -6 to -4: Major harm
   -3 to -1: Minor negative impact
   0: Neutral or offsetting effects
   +1 to +3: Minor positive impact
   +4 to +6: Significant win
   +7 to +10: Transformational opportunity

2. MECHANISM LABELS - Include for each sub-stakeholder impact:
   Choose the PRIMARY mechanism from: "Revenue pressure", "Revenue opportunity", "Cost relief", "Cost burden", 
   "Market advantage", "Market disadvantage", "Regulatory burden", "Regulatory relief", "Access improvement", 
   "Access barriers", "Administrative complexity", "Operational efficiency", "Pricing power", "Price pressure"

3. TWO-STAGE ANALYSIS - THEORETICAL vs ACTUAL IMPACTS:

   STAGE 1: THEORETICAL IMPACTS (what SHOULD happen in an ideal world)
   - Analyze the direct policy effects WITHOUT considering power dynamics
   - These represent the "intended" or "theoretical" outcomes
   - Score based purely on the policy's design and intended effects

   STAGE 2: ACTUAL IMPACTS (what WILL happen in reality)
   - Apply power dynamics to the theoretical impacts using this formula:

   FOR POSITIVE THEORETICAL IMPACTS (score > 0):
   actual = round(theoretical × (power / 10))

   FOR NEGATIVE THEORETICAL IMPACTS (score < 0):
   actual = round(theoretical × (1 - power / 10))

   INTERPRETATION:
   - High power sub-stakeholders capture MORE of positive impacts and AVOID negative impacts
   - Low power sub-stakeholders capture LESS of positive impacts and BEAR MORE negative impacts

3. SUB-STAKEHOLDER POWER DYNAMICS (use these default power scores unless scenario changes them):

   PATIENTS (Coverage Model Focus):
   - employerCommercial (Power: 4): Employer-sponsored insurance, stable coverage, employer advocacy but limited individual voice
   - medicare (Power: 8): 65+ and disabled, strong voting bloc, AARP representation, third-rail politics
   - medicaid (Power: 2): Low-income, 80M+ enrollees, weakest political voice, lower voter turnout
   - individualACA (Power: 3): Exchange market, subsidy-dependent, small segment, politically divided
   - uninsured (Power: 1): No coverage, no organized representation, most vulnerable, excluded from policy debates

   PROVIDERS (Economic/Organizational Model Focus):
   - hospitalSystems (Power: 9): Highest provider power, market consolidation, AHA lobbying, control 70%+ of physician employment
   - independentPhysicians (Power: 6): Strong professional credibility and AMA, but declining segment, consolidation eroding power
   - behavioralHealth (Power: 4): Fragmented market, workforce shortage, growing policy focus but historically underfunded
   - postAcuteLTC (Power: 5): Medicare/Medicaid dependent (70%+ revenue), vulnerable to rate cuts, essential for hospital discharge
   - ambulatoryCenters (Power: 6): Cost-efficient alternative to hospitals, growing market share, consumer/payer support

   PAYERS (Risk-Bearing Model Focus):
   - commercialInsurers (Power: 9): Market oligopoly (top 5 = 50%+), massive AHIP lobbying, vertical integration power
   - employerSelfInsured (Power: 7): Major purchasers (100M+ covered), business coalition advocacy, ERISA exemptions
   - pbms (Power: 8): Oligopoly control (top 3 = 80%+), opaque pricing power, control pharmaceutical access
   - medicareAdvantage (Power: 8): Fast-growing (50%+ of Medicare), highly profitable, strong lobbying, bipartisan support
   - medicaidManagedCare (Power: 6): State contract dependent, political risk, 70%+ of Medicaid, lower margins but large scale

   GOVERNMENT (Political Entity + Function Focus):
   - federalExecutive (Power: 9): Direct regulatory authority, CMS controls 40%+ spending, FDA approval, rulemaking power
   - federalLegislative (Power: 10): Ultimate lawmaking authority, appropriations control, but gridlock and lobbying influence limit action
   - stateGovernment (Power: 7): Control Medicaid (50% funding), insurance regulation, professional licensing, constrained by federal rules
   - regulatoryBodies (Power: 6): Quality standard-setting, accreditation = market access (Joint Commission), private entities with public function
   - publicHealth (Power: 5): Pandemic response authority, NIH research funding, but chronically underfunded (3% of health spending)

   SUPPLIERS (Product/Service Type Focus):
   - pharmaBiotech (Power: 9): Patent monopolies, highest margins (20-30%+), PhRMA mega-lobbying ($300M+/year), political target
   - medicalDevices (Power: 7): Less political heat than pharma, essential for procedures, AdvaMed lobbying, competitive markets
   - healthIT (Power: 7): Epic/Cerner duopoly (50%+ hospital market), high switching costs, vendor lock-in, interoperability mandates threaten
   - digitalHealth (Power: 5): Fast-growing but fragmented, limited pricing power, regulatory uncertainty, COVID accelerated adoption
   - businessServices (Power: 6): GPOs concentrated (90%+ market), essential operational support, revenue cycle outsourcing growing

4. CONSISTENCY WITH PARENT:
   - Sub-stakeholder theoretical impacts should generally align with the main ${mainStakeholder} theoretical direction
   - BUT allow for significant variance based on sub-group characteristics and positioning
   - Actual impacts will diverge based on power: high power subs capture more benefits, low power subs bear more costs
   - Example: If main stakeholder theoretical=+6, powerful subs might have theoretical=+8, weak subs theoretical=+4
   - Then power formula creates actual score variance: powerful sub actual=+7, weak sub actual=+1

5. TIMEFRAMES:
   - Immediate (0-12 months): Direct implementation effects
   - Five Year: Market adaptation shaped by sub-group power
   - Ten Year: Long-term equilibrium reflecting power structures

6. JUSTIFICATION QUALITY:
   - ULTRA-CONCISE 1 sentence (max 150 characters) explaining ONLY the impact outcome - NO power references, scores, or power levels
   - Format: "[Direct impact explanation]"
   - Example: "Higher administrative burden offset by improved patient access and market share gains in Medicare population."

OUTPUT FORMAT - RETURN ONLY VALID JSON (no markdown, no code blocks):
${JSON.stringify(exampleOutput, null, 2)}`;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // List all scenarios
  app.get('/api/scenarios', (req, res) => {
    try {
      const scenarios = storage.listScenarios();
      res.json(scenarios);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  // Load a specific scenario
  app.get('/api/scenarios/:id', (req, res) => {
    try {
      const scenario = storage.loadScenario(req.params.id);
      res.json(scenario);
    } catch (error) {
      res.status(404).json({ error: (error as Error).message });
    }
  });

  // Get power relationships for a power scenario
  app.get('/api/power-scenarios/:id/relationships', (req, res) => {
    try {
      const relationships = storage.loadPowerRelationships(req.params.id);
      res.json(relationships);
    } catch (error) {
      res.status(404).json({ error: (error as Error).message });
    }
  });

  // Delete a scenario
  app.delete('/api/scenarios/:id', (req, res) => {
    try {
      storage.deleteScenario(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  // Generate a new scenario using AI
  app.post('/api/scenarios/generate', async (req, res) => {
    try {
      const { description, changeDrivers } = req.body;

      if (!description || description.length < 50) {
        return res.status(400).json({ error: 'Description must be at least 50 characters' });
      }

      if (description.length > 500) {
        return res.status(400).json({ error: 'Description must be less than 500 characters' });
      }

      const scenario = generateScenario(description, changeDrivers || []);

      // Determine category based on change drivers
      let category = 'User-Generated';
      if (changeDrivers && changeDrivers.length > 0) {
        // Use the first selected driver as the category
        // Map the driver names to match our category names
        const driverToCategoryMap: Record<string, string> = {
          'Policy-driven': 'Regulatory-Driven',
          'Market-driven': 'Market-Driven',
          'Technology disruption': 'Technology Disruption'
        };
        category = driverToCategoryMap[changeDrivers[0]] || 'User-Generated';
      }

      // Track user-generated scenarios in the DB with category
      const scenarioId = `gen_${Date.now()}`;

      // Validate API key exists
      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) {
        console.error('ANTHROPIC_API_KEY is not set in environment variables');
        res.status(500).json({ 
          error: 'API key not configured. Please add ANTHROPIC_API_KEY to your environment secrets.' 
        });
        return;
      }

      console.log('API key present:', apiKey.substring(0, 10) + '...');

      const prompt = buildMainStakeholderPrompt(scenario); // Use the generated scenario object

      console.log('Making request to Anthropic API...');

      const response = await fetch(CLAUDE_API_URL, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: MAX_TOKENS,
          messages: [{ role: "user", content: prompt }]
        })
      });

      console.log('API response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Anthropic API Error Response:', errorText);

        // Handle authentication errors
        if (response.status === 401) {
          res.status(500).json({ 
            error: 'Invalid API key. Please check your ANTHROPIC_API_KEY in environment secrets.' 
          });
          return;
        }

        // Handle credit/billing errors
        if (response.status === 400) {
          try {
            const errorData = JSON.parse(errorText);
            if (errorData.error?.message?.includes('credit balance')) {
              res.status(503).json({ 
                error: 'AI service temporarily unavailable. Please try again later or contact support.' 
              });
              return;
            }
          } catch (e) {
            // Fall through to generic error
          }
        }

        // Generic error for other cases
        res.status(503).json({ 
          error: `AI service error (${response.status}). Please try again later.` 
        });
        return;
      }

      const data = await response.json();
      let responseText = data.content[0].text;

      console.log('Response length:', responseText.length);
      console.log('Stop reason:', data.stop_reason);

      // Strip markdown code blocks
      responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

      // Log snippet for debugging
      console.log('Response preview:', responseText.substring(0, 200) + '...');
      console.log('Response ending:', '...' + responseText.substring(responseText.length - 200));

      let parsedData;
      try {
        parsedData = JSON.parse(responseText);
      } catch (parseError: any) {
        console.error('JSON Parse Error:', parseError.message);
        console.error('Error position:', parseError.message.match(/position (\d+)/)?.[1]);
        console.error('Context around error:', responseText.substring(
          Math.max(0, parseInt(parseError.message.match(/position (\d+)/)?.[1] || '0') - 100),
          parseInt(parseError.message.match(/position (\d+)/)?.[1] || '0') + 100
        ));

        // Check if response was cut off
        if (data.stop_reason === 'max_tokens') {
          res.status(500).json({ 
            error: 'Response too long - analysis was cut off. Please try a simpler scenario or contact support.' 
          });
          return;
        }

        res.status(500).json({ 
          error: 'Failed to parse AI response. The AI returned malformed data. Please try again.' 
        });
        return;
      }

      // Extract default power values from the impacts
      const defaultPower: any = {};
      if (parsedData.impacts?.immediate) {
        Object.keys(parsedData.impacts.immediate).forEach(stakeholder => {
          defaultPower[stakeholder] = parsedData.impacts.immediate[stakeholder].power;
        });
      }

      const powerScenarioId = `ps_${scenarioId}`;

      // Save power relationships FIRST (before scenario) to satisfy foreign key constraint
      if (parsedData.powerRelationships) {
        storage.savePowerScenario({
          id: powerScenarioId,
          name: parsedData.scenarioName,
          description: parsedData.scenarioDescription,
          insight: `Power dynamics for: ${parsedData.scenarioDescription}`,
          powerLevels: defaultPower,
          relationships: parsedData.powerRelationships
        });
      }

      // Build scenario output with all required database fields
      // For user-generated scenarios, we default changeType to 'policy' and scope to 'national'
      const scenarioOutput = {
        ...scenario, // Merge in the input scenario data
        id: scenarioId,
        category, // Add the determined category
        name: parsedData.scenarioName,
        description: parsedData.scenarioDescription,
        changeType: 'policy', // User-generated scenarios default to policy changes
        changeDrivers: changeDrivers || [],
        scope: 'national', // User-generated scenarios default to national scope
        confidenceLevel: parsedData.confidenceLevel,
        confidenceReasoning: parsedData.confidenceReasoning,
        theoreticalImpacts: parsedData.theoreticalImpacts || null,
        defaultPower: defaultPower,
        powerScenarioId: parsedData.powerRelationships ? powerScenarioId : null,
        impacts: parsedData.impacts,
        justifications: parsedData.justifications,
        subStakeholders: {}, // Sub-stakeholders will be loaded on-demand
        insights: parsedData.insights
      };

      // Save scenario after power scenario
      storage.saveScenario(scenarioOutput);

      res.json(scenarioOutput);
    } catch (error) {
      console.error('Generation error:', error);
      res.status(500).json({ error: (error as Error).message });
    }
  });

  // Generate a specific timeframe for an existing scenario
  app.post('/api/scenarios/:id/generate-timeframe/:timeframe', async (req, res) => {
    try {
      const { id, timeframe } = req.params;

      // Validate timeframe
      if (!['immediate', 'fiveYear', 'tenYear'].includes(timeframe)) {
        return res.status(400).json({ error: 'Invalid timeframe. Must be immediate, fiveYear, or tenYear' });
      }

      // Load the existing scenario
      const scenario = storage.loadScenario(id);

      // Check if this timeframe already has data
      const existingImpacts = scenario.impacts?.[timeframe as 'immediate' | 'fiveYear' | 'tenYear'];
      if (existingImpacts && Object.keys(existingImpacts).length > 0) {
        // Already generated, return existing data
        return res.json({
          timeframe,
          impacts: existingImpacts,
          justifications: scenario.justifications[timeframe as 'immediate' | 'fiveYear' | 'tenYear'],
          subStakeholders: {
            patients: {
              impacts: scenario.subStakeholders.patients.impacts[timeframe as 'immediate' | 'fiveYear' | 'tenYear'],
              justifications: scenario.subStakeholders.patients.justifications[timeframe as 'immediate' | 'fiveYear' | 'tenYear']
            },
            providers: {
              impacts: scenario.subStakeholders.providers.impacts[timeframe as 'immediate' | 'fiveYear' | 'tenYear'],
              justifications: scenario.subStakeholders.providers.justifications[timeframe as 'immediate' | 'fiveYear' | 'tenYear']
            },
            payers: {
              impacts: scenario.subStakeholders.payers.impacts[timeframe as 'immediate' | 'fiveYear' | 'tenYear'],
              justifications: scenario.subStakeholders.payers.justifications[timeframe as 'immediate' | 'fiveYear' | 'tenYear']
            },
            government: {
              impacts: scenario.subStakeholders.government.impacts[timeframe as 'immediate' | 'fiveYear' | 'tenYear'],
              justifications: scenario.subStakeholders.government.justifications[timeframe as 'immediate' | 'fiveYear' | 'tenYear']
            },
            suppliers: {
              impacts: scenario.subStakeholders.suppliers.impacts[timeframe as 'immediate' | 'fiveYear' | 'tenYear'],
              justifications: scenario.subStakeholders.suppliers.justifications[timeframe as 'immediate' | 'fiveYear' | 'tenYear']
            }
          }
        });
      }

      // Validate API key
      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ 
          error: 'API key not configured. Please add ANTHROPIC_API_KEY to your environment secrets.' 
        });
      }

      // Import the AI generation function
      const { generateScenarioTimeframe } = await import('../src/ai');

      // Create form data from existing scenario
      const formData = {
        changeType: scenario.changeType,
        description: scenario.description,
        changeDrivers: scenario.changeDrivers,
        financialScale: (scenario as any).financialScale || 'medium' // Use stored value or default
      };

      console.log(`Generating ${timeframe} timeframe for scenario ${id}...`);

      // Generate the timeframe data
      const timeframeData = await generateScenarioTimeframe(formData, timeframe as 'immediate' | 'fiveYear' | 'tenYear');

      // Save the timeframe data to the database
      storage.addScenarioTimeframe(id, timeframe as 'immediate' | 'fiveYear' | 'tenYear', timeframeData);

      res.json(timeframeData);
    } catch (error) {
      console.error('Timeframe generation error:', error);
      res.status(500).json({ error: (error as Error).message });
    }
  });

  // Generate sub-stakeholders for a specific main stakeholder
  app.post('/api/scenarios/:id/substakeholders/:stakeholder', async (req, res) => {
    try {
      const { id, stakeholder } = req.params;

      // Validate stakeholder
      if (!['patients', 'providers', 'payers', 'government', 'suppliers'].includes(stakeholder)) {
        res.status(400).json({ error: `Invalid stakeholder: ${stakeholder}` });
        return;
      }

      // Load the scenario
      const scenario = storage.loadScenario(id);

      // Check if sub-stakeholders already exist for this stakeholder
      const existingSubImpacts = scenario.subStakeholders[stakeholder]?.impacts?.immediate || {};
      if (Object.keys(existingSubImpacts).length > 0) {
        // Already generated, return existing data
        res.json(scenario.subStakeholders[stakeholder]);
        return;
      }

      // Validate API key
      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) {
        res.status(500).json({ 
          error: 'API key not configured. Please add ANTHROPIC_API_KEY to your environment secrets.' 
        });
        return;
      }

      // Build sub-stakeholder prompt
      const prompt = buildSubStakeholderPrompt(scenario, stakeholder);

      console.log(`Generating sub-stakeholders for ${stakeholder} in scenario ${id}...`);

      const response = await fetch(CLAUDE_API_URL, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: MAX_TOKENS,
          messages: [{ role: "user", content: prompt }]
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Anthropic API Error:', errorText);

        if (response.status === 401) {
          res.status(500).json({ 
            error: 'Invalid API key. Please check your ANTHROPIC_API_KEY in environment secrets.' 
          });
          return;
        }

        if (response.status === 400) {
          try {
            const errorData = JSON.parse(errorText);
            if (errorData.error?.message?.includes('credit balance')) {
              res.status(503).json({ 
                error: 'AI service temporarily unavailable. Please try again later or contact support.' 
              });
              return;
            }
          } catch (e) {
            // Fall through
          }
        }

        res.status(503).json({ 
          error: `AI service error (${response.status}). Please try again later.` 
        });
        return;
      }

      const data = await response.json();
      let responseText = data.content[0].text;

      console.log('Sub-stakeholder response length:', responseText.length);
      console.log('Stop reason:', data.stop_reason);

      // Strip markdown code blocks
      responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

      let parsedData;
      try {
        parsedData = JSON.parse(responseText);
      } catch (parseError: any) {
        console.error('JSON Parse Error:', parseError.message);

        if (data.stop_reason === 'max_tokens') {
          res.status(500).json({ 
            error: 'Response too long - sub-stakeholder analysis was cut off. Please try again.' 
          });
          return;
        }

        res.status(500).json({ 
          error: 'Failed to parse AI response. Please try again.' 
        });
        return;
      }

      // Update scenario with sub-stakeholder data
      scenario.subStakeholders[stakeholder] = parsedData;
      storage.saveScenario(scenario);

      console.log(`Successfully generated ${stakeholder} sub-stakeholders`);
      res.json(parsedData);
    } catch (error) {
      console.error('Sub-stakeholder generation error:', error);
      res.status(500).json({ error: (error as Error).message });
    }
  });

  app.post('/api/scenarios/:id/recalculate-justifications', async (req, res) => {
    try {
      const { id } = req.params;
      const { currentPowerLevels } = req.body;

      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) {
        console.error('ANTHROPIC_API_KEY is not set');
        res.status(500).json({ error: 'API key not configured' });
        return;
      }

      const scenario = storage.loadScenario(id);
      if (!scenario) {
        res.status(404).json({ error: 'Scenario not found' });
        return;
      }

      // Build prompt for regenerating justifications based on current power levels
      const prompt = `You are a healthcare policy analyst. A user has adjusted the power levels of different stakeholders in the following scenario, and we need to regenerate the justifications to reflect the new power dynamics.

SCENARIO:
Name: ${scenario.name}
Description: ${scenario.description}

CURRENT POWER LEVELS (adjusted by user):
- Patients: ${currentPowerLevels.patients}/10
- Providers: ${currentPowerLevels.providers}/10
- Payers: ${currentPowerLevels.payers}/10
- Government: ${currentPowerLevels.government}/10
- Suppliers: ${currentPowerLevels.suppliers}/10

ORIGINAL IMPACTS (before power adjustment):
${JSON.stringify(scenario.theoreticalImpacts || scenario.impacts, null, 2)}

TASK:
Generate updated justifications for each stakeholder across three timeframes (immediate, fiveYear, tenYear) that explain how power affects outcomes.

CRITICAL REQUIREMENTS:
- Each justification MUST be 100-150 characters (strict limit, aim for 100-120)
- Be extremely concise and specific
- Focus on direct mechanisms, not general statements
- NEVER mention power scores or levels explicitly (e.g., don't say "power 7" or "high power")
- Use active, punchy language

Return ONLY a JSON object with this structure:
{
  "immediate": {
    "patients": "justification text...",
    "providers": "justification text...",
    "payers": "justification text...",
    "government": "justification text...",
    "suppliers": "justification text..."
  },
  "fiveYear": { ...same structure... },
  "tenYear": { ...same structure... }
}`;

      console.log(`Recalculating justifications for scenario ${id}...`);

      const response = await fetch(CLAUDE_API_URL, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: 4000,
          messages: [{ role: "user", content: prompt }]
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Anthropic API Error:', errorText);
        res.status(503).json({ error: 'AI service error. Please try again later.' });
        return;
      }

      const data = await response.json();
      let responseText = data.content[0].text;

      // Strip markdown code blocks
      responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

      let parsedJustifications;
      try {
        parsedJustifications = JSON.parse(responseText);
      } catch (parseError: any) {
        console.error('JSON Parse Error:', parseError.message);
        res.status(500).json({ error: 'Failed to parse AI response. Please try again.' });
        return;
      }

      // Update scenario with new justifications
      scenario.justifications = parsedJustifications;
      storage.saveScenario(scenario);

      console.log(`Successfully recalculated justifications for scenario ${id}`);
      res.json(parsedJustifications);
    } catch (error) {
      console.error('Recalculate justifications error:', error);
      res.status(500).json({ error: (error as Error).message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}