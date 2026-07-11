# Open Questions

**Status:** Living document. Things we haven't resolved yet. Move items to DECISIONS.md when they're settled.

---

## Framework Questions

### Should "Labor" be a sixth seat?
"Providers" currently conflates two things: the organizations that deliver care (hospitals, health systems) and the workforce that does the work (physicians, nurses, techs). These often have opposing interests — hospital consolidation benefits the organization but harms the individual worker (loss of autonomy, burnout, wage compression).

Options:
- **Keep five seats.** Labor is a known limitation, acknowledged but not modeled. Keeps the framework clean.
- **Split providers into "Health Systems" and "Workforce."** More accurate but six seats may be too many for the mental model.
- **Make labor a sub-seat.** Only surfaces when the scenario specifically involves workforce dynamics.

Current lean: Keep five. Acknowledge the limitation. Revisit if users consistently ask about it.

### How literal should the physics metaphor be?
The physics vocabulary (mass, torque, momentum) is accessible and analytically useful. But there's a spectrum:
- **Light touch:** Use the words as organizing concepts. "Patients are light on the seesaw" is a metaphor.
- **Medium:** Map properties to specific, observable indicators. "Mass = market concentration + switching costs + lobbying spend." Still metaphorical but grounded.
- **Heavy:** Build quantitative models with actual formulas. Force = mass × acceleration, torque = force × lever arm, etc.

Current lean: Medium. The words should mean something specific and consistent, but we don't need differential equations. The framework should be rigorous enough that two people analyzing the same scenario would reach similar conclusions, but not so formalized that it becomes a black box.

### Are the mass rules complete?
FRAMEWORK.md lists what makes each seat heavier/lighter. Are there important patterns missing? Specifically:
- Are there cross-seat dynamics missing? (When one seat gets heavier, does it automatically make another lighter?)
- Are there industry-specific dynamics that don't fit the general rules?
- Should there be rules about coalition formation (when do seats align)?

This needs stress-testing against real scenarios. Run 10-15 diverse healthcare scenarios through the framework and see where the rules produce wrong or incomplete analyses.

### How does the framework handle scenarios that aren't "policy"?
The tool is described as a policy analysis tool, but the vision says "forces in healthcare" more broadly. What about:
- Market shifts (Amazon entering healthcare, retail clinics)
- Technology changes (AI diagnostics, genomic medicine)
- Demographic shifts (aging population, workforce shortages)
- Black swan events (pandemic, breakthrough cure)

The framework should handle these. The three properties (mass, torque, momentum) are general enough. But the AI prompt and classification system needs to account for non-policy forces.

---

## Product / UX Questions

### What happens to the existing codebase?
The current app (`home.tsx` at 2,000+ lines, Express backend, SQLite, Drizzle ORM) was built for a different vision — interactive power sliders, sub-stakeholder drill-downs, numeric impact scores. Many of the decisions above (power as output, text-first, framework-driven analysis) conflict with the existing architecture.

Options:
- **Retrofit:** Modify the existing app to implement the new vision. Pros: existing infrastructure. Cons: fighting the old architecture at every turn.
- **Rebuild from the simpler artifact:** Start from the original MVP component (`healthcare-seesaw (2).tsx`, ~640 lines) and build the new vision fresh. Pros: clean start aligned with new direction. Cons: lose some backend work.
- **Hybrid:** Keep the backend/API structure but rebuild the frontend output and AI prompts.

This is a major decision that should be made deliberately, not by default.

### What does the visualization actually look like?
We've decided the visual supports the text reading, not the other way around. But what IS the visual?

Ideas discussed:
- Seat sizes = mass (big seat for heavy stakeholders, small for light)
- Arrow thickness = torque (thick arrow through solid line = high torque)
- Joint lines = rigid (solid) vs loose (dashed)
- Motion indicators = displacement direction and magnitude
- Time progression = show the seesaw at three moments (immediate, 5Y, 10Y)

This needs design exploration. The starburst/pentagon shape may or may not be the right container. The key constraint: it must be immediately legible and reinforce the framework, not require a legend to decode.

### Should the tool show the classification step?
When the AI classifies a scenario (e.g., "this is a price regulation policy with government as the primary force"), should the user see that classification?

Arguments for: Transparency, lets users correct mistakes, teaches the framework
Arguments against: Extra UI complexity, might feel like the AI is "showing its work" unnecessarily

Current lean: Show it, briefly. Something like a one-line classification banner above the analysis. Don't make the user configure it, but let them see it.

### How do we handle confidence/uncertainty?
Some scenarios are well-studied (ACA, HITECH). Others are speculative (AI replacing radiologists). The framework should distinguish between:
- High-confidence analysis (strong historical precedent, clear mechanism)
- Moderate-confidence analysis (plausible mechanism, limited precedent)
- Speculative analysis (novel scenario, uncertain dynamics)

Should this be a simple label? A visual indicator? Woven into the text?

---

## AI / Technical Questions

### How do we restructure the AI prompts?
The current prompts in `routes.ts` are organized around impact scoring (-10 to +10) and power levels. The new framework is organized around mass, torque, and momentum. The prompts need to be rewritten substantially.

Key challenge: The mass rules (what makes each seat heavier/lighter) need to be encoded in the prompt so the AI applies them consistently. But the prompt is already long. How much framework context can we include without hitting token limits or degrading output quality?

Options:
- **Monolithic prompt:** Include all mass rules, all three properties, full framework. Long but comprehensive.
- **Two-stage prompt:** First call classifies the scenario and identifies the relevant mass rules. Second call generates the analysis using only the relevant rules. More tokens total but more focused per call.
- **Prompt + system context:** Put the stable framework in the system prompt, put the specific scenario in the user prompt. Keeps the framework as persistent context.

### Should we use structured output or natural text?
Current system requires JSON output from the AI (impact scores, justifications, etc.). The new vision emphasizes text-first physics readings.

Options:
- **Pure text:** AI generates a natural-language physics reading. Visualization is derived from keywords/sentiment in the text. More flexible but harder to parse.
- **Structured + text:** AI returns structured data (mass levels, torque rating, momentum indicators) AND natural-language reading. More reliable for visualization but more constrained.
- **Structured driving text:** AI returns structured data, and the tool generates the physics reading from templates + structured data. Most consistent but least nuanced.

Current lean: Structured + text. Get the best of both.

### How do we validate the framework produces good analysis?
"Good" means: consistent (similar scenarios → similar analysis), principled (reasoning follows the mass rules), insightful (surfaces non-obvious dynamics), and honest (acknowledges uncertainty).

Testing approach:
1. Run 10+ well-studied historical scenarios (HITECH, ACA, Medicare Part D, etc.) where we know the actual outcomes
2. Compare the framework's predicted dynamics against what actually happened
3. Identify where the framework fails and why
4. Refine the mass rules and property definitions based on failures

This is essential before the tool can claim analytical credibility.

---

## Scope / Strategy Questions

### Is this a standalone tool or part of something larger?
The seesaw is connected to a book chapter and a broader "Health as Other People" framework. Is the tool:
- A companion to the book (supports the reader's learning)
- An independent product (stands alone, the book is marketing)
- A demonstration of the framework (proves the framework works, attracts consulting/speaking opportunities)

These have different implications for what to build and how to distribute it.

### What's the relationship to the book chapter / print version?
The `andrew_dev/chapter/` folder has a print-ready version with historical scenarios. The interactive tool has AI-generated scenarios. Are these:
- The same product in different formats
- Different products sharing a framework
- Sequential (book introduces the framework, tool lets you use it)

### When is it "good enough" to share?
The original Replit version was popular despite being simple. The current version is more complex but arguably not more useful. What's the minimum version that:
- Embodies the new framework (three properties, five seats)
- Produces principled analysis (not hand-wavy)
- Is simple enough to use (punch in a scenario, get insight)
- Looks professional enough to share

---

*Move questions to DECISIONS.md when they're resolved. Delete questions that become irrelevant.*
