# Chapter Visuals — Copy Template

Instructions for the writing agent: Fill in every field marked `[WRITE]`. Keep the tone consistent with the essay (first-person reflective, no jargon, Tufte-meets-NYT sensibility). Captions should read like explanatory journalism — one to two sentences that tell the reader what to see and why it matters. Sublabels are terse parentheticals (3–6 words). Spoke/arrow labels are even shorter (2–4 words max).

Source essay: `/Users/all/claude_writing/projects/money_remaking_medicine/drafts/option_c_draft.md`

---

## Figure 1 — The Simple Seesaw

**Layout**: Two-seat seesaw (bilateral)
**Essay section**: "The Nurse" / opening — the bilateral mental model before complexity

| Field | Current | Rewrite |
|-------|---------|---------|
| **Title** | The Simple Seesaw | The simple seesaw |
| **Subtitle** | Provider–Payer Relationship | how most people think about healthcare |
| **Caption** | Figure 1. The original mental model: providers deliver care, payers reimburse it. Before the seesaw gets complicated, the bilateral negotiation is the only game in town. | Figure 1. The version of healthcare most people carry around in their heads — two sides, someone's winning and someone's losing, and if you could just get the balance right between them, everything would work. |

**Stakeholder sublabels** (shown beneath each node):

| Stakeholder | Current | Rewrite |
|-------------|---------|---------|
| Providers | Hospitals, doctors | Hospitals, doctors, clinics |
| Payers | Insurers | Insurance companies |

**Force arrows / spoke labels**: None (no forces in this scene)

**Annotations**: None

---

## Figure 2 — Five Seats Added

**Layout**: Pentagon (five nodes, all level)
**Essay section**: "The Strange Seesaw" — expanding from two seats to five

| Field | Current | Rewrite |
|-------|---------|---------|
| **Title** | Five Seats Added | Five seats |
| **Subtitle** | The Strange Geometry | everyone at an angle to everyone else |
| **Caption** | Figure 2. Five stakeholders share a single fulcrum, each at an angle to the others. Unlike the bilateral seesaw, pushing one seat down here lifts seats you weren't even watching. | Figure 2. Five stakeholders arranged around a single fulcrum, each at an angle to the others. No seat sits directly opposite another, which means pushing down on yours moves seats you weren't even looking at. |

**Stakeholder sublabels**:

| Stakeholder | Current | Rewrite |
|-------------|---------|---------|
| Patients | Receives care | The people receiving care |
| Providers | Hospitals & doctors | Hospitals, doctors, clinics |
| Payers | Insurance companies | Insurance companies |
| Government | Policy & regulation | Federal and state regulators |
| Suppliers | Pharma & health IT | Pharma, devices, health IT |

**Force arrows / spoke labels**: None (no forces yet)

**Annotations**: None

---

## Figure 3 — Government Pushes

**Layout**: Pentagon (first movement)
**Essay section**: "The Push" / "The $27 Billion Push" — HITECH Act, 2009

| Field | Current | Rewrite |
|-------|---------|---------|
| **Title** | Government Pushes | The push |
| **Subtitle** | The Seesaw Moves (2009) | Congress pushes, and the seesaw moves for the first time |
| **Caption** | Figure 3. The HITECH Act's $27 billion mandate pushes the government seat down, forcing providers to absorb implementation costs while suppliers capture the spending. The first movement on the seesaw. | Figure 3. In 2009, Congress pushes the government seat down with $27 billion in HITECH spending and a Medicare penalty for anyone who doesn't comply, and for the first time on this diagram, the seesaw moves — providers absorb the implementation weight, suppliers start capturing the spending, and the other seats haven't reacted yet. |

**Stakeholder sublabels**:

| Stakeholder | Current | Rewrite |
|-------------|---------|---------|
| Patients | Not yet affected | Not yet directly affected |
| Providers | Bears implementation costs | Years of implementation costs |
| Payers | Watching from sidelines | Watching, not yet involved |
| Government | Medicare penalties force adoption | $27B mandate + Medicare penalties |
| Suppliers | Captures the $27B spending | Vendor contracts begin flowing |

**Spoke force labels** (arrows along spokes showing direction of force):

| ID | Stakeholder | Direction | Current Label | Rewrite |
|----|-------------|-----------|---------------|---------|
| gov-push | Government | outward | $27B HITECH mandate | $27B mandate |
| providers-sink | Providers | inward | Implementation burden | Implementation costs |
| suppliers-rise | Suppliers | outward | Vendor revenue | Vendor revenue |

**Annotations**: None

---

## Figure 4 — The Cascade Unfolds

**Layout**: Pentagon (multiple movements)
**Essay section**: "The Cascade" — one push produces five movements

| Field | Current | Rewrite |
|-------|---------|---------|
| **Title** | The Cascade Unfolds | The cascade |
| **Subtitle** | HITECH Effects Multiply | one push produces five movements |
| **Caption** | Figure 4. One push produces five movements. Providers sink under compliance costs and small-practice closures, suppliers rise on $50 billion in implementation fees, and payers pivot to exploit the structured data that mandatory EHRs now produce. | Figure 4. The $27 billion push didn't just move the seats it was aimed at — small practices that couldn't absorb the cost became acquisition targets, the vendor market consolidated around two dominant players who captured over 79% of hospital EHRs, and payers discovered that all this newly structured data gave them a searchable record of every diagnosis, procedure, and outcome, which they used to expand claims scrutiny into territory that a phone call used to handle. |

**Stakeholder sublabels**:

| Stakeholder | Current | Rewrite |
|-------------|---------|---------|
| Patients | Still unaffected directly | Same forms, now digital |
| Providers | Small practices acquired | Small practices acquired |
| Payers | Structured data enables scrutiny | New leverage from structured data |
| Government | Mandate spent, watching results | Mandate delivered, consequences arriving |
| Suppliers | $50B+ fees, vendor lock-in | Epic and Cerner, 79% market |

**Spoke force labels**:

| ID | Stakeholder | Direction | Current Label | Rewrite |
|----|-------------|-----------|---------------|---------|
| providers-burden | Providers | inward | Compliance burden | Compliance costs |
| suppliers-fees | Suppliers | outward | $50B implementation fees | $50B in fees |
| suppliers-lockin | Suppliers | outward | Vendor lock-in | Vendor lock-in |
| payers-data | Payers | outward | Structured data → scrutiny | Claims scrutiny |

**Annotations**: None

---

## Figure 5 — The Settled State

**Layout**: Pentagon with movement trails (showing travel from previous positions)
**Essay section**: "Where It Lands" — 15 years later, 2024 equilibrium

| Field | Current | Rewrite |
|-------|---------|---------|
| **Title** | The Settled State | Where it lands |
| **Subtitle** | All Weight in Place (2024) | fifteen years later, every seat has repositioned |
| **Caption** | Figure 5. Fifteen years after the push, every seat has repositioned. Movement trails show where each stakeholder traveled; the resting state shows where the weight landed. | Figure 5. Fifteen years after the push, the trails show where each stakeholder traveled from their starting point and the resting state shows where the weight actually landed — patients still filling out the same forms at every new doctor, providers running on systems they learned to work around rather than work with, suppliers sitting on a $50 billion market they built from a government mandate, and a government now passing new laws to pry open the walled gardens its own policy created. |

**Stakeholder sublabels**:

| Stakeholder | Current | Rewrite |
|-------------|---------|---------|
| Patients | Same forms, new portals | Same forms, different screens |
| Providers | EHRs: essential but burdensome | Systems they work around |
| Payers | Data-driven advantage | Data-driven claims leverage |
| Government | Unintended consequences | Regulating what it created |
| Suppliers | Positioning for AI | $50B market, positioning for AI |

**Spoke force labels**: None (settled state — forces are historical)

**Annotations**: None

**Movement trails**: Faded arcs showing where Providers, Suppliers, and Payers traveled from their Figure 4 positions to their current resting state.

---

## Figure 6 — Continued Effects

**Layout**: Pentagon (second-order effects layer)
**Essay section**: "Off-Balance" — prior auth expansion, consolidation wave

| Field | Current | Rewrite |
|-------|---------|---------|
| **Title** | Continued Effects | Downstream effects |
| **Subtitle** | Prior Auth & Consolidation | the settled seesaw keeps producing consequences |
| **Caption** | Figure 6. The settled seesaw keeps producing secondary movements. Prior authorization expands from edge cases to routine care, and consolidation absorbs independent practices — effects that trace directly to the infrastructure HITECH built. | Figure 6. Even after the seesaw settles, the infrastructure keeps producing secondary effects that reshape the daily experience of American healthcare — prior authorization expanding from edge cases to routine care until a third of medical practices employ staff whose only job is working the approval queue, and independent physicians disappearing into health systems one quiet acquisition at a time until UnitedHealth's Optum employs more doctors than any hospital system in the country. |

**Stakeholder sublabels**:

| Stakeholder | Current | Rewrite |
|-------------|---------|---------|
| Patients | Waits for approval | Waiting weeks for approved care |
| Providers | 2 days/week on prior auth | Two days a week on approvals |
| Payers | Utilization mgmt scales | Prior auth as the brake pedal |
| Government | Watching from sidelines | Watching consolidation accelerate |
| Suppliers | UHG/Optum: largest employer of doctors | Optum: largest US doctor employer |

**Spoke force labels** (dashed — second-order effects):

| ID | Stakeholder | Direction | Current Label | Rewrite |
|----|-------------|-----------|---------------|---------|
| prior-auth | Payers | outward | Prior auth expands | Prior auth expands |
| providers-squeezed | Providers | inward | Consolidation pressure | Consolidation pressure |
| patients-wait | Patients | inward | Waits for approval | Approval delays |

**Annotations**: None

---

## Figure 7 — AI Forces Projected

**Layout**: Pentagon (projected/dashed forces layer)
**Essay section**: "New Weight on the Seesaw" — AI arrives on a deformed board

| Field | Current | Rewrite |
|-------|---------|---------|
| **Title** | AI Forces Projected | New weight |
| **Subtitle** | New Layer on a Deformed Seesaw | AI forces arrive on a seesaw already deformed |
| **Caption** | Figure 7. AI forces arrive on a seesaw already deformed by HITECH. Suppliers capture the AI layer the way they captured the EHR layer, payers deploy algorithmic denials, and patients, for the first time, may be accumulating weight independently. | Figure 7. AI forces arrive on a board that's already tilted from fifteen years of HITECH effects — suppliers building proprietary tools on top of the data infrastructure they already control, payers deploying algorithms that process claim denials in 1.2 seconds per case, and for the first time in this diagram, the patient seat accumulating weight on its own, not because a policy enabled it but because patients got tired of waiting and found the tools themselves. |

**Stakeholder sublabels**:

| Stakeholder | Current | Rewrite |
|-------------|---------|---------|
| Patients | Data access emerging, but who controls it? | Finding tools on their own |
| Providers | AI scribes save 16k hrs, new dependencies | AI scribes, 16K hours saved |
| Payers | $13B Change Healthcare: algorithmic claims | Algorithmic denials at scale |
| Government | Regulating AI they don't fully understand | Not yet regulating AI |
| Suppliers | $5.6B VC; EHR platforms become AI launchpads | EHR platforms become AI platforms |

**Spoke force labels** (projected — AI layer):

| ID | Stakeholder | Direction | Current Label | Rewrite |
|----|-------------|-----------|---------------|---------|
| payers-ai | Payers | outward | Automated denials (Optum) | Algorithmic denials |
| suppliers-ai | Suppliers | outward | EHR-to-AI pipeline | Platform lock-in |
| providers-ai | Providers | outward | AI scribes (16k hrs saved) | AI scribes |
| patients-data | Patients | outward | Patient data access | Self-service tools |

**Annotations** (floating callout text with leader lines):

| ID | Current Text | Connects To | Rewrite |
|----|-------------|-------------|---------|
| chc | $13B Change Healthcare acquisition | Payers | $13B Change Healthcare acquisition |
| vc | $5.6B in healthcare AI | Suppliers | $5.3B Abridge valuation |

**Uncertainties**: Question mark over Patients node

---

## Figure 8 — The AI Arms Race

**Layout**: Zoomed pair (Payers vs Providers only, bilateral)
**Essay section**: "The Uncertain Seesaw" — AI escalation on both sides

| Field | Current | Rewrite |
|-------|---------|---------|
| **Title** | The AI Arms Race | The arms race |
| **Subtitle** | Neither Side Has Tipped — Yet | the one place the seesaw hasn't tipped |
| **Caption** | Figure 8. Both sides deploy AI toward opposite ends — scribes lightening the clinical burden, algorithms expanding claims scrutiny. Neither side has gained a decisive advantage yet. | Figure 8. Both sides deploying the same technology toward opposite ends — AI scribes lightening the clinical burden that prior auth created on one side, automated denial engines expanding the administrative scrutiny that structured data enabled on the other — and the direction genuinely depends on which applications mature faster and which institutions adopt them first. |

**Stakeholder sublabels**:

| Stakeholder | Current | Rewrite |
|-------------|---------|---------|
| Payers | Automated denials, algorithmic review | Automated denials, 1.2 sec/case |
| Providers | AI scribes, clinical efficiency | AI scribes, time returned |

**Force arrows** (between the two nodes):

| ID | From | To | Current Label | Rewrite |
|----|------|----|---------------|---------|
| pp | Payers | Providers | Automated denials | Automated scrutiny |
| prp | Providers | Payers | AI scribes | Clinical efficiency |

**Uncertainties**: Dashed outlines around both nodes (uncertainty markers)

**Annotations**: None

---

## Writing Guidelines

- **Captions**: 1–2 sentences. Start with "Figure N." Tell the reader what they're seeing and why it matters in the essay's argument. Write in the voice of the essay — first-person where natural, explanatory journalism otherwise.
- **Titles**: 2–4 words. The structural "what" of the scene.
- **Subtitles**: 3–6 words. The contextual "when" or "why" — what makes this scene distinct from the previous one. Sentence case, not title case.
- **Sublabels**: 3–6 words max. Terse parentheticals. These sit beneath the stakeholder name on the diagram. They should give the reader one concrete detail, not a summary.
- **Spoke/arrow labels**: 2–4 words. These label force arrows on the diagram. Extremely concise — noun phrases, not sentences.
- **Annotations**: Short callout text (under 8 words) that floats near a node with a leader line. Provides a specific data point or name.

### Tone reference
The essay's voice is reflective and precise — "I winced when the nurse said that" not "Healthcare faces challenges." The captions should match: grounded, specific, never abstract. Prefer concrete details ("$27 billion") over vague claims ("significant investment").
