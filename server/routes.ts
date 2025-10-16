import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

const CLAUDE_API_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-sonnet-4-20250514";
const MAX_TOKENS = 4000;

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
      const formData = req.body;
      
      const prompt = `You are an expert healthcare policy analyst using the "Health as Other People" stakeholder framework.

SCENARIO TO ANALYZE:
Change Type: ${formData.changeType}
Description: ${formData.description}
Change Drivers: ${formData.changeDrivers.join(', ') || 'Not specified'}
Geographic Scope: ${formData.scope === 'unknown' ? 'Not specified' : formData.scope}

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

OUTPUT FORMAT - RETURN ONLY VALID JSON (no markdown, no code blocks). Use this exact structure:
{"scenarioName":"Brief name (max 40 chars)","scenarioDescription":"One sentence description","confidenceLevel":"high|medium|low","confidenceReasoning":"1-2 sentence explanation","impacts":{"immediate":{"patients":{"score":0},"providers":{"score":0},"payers":{"score":0},"government":{"score":0},"suppliers":{"score":0}},"fiveYear":{"patients":{"score":0},"providers":{"score":0},"payers":{"score":0},"government":{"score":0},"suppliers":{"score":0}},"tenYear":{"patients":{"score":0},"providers":{"score":0},"payers":{"score":0},"government":{"score":0},"suppliers":{"score":0}}},"justifications":{"immediate":{"patients":"...","providers":"...","payers":"...","government":"...","suppliers":"..."},"fiveYear":{"patients":"...","providers":"...","payers":"...","government":"...","suppliers":"..."},"tenYear":{"patients":"...","providers":"...","payers":"...","government":"...","suppliers":"..."}},"subStakeholders":{"patients":{"impacts":{"immediate":{"commercial":{"score":0},"medicare":{"score":0},"medicaid":{"score":0},"uninsured":{"score":0},"advocacy":{"score":0}},"fiveYear":{"commercial":{"score":0},"medicare":{"score":0},"medicaid":{"score":0},"uninsured":{"score":0},"advocacy":{"score":0}},"tenYear":{"commercial":{"score":0},"medicare":{"score":0},"medicaid":{"score":0},"uninsured":{"score":0},"advocacy":{"score":0}}},"justifications":{"immediate":{"commercial":"...","medicare":"...","medicaid":"...","uninsured":"...","advocacy":"..."},"fiveYear":{"commercial":"...","medicare":"...","medicaid":"...","uninsured":"...","advocacy":"..."},"tenYear":{"commercial":"...","medicare":"...","medicaid":"...","uninsured":"...","advocacy":"..."}}},"providers":{"impacts":{"immediate":{"hospitals":{"score":0},"physicians":{"score":0},"behavioral":{"score":0},"postAcute":{"score":0},"ambulatory":{"score":0}},"fiveYear":{"hospitals":{"score":0},"physicians":{"score":0},"behavioral":{"score":0},"postAcute":{"score":0},"ambulatory":{"score":0}},"tenYear":{"hospitals":{"score":0},"physicians":{"score":0},"behavioral":{"score":0},"postAcute":{"score":0},"ambulatory":{"score":0}}},"justifications":{"immediate":{"hospitals":"...","physicians":"...","behavioral":"...","postAcute":"...","ambulatory":"..."},"fiveYear":{"hospitals":"...","physicians":"...","behavioral":"...","postAcute":"...","ambulatory":"..."},"tenYear":{"hospitals":"...","physicians":"...","behavioral":"...","postAcute":"...","ambulatory":"..."}}},"payers":{"impacts":{"immediate":{"insurers":{"score":0},"employers":{"score":0},"pbms":{"score":0},"govPrograms":{"score":0},"brokers":{"score":0}},"fiveYear":{"insurers":{"score":0},"employers":{"score":0},"pbms":{"score":0},"govPrograms":{"score":0},"brokers":{"score":0}},"tenYear":{"insurers":{"score":0},"employers":{"score":0},"pbms":{"score":0},"govPrograms":{"score":0},"brokers":{"score":0}}},"justifications":{"immediate":{"insurers":"...","employers":"...","pbms":"...","govPrograms":"...","brokers":"..."},"fiveYear":{"insurers":"...","employers":"...","pbms":"...","govPrograms":"...","brokers":"..."},"tenYear":{"insurers":"...","employers":"...","pbms":"...","govPrograms":"...","brokers":"..."}}},"government":{"impacts":{"immediate":{"programAdmin":{"score":0},"regulatory":{"score":0},"publicHealth":{"score":0},"policy":{"score":0},"stateLocal":{"score":0}},"fiveYear":{"programAdmin":{"score":0},"regulatory":{"score":0},"publicHealth":{"score":0},"policy":{"score":0},"stateLocal":{"score":0}},"tenYear":{"programAdmin":{"score":0},"regulatory":{"score":0},"publicHealth":{"score":0},"policy":{"score":0},"stateLocal":{"score":0}}},"justifications":{"immediate":{"programAdmin":"...","regulatory":"...","publicHealth":"...","policy":"...","stateLocal":"..."},"fiveYear":{"programAdmin":"...","regulatory":"...","publicHealth":"...","policy":"...","stateLocal":"..."},"tenYear":{"programAdmin":"...","regulatory":"...","publicHealth":"...","policy":"...","stateLocal":"..."}}},"suppliers":{"impacts":{"immediate":{"pharma":{"score":0},"devices":{"score":0},"healthIT":{"score":0},"digital":{"score":0},"services":{"score":0}},"fiveYear":{"pharma":{"score":0},"devices":{"score":0},"healthIT":{"score":0},"digital":{"score":0},"services":{"score":0}},"tenYear":{"pharma":{"score":0},"devices":{"score":0},"healthIT":{"score":0},"digital":{"score":0},"services":{"score":0}}},"justifications":{"immediate":{"pharma":"...","devices":"...","healthIT":"...","digital":"...","services":"..."},"fiveYear":{"pharma":"...","devices":"...","healthIT":"...","digital":"...","services":"..."},"tenYear":{"pharma":"...","devices":"...","healthIT":"...","digital":"...","services":"..."}}}},"insights":[{"type":"pattern","description":"Clear insight about winners/losers or patterns","significance":"high"},{"type":"second_order","description":"Cascading effect or unintended consequence","significance":"high"},{"type":"variance","description":"Surprising within-group differences","significance":"medium"}]}`;
      
      const response = await fetch(CLAUDE_API_URL, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-api-key": process.env.ANTHROPIC_API_KEY || "",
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
        
        // Handle specific error cases with user-friendly messages
        if (response.status === 400) {
          const errorData = JSON.parse(errorText);
          if (errorData.error?.message?.includes('credit balance')) {
            res.status(503).json({ error: 'AI service temporarily unavailable. Please try again later or contact support.' });
            return;
          }
        }
        
        // Generic error for other cases
        res.status(503).json({ error: 'AI service is currently unavailable. Please try again later.' });
        return;
      }
      
      const data = await response.json();
      let responseText = data.content[0].text;
      
      responseText = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const parsedData = JSON.parse(responseText);
      
      const scenario = {
        id: `gen_${Date.now()}`,
        name: parsedData.scenarioName,
        description: parsedData.scenarioDescription,
        changeType: formData.changeType,
        changeDrivers: formData.changeDrivers,
        scope: formData.scope,
        confidenceLevel: parsedData.confidenceLevel,
        confidenceReasoning: parsedData.confidenceReasoning,
        impacts: parsedData.impacts,
        justifications: parsedData.justifications,
        subStakeholders: parsedData.subStakeholders,
        insights: parsedData.insights
      };
      
      storage.saveScenario(scenario);
      res.json(scenario);
    } catch (error) {
      console.error('Generation error:', error);
      res.status(500).json({ error: (error as Error).message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
