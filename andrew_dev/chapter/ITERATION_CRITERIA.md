# Iteration Criteria — Autonomous Refinement Loop

## How It Works

Two phases, two types of agents.

### Phase 1: Fix Obvious Failures (rounds 1-2)
Hard rules that must pass. These are bugs, not taste.
Once a rule passes, it stays passed — the loop doesn't regress.

### Phase 2: Progressive Refinement (rounds 3-8)
Two agents examine each screenshot and produce improvement suggestions.
The loop continues until both agents agree improvements are insignificant.

---

## Phase 1: Hard Rules (must all pass before Phase 2 begins)

### No Overlaps
- No label text overlaps any circle, spoke, or arrow
- No arrow label overlaps another arrow label or stakeholder label
- No annotation text overlaps the caption area
- No text extends beyond the viewbox bounds
- No icon is obscured by fill pattern to the point of being unrecognizable

### Standalone Clarity
- Each image makes sense on its own if pulled out of sequence
  (has title, subtitle, labeled stakeholders, and a caption that explains what it shows)
- Every stakeholder node is labeled
- Every force arrow is labeled
- The caption includes "Figure N." and a self-contained explanation

### Spatial Composition
The figure must feel like a composed, self-contained page — not a diagram floating in
white space with a caption tacked on. Think of how a well-designed textbook figure uses
its rectangle: the content fills the space intentionally, the caption feels attached
to the diagram (not separated by a canyon of nothing), and there's a consistent margin
that says "this is one object."

- The diagram should fill the vertical space between the title area and the caption.
  No large dead zones above, below, or beside the pentagon.
- The caption must feel connected to the diagram — close enough to read as part of the
  same figure, not as a separate block. Think 20-30px gap, not 80px.
- The title/subtitle/separator at the top should be compact — not spread out with
  excessive line height. It's a header, not a landing page hero.
- The overall composition should feel like one unified object: title → diagram → caption,
  with proportional spacing. If you drew a bounding box around the whole thing, the
  content should fill ~85% of it.
- Margins around the edges should be consistent (left = right, top ≈ bottom).

### Caption Strength
Captions must be strong enough to explain the figure to someone who has no other context.
- The caption must explain what the diagram SHOWS (structure) and what it MEANS (insight).
- Weak captions like "The framework at rest" are insufficient. Strong captions include
  the analytical point: "Five stakeholders share a single fulcrum. Unlike a bilateral
  negotiation, any force on one seat propagates to all others."
- The caption is not a summary of the body text — it's the figure's own voice.

### Structural Sanity
- Spokes are visually lighter than force arrows
- The fulcrum disc is smaller than any stakeholder node
- Caption is left-aligned, not italic, at the bottom
- Title is the largest text element in the scene

---

## Phase 2: Progressive Refinement

### The Two Agents

**Editor Agent** — acts as a visualization editor at a serious publisher.
Examines each screenshot and asks:
- Is the visual hierarchy clear? Does the eye move title → diagram → insight → caption?
- Is every label well-positioned? Could any label be closer to, further from, or
  better aligned relative to its element?
- Are the lines, strokes, and fills consistent and purposeful?
- Is there wasted space that could be tightened, or crowded space that needs breathing room?
- Does the typography feel consistent? Same sizes for same roles?
- Do the icons read well? Are they aesthetic and consistent?
- Are the force arrows clear about direction and meaning?

**Reader Agent** — acts as an intelligent reader encountering these diagrams
for the first time, flipping through a chapter.
Examines each screenshot and asks:
- Can I tell what this diagram is showing in under 5 seconds?
- Do I understand which stakeholders gained and which lost?
- If there are arrows, do I understand what forces they represent?
- Does this scene make sense on its own, even without the previous scene?
- If I've seen the previous scene, is it obvious what changed?
- Is there anything confusing, cluttered, or that I'd skip over?
- Would I screenshot this and send it to a colleague, or would I skip it?

### How Suggestions Work

Each agent evaluates each scene element-by-element. For every element category,
the agent provides a single recommendation — the most critical improvement
for that element in that scene. Not a list of everything wrong, just the
ONE thing that would help most.

**Element categories evaluated per scene:**
1. Labels — positioning, distance, alignment, readability
2. Arrows/Forces — visibility, direction, label clarity, overlap
3. Icons — contrast, recognizability, consistency
4. Text hierarchy — title/subtitle/caption sizing and weight
5. Positioning/Layout — spatial composition, dead space, margins
6. Fonts — size, weight, print suitability
7. Fill patterns — tier clarity, visual noise
8. Scene-specific — ghosts, trails, uncertainty markers, annotations

Each recommendation includes an impact rating: **high**, **medium**, **low**,
or **insignificant**.

### Operational Adjustments
- **Agents report medium+ by default.** For elements with no issues, agents say
  "insignificant" and move on. Low-rated items are reported only after all
  medium and high items are resolved across all scenes.
- **Scene 9 excluded.** Handled as a separate small-multiples redesign.
- **Caption text is suggest-only.** Agents may flag caption issues but the loop
  does NOT auto-rewrite caption prose. Caption text changes are flagged for
  human review. Visual/layout changes are auto-implemented.
- **3-5 changes per round max.** Prioritize by cross-agent agreement, then
  by impact rating. Don't fix everything at once.
- **Each agent runs as a subagent** with only: its agent definition, the criteria,
  and the 9 scene screenshots (excluding Scene 9). Returns structured evaluation.
  Orchestrator merges results.

### Impact Ratings

- **High** — A reader would misread, skip, or be confused by the diagram.
  "The arrow labels are unreadable." "I can't tell what changed from the
  previous scene." "The caption doesn't explain the figure."

- **Medium** — A noticeable improvement to aesthetics, clarity, or polish.
  "The left-side labels aren't vertically aligned." "The spokes are heavier
  than the force arrows." "The icon contrast is poor on dense hatching."

- **Low** — A small but real improvement. Still worth implementing.
  "The question mark could be 2px higher." "The dotted baseline circle
  would read better with a slightly longer dash." "Tightening the label
  gap from 28px to 24px would feel cleaner." These ARE worth doing.
  The loop continues through low-rated suggestions because they add up
  to the difference between "fine" and "polished."

- **Insignificant** — No material benefit. Implementing this would not
  improve the figure in any perceptible way, even to a careful reader.
  "Could shift this label 1px left." "Might try a marginally different
  gray value." If you showed before/after to an attentive editor, they
  would not notice the change or would not care. This is the ONLY
  rating that means "done."

### Stop Condition

The loop stops when:
- ALL remaining suggestions from ALL three agents are rated **insignificant**
- OR: 8 rounds have passed

The loop does NOT stop when suggestions are merely "low." Low means
"small but real" and the loop keeps going. Stopping requires that agents
literally cannot find anything worth changing.

If after 8 rounds there are still **high** suggestions, something
architectural needs to change and a human should decide.

---

## Scene-to-Scene Coherence (applies in both phases)

Since these are chapter figures, some additional rules:

- **Progressive scenes** (3→4→5→6): Each must show visible movement from the prior state.
  The change should be the most visually prominent element. But each must also stand
  alone — a reader who only sees Figure 5 should understand it without Figure 4.

- **Different-case scenes** (7, 8): These show different phenomena (prior auth, AI).
  They don't need to show "change from previous." They need to show their own story
  clearly. But they should feel like they belong to the same visual family as scenes 3-6.

- **Scene 9 (ghost states)**: EXCLUDED from the main loop. Being redesigned
  separately as a small-multiples grid (3-4 distinct panels showing each
  scenario). The main loop runs on scenes 1-8 and 10 only.

- **Scene 10 (capstone)**: Should feel like the culmination. The thesis question
  should be the most memorable element. If the Reader Agent doesn't mention
  the thesis question in their first-impression feedback, it's not prominent enough.

---

## Round Log Format

Each round produces a log entry:

```
## Round N

### Changes Made
- [list of code changes]

### Editor Agent Feedback
- [list of suggestions with scene numbers and impact ratings]

### Reader Agent Feedback
- [list of suggestions with scene numbers and impact ratings]

### Highest-Impact Items for Next Round
- [top 3-5 items to fix]

### Assessment
- High suggestions remaining: X
- Medium suggestions remaining: Y
- Low suggestions remaining: Z
- Continue? [yes/no] — reason
```
