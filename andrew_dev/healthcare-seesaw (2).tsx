import React, { useState, useCallback } from 'react';
import { Loader2, Users, Stethoscope, CreditCard, Landmark, Pill } from 'lucide-react';

const HealthcareSeesawAI = () => {
  const [selectedScenario, setSelectedScenario] = useState('status_quo');
  const [timeHorizon, setTimeHorizon] = useState('immediate');
  const [isGeneratingScenario, setIsGeneratingScenario] = useState(false);
  const [customScenarioInput, setCustomScenarioInput] = useState('');
  const [scenarios, setScenarios] = useState({
    status_quo: {
      name: 'Current State Status Quo',
      description: 'The existing US healthcare system with current policies and market dynamics',
      impacts: {
        immediate: { patients: -0.5, providers: 0.5, payers: 1, government: -0.5, suppliers: 1.5 },
        fiveYear: { patients: -1, providers: 0, payers: 0.5, government: -1, suppliers: 1.5 },
        tenYear: { patients: -1.5, providers: -0.5, payers: 0, government: -1.5, suppliers: 1 }
      },
      justifications: {
        immediate: {
          patients: 'High costs and complexity limit access while medical debt remains common',
          providers: 'Stable revenue streams but increasing administrative burden',
          payers: 'Profitable business model with ability to manage risk through pricing',
          government: 'Rising Medicare and Medicaid costs strain federal and state budgets',
          suppliers: 'Strong pricing power and market dominance in pharmaceuticals and devices'
        },
        fiveYear: {
          patients: 'Healthcare affordability crisis deepens as costs outpace wage growth',
          providers: 'Physician burnout increases while consolidation reduces practice autonomy',
          payers: 'Market consolidation provides stability but regulatory pressure mounts',
          government: 'Unsustainable spending trajectory threatens other public programs',
          suppliers: 'Continued high margins but facing increased scrutiny and regulation'
        },
        tenYear: {
          patients: 'System becomes increasingly unaffordable for middle-class families',
          providers: 'Widespread consolidation into large health systems reduces competition',
          payers: 'Mature oligopoly faces political pressure for major reforms',
          government: 'Healthcare spending consumes unsustainable share of federal budget',
          suppliers: 'Innovation continues but pricing models face fundamental challenges'
        }
      }
    },
    medicare_for_all: {
      name: 'Medicare for All',
      description: 'Single-payer healthcare system replacing private insurance',
      impacts: {
        immediate: { patients: 1, providers: -1, payers: -2, government: -1, suppliers: 0 },
        fiveYear: { patients: 1.5, providers: 0, payers: -2, government: -0.5, suppliers: -0.5 },
        tenYear: { patients: 2, providers: 0.5, payers: -2, government: 0, suppliers: 0 }
      },
      justifications: {
        immediate: {
          patients: 'Universal coverage eliminates insurance barriers to care',
          providers: 'Reduced reimbursements and administrative disruption initially',
          payers: 'Private insurance industry faces elimination',
          government: 'Massive implementation costs and bureaucratic challenges',
          suppliers: 'Uncertain impacts during transition period'
        },
        fiveYear: {
          patients: 'Improved access leads to better preventive care outcomes',
          providers: 'Streamlined billing offsets lower reimbursement rates',
          payers: 'Private insurance market completely restructured',
          government: 'System stabilizes but ongoing fiscal pressure',
          suppliers: 'Increased negotiating power reduces pharmaceutical profits'
        },
        tenYear: {
          patients: 'Population health improvements from universal access',
          providers: 'Simplified system allows focus on patient care',
          payers: 'Industry transformed to supplemental role only',
          government: 'Long-term cost savings from prevention and efficiency',
          suppliers: 'Stable market with predictable government purchasing'
        }
      }
    },
    price_transparency: {
      name: 'Mandatory Price Transparency',
      description: 'All healthcare providers must publish actual prices upfront',
      impacts: {
        immediate: { patients: 1, providers: -0.5, payers: 0, government: 0.5, suppliers: 0 },
        fiveYear: { patients: 1.5, providers: -1, payers: -0.5, government: 1, suppliers: -0.5 },
        tenYear: { patients: 2, providers: 0, payers: -1, government: 1.5, suppliers: -1 }
      },
      justifications: {
        immediate: {
          patients: 'Can finally comparison shop for non-emergency procedures',
          providers: 'Administrative burden of maintaining price databases',
          payers: 'Minimal immediate impact on insurance operations',
          government: 'Popular policy wins with constituents',
          suppliers: 'No direct impact on device/pharma pricing yet'
        },
        fiveYear: {
          patients: 'Market competition drives down prices for common procedures',
          providers: 'Efficient providers gain market share, others struggle',
          payers: 'Reduced ability to negotiate hidden pricing arrangements',
          government: 'Healthcare cost growth begins to slow measurably',
          suppliers: 'Pressure to justify high device and drug prices'
        },
        tenYear: {
          patients: 'Significant cost savings and informed healthcare decisions',
          providers: 'Market has consolidated around efficient, transparent providers',
          payers: 'Business model shifts toward value-based contracts',
          government: 'Major reduction in healthcare inflation saves taxpayer money',
          suppliers: 'Forced to compete on value rather than opacity'
        }
      }
    },
    ai_diagnosis: {
      name: 'AI-Powered Diagnosis Systems',
      description: 'FDA approves AI systems for independent medical diagnosis',
      impacts: {
        immediate: { patients: 0.5, providers: -0.5, payers: 0.5, government: 0, suppliers: 1.5 },
        fiveYear: { patients: 1, providers: -1.5, payers: 1, government: 0.5, suppliers: 2 },
        tenYear: { patients: 1.5, providers: -1, payers: 1.5, government: 1, suppliers: 1.5 }
      },
      justifications: {
        immediate: {
          patients: 'Faster diagnosis and reduced diagnostic errors',
          providers: 'Concerns about job displacement and liability',
          payers: 'Lower diagnostic costs and faster claim processing',
          government: 'Regulatory challenges but improved population health potential',
          suppliers: 'AI companies see massive market opportunity'
        },
        fiveYear: {
          patients: 'Access to expert-level diagnosis in underserved areas',
          providers: 'Radiologists and pathologists face significant job displacement',
          payers: 'Major cost savings from automated diagnosis',
          government: 'Reduced healthcare worker shortages in rural areas',
          suppliers: 'AI diagnostic market becomes multi-billion dollar industry'
        },
        tenYear: {
          patients: 'Personalized medicine based on AI analysis of individual risk factors',
          providers: 'Physician roles evolve toward human connection and complex cases',
          payers: 'Predictive analytics enable precise risk assessment',
          government: 'Population health monitoring through AI-powered disease surveillance',
          suppliers: 'Mature AI market with established leaders and ongoing innovation'
        }
      }
    },
    hospital_consolidation: {
      name: 'Hospital Mega-Mergers',
      description: 'Large health systems acquire 60% of independent hospitals',
      impacts: {
        immediate: { patients: -0.5, providers: 0.5, payers: -1, government: -0.5, suppliers: 1 },
        fiveYear: { patients: -1, providers: 0, payers: -1.5, government: -1, suppliers: 1.5 },
        tenYear: { patients: -1.5, providers: -0.5, payers: -2, government: -1.5, suppliers: 2 }
      },
      justifications: {
        immediate: {
          patients: 'Reduced choice and potentially longer wait times',
          providers: 'Job security and better benefits at larger systems',
          payers: 'Reduced negotiating power against hospital monopolies',
          government: 'Antitrust concerns but improved rural hospital viability',
          suppliers: 'Larger purchasing contracts and streamlined sales processes'
        },
        fiveYear: {
          patients: 'Significant price increases due to reduced competition',
          providers: 'Standardized protocols but less clinical autonomy',
          payers: 'Major challenges controlling hospital cost growth',
          government: 'Political pressure to address healthcare monopolies',
          suppliers: 'Increased pricing power with fewer, larger customers'
        },
        tenYear: {
          patients: 'Limited options and high costs despite potential quality improvements',
          providers: 'Corporate medicine dominates with efficiency over patient focus',
          payers: 'Fundamental shift in power dynamics favoring hospital systems',
          government: 'Regulatory backlash and potential antitrust enforcement',
          suppliers: 'Oligopoly purchasing power drives innovation but limits competition'
        }
      }
    },
    telehealth_expansion: {
      name: 'Universal Telehealth Coverage',
      description: 'All insurers required to cover telehealth at parity with in-person visits',
      impacts: {
        immediate: { patients: 1.5, providers: 0, payers: -0.5, government: 0.5, suppliers: 1 },
        fiveYear: { patients: 2, providers: -0.5, payers: 0, government: 1, suppliers: 1.5 },
        tenYear: { patients: 1.5, providers: -1, payers: 0.5, government: 1.5, suppliers: 2 }
      },
      justifications: {
        immediate: {
          patients: 'Convenient access to care from home, especially in rural areas',
          providers: 'Learning curve and technology investment requirements',
          payers: 'Increased utilization may offset lower per-visit costs',
          government: 'Improved access supports public health goals',
          suppliers: 'Telehealth platform companies see rapid growth'
        },
        fiveYear: {
          patients: 'Routine care becomes much more accessible and convenient',
          providers: 'Competition from national telehealth providers',
          payers: 'Cost neutrality as utilization increases offset savings',
          government: 'Reduced burden on emergency departments and urgent care',
          suppliers: 'Mature telehealth market with multiple platform winners'
        },
        tenYear: {
          patients: 'Healthcare becomes truly patient-centered around convenience',
          providers: 'Primary care practice models fundamentally disrupted',
          payers: 'Lower total costs due to prevention and early intervention',
          government: 'Significant improvements in population health metrics',
          suppliers: 'AI-enhanced telehealth creates new diagnostic capabilities'
        }
      }
    },
    drug_price_controls: {
      name: 'Prescription Drug Price Controls',
      description: 'Government sets maximum prices for all prescription medications',
      impacts: {
        immediate: { patients: 2, providers: 0, payers: 1, government: 0, suppliers: -2 },
        fiveYear: { patients: 1.5, providers: -0.5, payers: 1.5, government: -0.5, suppliers: -2 },
        tenYear: { patients: 1, providers: -1, payers: 1, government: -1, suppliers: -1.5 }
      },
      justifications: {
        immediate: {
          patients: 'Dramatic reduction in out-of-pocket prescription costs',
          providers: 'No immediate impact on clinical practice',
          payers: 'Significant reduction in pharmacy benefit costs',
          government: 'Political win but implementation challenges',
          suppliers: 'Pharmaceutical industry faces major revenue losses'
        },
        fiveYear: {
          patients: 'Continued savings but fewer new drug options available',
          providers: 'Limited access to newest treatments affects care options',
          payers: 'Sustained savings from controlled drug spending',
          government: 'Pressure from industry and innovation concerns',
          suppliers: 'Reduced R&D investment leads to fewer new drug approvals'
        },
        tenYear: {
          patients: 'Lower costs but significant gaps in treatment innovation',
          providers: 'Practice limited by reduced pharmaceutical innovation',
          payers: 'Long-term savings but quality concerns emerge',
          government: 'Balancing affordability with innovation policy challenges',
          suppliers: 'Industry consolidation and shift to international markets'
        }
      }
    }
  });

  const stakeholders = [
    { 
      key: 'government', 
      name: 'Government', 
      icon: Landmark,
      angle: -126,
      description: 'The people who make the rules'
    },
    { 
      key: 'payers', 
      name: 'Payers', 
      icon: CreditCard,
      angle: -54,
      description: 'The people who pay the bills'
    },
    { 
      key: 'providers', 
      name: 'Providers', 
      icon: Stethoscope,
      angle: 18,
      description: 'The people who actually deliver care'
    },
    { 
      key: 'patients', 
      name: 'Patients', 
      icon: Users,
      angle: 90,
      description: 'The people healthcare is supposed to serve'
    },
    { 
      key: 'suppliers', 
      name: 'Suppliers', 
      icon: Pill,
      angle: 162,
      description: 'The people who build healthcare tools'
    }
  ];

  const getImpactColor = (impact) => {
    if (impact >= 1.5) return '#22c55e';
    if (impact >= 1) return '#4ade80';
    if (impact >= 0.5) return '#86efac';
    if (impact > 0) return '#bbf7d0';
    if (impact === 0) return '#6b7280';
    if (impact > -0.5) return '#fed7d7';
    if (impact > -1) return '#fca5a5';
    if (impact > -1.5) return '#f87171';
    return '#ef4444';
  };

  const getImpactText = (impact) => {
    if (impact >= 1.5) return 'Big Win';
    if (impact >= 0.5) return 'Win';
    if (impact > -0.5) return 'Neutral';
    if (impact > -1.5) return 'Loss';
    return 'Big Loss';
  };

  const calculatePosition = (stakeholder, impact) => {
    const baseRadius = 80;
    const maxRadius = 120;
    const minRadius = 40;
    
    const radius = baseRadius + (impact / 2) * (maxRadius - baseRadius);
    const clampedRadius = Math.max(minRadius, Math.min(maxRadius, radius));
    
    const angleRad = (stakeholder.angle * Math.PI) / 180;
    return {
      x: 200 + clampedRadius * Math.cos(angleRad),
      y: 200 + clampedRadius * Math.sin(angleRad)
    };
  };

  const generateAIScenario = async () => {
    if (!customScenarioInput.trim()) return;
    
    setIsGeneratingScenario(true);
    
    try {
      const prompt = `Analyze this healthcare scenario and provide impact scores for 5 stakeholders across 3 time horizons:

Scenario: "${customScenarioInput}"

For each stakeholder (Patients, Providers, Payers, Government, Suppliers), provide:
1. Impact score from -2 (big loss) to +2 (big win) for immediate, 5-year, and 10-year timeframes
2. 1-sentence justification for each timeframe explaining the impact

Respond in this exact JSON format:
{
  "name": "Brief scenario name (max 40 chars)",
  "description": "One sentence description",
  "impacts": {
    "immediate": {"patients": 0.5, "providers": -1, "payers": 0, "government": 0, "suppliers": 1},
    "fiveYear": {"patients": 1, "providers": 0, "payers": -0.5, "government": 0.5, "suppliers": 1.5},
    "tenYear": {"patients": 1.5, "providers": 0.5, "payers": -1, "government": 1, "suppliers": 2}
  },
  "justifications": {
    "immediate": {"patients": "Explanation...", "providers": "Explanation...", "payers": "Explanation...", "government": "Explanation...", "suppliers": "Explanation..."},
    "fiveYear": {"patients": "Explanation...", "providers": "Explanation...", "payers": "Explanation...", "government": "Explanation...", "suppliers": "Explanation..."},
    "tenYear": {"patients": "Explanation...", "providers": "Explanation...", "payers": "Explanation...", "government": "Explanation...", "suppliers": "Explanation..."}
  }
}

Consider realistic healthcare economics, regulatory impacts, market dynamics, and implementation timelines. DO NOT OUTPUT ANYTHING OTHER THAN VALID JSON.`;

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2000,
          messages: [{ role: "user", content: prompt }]
        })
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();
      let responseText = data.content[0].text;
      
      responseText = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      
      const scenarioData = JSON.parse(responseText);
      
      const scenarioId = `ai_${Date.now()}`;
      
      const newScenario = {
        ...scenarioData,
        isAIGenerated: true
      };
      
      setScenarios(prev => ({
        ...prev,
        [scenarioId]: newScenario
      }));
      
      setSelectedScenario(scenarioId);
      setCustomScenarioInput('');
      
    } catch (error) {
      console.error('Error generating AI scenario:', error);
      alert('Failed to generate scenario. Please try again or check your input.');
    } finally {
      setIsGeneratingScenario(false);
    }
  };

  const currentScenario = scenarios[selectedScenario];
  const currentImpacts = currentScenario?.impacts[timeHorizon] || {};
  const currentJustifications = currentScenario?.justifications[timeHorizon] || {};

  return (
    <div className="w-full max-w-6xl mx-auto p-4 bg-white">
      <div className="mb-4">
        <h2 className="text-xl font-bold text-gray-900 mb-1">
          Healthcare Five-Way Seesaw
        </h2>
        <p className="text-sm text-gray-600">
          Explore how healthcare policies affect all five key stakeholder groups.
        </p>
      </div>

      <div className="mb-4 space-y-3">
        {/* AI Generator at top */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            AI Scenario (Experimental)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={customScenarioInput}
              onChange={(e) => setCustomScenarioInput(e.target.value)}
              placeholder="e.g., 'New cancer drug costs $100k per year'"
              className="flex-1 px-2 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isGeneratingScenario}
            />
            <button
              onClick={generateAIScenario}
              disabled={isGeneratingScenario || !customScenarioInput.trim()}
              className="px-3 py-2 bg-purple-500 text-white rounded-md text-sm hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {isGeneratingScenario ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Generate'
              )}
            </button>
          </div>
        </div>

        {/* Prebuilt Scenario and Timeline inline */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Prebuilt Scenario
            </label>
            <select
              value={selectedScenario}
              onChange={(e) => setSelectedScenario(e.target.value)}
              className="w-full px-2 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            >
              {Object.entries(scenarios).map(([key, scenario]) => (
                <option key={key} value={key}>
                  {scenario.isAIGenerated ? `Custom: ${scenario.name}` : scenario.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Timeline
            </label>
            <div className="flex rounded-md shadow-sm">
              {[
                { key: 'immediate', label: 'Now' },
                { key: 'fiveYear', label: '5Y' },
                { key: 'tenYear', label: '10Y' }
              ].map((period) => (
                <button
                  key={period.key}
                  onClick={() => setTimeHorizon(period.key)}
                  className={`flex-1 px-1 py-2 text-xs font-medium border first:rounded-l-md last:rounded-r-md ${
                    timeHorizon === period.key
                      ? 'bg-blue-500 text-white border-blue-500'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {period.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Blue descriptor box */}
        <div className="p-2 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-1 text-xs">{currentScenario?.name}</h3>
          <p className="text-blue-800 text-xs leading-tight">{currentScenario?.description}</p>
        </div>
      </div>

      <div className="relative max-w-4xl mx-auto">
        <div className="flex justify-center">
          <svg width="400" height="400" className="mx-auto">
            <circle cx="200" cy="200" r="4" fill="#374151" />
            
            {stakeholders.map((stakeholder) => {
              const impact = currentImpacts[stakeholder.key] || 0;
              const position = calculatePosition(stakeholder, impact);
              const IconComponent = stakeholder.icon;
              
              return (
                <g key={`visual-${stakeholder.key}`}>
                  <line
                    x1="200"
                    y1="200"
                    x2={position.x}
                    y2={position.y}
                    stroke={getImpactColor(impact)}
                    strokeWidth="6"
                    strokeLinecap="round"
                    style={{ transition: 'all 700ms cubic-bezier(0.4, 0, 0.2, 1)' }}
                  />
                  
                  <circle
                    cx={position.x}
                    cy={position.y}
                    r="25"
                    fill={getImpactColor(impact)}
                    stroke="white"
                    strokeWidth="3"
                    style={{ 
                      transition: 'all 700ms cubic-bezier(0.4, 0, 0.2, 1)'
                    }}
                  />
                  
                  <foreignObject
                    x={position.x - 8}
                    y={position.y - 8}
                    width="16"
                    height="16"
                    style={{ 
                      transition: 'all 700ms cubic-bezier(0.4, 0, 0.2, 1)',
                      pointerEvents: 'none'
                    }}
                  >
                    <IconComponent className="h-4 w-4 text-white" />
                  </foreignObject>
                </g>
              );
            })}
            
            {stakeholders.map((stakeholder) => {
              const impact = currentImpacts[stakeholder.key] || 0;
              const position = calculatePosition(stakeholder, impact);
              
              return (
                <text
                  key={`text-${stakeholder.key}`}
                  x={position.x}
                  y={position.y + 50}
                  textAnchor="middle"
                  fontSize="11"
                  fill="#374151"
                  fontWeight="600"
                  style={{ 
                    transition: 'all 700ms cubic-bezier(0.4, 0, 0.2, 1)',
                    pointerEvents: 'none',
                    userSelect: 'none'
                  }}
                >
                  {stakeholder.name}
                </text>
              );
            })}
          </svg>
        </div>

        {stakeholders.map((stakeholder) => {
          const impact = currentImpacts[stakeholder.key] || 0;
          const justification = currentJustifications[stakeholder.key] || '';
          const IconComponent = stakeholder.icon;
          
          let positionStyle = {};
          let textAlign = '';
          
          if (stakeholder.key === 'government') {
            positionStyle = {
              position: 'absolute',
              top: '20px',
              left: '10px',
              width: '140px'
            };
            textAlign = 'text-left';
          } else if (stakeholder.key === 'payers') {
            positionStyle = {
              position: 'absolute',
              top: '20px',
              right: '10px',
              width: '140px'
            };
            textAlign = 'text-right';
          } else if (stakeholder.key === 'providers') {
            positionStyle = {
              position: 'absolute',
              bottom: '20px',
              right: '10px',
              width: '140px'
            };
            textAlign = 'text-right';
          } else if (stakeholder.key === 'patients') {
            positionStyle = {
              position: 'absolute',
              bottom: '-100px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '160px'
            };
            textAlign = 'text-center';
          } else if (stakeholder.key === 'suppliers') {
            positionStyle = {
              position: 'absolute',
              bottom: '20px',
              left: '10px',
              width: '140px'
            };
            textAlign = 'text-left';
          }
          
          return (
            <div
              key={`analysis-${stakeholder.key}`}
              style={positionStyle}
              className={textAlign}
            >
              <div className="rounded-lg p-2 bg-transparent">
                <div className={`flex items-center mb-1 ${textAlign === 'text-right' ? 'justify-end' : textAlign === 'text-center' ? 'justify-center' : 'justify-start'}`}>
                  {textAlign !== 'text-right' && <IconComponent className="h-3 w-3 mr-1 text-gray-600 flex-shrink-0" />}
                  <span className="font-semibold text-xs text-gray-900">{stakeholder.name}</span>
                  {textAlign === 'text-right' && <IconComponent className="h-3 w-3 ml-1 text-gray-600 flex-shrink-0" />}
                  <span 
                    className={`text-xs px-1 py-1 rounded text-white font-medium flex-shrink-0 ${textAlign === 'text-right' ? 'mr-0 ml-1' : 'ml-1'}`}
                    style={{ backgroundColor: getImpactColor(impact) }}
                  >
                    {getImpactText(impact)}
                  </span>
                </div>
                <p className="text-xs text-gray-700 leading-tight">{justification}</p>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Extra whitespace below for patient card */}
      <div className="h-24"></div>
    </div>
  );
};

export default HealthcareSeesawAI;