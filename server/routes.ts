import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

const CLAUDE_API_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-sonnet-4-20250514";
const MAX_TOKENS = 8000;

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
      
      const formData = req.body;
      
      const prompt = `You are an expert healthcare policy analyst using power-weighted stakeholder analysis to predict REALISTIC outcomes, not theoretical ideals.

SCENARIO TO ANALYZE:
Change Type: ${formData.changeType}
Description: ${formData.description}
Change Drivers: ${formData.changeDrivers.join(', ') || 'Not specified'}
Geographic Scope: ${formData.scope === 'unknown' ? 'Not specified' : formData.scope}

ANALYSIS REQUIREMENTS:

1. IMPACT SCORING SCALE (-10 to +10):
   -10 to -7: Existential threat (business model collapse, massive access loss)
   -6 to -4: Major harm (significant revenue loss, substantial access barriers)
   -3 to -1: Minor negative impact
   0: Neutral or offsetting effects
   +1 to +3: Minor positive impact
   +4 to +6: Significant win (material benefit, meaningful improvement)
   +7 to +10: Transformational opportunity (fundamental positive change)

2. POWER SCALE (1-10) - CRITICAL FOR REALISTIC ANALYSIS:
   Power determines ability to shape policy outcomes and protect interests.
   
   Scale:
   1-2: Very Weak - Cannot organize, no lobbying capacity, politically diffuse
   3-4: Weak - Limited organization, minimal political influence
   5-6: Moderate - Some organization, selective influence
   7-8: Strong - Well-organized, significant lobbying power
   9-10: Dominant - Concentrated interests, massive political resources
   
   TYPICAL POWER VALUES (use as defaults unless scenario changes power):
   Main Stakeholders:
   - patients: 2 (diffuse, unorganized)
   - providers: 9 (AHA, hospital consolidation, massive lobbying)
   - payers: 7 (AHIP, major insurers have resources)
   - government: 6 (can regulate but subject to lobbying/capture)
   - suppliers: 5 (varies by sector)
   
   Sub-Stakeholders:
   Patients: commercial(2), medicare(3-AARP), medicaid(1), uninsured(1), advocacy(2)
   Providers: hospitals(10-strongest), physicians(7-AMA), behavioral(4), postAcute(5), ambulatory(6)
   Payers: insurers(7-AHIP), employers(6-ERISA), pbms(9-oligopoly), govPrograms(6-CMS), brokers(4)
   Government: programAdmin(6-CMS), regulatory(7-FDA), publicHealth(5-CDC/NIH), policy(6-Congress), stateLocal(5)
   Suppliers: pharma(8-PhRMA), devices(7-AdvaMed), healthIT(6), digital(4-new), services(5)

3. POWER-WEIGHTED REALITY PRINCIPLE:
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

4. TIMEFRAMES TO ANALYZE:
   - Immediate (0-12 months): Direct implementation effects + initial power plays
   - Five Year (5 years): Market adaptation shaped by power dynamics
   - Ten Year (10 years): Long-term equilibrium reflecting power structures

5. STAKEHOLDER GROUPS:
   Main: patients, providers, payers, government, suppliers
   
   Sub-stakeholders by group:
   - Patients: commercial, medicare, medicaid, uninsured, advocacy
   - Providers: hospitals, physicians, behavioral, postAcute, ambulatory
   - Payers: insurers, employers, pbms, govPrograms, brokers
   - Government: programAdmin, regulatory, publicHealth, policy, stateLocal
   - Suppliers: pharma, devices, healthIT, digital, services

6. CRITICAL ANALYSIS PRINCIPLES:
   - Impact scores MUST reflect power dynamics (powerful actors avoid harm, weak actors lose benefits)
   - Justifications MUST explain HOW power shapes outcomes (lobbying, implementation control, etc.)
   - Show realistic variance WITHIN groups (sub-stakeholders differ by 3-5 points)
   - Identify second-order effects shaped by power (especially 5Y/10Y)
   - Be realistic: change takes time, powerful actors resist, weak actors suffer

7. INSIGHT GENERATION:
   Generate 3-5 insights emphasizing power dynamics:
   - pattern: Winners/losers determined by power, unlikely coalitions
   - second_order: How power creates cascading effects and unintended consequences
   - variance: Power differences within groups (hospitals vs. behavioral health)
   - quality: Confidence level, prediction reliability

FORMATTING RULES:
- Main stakeholder justifications: 2-3 sentences explaining HOW POWER shapes the outcome
- Sub-stakeholder justifications: 1-2 sentences linking power to result
- Be specific about power mechanisms (lobbying $, AHA influence, market concentration)
- Show WHY power determines outcomes, not just theoretical impacts

OUTPUT FORMAT - RETURN ONLY VALID JSON (no markdown, no code blocks). Use this exact structure with BOTH score AND power fields:
{"scenarioName":"Brief name (max 40 chars)","scenarioDescription":"One sentence description","confidenceLevel":"high|medium|low","confidenceReasoning":"1-2 sentence explanation","impacts":{"immediate":{"patients":{"score":0,"power":2},"providers":{"score":0,"power":9},"payers":{"score":0,"power":7},"government":{"score":0,"power":6},"suppliers":{"score":0,"power":5}},"fiveYear":{"patients":{"score":0,"power":2},"providers":{"score":0,"power":9},"payers":{"score":0,"power":7},"government":{"score":0,"power":6},"suppliers":{"score":0,"power":5}},"tenYear":{"patients":{"score":0,"power":2},"providers":{"score":0,"power":9},"payers":{"score":0,"power":7},"government":{"score":0,"power":6},"suppliers":{"score":0,"power":5}}},"justifications":{"immediate":{"patients":"...","providers":"...","payers":"...","government":"...","suppliers":"..."},"fiveYear":{"patients":"...","providers":"...","payers":"...","government":"...","suppliers":"..."},"tenYear":{"patients":"...","providers":"...","payers":"...","government":"...","suppliers":"..."}},"subStakeholders":{"patients":{"impacts":{"immediate":{"commercial":{"score":0,"power":2},"medicare":{"score":0,"power":3},"medicaid":{"score":0,"power":1},"uninsured":{"score":0,"power":1},"advocacy":{"score":0,"power":2}},"fiveYear":{"commercial":{"score":0,"power":2},"medicare":{"score":0,"power":3},"medicaid":{"score":0,"power":1},"uninsured":{"score":0,"power":1},"advocacy":{"score":0,"power":2}},"tenYear":{"commercial":{"score":0,"power":2},"medicare":{"score":0,"power":3},"medicaid":{"score":0,"power":1},"uninsured":{"score":0,"power":1},"advocacy":{"score":0,"power":2}}},"justifications":{"immediate":{"commercial":"...","medicare":"...","medicaid":"...","uninsured":"...","advocacy":"..."},"fiveYear":{"commercial":"...","medicare":"...","medicaid":"...","uninsured":"...","advocacy":"..."},"tenYear":{"commercial":"...","medicare":"...","medicaid":"...","uninsured":"...","advocacy":"..."}}},"providers":{"impacts":{"immediate":{"hospitals":{"score":0,"power":10},"physicians":{"score":0,"power":7},"behavioral":{"score":0,"power":4},"postAcute":{"score":0,"power":5},"ambulatory":{"score":0,"power":6}},"fiveYear":{"hospitals":{"score":0,"power":10},"physicians":{"score":0,"power":7},"behavioral":{"score":0,"power":4},"postAcute":{"score":0,"power":5},"ambulatory":{"score":0,"power":6}},"tenYear":{"hospitals":{"score":0,"power":10},"physicians":{"score":0,"power":7},"behavioral":{"score":0,"power":4},"postAcute":{"score":0,"power":5},"ambulatory":{"score":0,"power":6}}},"justifications":{"immediate":{"hospitals":"...","physicians":"...","behavioral":"...","postAcute":"...","ambulatory":"..."},"fiveYear":{"hospitals":"...","physicians":"...","behavioral":"...","postAcute":"...","ambulatory":"..."},"tenYear":{"hospitals":"...","physicians":"...","behavioral":"...","postAcute":"...","ambulatory":"..."}}},"payers":{"impacts":{"immediate":{"insurers":{"score":0,"power":7},"employers":{"score":0,"power":6},"pbms":{"score":0,"power":9},"govPrograms":{"score":0,"power":6},"brokers":{"score":0,"power":4}},"fiveYear":{"insurers":{"score":0,"power":7},"employers":{"score":0,"power":6},"pbms":{"score":0,"power":9},"govPrograms":{"score":0,"power":6},"brokers":{"score":0,"power":4}},"tenYear":{"insurers":{"score":0,"power":7},"employers":{"score":0,"power":6},"pbms":{"score":0,"power":9},"govPrograms":{"score":0,"power":6},"brokers":{"score":0,"power":4}}},"justifications":{"immediate":{"insurers":"...","employers":"...","pbms":"...","govPrograms":"...","brokers":"..."},"fiveYear":{"insurers":"...","employers":"...","pbms":"...","govPrograms":"...","brokers":"..."},"tenYear":{"insurers":"...","employers":"...","pbms":"...","govPrograms":"...","brokers":"..."}}},"government":{"impacts":{"immediate":{"programAdmin":{"score":0,"power":6},"regulatory":{"score":0,"power":7},"publicHealth":{"score":0,"power":5},"policy":{"score":0,"power":6},"stateLocal":{"score":0,"power":5}},"fiveYear":{"programAdmin":{"score":0,"power":6},"regulatory":{"score":0,"power":7},"publicHealth":{"score":0,"power":5},"policy":{"score":0,"power":6},"stateLocal":{"score":0,"power":5}},"tenYear":{"programAdmin":{"score":0,"power":6},"regulatory":{"score":0,"power":7},"publicHealth":{"score":0,"power":5},"policy":{"score":0,"power":6},"stateLocal":{"score":0,"power":5}}},"justifications":{"immediate":{"programAdmin":"...","regulatory":"...","publicHealth":"...","policy":"...","stateLocal":"..."},"fiveYear":{"programAdmin":"...","regulatory":"...","publicHealth":"...","policy":"...","stateLocal":"..."},"tenYear":{"programAdmin":"...","regulatory":"...","publicHealth":"...","policy":"...","stateLocal":"..."}}},"suppliers":{"impacts":{"immediate":{"pharma":{"score":0,"power":8},"devices":{"score":0,"power":7},"healthIT":{"score":0,"power":6},"digital":{"score":0,"power":4},"services":{"score":0,"power":5}},"fiveYear":{"pharma":{"score":0,"power":8},"devices":{"score":0,"power":7},"healthIT":{"score":0,"power":6},"digital":{"score":0,"power":4},"services":{"score":0,"power":5}},"tenYear":{"pharma":{"score":0,"power":8},"devices":{"score":0,"power":7},"healthIT":{"score":0,"power":6},"digital":{"score":0,"power":4},"services":{"score":0,"power":5}}},"justifications":{"immediate":{"pharma":"...","devices":"...","healthIT":"...","digital":"...","services":"..."},"fiveYear":{"pharma":"...","devices":"...","healthIT":"...","digital":"...","services":"..."},"tenYear":{"pharma":"...","devices":"...","healthIT":"...","digital":"...","services":"..."}}}},"insights":[{"type":"pattern","description":"Clear insight about winners/losers shaped by power","significance":"high"},{"type":"second_order","description":"Cascading effect driven by power dynamics","significance":"high"},{"type":"variance","description":"Power differences within groups","significance":"medium"}]}`;
      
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
