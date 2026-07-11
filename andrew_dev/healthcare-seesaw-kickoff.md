# Healthcare Five-Way Seesaw
## Claude Code Kickoff Document

---

## Project Overview

An interactive visualization tool demonstrating the "Health as Other People" stakeholder framework. The tool shows how healthcare policies create winners and losers across five key stakeholder groups, revealing the political economy of healthcare reform.

**Core Insight**: Healthcare policies don't exist in a vacuum—they create trade-offs between patients, providers, payers, government, and suppliers. This tool makes those trade-offs visible.

**Strategic Purpose**: Thought leadership demonstration, not enterprise analytics. The goal is to spark insight and conversation, not compete with data platforms like IQVIA or McKinsey.

---

## Current Working State (V1)

**Location**: `Interactive_Healthcare_Five-Way_Seesaw_with_AI.tsx` (in project files)

**What Works Today**:
- Pentagon visualization with 5 stakeholder dots
- 7 prebuilt scenarios with impacts and justifications
- 3 timeframes: Immediate, 5-Year, 10-Year
- AI scenario generation via Claude API
- Impact scores (-2 to +2) with color coding
- Mobile-responsive layout

**Prebuilt Scenarios**:
1. Current State Status Quo
2. Medicare for All
3. Mandatory Price Transparency
4. AI-Powered Diagnosis Systems
5. Hospital Mega-Mergers
6. Universal Telehealth Coverage
7. Prescription Drug Price Controls

**Tech Stack**:
- React with useState/useCallback
- Tailwind CSS
- Lucide React icons
- Claude API (claude-sonnet-4-20250514)
- No backend—all client-side

---

## V2 MVP Scope

Based on beta feedback and strategic decisions, V2 focuses on **depth over breadth**:

### ✅ IN SCOPE for MVP

#### 1. Sub-Stakeholder Drill-Down
**Purpose**: Reveal variance WITHIN stakeholder groups (the hidden dynamics).

Each main stakeholder breaks into 5 sub-stakeholders:

**Patients**:
- Commercially Insured
- Medicare Beneficiaries
- Medicaid Recipients
- Uninsured/Underinsured
- Patient Advocacy Organizations

**Providers**:
- Hospital Systems
- Independent Physician Groups
- Behavioral Health
- Post-Acute & Long-Term Care
- Ambulatory Specialty Services

**Payers**:
- Insurance Carriers
- Employers (self-insured)
- PBMs
- Government Programs
- Insurance Brokers

**Government**:
- Healthcare Program Administration
- Regulatory Oversight
- Public Health Agencies
- Healthcare Policy & Legislation
- State & Local Government

**Suppliers**:
- Pharmaceutical Companies
- Medical Device Manufacturers
- Health IT
- Digital Health/Startups
- Healthcare Industry Services

**UX Flow**:
1. Click main stakeholder dot → zoom into sub-stakeholder view
2. New pentagon with 5 smaller dots
3. Breadcrumb navigation: "Main View > Payers"
4. Back button to return

#### 2. Power as Visual Weight
**Purpose**: Show who DOMINATES the healthcare system at a glance.

**Concept**: Dot SIZE reflects stakeholder power. No sliders. No adjustment. Just visual reality.

**Baseline Power Ratings (Status Quo 2025)**:
```
Patients:    2/10 (tiny dot)    - Fragmented, weak advocacy
Providers:   9/10 (huge dot)    - AHA, AMA, consolidated systems
Payers:      8/10 (large dot)   - UHG, Anthem, AHIP lobbying
Government:  6/10 (medium dot)  - Powerful but constrained
Suppliers:   7/10 (large dot)   - PhRMA, device manufacturers
```

**Visual Design**:
- Dot radius scales with power (e.g., power × 3 + 10 = radius in pixels)
- Power is PRESET per scenario (not user-adjustable in MVP)
- Some scenarios shift power (e.g., M4A reduces Payers power)

**Key Insight Display**:
When there's a gap between "theoretical" and "actual" impact, show why:
- "Hospitals have strong lobbying power (9/10) which softens negative impacts"
- "Patients lack organized advocacy (2/10) so benefits don't fully materialize"

#### 3. Improved AI Scenario Generation
**Purpose**: Better outputs through structured inputs.

Replace simple text box with light questionnaire:
```
Scenario name: [_______________]
Brief description: [_______________]
Policy type: ○ Regulatory ○ Payment ○ Coverage ○ Market ○ Technology
Primary driver: ○ Federal ○ State ○ Market ○ Technology
```

Keep it simple—just enough context to generate better analysis.

#### 4. Language Cleanup
**Purpose**: Address beta feedback about "winning" terminology.

Replace:
- "Big Win" → "Strong Benefit"
- "Win" → "Benefit"
- "Loss" → "Burden"
- "Big Loss" → "Heavy Burden"

For Government specifically, clarify that impact = "Policy goals achieved" not "Government gains power."

### ❌ OUT OF SCOPE for MVP

- Min/max range visualization (wedges)
- Historical validation tracking
- User accounts and authentication
- Shareable URLs (defer to post-MVP)
- Multi-LLM orchestration
- Backend/database
- Power adjustment sliders (too confusing)
- 4-dimensional power (simplify to single power score)

---

## Data Structure

### Scenario Data (V2)
```javascript
const scenario = {
  id: 'price_transparency',
  name: 'Mandatory Price Transparency',
  description: 'Hospitals must publish standardized pricing for all services',
  
  // Main stakeholder impacts
  impacts: {
    immediate: { patients: 0.5, providers: -1, payers: 0, government: 1, suppliers: 0 },
    fiveYear: { patients: 1, providers: -0.5, payers: 0.5, government: 0.5, suppliers: 0.5 },
    tenYear: { patients: 1.5, providers: 0, payers: 1, government: 0, suppliers: 1 }
  },
  
  justifications: {
    immediate: {
      patients: "Can comparison shop, though info is complex to interpret",
      providers: "Administrative burden and competitive pressure on margins",
      payers: "Wait-and-see on negotiation leverage",
      government: "Policy win with minimal direct cost",
      suppliers: "Neutral - transparency focused on provider services"
    },
    fiveYear: { /* ... */ },
    tenYear: { /* ... */ }
  },
  
  // Power profile for this scenario
  power: {
    patients: 2,
    providers: 8,    // Slightly reduced from baseline due to transparency
    payers: 8,
    government: 7,   // Increased - successful policy implementation
    suppliers: 7
  },
  
  // Sub-stakeholder data
  subStakeholders: {
    patients: {
      impacts: {
        immediate: { commercial: 0.5, medicare: 0, medicaid: -0.5, uninsured: 2, advocacy: 1.5 },
        fiveYear: { commercial: 1, medicare: 1, medicaid: 0.5, uninsured: 2, advocacy: 1.5 },
        tenYear: { commercial: 1.5, medicare: 1.5, medicaid: 1.5, uninsured: 1.5, advocacy: 1 }
      },
      justifications: {
        immediate: {
          commercial: "High-deductible plans benefit most from price shopping",
          medicare: "Traditional Medicare has fixed rates - limited impact",
          medicaid: "Restricted networks limit ability to shop",
          uninsured: "Biggest winners - can finally compare and negotiate",
          advocacy: "Major policy victory for transparency advocates"
        },
        fiveYear: { /* ... */ },
        tenYear: { /* ... */ }
      }
    },
    providers: { /* ... */ },
    payers: { /* ... */ },
    government: { /* ... */ },
    suppliers: { /* ... */ }
  }
};
```

### Stakeholder Configuration
```javascript
const stakeholders = [
  { 
    id: 'patients', 
    name: 'Patients', 
    icon: Users, 
    angle: 90,
    description: 'The people healthcare is supposed to serve',
    subStakeholders: [
      { id: 'commercial', name: 'Commercially Insured', shortName: 'Commercial' },
      { id: 'medicare', name: 'Medicare Beneficiaries', shortName: 'Medicare' },
      { id: 'medicaid', name: 'Medicaid Recipients', shortName: 'Medicaid' },
      { id: 'uninsured', name: 'Uninsured/Underinsured', shortName: 'Uninsured' },
      { id: 'advocacy', name: 'Patient Advocacy Orgs', shortName: 'Advocacy' }
    ]
  },
  // ... providers, payers, government, suppliers
];
```

---

## Implementation Plan

### Phase 1: Core V2 (Weeks 1-2)
**Goal**: Working drill-down + power visualization

1. **State Management**
   - Add `viewMode`: 'main' | stakeholder ID
   - Add `selectedStakeholder` for drill-down context
   - Keep existing scenario/timeframe state

2. **Sub-Stakeholder Navigation**
   - Click handler on main stakeholder dots
   - Breadcrumb component
   - Back button
   - Smooth transition animation (500ms)

3. **Power Visualization**
   - Scale dot radius by power score
   - Update position calculation for variable-sized dots
   - Keep color = impact direction

4. **Data Migration**
   - Add sub-stakeholder data to 2-3 scenarios first
   - Add power profiles to all scenarios

### Phase 2: Polish (Weeks 3-4)
**Goal**: Production-ready release

1. **AI Enhancement**
   - Add structured input fields
   - Update Claude prompt to include sub-stakeholders
   - Generate power profiles from AI

2. **Language Cleanup**
   - "Benefit/Burden" terminology
   - Government stakeholder clarification
   - Improved tooltips and descriptions

3. **Visual Polish**
   - Transitions and animations
   - Mobile responsiveness check
   - Loading states

4. **Content Completion**
   - Sub-stakeholder data for all 7 scenarios
   - Power profiles validated
   - Justifications reviewed

### Phase 3: Distribution (Week 5+)
**Goal**: Shareable and trackable

1. **Shareable URLs** (post-MVP priority)
   - Encode scenario + timeframe in URL params
   - No user accounts needed
   - Copy link button

2. **Export Options**
   - PNG screenshot
   - JSON data export

3. **Analytics**
   - Track scenario views
   - Track drill-down usage
   - Measure AI generation

---

## Enhancement Roadmap (Future)

### V2.5: Advanced Power
- Toggle between "theoretical" and "actual" impacts
- Show power gap explanation
- Ghost dots showing what WOULD happen without power dynamics

### V3: Historical Validation
- Track past predictions vs. actual outcomes
- Show accuracy scores
- Build credibility through validation

### V3.5: Interactive Simulation
- "What if patients had more power?" slider
- Real-time impact recalculation
- Coalition-building visualization

### V4: Platform Expansion
- User accounts for saving scenarios
- Scenario comparison view
- Embeddable widget
- API for third-party integration

---

## Key Design Principles

1. **Visual First**: If it can't be understood at a glance, it's too complex
2. **Insight Over Data**: The tool reveals DYNAMICS, not just facts
3. **Progressive Depth**: Start simple, drill down for nuance
4. **No Hidden Complexity**: Power is visible, not adjustable
5. **Educational**: Help users understand healthcare politics

---

## Success Criteria

**V2 MVP Launch**:
- [ ] All 5 stakeholders have drill-down with 5 sub-stakeholders each
- [ ] Power shown visually via dot size
- [ ] AI generates sub-stakeholder analysis
- [ ] Language uses "benefit/burden" not "win/lose"
- [ ] Mobile-responsive
- [ ] No bugs on scenario switching

**User Engagement Targets**:
- 40%+ users click into at least one drill-down
- Average session duration > 3 minutes
- AI scenario generation completion rate > 60%

---

## Files Reference

**Active/Current**:
- `Interactive_Healthcare_Five-Way_Seesaw_with_AI.tsx` - Working V1 code
- `Healthcare_Five-Way_Seesaw_V2_PRD.txt` - Full V2 specifications
- `Sub-Stakeholder_Drill-Down_Enhancement_Prompt.md` - Drill-down details
- `Power Dynamics` - Power visualization concept

**Long-term Vision** (don't build yet):
- `healthcare_ecosystem_platform_prd.md` - Full platform vision

**Can Delete**:
- `Healthcare_Five-Way_Seesaw.tsx` - Original V1, superseded
- Any `Untitled.txt` fragments

---

## Getting Started in Claude Code

### 1. Setup
```bash
# Create new React project (or use existing Replit)
npx create-react-app healthcare-seesaw --template typescript
cd healthcare-seesaw
npm install lucide-react
```

### 2. Copy Baseline
Start with the working `Interactive_Healthcare_Five-Way_Seesaw_with_AI.tsx` as your foundation.

### 3. First Implementation Task
Add state for drill-down navigation:
```javascript
const [viewMode, setViewMode] = useState('main'); // 'main' or stakeholder ID
const [selectedStakeholder, setSelectedStakeholder] = useState(null);
```

### 4. Development Flow
1. Get drill-down working with mock data
2. Add power-based dot sizing
3. Populate real sub-stakeholder data
4. Enhance AI generation
5. Polish and test

---

## Questions to Resolve

1. **Should power ever change between timeframes?** 
   - Current plan: No, keep constant per scenario
   - Alternative: Power shifts over time (more complex)

2. **How to handle Government "impact" vs "goal achievement"?**
   - Option A: Reframe all Government impacts as policy success
   - Option B: Add tooltip explaining context

3. **AI generation token limit for sub-stakeholders?**
   - Full generation: ~3000 tokens
   - Consider caching or progressive loading

---

*Last Updated: January 2025*
*For: Claude Code Development Kickoff*
