import type { Scenario, ScenarioFormData } from './types';
import { validateAIResponse, sanitizeAIResponse } from './utils';

const CLAUDE_API_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-sonnet-4-20250514";
const MAX_TOKENS = 4000;

async function callClaudeAPI(prompt: string): Promise<any> {
  const response = await fetch(CLAUDE_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      messages: [{
        role: "user",
        content: prompt
      }]
    })
  });
  
  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }
  
  const data = await response.json();
  return data.content[0].text;
}

function generateScenarioPrompt(formData: ScenarioFormData): string {
  return `You are an expert healthcare policy analyst using the "Health as Other People" stakeholder framework.

SCENARIO TO ANALYZE:
Change Type: ${formData.changeType}
Description: ${formData.description}
Change Drivers: ${formData.changeDrivers.join(', ')}
Financial Scale: ${formData.financialScale}

ANALYSIS REQUIREMENTS:

1. SCORING SCALE (-10 to +10):
   -10 to -7: Existential threat (business model collapse, massive access loss)
   -6 to -4: Major harm (significant revenue loss, substantial access barriers)
   -3 to -1: Minor negative impact
   0: Neutral or offsetting effects
   +1 to +3: Minor positive impact
   +4 to +6: Significant win (material benefit, meaningful improvement)
   +7 to +10: Transformational opportunity (fundamental positive change)

2. TIMEFRAMES TO ANALYZE:
   - Immediate (0-12 months): Direct implementation effects
   - Five Year (5 years): Market adaptation and secondary effects
   - Ten Year (10 years): Long-term equilibrium and systemic changes

3. STAKEHOLDER GROUPS:
   Main: patients, providers, payers, government, suppliers
   
   Sub-stakeholders by group:
   - Patients: commercial, medicare, medicaid, uninsured, advocacy
   - Providers: hospitals, physicians, behavioral, postAcute, ambulatory
   - Payers: insurers, employers, pbms, govPrograms, brokers
   - Government: programAdmin, regulatory, publicHealth, policy, stateLocal
   - Suppliers: pharma, devices, healthIT, digital, services

4. CRITICAL ANALYSIS PRINCIPLES:
   - Show realistic variance WITHIN stakeholder groups (sub-stakeholders should differ by at least 3-5 points)
   - Identify second-order effects (especially in 5Y and 10Y timeframes)
   - Consider implementation complexity and unintended consequences
   - Be realistic about timeframes (change takes time, resistance matters)
   - Acknowledge uncertainty and provide confidence assessment

5. INSIGHT GENERATION:
   Generate 3-5 insights across these types:
   - pattern: Clear winners/losers, coalitions, systematic effects
   - second_order: Cascading effects, unintended consequences, feedback loops
   - variance: Surprising differences within stakeholder groups
   - quality: Confidence level assessment, data quality, prediction reliability

FORMATTING RULES:
- Main stakeholder justifications: 2-3 sentences with specific mechanisms
- Sub-stakeholder justifications: 1-2 sentences each
- Be specific (mention dollar amounts, percentages, mechanisms)
- Avoid vague language - be definitive about impacts
- Show WHY impacts occur, not just THAT they occur

6. SCENARIO TYPE CLASSIFICATION:
   Classify the scenario into one of these types:
   - 'policy': Government regulations, legislation, federal/state programs (e.g., "Medicare negotiates drug prices")
   - 'market': Corporate strategy, M&A, new market entrants (e.g., "Amazon enters primary care")
   - 'technology': Technical innovation, AI/automation, digital disruption (e.g., "AI replaces radiologists")
   - 'crisis': Public outcry, viral incidents, scandal-driven change (e.g., "Viral video of denied coverage")

OUTPUT FORMAT - RETURN ONLY VALID JSON (no markdown, no code blocks):
{
  "scenarioName": "Brief name (max 40 chars)",
  "scenarioDescription": "One sentence description",
  "scenarioType": "policy|market|technology|crisis",
  "confidenceLevel": "high|medium|low",
  "confidenceReasoning": "1-2 sentence explanation",
  "impacts": {
    "immediate": {"patients": {"score": 0}, "providers": {"score": 0}, "payers": {"score": 0}, "government": {"score": 0}, "suppliers": {"score": 0}},
    "fiveYear": {"patients": {"score": 0}, "providers": {"score": 0}, "payers": {"score": 0}, "government": {"score": 0}, "suppliers": {"score": 0}},
    "tenYear": {"patients": {"score": 0}, "providers": {"score": 0}, "payers": {"score": 0}, "government": {"score": 0}, "suppliers": {"score": 0}}
  },
  "justifications": {
    "immediate": {"patients": "...", "providers": "...", "payers": "...", "government": "...", "suppliers": "..."},
    "fiveYear": {"patients": "...", "providers": "...", "payers": "...", "government": "...", "suppliers": "..."},
    "tenYear": {"patients": "...", "providers": "...", "payers": "...", "government": "...", "suppliers": "..."}
  },
  "subStakeholders": {
    "patients": {
      "impacts": {
        "immediate": {"commercial": {"score": 0}, "medicare": {"score": 0}, "medicaid": {"score": 0}, "uninsured": {"score": 0}, "advocacy": {"score": 0}},
        "fiveYear": {"commercial": {"score": 0}, "medicare": {"score": 0}, "medicaid": {"score": 0}, "uninsured": {"score": 0}, "advocacy": {"score": 0}},
        "tenYear": {"commercial": {"score": 0}, "medicare": {"score": 0}, "medicaid": {"score": 0}, "uninsured": {"score": 0}, "advocacy": {"score": 0}}
      },
      "justifications": {
        "immediate": {"commercial": "...", "medicare": "...", "medicaid": "...", "uninsured": "...", "advocacy": "..."},
        "fiveYear": {"commercial": "...", "medicare": "...", "medicaid": "...", "uninsured": "...", "advocacy": "..."},
        "tenYear": {"commercial": "...", "medicare": "...", "medicaid": "...", "uninsured": "...", "advocacy": "..."}
      }
    },
    "providers": {
      "impacts": {
        "immediate": {"hospitals": {"score": 0}, "physicians": {"score": 0}, "behavioral": {"score": 0}, "postAcute": {"score": 0}, "ambulatory": {"score": 0}},
        "fiveYear": {"hospitals": {"score": 0}, "physicians": {"score": 0}, "behavioral": {"score": 0}, "postAcute": {"score": 0}, "ambulatory": {"score": 0}},
        "tenYear": {"hospitals": {"score": 0}, "physicians": {"score": 0}, "behavioral": {"score": 0}, "postAcute": {"score": 0}, "ambulatory": {"score": 0}}
      },
      "justifications": {
        "immediate": {"hospitals": "...", "physicians": "...", "behavioral": "...", "postAcute": "...", "ambulatory": "..."},
        "fiveYear": {"hospitals": "...", "physicians": "...", "behavioral": "...", "postAcute": "...", "ambulatory": "..."},
        "tenYear": {"hospitals": "...", "physicians": "...", "behavioral": "...", "postAcute": "...", "ambulatory": "..."}
      }
    },
    "payers": {
      "impacts": {
        "immediate": {"insurers": {"score": 0}, "employers": {"score": 0}, "pbms": {"score": 0}, "govPrograms": {"score": 0}, "brokers": {"score": 0}},
        "fiveYear": {"insurers": {"score": 0}, "employers": {"score": 0}, "pbms": {"score": 0}, "govPrograms": {"score": 0}, "brokers": {"score": 0}},
        "tenYear": {"insurers": {"score": 0}, "employers": {"score": 0}, "pbms": {"score": 0}, "govPrograms": {"score": 0}, "brokers": {"score": 0}}
      },
      "justifications": {
        "immediate": {"insurers": "...", "employers": "...", "pbms": "...", "govPrograms": "...", "brokers": "..."},
        "fiveYear": {"insurers": "...", "employers": "...", "pbms": "...", "govPrograms": "...", "brokers": "..."},
        "tenYear": {"insurers": "...", "employers": "...", "pbms": "...", "govPrograms": "...", "brokers": "..."}
      }
    },
    "government": {
      "impacts": {
        "immediate": {"programAdmin": {"score": 0}, "regulatory": {"score": 0}, "publicHealth": {"score": 0}, "policy": {"score": 0}, "stateLocal": {"score": 0}},
        "fiveYear": {"programAdmin": {"score": 0}, "regulatory": {"score": 0}, "publicHealth": {"score": 0}, "policy": {"score": 0}, "stateLocal": {"score": 0}},
        "tenYear": {"programAdmin": {"score": 0}, "regulatory": {"score": 0}, "publicHealth": {"score": 0}, "policy": {"score": 0}, "stateLocal": {"score": 0}}
      },
      "justifications": {
        "immediate": {"programAdmin": "...", "regulatory": "...", "publicHealth": "...", "policy": "...", "stateLocal": "..."},
        "fiveYear": {"programAdmin": "...", "regulatory": "...", "publicHealth": "...", "policy": "...", "stateLocal": "..."},
        "tenYear": {"programAdmin": "...", "regulatory": "...", "publicHealth": "...", "policy": "...", "stateLocal": "..."}
      }
    },
    "suppliers": {
      "impacts": {
        "immediate": {"pharma": {"score": 0}, "devices": {"score": 0}, "healthIT": {"score": 0}, "digital": {"score": 0}, "services": {"score": 0}},
        "fiveYear": {"pharma": {"score": 0}, "devices": {"score": 0}, "healthIT": {"score": 0}, "digital": {"score": 0}, "services": {"score": 0}},
        "tenYear": {"pharma": {"score": 0}, "devices": {"score": 0}, "healthIT": {"score": 0}, "digital": {"score": 0}, "services": {"score": 0}}
      },
      "justifications": {
        "immediate": {"pharma": "...", "devices": "...", "healthIT": "...", "digital": "...", "services": "..."},
        "fiveYear": {"pharma": "...", "devices": "...", "healthIT": "...", "digital": "...", "services": "..."},
        "tenYear": {"pharma": "...", "devices": "...", "healthIT": "...", "digital": "...", "services": "..."}
      }
    }
  },
  "insights": [
    {"type": "pattern", "description": "Clear insight about winners/losers or patterns", "significance": "high"},
    {"type": "second_order", "description": "Cascading effect or unintended consequence", "significance": "high"},
    {"type": "variance", "description": "Surprising within-group differences", "significance": "medium"}
  ]
}`;
}

function parseAIResponse(responseText: string): any {
  let cleanText = responseText
    .replace(/```json\n?/g, '')
    .replace(/```\n?/g, '')
    .trim();
  
  try {
    const parsed = JSON.parse(cleanText);
    return parsed;
  } catch (error) {
    console.error('JSON parse error:', error);
    console.error('Response text:', cleanText);
    throw new Error('Failed to parse AI response as JSON');
  }
}

async function generateScenario(formData: ScenarioFormData): Promise<Scenario> {
  const prompt = generateScenarioPrompt(formData);
  const responseText = await callClaudeAPI(prompt);
  const parsedData = parseAIResponse(responseText);
  
  const errors = validateAIResponse(parsedData);
  if (!errors.valid) {
    throw new Error(`AI response validation failed: ${errors.errors.join(', ')}`);
  }
  
  const scenario: Scenario = {
    id: `gen_${Date.now()}`,
    name: parsedData.scenarioName,
    description: parsedData.scenarioDescription,
    scenarioType: parsedData.scenarioType,
    changeType: formData.changeType,
    changeDrivers: formData.changeDrivers,
    financialScale: formData.financialScale,
    confidenceLevel: parsedData.confidenceLevel,
    confidenceReasoning: parsedData.confidenceReasoning,
    impacts: parsedData.impacts,
    justifications: parsedData.justifications,
    subStakeholders: parsedData.subStakeholders,
    insights: parsedData.insights
  };
  
  return scenario;
}

async function generateScenarioWithRetry(
  formData: ScenarioFormData,
  maxRetries: number = 2
): Promise<Scenario> {
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await generateScenario(formData);
    } catch (error) {
      lastError = error as Error;
      console.error(`Attempt ${attempt + 1} failed:`, error);
      
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, attempt)));
      }
    }
  }
  
  throw new Error(`Failed to generate scenario after ${maxRetries + 1} attempts: ${lastError?.message}`);
}

export async function generateScenarioSafe(formData: ScenarioFormData): Promise<Scenario> {
  const rawScenario = await generateScenarioWithRetry(formData);
  
  const validation = validateAIResponse(rawScenario);
  if (!validation.valid) {
    console.warn('AI validation warnings:', validation.errors);
  }
  
  const cleanScenario = sanitizeAIResponse(rawScenario);
  return cleanScenario;
}
