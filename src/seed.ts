// src/seed.ts
// Run once to populate database with example scenarios

import type { Scenario } from './types';
import { storage } from '../server/storage.js';

export function seedExamples() {
  // Check if already seeded
  const existing = storage.listScenarios();
  if (existing.some((s: any) => s.id === 'ex_001')) {
    console.log('Examples already seeded');
    return;
  }

  const examples: Scenario[] = [
    {
      id: 'ex_001',
      name: 'Price Transparency',
      description: 'Hospitals must publish standardized pricing for all procedures and services',
      changeType: 'policy',
      changeDrivers: ['Federal government', 'Market forces'],
      scope: 'national',
      confidenceLevel: 'high',
      confidenceReasoning: 'Policy implemented in 2021, real-world data available',
      impacts: {
        immediate: {
          patients: { score: 5, power: 2 },
          providers: { score: -6, power: 9 },
          payers: { score: 0, power: 7 },
          government: { score: 7, power: 6 },
          suppliers: { score: 0, power: 5 }
        },
        fiveYear: {
          patients: { score: 7, power: 2 },
          providers: { score: -3, power: 9 },
          payers: { score: 3, power: 7 },
          government: { score: 5, power: 6 },
          suppliers: { score: 3, power: 5 }
        },
        tenYear: {
          patients: { score: 8, power: 2 },
          providers: { score: 0, power: 9 },
          payers: { score: 5, power: 7 },
          government: { score: 3, power: 6 },
          suppliers: { score: 5, power: 5 }
        }
      },
      justifications: {
        immediate: {
          patients: 'Can comparison shop and avoid surprise billing, though price information can be complex to interpret. Patients lack organization (power 2/10) to ensure meaningful enforcement.',
          providers: 'Administrative burden of publishing prices and competitive pressure on margins; however, strong hospital lobby (power 9/10) actively works to minimize enforcement and secure implementation delays.',
          payers: 'No immediate operational changes required; insurers wait to see market impact.',
          government: 'Achieves policy goal of market transparency with minimal direct cost; political win.',
          suppliers: 'Neutral impact on medical device and pharma pricing as transparency focused on facility services.'
        },
        fiveYear: {
          patients: 'Price competition drives down costs significantly; consumers become sophisticated price shoppers; surprise billing largely eliminated.',
          providers: 'Adapted to competitive pricing environment; efficient providers gain market share while high-cost facilities improve or lose volume.',
          payers: 'Benefit from lower negotiated rates as transparency reduces provider pricing power; reduced member complaints.',
          government: 'Reduced healthcare inflation in public programs; Medicare and Medicaid benefit from competitive pricing pressure.',
          suppliers: 'Technology solutions for price transparency and comparison shopping create new market opportunities.'
        },
        tenYear: {
          patients: 'Mature price competition and informed consumer behavior; healthcare shopping normalized; significant out-of-pocket savings.',
          providers: 'Fully optimized for transparent pricing model; quality differentiation becomes more important than price alone.',
          payers: 'Significant cost savings from market efficiency; focus shifts to value-based arrangements rather than price negotiation.',
          government: 'Healthcare cost growth under control; transparency model expanded to other sectors; sustained policy success.',
          suppliers: 'Established transparency technology ecosystem; commoditized market with steady but lower growth.'
        }
      },
      subStakeholders: {
        patients: {
          impacts: {
            immediate: { commercial: { score: 5, power: 2 }, medicare: { score: 0, power: 3 }, medicaid: { score: -3, power: 1 }, uninsured: { score: 8, power: 1 }, advocacy: { score: 7, power: 2 } },
            fiveYear: { commercial: { score: 7, power: 2 }, medicare: { score: 3, power: 3 }, medicaid: { score: 2, power: 1 }, uninsured: { score: 8, power: 1 }, advocacy: { score: 7, power: 2 } },
            tenYear: { commercial: { score: 8, power: 2 }, medicare: { score: 7, power: 3 }, medicaid: { score: 7, power: 1 }, uninsured: { score: 7, power: 1 }, advocacy: { score: 5, power: 2 } }
          },
          justifications: {
            immediate: {
              commercial: 'High-deductible plan enrollees benefit most from price shopping ability.',
              medicare: 'Traditional Medicare has limited price variation; minimal immediate impact.',
              medicaid: 'Limited ability to price shop due to restricted provider networks. Medicaid patients have minimal political voice (power 1/10) to protect benefits.',
              uninsured: 'Biggest immediate winners - can finally compare prices and negotiate directly.',
              advocacy: 'Major policy victory for consumer protection advocates after decades of campaigning.'
            },
            fiveYear: {
              commercial: 'Market competition benefits all enrollees as prices compress across providers.',
              medicare: 'Medicare Advantage plans leverage transparency to negotiate better rates.',
              medicaid: 'State Medicaid agencies negotiate better rates using public transparency data.',
              uninsured: 'Continued strong benefits though provider consolidation limits some options.',
              advocacy: 'Focus shifts from achieving transparency to improving implementation quality.'
            },
            tenYear: {
              commercial: 'Full maturity of transparent pricing market delivers significant savings.',
              medicare: 'Traditional Medicare and MA beneficiaries both benefit from system-wide cost reductions.',
              medicaid: 'Price transparency enables better program management and cost control.',
              uninsured: 'Transparent pricing is now standard practice for remaining uninsured population.',
              advocacy: 'Mission accomplished on transparency; advocacy shifts to quality and access metrics.'
            }
          }
        },
        providers: {
          impacts: {
            immediate: { hospitals: { score: -7, power: 10 }, physicians: { score: -3, power: 7 }, behavioral: { score: -5, power: 4 }, postAcute: { score: -4, power: 5 }, ambulatory: { score: -2, power: 6 } },
            fiveYear: { hospitals: { score: -2, power: 10 }, physicians: { score: 0, power: 7 }, behavioral: { score: -1, power: 4 }, postAcute: { score: -1, power: 5 }, ambulatory: { score: 2, power: 6 } },
            tenYear: { hospitals: { score: 1, power: 10 }, physicians: { score: 2, power: 7 }, behavioral: { score: 1, power: 4 }, postAcute: { score: 1, power: 5 }, ambulatory: { score: 3, power: 6 } }
          },
          justifications: {
            immediate: {
              hospitals: 'Acute care hospitals face most severe pressure; high-cost academic centers and specialty hospitals lose market share. Hospital lobby (power 10/10) secures exemptions and delays enforcement.',
              physicians: 'Professional services see less immediate impact due to established patient relationships and referral patterns.',
              behavioral: 'Mental health pricing opacity suddenly revealed creates competitive pressure and margin compression.',
              postAcute: 'Skilled nursing facilities face margin pressure but less consumer price sensitivity than acute care.',
              ambulatory: 'Outpatient centers and ASCs already operated relatively transparently; less disruption than hospitals.'
            },
            fiveYear: {
              hospitals: 'Hospital systems adapted to transparent environment; efficient, high-quality systems capture growth.',
              physicians: 'Physician practices stabilized under new pricing reality; value-based care contracts buffer pressure.',
              behavioral: 'Behavioral health market matures with transparent pricing driving consolidation and standardization.',
              postAcute: 'Post-acute sector consolidation and standardization driven by transparent pricing and quality data.',
              ambulatory: 'Ambulatory centers benefit from transparency advantages; continue capturing routine procedures from hospitals.'
            },
            tenYear: {
              hospitals: 'Hospital systems fully optimized for transparent pricing; compete on quality differentiation and service.',
              physicians: 'Physician compensation models evolved; focus shifts from volume to outcomes and efficiency.',
              behavioral: 'Mental health services integrated into standard care pathways; transparent pricing normalizes access.',
              postAcute: 'Post-acute market fully rationalized; enables better care coordination and smoother transitions.',
              ambulatory: 'Ambulatory centers dominate routine care delivery; transparency accelerated the shift from inpatient.'
            }
          }
        },
        payers: {
          impacts: {
            immediate: { insurers: { score: 0, power: 7 }, employers: { score: -2, power: 6 }, pbms: { score: 0, power: 9 }, govPrograms: { score: 2, power: 6 }, brokers: { score: 1, power: 4 } },
            fiveYear: { insurers: { score: 4, power: 7 }, employers: { score: 2, power: 6 }, pbms: { score: 1, power: 9 }, govPrograms: { score: 5, power: 6 }, brokers: { score: 3, power: 4 } },
            tenYear: { insurers: { score: 6, power: 7 }, employers: { score: 4, power: 6 }, pbms: { score: 3, power: 9 }, govPrograms: { score: 3, power: 6 }, brokers: { score: 5, power: 4 } }
          },
          justifications: {
            immediate: {
              insurers: 'Commercial insurers adopt wait-and-see approach; no immediate changes to contracting strategy.',
              employers: 'Self-insured employers face employee pressure to explain cost differences between network providers.',
              pbms: 'Pharmacy benefit managers largely unaffected as transparency focused on facility services not drugs.',
              govPrograms: 'CMS immediately leverages transparency data in Medicare Advantage and traditional Medicare rate setting.',
              brokers: 'Benefits consultants gain powerful new tools for network optimization and plan design.'
            },
            fiveYear: {
              insurers: 'Health insurers benefit from dramatically improved negotiating leverage as provider pricing power erodes.',
              employers: 'Self-insured employers realize meaningful cost savings from price compression; employees more engaged in care.',
              pbms: 'PBMs develop complementary transparency tools and analytics for prescription drug pricing.',
              govPrograms: 'Medicare and Medicaid programs achieve significant sustained savings from competitive pricing pressure.',
              brokers: 'Insurance broker consulting revenue grows from transparency analytics and network optimization services.'
            },
            tenYear: {
              insurers: 'Commercial insurer margins improved by transparent pricing environment; strategic focus shifts to value-based care.',
              employers: 'Employer healthcare costs stabilized through sustained price competition and engaged employees.',
              pbms: 'PBM business model evolved to include comprehensive transparency across medical and pharmacy benefits.',
              govPrograms: 'Government programs maintain strong cost control through established transparency mechanisms.',
              brokers: 'Broker industry transformed by transparency expertise; developed entirely new service lines around price analytics.'
            }
          }
        },
        government: {
          impacts: {
            immediate: { programAdmin: { score: 5, power: 6 }, regulatory: { score: 3, power: 7 }, publicHealth: { score: 2, power: 5 }, policy: { score: 9, power: 6 }, stateLocal: { score: 1, power: 5 } },
            fiveYear: { programAdmin: { score: 6, power: 6 }, regulatory: { score: 4, power: 7 }, publicHealth: { score: 3, power: 5 }, policy: { score: 5, power: 6 }, stateLocal: { score: 3, power: 5 } },
            tenYear: { programAdmin: { score: 4, power: 6 }, regulatory: { score: 2, power: 7 }, publicHealth: { score: 2, power: 5 }, policy: { score: 2, power: 6 }, stateLocal: { score: 3, power: 5 } }
          },
          justifications: {
            immediate: {
              programAdmin: 'CMS gains powerful new transparency tools for Medicare and Medicaid rate setting and network adequacy.',
              regulatory: 'FDA and quality agencies gain indirect benefits from cost structure visibility but not directly affected.',
              publicHealth: 'Limited immediate impact on public health agencies; transparency focused on costs not health outcomes.',
              policy: 'Major bipartisan policy achievement demonstrates government can address healthcare cost transparency.',
              stateLocal: 'State and local governments see modest benefits in public employee health benefit management.'
            },
            fiveYear: {
              programAdmin: 'Government healthcare programs effectively leverage transparency for sustained cost control and quality improvement.',
              regulatory: 'Regulatory agencies develop new oversight mechanisms using comprehensive transparency data.',
              publicHealth: 'Public health agencies benefit from improved data on healthcare access patterns and utilization.',
              policy: 'Policy success sustained through continuous refinement and expansion of transparency requirements.',
              stateLocal: 'State and local governments realize measurable savings in public health program administration.'
            },
            tenYear: {
              programAdmin: 'Price transparency fully normalized in government programs; strategic focus shifts to quality and outcomes metrics.',
              regulatory: 'Regulatory oversight stabilized with mature transparency infrastructure and standardized reporting.',
              publicHealth: 'Limited long-term impact; transparency primarily affected costs rather than population health outcomes.',
              policy: 'Initial policy enthusiasm faded as transparency becomes routine; attention shifts to next healthcare challenge.',
              stateLocal: 'State and local governments maintain sustained benefits but experience diminishing marginal returns.'
            }
          }
        },
        suppliers: {
          impacts: {
            immediate: { pharma: { score: 0, power: 8 }, devices: { score: 0, power: 7 }, healthIT: { score: 5, power: 6 }, digital: { score: 7, power: 4 }, services: { score: 3, power: 5 } },
            fiveYear: { pharma: { score: 1, power: 8 }, devices: { score: 1, power: 7 }, healthIT: { score: 4, power: 6 }, digital: { score: 5, power: 4 }, services: { score: 4, power: 5 } },
            tenYear: { pharma: { score: 2, power: 8 }, devices: { score: 2, power: 7 }, healthIT: { score: 3, power: 6 }, digital: { score: 3, power: 4 }, services: { score: 6, power: 5 } }
          },
          justifications: {
            immediate: {
              pharma: 'Pharmaceutical companies largely unaffected; transparency requirements focused on facility services not drug pricing.',
              devices: 'Medical device manufacturers unaffected; hospital purchasing contracts already relatively transparent.',
              healthIT: 'Health IT vendors see major new opportunity for price transparency tools, analytics, and reporting systems.',
              digital: 'Digital health startups benefit most; price comparison tools, consumer apps, and decision support systems boom.',
              services: 'Healthcare consulting firms see moderate growth from transparency implementation and optimization projects.'
            },
            fiveYear: {
              pharma: 'Pharmaceutical industry faces indirect pressure as overall healthcare cost scrutiny intensifies beyond facilities.',
              devices: 'Device manufacturers face modest pressure to justify pricing as transparency conversation expands to all healthcare.',
              healthIT: 'Health IT transparency market matures; major vendors integrate price transparency as standard features.',
              digital: 'Digital health price transparency tool market consolidates; early movers establish dominant positions.',
              services: 'Consulting industry sees sustained growth helping health systems optimize pricing strategies and competitive position.'
            },
            tenYear: {
              pharma: 'Drug pricing transparency moves onto serious policy agenda; hospital price transparency set precedent.',
              devices: 'Medical device pricing transparency initiatives gaining momentum following successful facility transparency.',
              healthIT: 'Price transparency features fully commoditized in health IT systems; no longer competitive differentiator.',
              digital: 'Digital health transparency market fully mature; growth slows as features become standard.',
              services: 'Consulting industry transformed by transparency expertise; thriving practices built around pricing optimization.'
            }
          }
        }
      },
      insights: [
        {
          type: 'pattern',
          description: 'Clear short-term winners (patients +5, government +7) and losers (providers -6) with convergence over time as market adapts.',
          significance: 'high'
        },
        {
          type: 'variance',
          description: 'Massive within-patient variance: uninsured gain dramatically (+8) while Medicare sees minimal immediate benefit (0), revealing policy distributional effects.',
          significance: 'high'
        },
        {
          type: 'second_order',
          description: 'Provider consolidation in response to transparency threatens to undermine competitive benefits in medium term (5-10 years).',
          significance: 'medium'
        }
      ]
    },
    {
      id: 'ex_002',
      name: 'AI Prior Authorization',
      description: 'Mandatory AI-powered prior authorization for all medical procedures over $10,000',
      changeType: 'technology',
      changeDrivers: ['Federal government', 'Technology disruption'],
      scope: 'national',
      confidenceLevel: 'medium',
      confidenceReasoning: 'Technology exists but regulatory and implementation challenges significant',
      impacts: {
        immediate: {
          patients: { score: -2, power: 2 },
          providers: { score: -5, power: 9 },
          payers: { score: 6, power: 7 },
          government: { score: 3, power: 6 },
          suppliers: { score: 8, power: 5 }
        },
        fiveYear: {
          patients: { score: 2, power: 2 },
          providers: { score: 0, power: 9 },
          payers: { score: 7, power: 7 },
          government: { score: 4, power: 6 },
          suppliers: { score: 5, power: 5 }
        },
        tenYear: {
          patients: { score: 4, power: 2 },
          providers: { score: 2, power: 9 },
          payers: { score: 6, power: 7 },
          government: { score: 5, power: 6 },
          suppliers: { score: 3, power: 5 }
        }
      },
      justifications: {
        immediate: {
          patients: 'Faster prior auth decisions but risk of inappropriate denials from immature AI systems.',
          providers: 'Massive workflow disruption; physicians must learn to work with AI systems and handle escalations. Provider organizations (power 9/10) lobby heavily for implementation delays and carve-outs.',
          payers: 'Dramatic reduction in prior auth administrative costs; faster processing and consistent decision-making.',
          government: 'Policy goal of reducing unnecessary procedures but significant implementation and oversight burden.',
          suppliers: 'AI healthcare companies see explosive demand; major new revenue opportunity for health tech sector.'
        },
        fiveYear: {
          patients: 'AI systems matured; fewer inappropriate denials and faster approvals improve care access.',
          providers: 'Adapted workflows; AI handles routine cases while physicians focus on complex medical decisions.',
          payers: 'Sustained cost savings from reduced unnecessary procedures and streamlined administrative processes.',
          government: 'Healthcare cost growth slowed; quality metrics improved as inappropriate care reduced.',
          suppliers: 'Strong revenue from AI prior auth systems but market consolidating around major players.'
        },
        tenYear: {
          patients: 'AI-assisted prior auth normalized; patients rarely aware of behind-scenes AI decision support.',
          providers: 'AI becomes standard part of practice; integrated seamlessly into clinical workflows.',
          payers: 'Maximum efficiency gains realized; focus shifts to clinical quality rather than cost containment.',
          government: 'Proven model for AI in healthcare; serves as template for other clinical decision support.',
          suppliers: 'Market matured and commoditized; growth slows but steady revenue from installed base.'
        }
      },
      subStakeholders: {
        patients: {
          impacts: {
            immediate: { commercial: { score: -3, power: 2 }, medicare: { score: -1, power: 3 }, medicaid: { score: -4, power: 1 }, uninsured: { score: 0, power: 1 }, advocacy: { score: -5, power: 2 } },
            fiveYear: { commercial: { score: 3, power: 2 }, medicare: { score: 2, power: 3 }, medicaid: { score: 1, power: 1 }, uninsured: { score: 0, power: 1 }, advocacy: { score: 2, power: 2 } },
            tenYear: { commercial: { score: 5, power: 2 }, medicare: { score: 4, power: 3 }, medicaid: { score: 3, power: 1 }, uninsured: { score: 0, power: 1 }, advocacy: { score: 4, power: 2 } }
          },
          justifications: {
            immediate: {
              commercial: 'AI denials for expensive procedures; appeals process unclear and frustrating.',
              medicare: 'Less immediate impact; Medicare already has established prior auth processes.',
              medicaid: 'Disproportionate impact on Medicaid patients seeking specialty care.',
              uninsured: 'No prior auth system applies; unaffected by AI implementation.',
              advocacy: 'Strong opposition to AI decision-making in life-or-death medical situations.'
            },
            fiveYear: {
              commercial: 'AI accuracy improved; faster approvals benefit commercial insurance patients significantly.',
              medicare: 'Medicare beneficiaries see streamlined processes and fewer unnecessary procedures.',
              medicaid: 'Initial access concerns resolved as AI systems eliminate prior auth bias.',
              uninsured: 'Still no insurance; AI prior auth systems don\'t affect uninsured population.',
              advocacy: 'Cautious acceptance as AI transparency and accuracy improve demonstrably.'
            },
            tenYear: {
              commercial: 'Fully mature AI systems deliver optimal balance of access and appropriate care.',
              medicare: 'Medicare fully integrated AI; beneficiaries experience seamless approvals.',
              medicaid: 'Medicaid AI systems functioning well; eliminated much prior auth inequity.',
              uninsured: 'Remain outside insurance system; AI prior auth not relevant to uninsured.',
              advocacy: 'Advocacy groups now push for expanding AI decision support to improve quality.'
            }
          }
        },
        providers: {
          impacts: {
            immediate: { hospitals: { score: -6, power: 10 }, physicians: { score: -4, power: 7 }, behavioral: { score: -7, power: 4 }, postAcute: { score: -3, power: 5 }, ambulatory: { score: -5, power: 6 } },
            fiveYear: { hospitals: { score: 1, power: 10 }, physicians: { score: 0, power: 7 }, behavioral: { score: -2, power: 4 }, postAcute: { score: 1, power: 5 }, ambulatory: { score: 2, power: 6 } },
            tenYear: { hospitals: { score: 3, power: 10 }, physicians: { score: 2, power: 7 }, behavioral: { score: 0, power: 4 }, postAcute: { score: 2, power: 5 }, ambulatory: { score: 4, power: 6 } }
          },
          justifications: {
            immediate: {
              hospitals: 'Major revenue disruption; AI denies marginal procedures that were previously approved.',
              physicians: 'Physician autonomy challenged; must justify decisions to AI systems constantly.',
              behavioral: 'Mental health services face particularly high AI denial rates due to outcome measurement challenges.',
              postAcute: 'Skilled nursing admits reduced as AI tightens medical necessity criteria.',
              ambulatory: 'Outpatient procedures face new scrutiny; surgery centers see revenue pressure.'
            },
            fiveYear: {
              hospitals: 'Hospitals adapted; focus on clearly appropriate cases and quality outcomes.',
              physicians: 'Physicians learned to work effectively with AI; handles routine approvals seamlessly.',
              behavioral: 'Behavioral health still struggling; AI systems less accurate for mental health.',
              postAcute: 'Post-acute sector stabilized; AI actually improves appropriate placement decisions.',
              ambulatory: 'ASCs benefit from AI speed; routine procedures get instant approval.'
            },
            tenYear: {
              hospitals: 'Hospital revenue optimized; AI partnership improves both access and quality.',
              physicians: 'Physician-AI collaboration standard; improves clinical decision-making quality.',
              behavioral: 'Behavioral health AI finally matured; mental health gets appropriate attention.',
              postAcute: 'Post-acute AI systems enable smooth transitions and reduce readmissions.',
              ambulatory: 'Ambulatory care thrives; AI systems handle authorization seamlessly.'
            }
          }
        },
        payers: {
          impacts: {
            immediate: { insurers: { score: 7, power: 7 }, employers: { score: 5, power: 6 }, pbms: { score: 4, power: 9 }, govPrograms: { score: 6, power: 6 }, brokers: { score: 3, power: 4 } },
            fiveYear: { insurers: { score: 8, power: 7 }, employers: { score: 7, power: 6 }, pbms: { score: 5, power: 9 }, govPrograms: { score: 7, power: 6 }, brokers: { score: 6, power: 4 } },
            tenYear: { insurers: { score: 7, power: 7 }, employers: { score: 6, power: 6 }, pbms: { score: 5, power: 9 }, govPrograms: { score: 6, power: 6 }, brokers: { score: 5, power: 4 } }
          },
          justifications: {
            immediate: {
              insurers: 'Commercial insurers see immediate cost savings; AI eliminates unnecessary high-cost procedures.',
              employers: 'Self-insured employers benefit from reduced healthcare costs without benefit cuts.',
              pbms: 'PBMs adopt AI for high-cost specialty drug prior authorization.',
              govPrograms: 'Medicare and Medicaid achieve significant savings from AI-driven utilization management.',
              brokers: 'Benefits consultants help employers implement and optimize AI prior auth systems.'
            },
            fiveYear: {
              insurers: 'Maximum efficiency and cost savings realized; AI prior auth industry standard.',
              employers: 'Employers enjoy sustained healthcare cost reduction with improved employee satisfaction.',
              pbms: 'PBM AI systems optimized for both medical and pharmacy prior authorization.',
              govPrograms: 'Government programs leading in AI sophistication; demonstrate feasibility at scale.',
              brokers: 'Broker revenue grows from AI implementation and optimization consulting services.'
            },
            tenYear: {
              insurers: 'AI prior auth fully commoditized; incremental gains diminishing but costs controlled.',
              employers: 'Employer healthcare costs stabilized; AI delivers predictable, manageable spending.',
              pbms: 'PBM AI systems mature; focus shifts to member experience and clinical outcomes.',
              govPrograms: 'Government achieves long-term cost control through sustainable AI implementation.',
              brokers: 'Broker business model evolved; AI expertise now core service offering.'
            }
          }
        },
        government: {
          impacts: {
            immediate: { programAdmin: { score: 2, power: 6 }, regulatory: { score: 1, power: 7 }, publicHealth: { score: 1, power: 5 }, policy: { score: 6, power: 6 }, stateLocal: { score: 2, power: 5 } },
            fiveYear: { programAdmin: { score: 5, power: 6 }, regulatory: { score: 4, power: 7 }, publicHealth: { score: 3, power: 5 }, policy: { score: 5, power: 6 }, stateLocal: { score: 3, power: 5 } },
            tenYear: { programAdmin: { score: 6, power: 6 }, regulatory: { score: 5, power: 7 }, publicHealth: { score: 4, power: 5 }, policy: { score: 4, power: 6 }, stateLocal: { score: 4, power: 5 } }
          },
          justifications: {
            immediate: {
              programAdmin: 'CMS gains AI tools but faces significant implementation challenges.',
              regulatory: 'FDA and regulators must develop AI medical device oversight framework quickly.',
              publicHealth: 'Limited immediate public health impact; focused on cost containment.',
              policy: 'Major bipartisan win; both parties support AI to reduce wasteful healthcare spending.',
              stateLocal: 'State Medicaid programs begin pilot AI prior auth programs.'
            },
            fiveYear: {
              programAdmin: 'Government programs operate sophisticated AI systems at massive scale.',
              regulatory: 'Regulatory framework matured; clear standards for AI medical decision support.',
              publicHealth: 'Public health benefits emerging; AI identifies population health patterns.',
              policy: 'Policy success validated; AI healthcare model expanding to other applications.',
              stateLocal: 'State programs fully implement AI; significant Medicaid cost savings achieved.'
            },
            tenYear: {
              programAdmin: 'AI fully integrated into government healthcare operations; highly efficient.',
              regulatory: 'Regulatory oversight mature; AI in healthcare widely accepted and monitored.',
              publicHealth: 'AI contributes to population health management and disease prevention.',
              policy: 'AI prior auth model serves as foundation for broader healthcare AI adoption.',
              stateLocal: 'State and local programs benefit from mature, proven AI infrastructure.'
            }
          }
        },
        suppliers: {
          impacts: {
            immediate: { pharma: { score: 2, power: 8 }, devices: { score: 1, power: 7 }, healthIT: { score: 9, power: 6 }, digital: { score: 10, power: 4 }, services: { score: 7, power: 5 } },
            fiveYear: { pharma: { score: 3, power: 8 }, devices: { score: 2, power: 7 }, healthIT: { score: 6, power: 6 }, digital: { score: 7, power: 4 }, services: { score: 5, power: 5 } },
            tenYear: { pharma: { score: 2, power: 8 }, devices: { score: 2, power: 7 }, healthIT: { score: 4, power: 6 }, digital: { score: 4, power: 4 }, services: { score: 4, power: 5 } }
          },
          justifications: {
            immediate: {
              pharma: 'Pharmaceutical companies explore AI for drug prior authorization systems.',
              devices: 'Device manufacturers see modest opportunity in AI-enabled surgical planning.',
              healthIT: 'Major EHR vendors scramble to integrate AI prior auth; massive opportunity.',
              digital: 'AI healthcare startups experience explosive growth; venture funding surges.',
              services: 'Consulting firms see huge demand for AI prior auth implementation services.'
            },
            fiveYear: {
              pharma: 'Pharma uses AI for specialty drug prior auth; improves access for appropriate patients.',
              devices: 'Device companies integrate AI into surgical planning and utilization management.',
              healthIT: 'Health IT vendors fully integrated AI; competitive advantage for early movers.',
              digital: 'Digital health AI market consolidating; leading platforms dominate market share.',
              services: 'Consulting revenue remains strong; focus shifts to AI optimization and improvement.'
            },
            tenYear: {
              pharma: 'AI prior auth standard for specialty pharmaceuticals; improves appropriate utilization.',
              devices: 'AI decision support normalized in device selection and surgical planning.',
              healthIT: 'AI prior auth commoditized in health IT; no longer differentiator.',
              digital: 'Digital health AI market mature; growth slowed but steady recurring revenue.',
              services: 'Consulting practices evolved; AI healthcare expertise core competency.'
            }
          }
        }
      },
      insights: [
        {
          type: 'pattern',
          description: 'Technology benefits accrue to payers (+6) and suppliers (+8) while patients (-2) and providers (-5) bear immediate burden.',
          significance: 'high'
        },
        {
          type: 'variance',
          description: 'Behavioral health providers (-7) suffer disproportionately while ambulatory centers (-5) face less disruption than hospitals (-6).',
          significance: 'high'
        },
        {
          type: 'second_order',
          description: 'Provider adaptation over 5-10 years reverses initial losses; AI partnership ultimately improves clinical decision-making quality.',
          significance: 'medium'
        }
      ]
    }
  ];

  examples.forEach(scenario => {
    try {
      storage.saveScenario(scenario);
      console.log(`✓ Seeded: ${scenario.name}`);
    } catch (error) {
      console.log(`Already exists: ${scenario.name}`);
    }
  });
  
  console.log('Example scenarios ready');
}
