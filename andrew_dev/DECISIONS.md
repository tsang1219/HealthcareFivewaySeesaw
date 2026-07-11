# Decisions Log

**Status:** Living document. Records key design and product decisions with reasoning so they don't get re-litigated.

---

## Decision 1: Power Is an Output, Not an Input

**Decision:** The tool reveals power dynamics as part of the analysis. Users do not adjust power levels via sliders or inputs.

**Reasoning:**
- Power sliders let users play pretend. "What if patients had power 8?" is meaningless because there's no mechanism to get there.
- The tool's value is showing the GAP between what a policy is designed to do and what actually happens given power dynamics. If users set power levels, they bypass the insight.
- The interesting question isn't "what if patients had more power?" — it's "patients DON'T have power, and here's what that means for this policy."
- Power levels are inferred by the framework from the scenario itself (what kind of policy, who's pushing, through what mechanism).

**What this replaces:** Earlier versions had interactive power sliders and a manual power adjustment system with zero-sum rebalancing. That system was technically interesting but conceptually wrong — it treated power as exogenous when it's endogenous to the policy dynamics.

**Implication:** The existing power slider UI and `applyPowerRebalancing()` logic in the codebase will need to be rethought or removed.

---

## Decision 2: Three Properties, Not Six (or Seven)

**Decision:** The physics framework uses three properties: Mass, Torque, Momentum.

**Reasoning:**
- The original framework had six: Mass, Torque, Displacement, Momentum, Drag, Joints. Seven questions is way too many for a mental model people should be able to carry in their heads.
- Porter's has five and people struggle to remember all of them. Three is the right number.
- The other properties aren't lost — they're embedded:
  - **Displacement** is the output of mass meeting force (not a separate property)
  - **Drag** is part of what makes mass heavy and what sustains momentum
  - **Joints** are part of how torque works (rigid vs. loose connections)
- Three maps to a natural narrative arc: Who's positioned where (Mass) → Who pushes and through what (Torque) → What happens over time (Momentum)

**What this replaces:** The `seesaw_physics_framework.md` document which defines all six properties. That document remains valuable as the deeper analytical reference, but the user-facing framework is three properties.

---

## Decision 3: The Five Seats Are Structural Functions, Not Just Stakeholder Labels

**Decision:** Each seat represents a fundamental function in the healthcare system: Consumption (patients), Production (providers), Financing (payers), Innovation (suppliers), Regulation (government).

**Reasoning:**
- Framing seats as functions rather than stakeholders makes the framework portable — any healthcare system has these five functions regardless of who fills them.
- It explains WHY these five and not some other grouping — they're the structural roles any healthcare system requires.
- It gives each seat an inherent "what they optimize for" that drives predictable behavior.
- It makes the framework feel like a discovery ("these are the five functions") rather than an arbitrary choice ("I picked five stakeholders").

**What this means:** The AI analysis should reference the functional role, not just the label. "Providers, who control the production of care..." not just "Providers..."

---

## Decision 4: Text-First Output with Supporting Visual

**Decision:** The primary output of the tool is a structured physics reading (text). The visualization supports and illustrates the reading, not the other way around.

**Reasoning:**
- The current starburst chart forces everything into a single numeric score (-10 to +10), which kills the abstraction. A score of -3 doesn't tell you anything about WHY or through what mechanism.
- The physics vocabulary is inherently textual — mass, torque, momentum are concepts that need explanation, not just numbers.
- A structured text output can convey: the type of force, the mechanism of transmission, who's heavy/light, what sustains the movement, and the uncomfortable insight. A chart can only show magnitude and direction.
- The visual still matters — it's the hook, the thing people gravitate toward, the thing that makes the framework tangible. But it illustrates the reading rather than replacing it.

**What this means for the current app:** The starburst/spoke visualization doesn't disappear, but it becomes secondary to the physics reading. The visual should reflect the framework (seat sizes = mass, connection lines = joint rigidity, motion indicators = momentum) rather than just encoding impact scores as spoke lengths.

---

## Decision 5: AI Applies a Framework, Not Open-Ended Opinion

**Decision:** The AI's job is to apply the seesaw physics framework to a specific scenario, not to generate freeform analysis.

**Reasoning:**
- Without a framework, the AI produces analysis that's plausible but inconsistent. Two similar scenarios might get completely different analytical approaches.
- "AI says patients lose" is hand-wavy. "The framework identifies patients as the lightest seat with loose connections to every other seat, so the displacement reaches them last and weakest" is principled.
- Encoding the mass rules (what makes each seat heavier/lighter) into the prompt gives the AI specific, falsifiable reasoning to apply. Users can disagree with a specific claim ("actually, patient advocacy is stronger than you think in this context") rather than just rejecting an opaque score.
- Consistency is what makes it a framework rather than a novelty. Same type of scenario should produce same type of analysis.

**What this means:** The AI prompts in `routes.ts` need to be substantially rewritten around the three properties and mass rules rather than the current impact scoring rubric.

---

## Decision 6: The Tool Is for Understanding, Not Decision-Making

**Decision:** The primary audience is people who want to understand healthcare dynamics, not people who need to make specific decisions.

**Reasoning:**
- "Understanders" (researchers, journalists, students, curious professionals) want clarity, insight, and the "aha" moment of seeing hidden dynamics.
- "Makers" (policy staff, executives, lobbyists) need actionable outputs — coalition maps, opposition analysis, implementation risk — which requires a much more complex and validated tool.
- People who have responded positively to the tool are responding to the UNDERSTANDING value: "I can finally see all five stakeholders and the trade-offs at once."
- Building for understanding first creates the analytical credibility needed to eventually serve makers.

**What this means:** Optimize for insight clarity and framework teaching, not for precision or actionability. It's okay to be directionally right rather than precisely quantified.

---

## Decision 7: Keep Inputs Minimal

**Decision:** User input should be as simple as possible — primarily free-text scenario description with minimal structured fields.

**Reasoning:**
- The thing that made the original tool popular was "punch in a scenario and see the five bars move." That simplicity is a feature.
- Adding structured inputs (policy type dropdowns, stakeholder weighting, power sliders, multiple metrics) increases the barrier to use and makes it feel like work.
- The AI can infer classification from free text. If the user types "Medicare negotiates drug prices," the system can determine this is a price regulation policy with government as the primary force. The user doesn't need to tell it.
- Where classification matters, show it AFTER inference so the user can correct it, rather than making them specify it upfront.

**What this means:** The input form stays simple. Classification and framework application happen behind the scenes. The structured output (physics reading) is where the complexity lives, not the input.

---

## Decision 8: Three Timeframes Remain Core

**Decision:** Keep the immediate / 5-year / 10-year timeframe structure.

**Reasoning:**
- Timeframes map directly to the three properties: Immediate = mass + torque (who gets pushed now). 5-year = momentum (what keeps moving). 10-year = new equilibrium (where does it settle).
- The time dimension is one of the tool's killer features — users consistently find the unfolding of a scenario over time to be the most interesting and surprising part.
- Three timeframes is manageable. Adding more (the print version had 15-year) dilutes without adding insight.

**What this means:** Timeframes should be explicitly connected to the physics properties in the output. "Immediate" isn't just "short-term effects" — it's "direct displacement based on mass and torque." "10-year" isn't just "long-term effects" — it's "where momentum and drag settle the system."

---

*This document records decisions. For the framework itself, see FRAMEWORK.md. For open questions, see OPEN_QUESTIONS.md.*
