import React, { useState, useRef } from 'react';

const PrintReadySeesaw = () => {
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const [selectedScenario, setSelectedScenario] = useState('status_quo');
  const [timeHorizon, setTimeHorizon] = useState('immediate');
  const [showLabels, setShowLabels] = useState(true);
  const [showScores, setShowScores] = useState(true);
  const [showJustifications, setShowJustifications] = useState(true);
  const [exportSize, setExportSize] = useState('medium');
  
  // Draggable label positions (offsets from default positions)
  const [labelOffsets, setLabelOffsets] = useState({
    patients: { x: 0, y: 0 },
    payers: { x: 0, y: 0 },
    providers: { x: 0, y: 0 },
    government: { x: 0, y: 0 },
    suppliers: { x: 0, y: 0 }
  });
  
  const [dragging, setDragging] = useState(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  // Editable justifications - stores custom overrides
  const [customJustifications, setCustomJustifications] = useState({});
  const [editingJustification, setEditingJustification] = useState(null);
  const [editImpact, setEditImpact] = useState('');
  const [editWhy, setEditWhy] = useState('');
  
  // Editable title - stores custom override per scenario
  const [customTitles, setCustomTitles] = useState({});
  const [editingTitle, setEditingTitle] = useState(false);
  const [editTitleText, setEditTitleText] = useState('');

  // Handle drag start
  const handleDragStart = (stakeholderKey, e) => {
    // Don't start drag if we're editing
    if (editingJustification) return;
    e.preventDefault();
    setDragging(stakeholderKey);
    setDragStart({
      x: e.clientX - labelOffsets[stakeholderKey].x,
      y: e.clientY - labelOffsets[stakeholderKey].y
    });
  };

  // Handle drag move
  const handleDragMove = (e) => {
    if (!dragging) return;
    
    const newX = e.clientX - dragStart.x;
    const newY = e.clientY - dragStart.y;
    
    setLabelOffsets(prev => ({
      ...prev,
      [dragging]: { x: newX, y: newY }
    }));
  };

  // Handle drag end
  const handleDragEnd = () => {
    setDragging(null);
  };

  // Reset all label positions
  const resetLabelPositions = () => {
    setLabelOffsets({
      patients: { x: 0, y: 0 },
      payers: { x: 0, y: 0 },
      providers: { x: 0, y: 0 },
      government: { x: 0, y: 0 },
      suppliers: { x: 0, y: 0 }
    });
  };
  
  // Start editing a justification
  const startEditing = (stakeholderKey, currentJustification, e) => {
    e.stopPropagation();
    setEditingJustification(stakeholderKey);
    const justification = typeof currentJustification === 'string' 
      ? { impact: currentJustification, why: '' }
      : currentJustification;
    setEditImpact(justification.impact || '');
    setEditWhy(justification.why || '');
  };
  
  // Save the edited justification
  const saveEdit = () => {
    if (editingJustification) {
      const key = `${selectedScenario}_${timeHorizon}_${editingJustification}`;
      setCustomJustifications(prev => ({
        ...prev,
        [key]: { impact: editImpact, why: editWhy }
      }));
      setEditingJustification(null);
      setEditImpact('');
      setEditWhy('');
    }
  };
  
  // Cancel editing
  const cancelEdit = () => {
    setEditingJustification(null);
    setEditImpact('');
    setEditWhy('');
  };
  
  // Get justification text (custom override or original)
  // Now handles both old string format and new {impact, why} format
  const getJustification = (stakeholderKey, originalJustification) => {
    const key = `${selectedScenario}_${timeHorizon}_${stakeholderKey}`;
    
    // Check for custom override first
    if (customJustifications[key] !== undefined) {
      return customJustifications[key];
    }
    
    // Handle both old string format and new object format
    if (typeof originalJustification === 'string') {
      return { impact: originalJustification, why: '' };
    }
    
    return originalJustification || { impact: '', why: '' };
  };
  
  // Save edited justification (now saves as object)
  const saveEditedJustification = (stakeholderKey, impact, why) => {
    const key = `${selectedScenario}_${timeHorizon}_${stakeholderKey}`;
    setCustomJustifications(prev => ({
      ...prev,
      [key]: { impact, why }
    }));
  };
  
  // Reset all custom justifications
  const resetJustifications = () => {
    setCustomJustifications({});
  };
  
  // Title editing functions
  const getTitle = () => {
    return customTitles[selectedScenario] || scenarios[selectedScenario]?.name || '';
  };
  
  const startEditingTitle = (e) => {
    e.stopPropagation();
    setEditingTitle(true);
    setEditTitleText(getTitle());
  };
  
  const saveTitleEdit = () => {
    setCustomTitles(prev => ({
      ...prev,
      [selectedScenario]: editTitleText
    }));
    setEditingTitle(false);
    setEditTitleText('');
  };
  
  const cancelTitleEdit = () => {
    setEditingTitle(false);
    setEditTitleText('');
  };
  
  const resetTitles = () => {
    setCustomTitles({});
  };

  // Scenarios with 4 time horizons including 15-year
  const scenarios = {
    status_quo: {
      name: 'Status Quo (2025)',
      shortName: 'Status Quo',
      description: 'Current US healthcare system baseline - no major policy changes',
      impacts: {
        immediate: { patients: 0, providers: 0, payers: 0, government: 0, suppliers: 0 },
        fiveYear: { patients: -0.5, providers: -0.5, payers: 0.5, government: -0.5, suppliers: 0.5 },
        tenYear: { patients: -1, providers: -1, payers: 0.5, government: -1, suppliers: 0.5 },
        fifteenYear: { patients: -1.5, providers: -1, payers: 0, government: -1.5, suppliers: 0.5 }
      },
      justifications: {
        immediate: {
          patients: { impact: 'No change from current state', why: 'Baseline reference point for comparison' },
          providers: { impact: 'No change from current state', why: 'Baseline reference point for comparison' },
          payers: { impact: 'No change from current state', why: 'Baseline reference point for comparison' },
          government: { impact: 'No change from current state', why: 'Baseline reference point for comparison' },
          suppliers: { impact: 'No change from current state', why: 'Baseline reference point for comparison' }
        },
        fiveYear: {
          patients: { impact: 'Costs continue outpacing wages', why: 'Healthcare inflation erodes purchasing power without intervention' },
          providers: { impact: 'Administrative burden grows', why: 'Regulatory complexity and prior auth requirements compound' },
          payers: { impact: 'Margins remain stable', why: 'Premium increases offset medical cost trends' },
          government: { impact: 'Deficit pressure mounts', why: 'Medicare/Medicaid spending grows faster than GDP' },
          suppliers: { impact: 'Steady growth continues', why: 'Aging population drives demand for drugs and devices' }
        },
        tenYear: {
          patients: { impact: 'Affordability crisis deepens', why: 'Middle class increasingly priced out of comprehensive coverage' },
          providers: { impact: 'Burnout and consolidation accelerate', why: 'Independent practice becomes economically unviable' },
          payers: { impact: 'Market power increases', why: 'Consolidation reduces competition in most markets' },
          government: { impact: 'Fiscal sustainability threatened', why: 'Healthcare crowds out other public investments' },
          suppliers: { impact: 'Innovation continues', why: 'R&D investment sustained by global demand' }
        },
        fifteenYear: {
          patients: { impact: 'Two-tier system emerges', why: 'Quality gap widens between affluent and working class' },
          providers: { impact: 'Corporate medicine dominates', why: 'PE and health systems own majority of practices' },
          payers: { impact: 'Reform pressure peaks', why: 'Public frustration forces policy response' },
          government: { impact: 'Major reform unavoidable', why: 'System dysfunction demands structural change' },
          suppliers: { impact: 'Disruption risk grows', why: 'Political pressure on pricing intensifies' }
        }
      }
    },
    hitech_act: {
      name: 'HITECH Act (2009)',
      shortName: 'HITECH Act',
      description: '$27B mandate to digitize healthcare via EHRs - every click optimized for billing, not care',
      impacts: {
        immediate: { patients: 0, providers: -1.5, payers: 0, government: -1, suppliers: 2 },
        fiveYear: { patients: 0, providers: -1, payers: 1, government: 0, suppliers: 2 },
        tenYear: { patients: 0.5, providers: -0.5, payers: 1.5, government: 0, suppliers: 1.5 },
        fifteenYear: { patients: 0.5, providers: 0, payers: 1, government: -0.5, suppliers: 1 }
      },
      justifications: {
        immediate: {
          patients: { impact: 'No immediate benefit', why: 'Same forms at every doctor; siloes moved from filing cabinets to incompatible software' },
          providers: { impact: 'Massive disruption hits', why: 'Small practices crushed by costs; large systems absorb the pain. Documentation burden triples.' },
          payers: { impact: 'Wait and watch', why: 'Unclear if the data will be usable; higher bills coming from hospitals recouping costs' },
          government: { impact: '$27B commitment begins', why: 'Carrot and stick deployed - adopt or watch Medicare payments shrink' },
          suppliers: { impact: '$50B industry materializes', why: 'Epic and Cerner race to capture market; consulting firms build entire practice areas' }
        },
        fiveYear: {
          patients: { impact: 'Portal conveniences arrive', why: 'Prescription refills without phone calls, but core experience unchanged' },
          providers: { impact: 'Burnout seeds planted', why: 'Clicking boxes instead of eye contact; Meaningful Use strips meaning from practice' },
          payers: { impact: 'Data treasure trove emerges', why: 'More fields = more ways to check claims; prior auth expansion begins' },
          government: { impact: 'Mission accomplished by metrics', why: 'EHRs proliferated; interoperability and cost control remain unmet' },
          suppliers: { impact: 'Market dominance locked in', why: 'Epic/Cerner capture 79% of hospital market; recurring revenue streams established' }
        },
        tenYear: {
          patients: { impact: 'Costs rose, not fell', why: 'Paid for digitization through higher premiums; records still don\'t follow you' },
          providers: { impact: 'Consolidation accelerates', why: 'Small practices sold to systems who promised to handle the administrative nightmare' },
          payers: { impact: 'Weaponized the data', why: 'Utilization management teams point to claims patterns; prior auth explodes' },
          government: { impact: 'Now regulating what it created', why: 'One seat trying to fix what the other seats built' },
          suppliers: { impact: 'Facing interoperability mandates', why: 'Solving fragmentation between hospitals threatens vendor lock-in' }
        },
        fifteenYear: {
          patients: { impact: 'Still filling out same forms', why: 'Promise of records following patients remains largely unmet' },
          providers: { impact: 'EHRs now essential infrastructure', why: 'Adapted but autonomy lost; corporate medicine ascendant' },
          payers: { impact: 'Predictive models transform business', why: 'Risk stratification and population health analytics mature' },
          government: { impact: 'Unintended consequences compound', why: 'Consolidation, burnout, and prior auth all trace back here' },
          suppliers: { impact: 'Positioning to capture AI layer', why: 'If your system runs on Epic, your AI probably will too' }
        }
      }
    },
    aca: {
      name: 'Affordable Care Act (2010)',
      shortName: 'ACA',
      description: 'Comprehensive healthcare reform expanding coverage and insurance market regulations',
      impacts: {
        immediate: { patients: 1, providers: 0, payers: -0.5, government: -1, suppliers: 0 },
        fiveYear: { patients: 1.5, providers: 0.5, payers: 0, government: -0.5, suppliers: 0.5 },
        tenYear: { patients: 1, providers: 0, payers: 0.5, government: 0, suppliers: 0.5 },
        fifteenYear: { patients: 1, providers: 0.5, payers: 1, government: 0, suppliers: 0.5 }
      },
      justifications: {
        immediate: {
          patients: 'Millions gain coverage through exchanges and Medicaid',
          providers: 'More insured patients offset by payment reforms',
          payers: 'New regulations and uncertainty about risk pools',
          government: 'Major implementation costs and political battles',
          suppliers: 'Neutral; focus is on coverage not products'
        },
        fiveYear: {
          patients: 'Coverage gains solidify; preexisting conditions protected',
          providers: 'Uncompensated care drops significantly',
          payers: 'Markets stabilize; risk corridors help manage transition',
          government: 'Coverage goals partially met; costs manageable',
          suppliers: 'More insured patients means more utilization'
        },
        tenYear: {
          patients: 'Coverage normalized but affordability still challenging',
          providers: 'Mixed results; consolidation accelerates',
          payers: 'Profitable in exchanges; MA growth continues',
          government: 'Deficit impact less than feared',
          suppliers: 'Steady growth from expanded coverage'
        },
        fifteenYear: {
          patients: 'ACA framework entrenched; coverage stable',
          providers: 'Adapted to value-based models',
          payers: 'Thriving in regulated environment',
          government: 'Political consensus on maintaining framework',
          suppliers: 'Mature growth aligned with coverage'
        }
      }
    },
    medicare_part_d: {
      name: 'Medicare Part D (2006)',
      shortName: 'Part D',
      description: 'Medicare prescription drug benefit program',
      impacts: {
        immediate: { patients: 1.5, providers: 0, payers: 1, government: -1.5, suppliers: 2 },
        fiveYear: { patients: 1, providers: 0, payers: 1, government: -1, suppliers: 1.5 },
        tenYear: { patients: 0.5, providers: 0, payers: 1, government: -1.5, suppliers: 1 },
        fifteenYear: { patients: 0.5, providers: 0, payers: 0.5, government: -2, suppliers: 1 }
      },
      justifications: {
        immediate: {
          patients: 'Major new benefit fills critical coverage gap',
          providers: 'Minimal direct impact on practice',
          payers: 'New profitable business line administering benefit',
          government: 'Massive new entitlement spending begins',
          suppliers: 'Guaranteed market with no price negotiation'
        },
        fiveYear: {
          patients: 'Benefit normalized; donut hole remains painful',
          providers: 'Better medication adherence improves outcomes',
          payers: 'Established profitable PDP/MA-PD business',
          government: 'Costs exceeding projections',
          suppliers: 'Protected pricing power continues'
        },
        tenYear: {
          patients: 'Donut hole closing but premiums rising',
          providers: 'Integrated with care management programs',
          payers: 'Mature market with steady margins',
          government: 'Unsustainable cost trajectory clear',
          suppliers: 'Facing biosimilar competition in some areas'
        },
        fifteenYear: {
          patients: 'Benefit essential but costs shifted to premiums',
          providers: 'Part of standard care coordination',
          payers: 'Consolidation reduces competition',
          government: 'Reform pressure building (leads to IRA)',
          suppliers: 'Political target but still protected'
        }
      }
    },
    no_surprises_act: {
      name: 'No Surprises Act (2022)',
      shortName: 'No Surprises',
      description: 'Federal ban on surprise medical billing for out-of-network emergency care',
      impacts: {
        immediate: { patients: 1.5, providers: -1, payers: 0.5, government: 0.5, suppliers: 0 },
        fiveYear: { patients: 1, providers: -0.5, payers: 0.5, government: 0, suppliers: 0 },
        tenYear: { patients: 1, providers: 0, payers: 0.5, government: 0, suppliers: 0 },
        fifteenYear: { patients: 1, providers: 0, payers: 0.5, government: 0, suppliers: 0 }
      },
      justifications: {
        immediate: {
          patients: 'Protected from devastating surprise bills',
          providers: 'Lost lucrative out-of-network billing leverage',
          payers: 'Reduced pressure from surprise bill complaints',
          government: 'Popular bipartisan consumer protection win',
          suppliers: 'No direct impact on device/drug pricing'
        },
        fiveYear: {
          patients: 'Protection normalized; financial security improved',
          providers: 'Adapted to arbitration process; rates stabilized',
          payers: 'Modest savings from reduced OON payments',
          government: 'Implementation challenges resolved',
          suppliers: 'Still no direct impact'
        },
        tenYear: {
          patients: 'Surprise bills a solved problem',
          providers: 'Fully adapted; in-network strategies dominate',
          payers: 'Benefit baked into baseline',
          government: 'Maintenance mode; success story',
          suppliers: 'No change'
        },
        fifteenYear: {
          patients: 'Generational protection established',
          providers: 'New normal fully accepted',
          payers: 'Standard operating environment',
          government: 'Model for other consumer protections',
          suppliers: 'No change'
        }
      }
    },
    ira_drug_pricing: {
      name: 'IRA Drug Pricing (2022)',
      shortName: 'IRA Drugs',
      description: 'Inflation Reduction Act Medicare drug price negotiation provisions',
      impacts: {
        immediate: { patients: 0.5, providers: 0, payers: 0.5, government: 0.5, suppliers: -1 },
        fiveYear: { patients: 1, providers: 0, payers: 0.5, government: 1, suppliers: -1.5 },
        tenYear: { patients: 1.5, providers: -0.5, payers: 0.5, government: 1, suppliers: -1.5 },
        fifteenYear: { patients: 1, providers: -0.5, payers: 0.5, government: 0.5, suppliers: -1 }
      },
      justifications: {
        immediate: {
          patients: 'Insulin cap provides immediate relief',
          providers: 'No immediate practice impact',
          payers: 'Insulin cap reduces costs; negotiation coming',
          government: 'Historic policy win; savings begin slowly',
          suppliers: 'Stock prices drop on future revenue concerns'
        },
        fiveYear: {
          patients: 'First negotiated prices take effect',
          providers: 'May face pressure on drug-related revenue',
          payers: 'Significant savings on negotiated drugs',
          government: 'Substantial Medicare savings realized',
          suppliers: 'Revenue decline on negotiated products'
        },
        tenYear: {
          patients: 'Broader drug list means more savings',
          providers: 'Oncology practices feel margin pressure',
          payers: 'Negotiation approach normalized in contracting',
          government: 'Major deficit reduction achieved',
          suppliers: 'Adapted R&D strategy; smaller molecule focus'
        },
        fifteenYear: {
          patients: 'Savings partially offset by access concerns',
          providers: 'Adjusted to lower-margin drug environment',
          payers: 'Stable savings environment',
          government: 'Facing pressure on innovation impact',
          suppliers: 'New equilibrium; fewer blockbusters'
        }
      }
    },
    hospital_consolidation: {
      name: 'Consolidation Wave (2010s)',
      shortName: 'Consolidation',
      description: 'Weight begets weight - admin burden makes integration the only viable path for survival',
      impacts: {
        immediate: { patients: 0, providers: 0.5, payers: -0.5, government: 0, suppliers: 0 },
        fiveYear: { patients: -0.5, providers: 0, payers: -1, government: -0.5, suppliers: -0.5 },
        tenYear: { patients: -1, providers: -0.5, payers: -1.5, government: -1, suppliers: -1 },
        fifteenYear: { patients: -1.5, providers: -1, payers: -1, government: -1.5, suppliers: -0.5 }
      },
      justifications: {
        immediate: {
          patients: { impact: 'Little immediate change', why: 'Your doctor got acquired but still sees you in the same office' },
          providers: { impact: 'Relief from admin nightmare', why: '"We handle the billing, you keep practicing medicine" - the health system pitch' },
          payers: { impact: 'Leverage slipping', why: 'Each acquisition gives providers more covered lives and more negotiating power' },
          government: { impact: 'Watching from sidelines', why: 'FTC reviews some mergers but most proceed without intervention' },
          suppliers: { impact: 'Mixed signals', why: 'Larger accounts but also larger buyers demanding volume discounts' }
        },
        fiveYear: {
          patients: { impact: 'Prices start climbing', why: 'New web portal instead of calling the front desk; in-network referrals only' },
          providers: { impact: 'Autonomy traded for stability', why: 'Benefits offset by corporate protocols; independent practice eroding fast' },
          payers: { impact: 'Losing pricing battles', why: 'Can\'t walk away from dominant systems; rates climb 15-25% post-merger' },
          government: { impact: 'Antitrust concerns grow', why: 'Site-neutral payment rules debated as hospital-acquired practices charge more' },
          suppliers: { impact: 'Procurement pressure mounts', why: 'GPOs demand formulary exclusivity and volume discounts' }
        },
        tenYear: {
          patients: { impact: 'Systems optimized for billing', why: 'Continuity sacrificed for efficiency; care feels corporate' },
          providers: { impact: 'Corporate medicine dominates', why: 'Half of physicians now employed by hospitals or health systems' },
          payers: { impact: 'Vertical integration response', why: 'If you can\'t beat them, buy them - Optum employs more doctors than any system' },
          government: { impact: 'Regulating what policy created', why: 'Certificate-of-need laws and merger reviews too late' },
          suppliers: { impact: 'Negotiating with oligopolies', why: 'Thousands of independent practices became a handful of procurement departments' }
        },
        fifteenYear: {
          patients: { impact: 'Two systems emerge', why: 'Integrated payer-providers vs. consolidated hospital systems; patients caught between' },
          providers: { impact: 'Independent practice rare', why: 'Solo physician is an endangered species outside concierge medicine' },
          payers: { impact: 'New equilibrium reached', why: 'Consolidated enough to counterbalance hospital systems' },
          government: { impact: 'Structural change locked in', why: 'Can\'t unwind consolidation without breaking the system' },
          suppliers: { impact: 'Adapted to concentrated market', why: 'Fewer relationships but each one massive' }
        }
      }
    },
    telehealth_covid: {
      name: 'Telehealth Expansion (COVID)',
      shortName: 'Telehealth',
      description: 'Emergency waivers enabling widespread telehealth adoption',
      impacts: {
        immediate: { patients: 2, providers: 1, payers: 0, government: 0.5, suppliers: 2 },
        fiveYear: { patients: 1.5, providers: 0, payers: 0.5, government: 0.5, suppliers: 1.5 },
        tenYear: { patients: 1.5, providers: -0.5, payers: 0.5, government: 0.5, suppliers: 1 },
        fifteenYear: { patients: 1.5, providers: -0.5, payers: 0.5, government: 0.5, suppliers: 1 }
      },
      justifications: {
        immediate: {
          patients: 'Safe access to care during pandemic',
          providers: 'Revenue continuity; new care modality',
          payers: 'Covering new services; utilization uncertain',
          government: 'Public health success; waivers popular',
          suppliers: 'Telehealth platforms see explosive growth'
        },
        fiveYear: {
          patients: 'Convenience normalized; hybrid care standard',
          providers: 'Competition from national telehealth companies',
          payers: 'Modest savings from reduced facility use',
          government: 'Permanent policy framework emerging',
          suppliers: 'Market maturing; consolidation beginning'
        },
        tenYear: {
          patients: 'Telehealth fully integrated into care expectations',
          providers: 'Must offer telehealth to remain competitive',
          payers: 'Optimized telehealth in care pathways',
          government: 'Rural access improved; broadband still a barrier',
          suppliers: 'Mature market; AI integration driving value'
        },
        fifteenYear: {
          patients: 'Seamless virtual/in-person care',
          providers: 'New generation native to telehealth',
          payers: 'Standard part of network adequacy',
          government: 'Infrastructure investment paying off',
          suppliers: 'Commodity market; differentiation through AI'
        }
      }
    },
    value_based_care: {
      name: 'Value-Based Care Shift',
      shortName: 'VBC',
      description: 'Transition from fee-for-service to outcomes-based payment models',
      impacts: {
        immediate: { patients: 0, providers: -1, payers: 0.5, government: 0.5, suppliers: 0 },
        fiveYear: { patients: 0.5, providers: -0.5, payers: 1, government: 0.5, suppliers: 0.5 },
        tenYear: { patients: 1, providers: 0.5, payers: 1, government: 1, suppliers: 0.5 },
        fifteenYear: { patients: 1.5, providers: 1, payers: 1, government: 1, suppliers: 0.5 }
      },
      justifications: {
        immediate: {
          patients: 'No noticeable change in care delivery',
          providers: 'Risk and uncertainty without clear upside',
          payers: 'Shifting risk to providers is favorable',
          government: 'CMMI models testing new approaches',
          suppliers: 'Watching but not directly affected'
        },
        fiveYear: {
          patients: 'Better care coordination emerging',
          providers: 'Learning curve; some finding success',
          payers: 'Expanding VBC contracts showing results',
          government: 'Evidence base growing for effective models',
          suppliers: 'Analytics tools becoming essential'
        },
        tenYear: {
          patients: 'Measurably better preventive care',
          providers: 'Successful orgs thriving; laggards struggling',
          payers: 'VBC driving significant savings',
          government: 'Quality metrics improved across Medicare',
          suppliers: 'Care management tools standard offering'
        },
        fifteenYear: {
          patients: 'Population health approach showing results',
          providers: 'VBC skills essential for success',
          payers: 'Mature VBC portfolios',
          government: 'Sustainable Medicare growth achieved',
          suppliers: 'Value-based partnerships standard'
        }
      }
    },
    prior_auth: {
      name: 'Prior Auth Expansion (2010s)',
      shortName: 'Prior Auth',
      description: 'Payers weaponize EHR data - what started as oversight becomes administrative warfare',
      impacts: {
        immediate: { patients: 0, providers: -0.5, payers: 1, government: 0, suppliers: 0 },
        fiveYear: { patients: -1, providers: -1.5, payers: 1, government: -0.5, suppliers: 0.5 },
        tenYear: { patients: -1.5, providers: -1.5, payers: 0.5, government: -1, suppliers: 1 },
        fifteenYear: { patients: -1, providers: -1, payers: 0, government: -0.5, suppliers: 1 }
      },
      justifications: {
        immediate: {
          patients: { impact: 'Barely notice the change', why: 'Prior auth existed before for expensive stuff; scope creeping quietly' },
          providers: { impact: 'New friction emerges', why: 'Approvals that used to take a phone call now require forms proving cheaper options failed' },
          payers: { impact: 'Utilization management scales', why: 'Structured data shows exactly which treatments drive spend; review expands' },
          government: { impact: 'Not yet on the radar', why: 'Private market practice; public programs less affected initially' },
          suppliers: { impact: 'No direct impact yet', why: 'Prior auth targets services, not products - for now' }
        },
        fiveYear: {
          patients: { impact: 'Caught in the crossfire', why: 'Three weeks waiting for medication; denial arrives citing insufficient documentation' },
          providers: { impact: 'Two business days per week', why: 'AMA reports average practice now dedicates 40 hours weekly to prior auth' },
          payers: { impact: 'Cost containment working', why: 'Every denied or delayed claim saves money; algorithms get more sophisticated' },
          government: { impact: 'States start responding', why: 'Response time limits emerge; CMS proposes Medicare Advantage rules' },
          suppliers: { impact: 'Pharma builds workarounds', why: 'Copay assistance programs and prior auth support teams emerge' }
        },
        tenYear: {
          patients: { impact: 'System normalized around friction', why: 'Everyone expects delays; some give up on treatments entirely' },
          providers: { impact: 'A third of staff work the queue', why: 'Prior auth specialists, utilization coordinators - new job category created' },
          payers: { impact: 'Arms race reaches equilibrium', why: 'Savings partially offset by provider workarounds and political pressure' },
          government: { impact: 'Regulatory burden grows', why: 'Trying to balance payer-provider dynamics already metastasized' },
          suppliers: { impact: 'Entire layer materialized', why: 'Patient assistance programs, hub services - infrastructure built around friction' }
        },
        fifteenYear: {
          patients: { impact: 'Bureaucracy baked in', why: 'Navigate prior auth or pay out of pocket - those are the options' },
          providers: { impact: 'Can\'t lighten the load', why: 'Infrastructure built to counterweight each side; removing either breaks balance' },
          payers: { impact: 'Reform pressure mounting', why: 'Political backlash growing; CMS gold-carding rules spreading' },
          government: { impact: 'Regulating the arms race', why: 'Interoperability mandates and automation requirements attempt to reduce friction' },
          suppliers: { impact: 'Patient access industry mature', why: 'What started as workaround is now billion-dollar business line' }
        }
      }
    },
    ai_healthcare: {
      name: 'AI in Healthcare (2020s)',
      shortName: 'AI',
      description: 'Technology promises to fix healthcare again - echoes of the EHR era',
      impacts: {
        immediate: { patients: 0, providers: 0, payers: 0.5, government: 0, suppliers: 1.5 },
        fiveYear: { patients: 0.5, providers: -0.5, payers: 1, government: 0, suppliers: 2 },
        tenYear: { patients: 0.5, providers: -1, payers: 1.5, government: -0.5, suppliers: 1.5 },
        fifteenYear: { patients: 1, providers: -0.5, payers: 1, government: 0, suppliers: 1 }
      },
      justifications: {
        immediate: {
          patients: { impact: 'Promises sound familiar', why: 'Reduce burden, improve accuracy, personalize treatment - same pitch as 2009' },
          providers: { impact: 'Cautiously watching', why: 'AI scribe sounds great until someone asks who\'s responsible when it hallucinates' },
          payers: { impact: 'Algorithms already deploying', why: 'Claims review and utilization management - process authorizations and deny them faster' },
          government: { impact: 'Regulatory framework uncertain', why: 'FDA approval pathways unclear; liability questions unanswered' },
          suppliers: { impact: 'Race to embed AI begins', why: 'If your system runs on Epic, your AI probably will too' }
        },
        fiveYear: {
          patients: { impact: 'Mixed early results', why: 'Some get faster diagnoses; others get faster denials' },
          providers: { impact: 'Early adopters gain edge', why: 'Documentation assistants help some; laggards face new penalties' },
          payers: { impact: 'Prior auth accelerates by magnitude', why: 'What took weeks now takes hours - including the denial' },
          government: { impact: 'Playing catch-up', why: 'Regulating technology that moves faster than rulemaking' },
          suppliers: { impact: 'EHR oligopoly captures AI layer', why: 'Epic, Oracle, Microsoft positioned to dominate again' }
        },
        tenYear: {
          patients: { impact: 'Outcomes diverge by system', why: 'Best AI serves wealthy health systems; safety nets fall further behind' },
          providers: { impact: 'Liability crystallizes', why: 'Cases establish who\'s responsible when AI gets it wrong' },
          payers: { impact: 'Predictive models mature', why: 'Risk stratification and care management transformed' },
          government: { impact: 'Unintended consequences emerge', why: 'Sound familiar? We\'ll be writing about AI\'s failures in a decade' },
          suppliers: { impact: 'Market consolidates', why: 'Same pattern - early winners lock in, interoperability becomes the battle' }
        },
        fifteenYear: {
          patients: { impact: 'The question is which consequences', why: 'Equilibrium emerges - serving stakeholders who moved fastest, not patients' },
          providers: { impact: 'New normal established', why: 'AI-assisted care standard; autonomy further eroded' },
          payers: { impact: 'Efficiency gains captured', why: 'Reduced labor costs, faster processing, tighter utilization management' },
          government: { impact: 'Regulating what it didn\'t anticipate', why: 'One seat trying to fix what the other seats built - again' },
          suppliers: { impact: 'Next layer positioning begins', why: 'Whatever comes after AI, the same players will race to capture it' }
        }
      }
    }
  };

  // Clean, editorial-style icons - simple geometric forms suitable for NYT/print
  const stakeholders = [
    { 
      key: 'patients', 
      name: 'Patients', 
      angle: 90, 
      // Simple person silhouette - dignified, universal
      icon: 'M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm0 8c-4 0-7 2-7 4v2h14v-2c0-2-3-4-7-4z'
    },
    { 
      key: 'payers', 
      name: 'Payers', 
      angle: 18, 
      // Dollar sign in circle - universal symbol for money/finance
      icon: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-1.5c-1.5-.3-2.7-1.2-2.9-2.6h1.8c.2.8.8 1.3 2.1 1.3 1.4 0 1.8-.7 1.8-1.2 0-.6-.4-1.2-2-1.6-1.8-.4-3.2-1.1-3.2-2.7 0-1.3 1-2.3 2.4-2.6V5h2v1.5c1.4.3 2.3 1.3 2.4 2.5h-1.8c-.1-.8-.6-1.2-1.6-1.2-1 0-1.6.5-1.6 1.1 0 .5.4 1 1.9 1.4 1.9.4 3.3 1.2 3.3 2.9 0 1.4-1.1 2.4-2.6 2.7V17z'
    },
    { 
      key: 'providers', 
      name: 'Providers', 
      angle: -54, 
      // Medical cross - clean, universally recognized
      icon: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z'
    },
    { 
      key: 'government', 
      name: 'Government', 
      angle: -126, 
      // Classical building/capitol dome - institutional authority
      icon: 'M12 3L2 8v2h20V8L12 3zm0 2.5l6 3h-12l6-3zM4 12v7h3v-7H4zm5 0v7h3v-7H9zm5 0v7h3v-7h-3zm5 0v7h3v-7h-3zM2 21h20v2H2v-2z'
    },
    { 
      key: 'suppliers', 
      name: 'Suppliers', 
      angle: 162, 
      // Flask/beaker - represents pharma, devices, innovation
      icon: 'M7 2v2h1v5.2L4.3 16c-.9 1.4-.4 3.2 1 4.1.5.3 1 .4 1.5.4h10.4c1.7 0 3-1.3 3-3 0-.5-.1-1-.4-1.5L16 9.2V4h1V2H7zm2 2h6v5.5l3.5 6.5H5.5L9 9.5V4z'
    }
  ];

  const timeHorizons = [
    { key: 'immediate', label: 'Immediate', shortLabel: 'Now' },
    { key: 'fiveYear', label: '5-Year', shortLabel: '5Y' },
    { key: 'tenYear', label: '10-Year', shortLabel: '10Y' },
    { key: 'fifteenYear', label: '15-Year', shortLabel: '15Y' }
  ];

  const exportSizes = {
    small: { width: 400, height: 400, scale: 1, label: 'Small (400px)' },
    medium: { width: 600, height: 600, scale: 1.5, label: 'Medium (600px)' },
    large: { width: 800, height: 800, scale: 2, label: 'Large (800px)' },
    print: { width: 1200, height: 1200, scale: 3, label: 'Print (1200px)' }
  };

  const currentScenario = scenarios[selectedScenario];
  const currentImpacts = currentScenario?.impacts[timeHorizon] || {};
  const currentJustifications = currentScenario?.justifications?.[timeHorizon] || {};

  // Calculate position based on impact - length = magnitude (absolute value)
  // Direction from baseline: winners push out, losers pull in
  const calculatePosition = (angle, impact, centerX, centerY, baseRadius) => {
    // Baseline radius where neutral (0) sits
    const baselineRadius = baseRadius * 0.65;
    // More dramatic extension/contraction for clearer seesaw effect
    const maxExtension = baseRadius * 0.55;
    
    // Winners extend outward from baseline, losers contract inward
    const radius = baselineRadius + (impact * maxExtension / 2);
    
    // Clamp to reasonable bounds
    const clampedRadius = Math.max(baseRadius * 0.2, Math.min(baseRadius * 1.3, radius));
    
    const angleRad = (angle * Math.PI) / 180;
    return {
      x: centerX + clampedRadius * Math.cos(angleRad),
      y: centerY - clampedRadius * Math.sin(angleRad)
    };
  };

  // 5-point fill gradient based on impact - ALL use stippling, just different density
  // Dense dots = winning (full), Sparse dots = losing (empty)
  const getFillStyle = (impact) => {
    if (impact >= 1.5) {
      return { patternId: 'stippleDense', label: 'Big Win', tier: 1 };
    }
    if (impact >= 0.5) {
      return { patternId: 'stippleMedium', label: 'Win', tier: 2 };
    }
    if (impact > -0.5) {
      return { patternId: 'stippleSparse', label: 'Neutral', tier: 3 };
    }
    if (impact > -1.5) {
      return { patternId: 'stippleVerySparse', label: 'Loss', tier: 4 };
    }
    return { patternId: 'stippleMinimal', label: 'Big Loss', tier: 5 };
  };

  // Uniform circle size for all stakeholders
  const circleRadius = 22;

  // Export SVG as PNG
  const exportAsPNG = () => {
    const svg = svgRef.current;
    if (!svg) return;

    const size = exportSizes[exportSize];
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const ctx = canvas.getContext('2d');

    const img = new Image();
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, size.width, size.height);
      URL.revokeObjectURL(url);

      const pngUrl = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.href = pngUrl;
      downloadLink.download = `seesaw-${selectedScenario}-${timeHorizon}.png`;
      downloadLink.click();
    };

    img.src = url;
  };

  // Export as SVG
  const exportAsSVG = () => {
    const svg = svgRef.current;
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const downloadLink = document.createElement('a');
    downloadLink.href = url;
    downloadLink.download = `seesaw-${selectedScenario}-${timeHorizon}.svg`;
    downloadLink.click();

    URL.revokeObjectURL(url);
  };

  // SVG dimensions
  const svgSize = 400;
  const centerX = svgSize / 2;
  const centerY = svgSize / 2;
  const baseRadius = 100;

  return (
    <div style={{ 
      fontFamily: "'IBM Plex Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      backgroundColor: '#fafafa',
      minHeight: '100vh',
      padding: '24px'
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');
      `}</style>
      
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>
        {/* Header */}
        <header style={{ marginBottom: '32px', textAlign: 'center' }}>
          <h1 style={{ 
            fontSize: '28px', 
            fontWeight: '700', 
            color: '#171717',
            marginBottom: '8px',
            letterSpacing: '-0.02em'
          }}>
            Healthcare Five-Way Seesaw
          </h1>
          <p style={{ 
            fontSize: '14px', 
            color: '#525252',
            maxWidth: '500px',
            margin: '0 auto'
          }}>
            Print-ready visualization for publication. Winners expand outward (light fill), losers contract inward (dark fill).
          </p>
        </header>

        {/* Controls */}
        <div style={{ 
          backgroundColor: '#ffffff',
          border: '1px solid #e5e5e5',
          borderRadius: '8px',
          padding: '20px',
          marginBottom: '24px'
        }}>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px'
          }}>
            {/* Scenario Selector */}
            <div>
              <label style={{ 
                display: 'block',
                fontSize: '12px',
                fontWeight: '600',
                color: '#525252',
                marginBottom: '6px',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                Policy Scenario
              </label>
              <select
                value={selectedScenario}
                onChange={(e) => setSelectedScenario(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontSize: '14px',
                  border: '1px solid #d4d4d4',
                  borderRadius: '6px',
                  backgroundColor: '#ffffff',
                  cursor: 'pointer'
                }}
              >
                {Object.entries(scenarios).map(([key, scenario]) => (
                  <option key={key} value={key}>{scenario.name}</option>
                ))}
              </select>
            </div>

            {/* Time Horizon */}
            <div>
              <label style={{ 
                display: 'block',
                fontSize: '12px',
                fontWeight: '600',
                color: '#525252',
                marginBottom: '6px',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                Time Horizon
              </label>
              <div style={{ display: 'flex', gap: '4px' }}>
                {timeHorizons.map((horizon) => (
                  <button
                    key={horizon.key}
                    onClick={() => setTimeHorizon(horizon.key)}
                    style={{
                      flex: 1,
                      padding: '10px 8px',
                      fontSize: '13px',
                      fontWeight: timeHorizon === horizon.key ? '600' : '400',
                      border: '1px solid',
                      borderColor: timeHorizon === horizon.key ? '#171717' : '#d4d4d4',
                      borderRadius: '6px',
                      backgroundColor: timeHorizon === horizon.key ? '#171717' : '#ffffff',
                      color: timeHorizon === horizon.key ? '#ffffff' : '#525252',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {horizon.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            {/* Export Size */}
            <div>
              <label style={{ 
                display: 'block',
                fontSize: '12px',
                fontWeight: '600',
                color: '#525252',
                marginBottom: '6px',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
              }}>
                Export Size
              </label>
              <select
                value={exportSize}
                onChange={(e) => setExportSize(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontSize: '14px',
                  border: '1px solid #d4d4d4',
                  borderRadius: '6px',
                  backgroundColor: '#ffffff',
                  cursor: 'pointer'
                }}
              >
                {Object.entries(exportSizes).map(([key, size]) => (
                  <option key={key} value={key}>{size.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Toggle Options */}
          <div style={{ 
            display: 'flex', 
            gap: '24px', 
            marginTop: '16px',
            paddingTop: '16px',
            borderTop: '1px solid #e5e5e5',
            flexWrap: 'wrap',
            alignItems: 'center'
          }}>
            <label style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px',
              fontSize: '14px',
              color: '#525252',
              cursor: 'pointer'
            }}>
              <input
                type="checkbox"
                checked={showLabels}
                onChange={(e) => setShowLabels(e.target.checked)}
                style={{ width: '16px', height: '16px' }}
              />
              Show Labels
            </label>
            <label style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px',
              fontSize: '14px',
              color: '#525252',
              cursor: 'pointer'
            }}>
              <input
                type="checkbox"
                checked={showScores}
                onChange={(e) => setShowScores(e.target.checked)}
                style={{ width: '16px', height: '16px' }}
              />
              Show Scores
            </label>
            <label style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px',
              fontSize: '14px',
              color: '#525252',
              cursor: 'pointer'
            }}>
              <input
                type="checkbox"
                checked={showJustifications}
                onChange={(e) => setShowJustifications(e.target.checked)}
                style={{ width: '16px', height: '16px' }}
              />
              Show Explanations
            </label>
            
            {showJustifications && (
              <>
                <div style={{ 
                  height: '20px', 
                  width: '1px', 
                  backgroundColor: '#d4d4d4',
                  margin: '0 4px'
                }} />
                <button
                  onClick={resetLabelPositions}
                  style={{
                    padding: '6px 12px',
                    fontSize: '13px',
                    backgroundColor: '#f5f5f5',
                    border: '1px solid #d4d4d4',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    color: '#525252'
                  }}
                >
                  Reset Positions
                </button>
                <button
                  onClick={() => { resetJustifications(); resetTitles(); }}
                  style={{
                    padding: '6px 12px',
                    fontSize: '13px',
                    backgroundColor: '#f5f5f5',
                    border: '1px solid #d4d4d4',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    color: '#525252'
                  }}
                >
                  Reset All Text
                </button>
                <span style={{ fontSize: '12px', color: '#737373', fontStyle: 'italic' }}>
                  Click title or text to edit · Drag labels to reposition
                </span>
              </>
            )}
          </div>
        </div>

        {/* Scenario Info */}
        <div style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e5e5e5',
          borderRadius: '8px',
          padding: '16px 20px',
          marginBottom: '24px'
        }}>
          <h2 style={{ 
            fontSize: '16px', 
            fontWeight: '600', 
            color: '#171717',
            marginBottom: '4px'
          }}>
            {currentScenario?.name}
          </h2>
          <p style={{ 
            fontSize: '14px', 
            color: '#525252',
            margin: 0
          }}>
            {currentScenario?.description}
          </p>
        </div>

        {/* Main Visualization with Justifications */}
        <div 
          ref={containerRef}
          style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e5e5e5',
            borderRadius: '8px',
            padding: '32px',
            marginBottom: '24px',
            position: 'relative'
          }}
          onMouseMove={handleDragMove}
          onMouseUp={handleDragEnd}
          onMouseLeave={handleDragEnd}
        >
          {/* Chart Title - Above the diagram (editable) */}
          <div style={{ 
            textAlign: 'center', 
            marginBottom: '24px',
            paddingBottom: '16px',
            borderBottom: '1px solid #e5e5e5'
          }}>
            {editingTitle ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <input
                  value={editTitleText}
                  onChange={(e) => setEditTitleText(e.target.value)}
                  autoFocus
                  style={{
                    fontSize: '18px',
                    fontWeight: '700',
                    color: '#171717',
                    textAlign: 'center',
                    border: '1px solid #3b82f6',
                    borderRadius: '4px',
                    padding: '4px 12px',
                    fontFamily: "'IBM Plex Sans', sans-serif",
                    width: '400px',
                    maxWidth: '90%'
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveTitleEdit();
                    if (e.key === 'Escape') cancelTitleEdit();
                  }}
                />
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button onClick={saveTitleEdit} style={{ fontSize: '11px', padding: '4px 10px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Save</button>
                  <button onClick={cancelTitleEdit} style={{ fontSize: '11px', padding: '4px 10px', backgroundColor: '#e5e5e5', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Cancel</button>
                </div>
              </div>
            ) : (
              <h3 
                onClick={startEditingTitle}
                style={{ 
                  fontSize: '18px', 
                  fontWeight: '700', 
                  color: '#171717',
                  margin: '0 0 4px 0',
                  fontFamily: "'IBM Plex Sans', sans-serif",
                  cursor: 'text',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  border: '1px dashed transparent',
                  display: 'inline-block'
                }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = '#d4d4d4'}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = 'transparent'}
              >
                {getTitle()}
              </h3>
            )}
            <p style={{ 
              fontSize: '13px', 
              color: '#525252',
              margin: editingTitle ? '8px 0 0 0' : 0,
              fontFamily: "'IBM Plex Sans', sans-serif"
            }}>
              {timeHorizons.find(h => h.key === timeHorizon)?.label} Impact Analysis
            </p>
          </div>

          {showJustifications ? (
            // Layout with draggable justifications
            <div style={{ 
              position: 'relative',
              display: 'flex',
              justifyContent: 'center',
              minHeight: svgSize + 120
            }}>
              {/* Patients - Top */}
              <div 
                style={{ 
                  position: 'absolute',
                  top: 0,
                  left: '50%',
                  transform: `translate(calc(-50% + ${labelOffsets.patients.x}px), ${labelOffsets.patients.y}px)`,
                  textAlign: 'center',
                  maxWidth: '320px',
                  cursor: editingJustification === 'patients' ? 'default' : (dragging === 'patients' ? 'grabbing' : 'grab'),
                  userSelect: 'none',
                  padding: '8px',
                  borderRadius: '4px',
                  backgroundColor: dragging === 'patients' ? '#f0f0f0' : 'transparent'
                }}
                onMouseDown={(e) => handleDragStart('patients', e)}
              >
                <div style={{ fontSize: '11px', fontWeight: '600', color: '#171717', marginBottom: '4px' }}>
                  Patients {showScores && <span style={{ fontFamily: "'IBM Plex Mono', monospace", color: '#525252' }}>({currentImpacts.patients > 0 ? '+' : ''}{currentImpacts.patients?.toFixed(1)})</span>}
                </div>
                {editingJustification === 'patients' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }} onMouseDown={(e) => e.stopPropagation()}>
                    <div>
                      <label style={{ fontSize: '9px', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Impact</label>
                      <input
                        value={editImpact}
                        onChange={(e) => setEditImpact(e.target.value)}
                        autoFocus
                        style={{
                          fontSize: '11px',
                          color: '#171717',
                          padding: '4px 6px',
                          border: '1px solid #3b82f6',
                          borderRadius: '3px',
                          width: '280px',
                          fontFamily: 'inherit',
                          fontWeight: '500'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '9px', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Why</label>
                      <textarea
                        value={editWhy}
                        onChange={(e) => setEditWhy(e.target.value)}
                        style={{
                          fontSize: '11px',
                          color: '#525252',
                          lineHeight: '1.4',
                          padding: '4px 6px',
                          border: '1px solid #3b82f6',
                          borderRadius: '3px',
                          resize: 'vertical',
                          minHeight: '40px',
                          width: '280px',
                          fontFamily: 'inherit'
                        }}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                      <button onClick={saveEdit} style={{ fontSize: '10px', padding: '4px 8px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Save</button>
                      <button onClick={cancelEdit} style={{ fontSize: '10px', padding: '4px 8px', backgroundColor: '#e5e5e5', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div 
                    onClick={(e) => startEditing('patients', getJustification('patients', currentJustifications.patients), e)}
                    style={{ 
                      cursor: 'text',
                      padding: '2px 4px',
                      borderRadius: '2px',
                      border: '1px dashed transparent'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = '#d4d4d4'}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'transparent'}
                  >
                    {(() => {
                      const j = getJustification('patients', currentJustifications.patients);
                      return (
                        <>
                          <div style={{ fontSize: '11px', color: '#171717', fontWeight: '500', lineHeight: '1.4' }}>{j.impact}</div>
                          {j.why && <div style={{ fontSize: '10px', color: '#737373', lineHeight: '1.4', marginTop: '2px' }}>{j.why}</div>}
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>

              {/* Suppliers - Upper Left */}
              <div 
                style={{ 
                  position: 'absolute',
                  top: 80,
                  left: 'calc(50% - 280px)',
                  transform: `translate(${labelOffsets.suppliers.x}px, ${labelOffsets.suppliers.y}px)`,
                  textAlign: 'right',
                  width: '180px',
                  cursor: editingJustification === 'suppliers' ? 'default' : (dragging === 'suppliers' ? 'grabbing' : 'grab'),
                  userSelect: 'none',
                  padding: '8px',
                  borderRadius: '4px',
                  backgroundColor: dragging === 'suppliers' ? '#f0f0f0' : 'transparent'
                }}
                onMouseDown={(e) => handleDragStart('suppliers', e)}
              >
                <div style={{ fontSize: '11px', fontWeight: '600', color: '#171717', marginBottom: '4px' }}>
                  Suppliers {showScores && <span style={{ fontFamily: "'IBM Plex Mono', monospace", color: '#525252' }}>({currentImpacts.suppliers > 0 ? '+' : ''}{currentImpacts.suppliers?.toFixed(1)})</span>}
                </div>
                {editingJustification === 'suppliers' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }} onMouseDown={(e) => e.stopPropagation()}>
                    <div>
                      <label style={{ fontSize: '9px', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Impact</label>
                      <input
                        value={editImpact}
                        onChange={(e) => setEditImpact(e.target.value)}
                        autoFocus
                        style={{ fontSize: '11px', color: '#171717', padding: '4px 6px', border: '1px solid #3b82f6', borderRadius: '3px', width: '160px', fontFamily: 'inherit', fontWeight: '500', textAlign: 'right' }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '9px', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Why</label>
                      <textarea
                        value={editWhy}
                        onChange={(e) => setEditWhy(e.target.value)}
                        style={{ fontSize: '11px', color: '#525252', lineHeight: '1.4', padding: '4px 6px', border: '1px solid #3b82f6', borderRadius: '3px', resize: 'vertical', minHeight: '40px', width: '160px', fontFamily: 'inherit', textAlign: 'right' }}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                      <button onClick={saveEdit} style={{ fontSize: '10px', padding: '4px 8px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Save</button>
                      <button onClick={cancelEdit} style={{ fontSize: '10px', padding: '4px 8px', backgroundColor: '#e5e5e5', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div 
                    onClick={(e) => startEditing('suppliers', getJustification('suppliers', currentJustifications.suppliers), e)}
                    style={{ cursor: 'text', padding: '2px 4px', borderRadius: '2px', border: '1px dashed transparent' }}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = '#d4d4d4'}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'transparent'}
                  >
                    {(() => {
                      const j = getJustification('suppliers', currentJustifications.suppliers);
                      return (
                        <>
                          <div style={{ fontSize: '11px', color: '#171717', fontWeight: '500', lineHeight: '1.4' }}>{j.impact}</div>
                          {j.why && <div style={{ fontSize: '10px', color: '#737373', lineHeight: '1.4', marginTop: '2px' }}>{j.why}</div>}
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>

              {/* Government - Lower Left */}
              <div 
                style={{ 
                  position: 'absolute',
                  top: 280,
                  left: 'calc(50% - 280px)',
                  transform: `translate(${labelOffsets.government.x}px, ${labelOffsets.government.y}px)`,
                  textAlign: 'right',
                  width: '180px',
                  cursor: editingJustification === 'government' ? 'default' : (dragging === 'government' ? 'grabbing' : 'grab'),
                  userSelect: 'none',
                  padding: '8px',
                  borderRadius: '4px',
                  backgroundColor: dragging === 'government' ? '#f0f0f0' : 'transparent'
                }}
                onMouseDown={(e) => handleDragStart('government', e)}
              >
                <div style={{ fontSize: '11px', fontWeight: '600', color: '#171717', marginBottom: '4px' }}>
                  Government {showScores && <span style={{ fontFamily: "'IBM Plex Mono', monospace", color: '#525252' }}>({currentImpacts.government > 0 ? '+' : ''}{currentImpacts.government?.toFixed(1)})</span>}
                </div>
                {editingJustification === 'government' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }} onMouseDown={(e) => e.stopPropagation()}>
                    <div>
                      <label style={{ fontSize: '9px', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Impact</label>
                      <input value={editImpact} onChange={(e) => setEditImpact(e.target.value)} autoFocus style={{ fontSize: '11px', color: '#171717', padding: '4px 6px', border: '1px solid #3b82f6', borderRadius: '3px', width: '160px', fontFamily: 'inherit', fontWeight: '500', textAlign: 'right' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '9px', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Why</label>
                      <textarea value={editWhy} onChange={(e) => setEditWhy(e.target.value)} style={{ fontSize: '11px', color: '#525252', lineHeight: '1.4', padding: '4px 6px', border: '1px solid #3b82f6', borderRadius: '3px', resize: 'vertical', minHeight: '40px', width: '160px', fontFamily: 'inherit', textAlign: 'right' }} />
                    </div>
                    <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                      <button onClick={saveEdit} style={{ fontSize: '10px', padding: '4px 8px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Save</button>
                      <button onClick={cancelEdit} style={{ fontSize: '10px', padding: '4px 8px', backgroundColor: '#e5e5e5', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div 
                    onClick={(e) => startEditing('government', getJustification('government', currentJustifications.government), e)}
                    style={{ cursor: 'text', padding: '2px 4px', borderRadius: '2px', border: '1px dashed transparent' }}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = '#d4d4d4'}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'transparent'}
                  >
                    {(() => {
                      const j = getJustification('government', currentJustifications.government);
                      return (
                        <>
                          <div style={{ fontSize: '11px', color: '#171717', fontWeight: '500', lineHeight: '1.4' }}>{j.impact}</div>
                          {j.why && <div style={{ fontSize: '10px', color: '#737373', lineHeight: '1.4', marginTop: '2px' }}>{j.why}</div>}
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>

              {/* Payers - Upper Right */}
              <div 
                style={{ 
                  position: 'absolute',
                  top: 80,
                  right: 'calc(50% - 280px)',
                  transform: `translate(${labelOffsets.payers.x}px, ${labelOffsets.payers.y}px)`,
                  textAlign: 'left',
                  width: '180px',
                  cursor: editingJustification === 'payers' ? 'default' : (dragging === 'payers' ? 'grabbing' : 'grab'),
                  userSelect: 'none',
                  padding: '8px',
                  borderRadius: '4px',
                  backgroundColor: dragging === 'payers' ? '#f0f0f0' : 'transparent'
                }}
                onMouseDown={(e) => handleDragStart('payers', e)}
              >
                <div style={{ fontSize: '11px', fontWeight: '600', color: '#171717', marginBottom: '4px' }}>
                  Payers {showScores && <span style={{ fontFamily: "'IBM Plex Mono', monospace", color: '#525252' }}>({currentImpacts.payers > 0 ? '+' : ''}{currentImpacts.payers?.toFixed(1)})</span>}
                </div>
                {editingJustification === 'payers' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }} onMouseDown={(e) => e.stopPropagation()}>
                    <div>
                      <label style={{ fontSize: '9px', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Impact</label>
                      <input value={editImpact} onChange={(e) => setEditImpact(e.target.value)} autoFocus style={{ fontSize: '11px', color: '#171717', padding: '4px 6px', border: '1px solid #3b82f6', borderRadius: '3px', width: '160px', fontFamily: 'inherit', fontWeight: '500' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '9px', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Why</label>
                      <textarea value={editWhy} onChange={(e) => setEditWhy(e.target.value)} style={{ fontSize: '11px', color: '#525252', lineHeight: '1.4', padding: '4px 6px', border: '1px solid #3b82f6', borderRadius: '3px', resize: 'vertical', minHeight: '40px', width: '160px', fontFamily: 'inherit' }} />
                    </div>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button onClick={saveEdit} style={{ fontSize: '10px', padding: '4px 8px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Save</button>
                      <button onClick={cancelEdit} style={{ fontSize: '10px', padding: '4px 8px', backgroundColor: '#e5e5e5', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div 
                    onClick={(e) => startEditing('payers', getJustification('payers', currentJustifications.payers), e)}
                    style={{ cursor: 'text', padding: '2px 4px', borderRadius: '2px', border: '1px dashed transparent' }}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = '#d4d4d4'}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'transparent'}
                  >
                    {(() => {
                      const j = getJustification('payers', currentJustifications.payers);
                      return (
                        <>
                          <div style={{ fontSize: '11px', color: '#171717', fontWeight: '500', lineHeight: '1.4' }}>{j.impact}</div>
                          {j.why && <div style={{ fontSize: '10px', color: '#737373', lineHeight: '1.4', marginTop: '2px' }}>{j.why}</div>}
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>

              {/* Providers - Lower Right */}
              <div 
                style={{ 
                  position: 'absolute',
                  top: 280,
                  right: 'calc(50% - 280px)',
                  transform: `translate(${labelOffsets.providers.x}px, ${labelOffsets.providers.y}px)`,
                  textAlign: 'left',
                  width: '180px',
                  cursor: editingJustification === 'providers' ? 'default' : (dragging === 'providers' ? 'grabbing' : 'grab'),
                  userSelect: 'none',
                  padding: '8px',
                  borderRadius: '4px',
                  backgroundColor: dragging === 'providers' ? '#f0f0f0' : 'transparent'
                }}
                onMouseDown={(e) => handleDragStart('providers', e)}
              >
                <div style={{ fontSize: '11px', fontWeight: '600', color: '#171717', marginBottom: '4px' }}>
                  Providers {showScores && <span style={{ fontFamily: "'IBM Plex Mono', monospace", color: '#525252' }}>({currentImpacts.providers > 0 ? '+' : ''}{currentImpacts.providers?.toFixed(1)})</span>}
                </div>
                {editingJustification === 'providers' ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }} onMouseDown={(e) => e.stopPropagation()}>
                    <div>
                      <label style={{ fontSize: '9px', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Impact</label>
                      <input value={editImpact} onChange={(e) => setEditImpact(e.target.value)} autoFocus style={{ fontSize: '11px', color: '#171717', padding: '4px 6px', border: '1px solid #3b82f6', borderRadius: '3px', width: '160px', fontFamily: 'inherit', fontWeight: '500' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '9px', color: '#737373', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Why</label>
                      <textarea value={editWhy} onChange={(e) => setEditWhy(e.target.value)} style={{ fontSize: '11px', color: '#525252', lineHeight: '1.4', padding: '4px 6px', border: '1px solid #3b82f6', borderRadius: '3px', resize: 'vertical', minHeight: '40px', width: '160px', fontFamily: 'inherit' }} />
                    </div>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button onClick={saveEdit} style={{ fontSize: '10px', padding: '4px 8px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Save</button>
                      <button onClick={cancelEdit} style={{ fontSize: '10px', padding: '4px 8px', backgroundColor: '#e5e5e5', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div 
                    onClick={(e) => startEditing('providers', getJustification('providers', currentJustifications.providers), e)}
                    style={{ cursor: 'text', padding: '2px 4px', borderRadius: '2px', border: '1px dashed transparent' }}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = '#d4d4d4'}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'transparent'}
                  >
                    {(() => {
                      const j = getJustification('providers', currentJustifications.providers);
                      return (
                        <>
                          <div style={{ fontSize: '11px', color: '#171717', fontWeight: '500', lineHeight: '1.4' }}>{j.impact}</div>
                          {j.why && <div style={{ fontSize: '10px', color: '#737373', lineHeight: '1.4', marginTop: '2px' }}>{j.why}</div>}
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>

              {/* Center: SVG */}
              <div style={{ marginTop: '60px' }}>
                <svg
                  ref={svgRef}
                  width={svgSize}
                  height={svgSize}
                  viewBox={`0 0 ${svgSize} ${svgSize}`}
                  style={{ overflow: 'visible', flexShrink: 0 }}
                >
                  {/* Stippling pattern definitions - all same style, different density */}
                  <defs>
                    {/* Dense stippling for big winners */}
                    <pattern id="stippleDense" patternUnits="userSpaceOnUse" width="4" height="4">
                      <rect width="4" height="4" fill="#f5f5f5" />
                      <circle cx="1" cy="1" r="1" fill="#303030" />
                      <circle cx="3" cy="3" r="1" fill="#303030" />
                    </pattern>
                    {/* Medium stippling for winners */}
                    <pattern id="stippleMedium" patternUnits="userSpaceOnUse" width="6" height="6">
                      <rect width="6" height="6" fill="#f5f5f5" />
                      <circle cx="1.5" cy="1.5" r="1" fill="#404040" />
                      <circle cx="4.5" cy="4.5" r="1" fill="#404040" />
                    </pattern>
                    {/* Sparse stippling for neutral */}
                    <pattern id="stippleSparse" patternUnits="userSpaceOnUse" width="8" height="8">
                      <rect width="8" height="8" fill="#f5f5f5" />
                      <circle cx="2" cy="2" r="0.9" fill="#505050" />
                      <circle cx="6" cy="6" r="0.9" fill="#505050" />
                    </pattern>
                    {/* Very sparse stippling for loss */}
                    <pattern id="stippleVerySparse" patternUnits="userSpaceOnUse" width="10" height="10">
                      <rect width="10" height="10" fill="#f8f8f8" />
                      <circle cx="2.5" cy="2.5" r="0.8" fill="#606060" />
                      <circle cx="7.5" cy="7.5" r="0.8" fill="#606060" />
                    </pattern>
                    {/* Minimal stippling for big loss - nearly empty but not white */}
                    <pattern id="stippleMinimal" patternUnits="userSpaceOnUse" width="14" height="14">
                      <rect width="14" height="14" fill="#fafafa" />
                      <circle cx="3.5" cy="3.5" r="0.7" fill="#707070" />
                      <circle cx="10.5" cy="10.5" r="0.7" fill="#707070" />
                    </pattern>
                  </defs>

                  {/* Background */}
                  <rect x="0" y="0" width={svgSize} height={svgSize} fill="#ffffff" />
                  
                  {/* Baseline reference circle - where neutral sits */}
                  <circle
                    cx={centerX}
                    cy={centerY}
                    r={baseRadius * 0.65}
                    fill="none"
                    stroke="#c0c0c0"
                    strokeWidth="1"
                    strokeDasharray="6,4"
                  />

                  {/* Center point */}
                  <circle
                    cx={centerX}
                    cy={centerY}
                    r="5"
                    fill="#171717"
                  />

                  {/* Spokes and stakeholder dots */}
                  {stakeholders.map((stakeholder) => {
                    const impact = currentImpacts[stakeholder.key] || 0;
                    const position = calculatePosition(stakeholder.angle, impact, centerX, centerY, baseRadius);
                    const fillStyle = getFillStyle(impact);
                    const fillUrl = `url(#${fillStyle.patternId})`;
                    
                    // Spoke width - thinner bar
                    const spokeWidth = 7;

                    return (
                      <g key={stakeholder.key}>
                        {/* Spoke outline (black border) */}
                        <line
                          x1={centerX}
                          y1={centerY}
                          x2={position.x}
                          y2={position.y}
                          stroke="#171717"
                          strokeWidth={spokeWidth + 3}
                          strokeLinecap="round"
                        />
                        {/* Spoke fill (stippled interior) */}
                        <line
                          x1={centerX}
                          y1={centerY}
                          x2={position.x}
                          y2={position.y}
                          stroke={fillUrl}
                          strokeWidth={spokeWidth}
                          strokeLinecap="round"
                        />

                        {/* Stakeholder circle */}
                        <circle
                          cx={position.x}
                          cy={position.y}
                          r={circleRadius}
                          fill={fillUrl}
                          stroke="#171717"
                          strokeWidth="2.5"
                        />

                        {/* Icon inside circle */}
                        <g transform={`translate(${position.x - 10}, ${position.y - 10}) scale(0.833)`}>
                          <path
                            d={stakeholder.icon}
                            fill="#171717"
                          />
                        </g>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          ) : (
            // Simple layout without justifications
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <svg
                ref={svgRef}
                width={svgSize}
                height={svgSize}
                viewBox={`0 0 ${svgSize} ${svgSize}`}
                style={{ overflow: 'visible' }}
              >
                {/* Stippling pattern definitions */}
                <defs>
                  <pattern id="stippleDense" patternUnits="userSpaceOnUse" width="4" height="4">
                    <rect width="4" height="4" fill="#f5f5f5" />
                    <circle cx="1" cy="1" r="1" fill="#303030" />
                    <circle cx="3" cy="3" r="1" fill="#303030" />
                  </pattern>
                  <pattern id="stippleMedium" patternUnits="userSpaceOnUse" width="6" height="6">
                    <rect width="6" height="6" fill="#f5f5f5" />
                    <circle cx="1.5" cy="1.5" r="1" fill="#404040" />
                    <circle cx="4.5" cy="4.5" r="1" fill="#404040" />
                  </pattern>
                  <pattern id="stippleSparse" patternUnits="userSpaceOnUse" width="8" height="8">
                    <rect width="8" height="8" fill="#f5f5f5" />
                    <circle cx="2" cy="2" r="0.9" fill="#505050" />
                    <circle cx="6" cy="6" r="0.9" fill="#505050" />
                  </pattern>
                  <pattern id="stippleVerySparse" patternUnits="userSpaceOnUse" width="10" height="10">
                    <rect width="10" height="10" fill="#f8f8f8" />
                    <circle cx="2.5" cy="2.5" r="0.8" fill="#606060" />
                    <circle cx="7.5" cy="7.5" r="0.8" fill="#606060" />
                  </pattern>
                  <pattern id="stippleMinimal" patternUnits="userSpaceOnUse" width="14" height="14">
                    <rect width="14" height="14" fill="#fafafa" />
                    <circle cx="3.5" cy="3.5" r="0.7" fill="#707070" />
                    <circle cx="10.5" cy="10.5" r="0.7" fill="#707070" />
                  </pattern>
                </defs>

                <rect x="0" y="0" width={svgSize} height={svgSize} fill="#ffffff" />
                
                <circle
                  cx={centerX}
                  cy={centerY}
                  r={baseRadius * 0.65}
                  fill="none"
                  stroke="#c0c0c0"
                  strokeWidth="1"
                  strokeDasharray="6,4"
                />

                <circle
                  cx={centerX}
                  cy={centerY}
                  r="5"
                  fill="#171717"
                />

                {stakeholders.map((stakeholder) => {
                  const impact = currentImpacts[stakeholder.key] || 0;
                  const position = calculatePosition(stakeholder.angle, impact, centerX, centerY, baseRadius);
                  const fillStyle = getFillStyle(impact);
                  const fillUrl = `url(#${fillStyle.patternId})`;
                  const spokeWidth = 7;

                  // Calculate label position
                  let textAnchor = 'middle';
                  let labelX = position.x;
                  let labelY = position.y;
                  
                  if (stakeholder.angle === 90) {
                    labelY = position.y - circleRadius - 8;
                  } else if (stakeholder.angle === 18) {
                    labelX = position.x + circleRadius + 8;
                    textAnchor = 'start';
                  } else if (stakeholder.angle === -54) {
                    labelX = position.x + circleRadius + 8;
                    textAnchor = 'start';
                  } else if (stakeholder.angle === -126) {
                    labelX = position.x - circleRadius - 8;
                    textAnchor = 'end';
                  } else if (stakeholder.angle === 162) {
                    labelX = position.x - circleRadius - 8;
                    textAnchor = 'end';
                  }

                  return (
                    <g key={stakeholder.key}>
                      <line
                        x1={centerX}
                        y1={centerY}
                        x2={position.x}
                        y2={position.y}
                        stroke="#171717"
                        strokeWidth={spokeWidth + 3}
                        strokeLinecap="round"
                      />
                      <line
                        x1={centerX}
                        y1={centerY}
                        x2={position.x}
                        y2={position.y}
                        stroke={fillUrl}
                        strokeWidth={spokeWidth}
                        strokeLinecap="round"
                      />

                      <circle
                        cx={position.x}
                        cy={position.y}
                        r={circleRadius}
                        fill={fillUrl}
                        stroke="#171717"
                        strokeWidth="2.5"
                      />

                      <g transform={`translate(${position.x - 10}, ${position.y - 10}) scale(0.833)`}>
                        <path
                          d={stakeholder.icon}
                          fill="#171717"
                        />
                      </g>

                      {showLabels && (
                        <text
                          x={labelX}
                          y={labelY}
                          textAnchor={textAnchor}
                          dominantBaseline="middle"
                          style={{
                            fontSize: '12px',
                            fontWeight: '600',
                            fontFamily: "'IBM Plex Sans', sans-serif",
                            fill: '#171717'
                          }}
                        >
                          {stakeholder.name}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </div>

        {/* Export Buttons */}
        <div style={{
          display: 'flex',
          gap: '12px',
          justifyContent: 'center',
          marginBottom: '32px'
        }}>
          <button
            onClick={exportAsPNG}
            style={{
              padding: '12px 24px',
              fontSize: '14px',
              fontWeight: '600',
              backgroundColor: '#171717',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#404040'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#171717'}
          >
            Export PNG
          </button>
          <button
            onClick={exportAsSVG}
            style={{
              padding: '12px 24px',
              fontSize: '14px',
              fontWeight: '600',
              backgroundColor: '#ffffff',
              color: '#171717',
              border: '2px solid #171717',
              borderRadius: '6px',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
            onMouseOver={(e) => {
              e.target.style.backgroundColor = '#171717';
              e.target.style.color = '#ffffff';
            }}
            onMouseOut={(e) => {
              e.target.style.backgroundColor = '#ffffff';
              e.target.style.color = '#171717';
            }}
          >
            Export SVG (Vector)
          </button>
        </div>

        {/* Legend */}
        <div style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e5e5e5',
          borderRadius: '8px',
          padding: '20px'
        }}>
          <h3 style={{ 
            fontSize: '12px', 
            fontWeight: '600', 
            color: '#525252',
            marginBottom: '16px',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            Reading the Visualization
          </h3>
          
          {/* Two-part legend */}
          <div style={{ 
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '24px'
          }}>
            {/* Left: Length explanation (primary) */}
            <div>
              <div style={{ 
                fontSize: '11px', 
                fontWeight: '600', 
                color: '#171717',
                marginBottom: '12px'
              }}>
                Length = Impact Direction & Magnitude
              </div>
              <div style={{ 
                fontSize: '13px', 
                color: '#525252',
                lineHeight: '1.6'
              }}>
                <p style={{ marginBottom: '10px' }}>
                  The <strong>dashed circle</strong> marks the neutral baseline.
                </p>
                <p style={{ marginBottom: '10px' }}>
                  <strong>Winners</strong> extend outward—the further out, the bigger the win.
                </p>
                <p style={{ marginBottom: '0' }}>
                  <strong>Losers</strong> contract inward—the closer to center, the bigger the loss.
                </p>
              </div>
            </div>
            
            {/* Right: Stippling density gradient */}
            <div>
              <div style={{ 
                fontSize: '11px', 
                fontWeight: '600', 
                color: '#171717',
                marginBottom: '12px'
              }}>
                Fill Density = Win/Lose Indicator
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {[
                  { patternId: 'legendStippleDense', label: 'Big Win', score: '+1.5 to +2', spacing: 4 },
                  { patternId: 'legendStippleMedium', label: 'Win', score: '+0.5 to +1', spacing: 6 },
                  { patternId: 'legendStippleSparse', label: 'Neutral', score: '±0.5', spacing: 8 },
                  { patternId: 'legendStippleVerySparse', label: 'Loss', score: '−0.5 to −1', spacing: 10 },
                  { patternId: 'legendStippleMinimal', label: 'Big Loss', score: '−1.5 to −2', spacing: 14 }
                ].map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <svg width="28" height="28">
                      <defs>
                        <pattern id={item.patternId} patternUnits="userSpaceOnUse" width={item.spacing} height={item.spacing}>
                          <rect width={item.spacing} height={item.spacing} fill={idx >= 3 ? '#f8f8f8' : '#f5f5f5'} />
                          <circle cx={item.spacing * 0.25} cy={item.spacing * 0.25} r={Math.max(0.6, 1 - idx * 0.1)} fill={idx >= 3 ? '#606060' : '#404040'} />
                          <circle cx={item.spacing * 0.75} cy={item.spacing * 0.75} r={Math.max(0.6, 1 - idx * 0.1)} fill={idx >= 3 ? '#606060' : '#404040'} />
                        </pattern>
                      </defs>
                      <circle cx="14" cy="14" r="12" fill={`url(#${item.patternId})`} stroke="#171717" strokeWidth="2" />
                    </svg>
                    <span style={{ fontSize: '12px', fontWeight: '500', color: '#171717' }}>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Stakeholder Scores Table */}
        <div style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e5e5e5',
          borderRadius: '8px',
          padding: '20px',
          marginTop: '24px'
        }}>
          <h3 style={{ 
            fontSize: '12px', 
            fontWeight: '600', 
            color: '#525252',
            marginBottom: '12px',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            Impact Scores by Time Horizon
          </h3>
          <table style={{ 
            width: '100%', 
            borderCollapse: 'collapse',
            fontSize: '13px'
          }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e5e5' }}>
                <th style={{ padding: '8px 12px', textAlign: 'left', fontWeight: '600', color: '#171717' }}>Stakeholder</th>
                {timeHorizons.map(h => (
                  <th key={h.key} style={{ 
                    padding: '8px 12px', 
                    textAlign: 'center', 
                    fontWeight: '600', 
                    color: '#171717',
                    backgroundColor: timeHorizon === h.key ? '#f5f5f5' : 'transparent'
                  }}>
                    {h.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stakeholders.map((stakeholder, idx) => (
                <tr key={stakeholder.key} style={{ 
                  borderBottom: idx < stakeholders.length - 1 ? '1px solid #e5e5e5' : 'none'
                }}>
                  <td style={{ padding: '8px 12px', fontWeight: '500', color: '#171717' }}>
                    {stakeholder.name}
                  </td>
                  {timeHorizons.map(h => {
                    const impact = currentScenario?.impacts[h.key]?.[stakeholder.key] || 0;
                    return (
                      <td key={h.key} style={{ 
                        padding: '8px 12px', 
                        textAlign: 'center',
                        fontFamily: "'IBM Plex Mono', monospace",
                        fontWeight: '500',
                        color: impact > 0 ? '#166534' : impact < 0 ? '#991b1b' : '#525252',
                        backgroundColor: timeHorizon === h.key ? '#f5f5f5' : 'transparent'
                      }}>
                        {impact > 0 ? '+' : ''}{impact.toFixed(1)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <footer style={{ 
          marginTop: '32px',
          textAlign: 'center',
          fontSize: '12px',
          color: '#737373'
        }}>
          <p>Healthcare Five-Way Seesaw · "Health as Other People" Framework</p>
        </footer>
      </div>
    </div>
  );
};

export default PrintReadySeesaw;
