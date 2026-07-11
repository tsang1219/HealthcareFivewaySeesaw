# Chapter Visuals — Fix Log

Reviewed all scenes 3–10 from Playwright screenshots (2026-03-21).
Scenes 1–2 are acceptable. Everything below is what needs work.

---

## Two Editorial Lenses

### Lens A: Textbook Visualization Editor
Think Tufte, Cairo, Franchi — information graphics for a serious nonfiction book.
The priority is **legibility at print resolution**, clean typographic hierarchy,
and letting the data structure speak without decorative noise.
The diagram should feel like a well-made figure in a university press book:
quiet, precise, confident.

### Lens B: NYT / Explanatory Journalism
Think NYT Upshot, The Pudding, ProPublica data pieces.
The priority is **narrative pacing** — the reader should be guided through
the diagram, not dropped into it. Labels should read like short sentences.
Annotations should feel like an editor whispering context.
The diagram should feel like something you'd pause on for 30 seconds
while scrolling, then screenshot and text to a colleague.

---

## Global Issues (affect every scene 3+)

### G1. The label hierarchy is flat
**Problem**: Stakeholder name ("Suppliers"), sublabel ("$50B+ fees, vendor lock-in"),
and spoke-arrow labels ("Vendor revenue") are all rendered in the same visual register —
similar sizes (11–14px), similar weights, similar gray tones.
A reader's eye has no entry point.

**Textbook fix**: Three distinct tiers.
- Stakeholder name: 15px, weight 700, #000000 (true black, not #171717)
- Sublabel: 10px, weight 400, #666666, italic — reads as a parenthetical aside
- Arrow label: 8px, weight 500, #888888, inside a pill-shaped background

**NYT fix**: Two tiers only. Kill the sublabel entirely on the diagram.
Move that context into the caption or a sidebar callout.
The diagram carries the structural argument; the caption carries the detail.

### G2. The spoke arrows are visually weak and cluttered
**Problem**: The spoke-aligned force arrows (e.g., "Implementation burden",
"$27B HITECH mandate") are thin lines with tiny 9px labels floating next to
the spoke. They compete with the spokes themselves and read as noise
rather than as the key analytical content.

**Textbook fix**: Make arrows bolder (3–4px stroke), use a subtle color
accent (not gray — try a muted blue or rust), and put labels on a clear
white pill/badge so they pop from the hatched background.
Consider angling labels to follow the spoke direction.

**NYT fix**: Ditch spoke-aligned arrows entirely. Instead, use
**numbered callouts** (circled 1, 2, 3) on the diagram that reference a
legend/key below the figure. "1 → $27B HITECH mandate drives government
outward." This is how the Times handles complex force diagrams —
the diagram stays clean, the explanation lives alongside it.

### G3. The center hub area is an unreadable tangle
**Problem**: In scenes 4, 5, 7, 8, 10 — where multiple spoke arrows
converge near the fulcrum disc — the arrow labels pile up in the center
and overlap each other. "Implementation costs + doc burden" and
"Structured data → scrutiny" and "$50B implementation fees" all fight
for the same 100px of real estate around the hub.

**Textbook fix**: Push all arrow labels to the OUTER half of their
spokes (position 0.7–0.8), away from the congested center. The center
should be visually quiet — just spokes converging on the disc.
Labels belong near the stakeholder they describe, not near the fulcrum.

**NYT fix**: Same as above, but also consider removing the arrow
labels from the diagram entirely and using a caption-integrated
annotation approach: "The arrows show force direction. Outward =
gaining power. Inward = losing it."

### G4. The sublabel line-breaking is ugly
**Problem**: Side-positioned sublabels wrap at 22 characters, creating
awkward 2–3 line blocks like:
```
Watching from
sidelines
```
or
```
2 days/week on prior
auth
```
These orphaned words ("sidelines", "auth") look sloppy.

**Textbook fix**: Either fit on one line (by shortening the text) or
break deliberately at a semantic boundary. "Watching from sidelines"
should be one line. If it doesn't fit, rewrite: "Observing" or
"No action yet." Never orphan a single word.

**NYT fix**: Same. Orphaned words are a cardinal sin in editorial
design. Every line break should be intentional.

### G5. The caption block is too dense
**Problem**: The caption is a full paragraph of 4–6 lines of italic text,
set small, centered, running nearly the full width. It reads like a
wall of text that nobody will engage with.

**Textbook fix**: Left-align the caption. Set it at 11px, regular weight
(not italic), with a 500px max-width (not full bleed). Add a "Figure X.Y"
prefix in bold. The italic convention signals "less important" — but
these captions carry critical analytical content.

**NYT fix**: Cut the caption to 2 sentences max. The first sentence
states what the diagram shows. The second states the insight.
Everything else goes in body text. Example: "The HITECH Act's $27B
mandate pushed government outward — but pulled providers inward.
Fifteen years later, the seesaw hasn't returned to center."

---

## Per-Scene Issues

### Scene 3: Five Seats Added
**Status**: Acceptable but bland. The "at rest" pentagon works structurally.

- The sublabels ("Receives healthcare", "Hospitals, doctors") add nothing
  the reader doesn't already know. They're filler.
  **Fix**: Either remove sublabels for this scene (it's the "clean" baseline)
  or make them genuinely informative ("All equal, no forces applied").
- The diagram floats in too much white space between the title area and
  the caption. The pentagon feels small and lost.
  **Fix**: Increase PENTAGON_BASE_RADIUS from 180 to 200, or move the
  center up to y=300 to fill the vertical space better.

### Scene 4: Government Pushes
**Status**: Poor readability. Key problems:

- **Arrow labels cluster near center**: "Vendor revenue", "Implementation
  burden", "$27B HITECH mandate" are all jammed into the inner spoke area.
  The most important information in the scene — what the government's push
  actually does — is the hardest thing to read.
  **Fix**: Move all spoke arrow positions to 0.7 (outer third of spoke).
  Push labels further perpendicular (24px instead of 18px).
- **Suppliers sublabel wraps to 3 lines**: "Captures the $27B / spending"
  — the orphaned "spending" is ugly.
  **Fix**: Rewrite to "Captures $27B" (one line).
- **Government label at bottom is cramped**: "Medicare penalties / force
  adoption" wraps awkwardly and sits close to the circle.
  **Fix**: Rewrite to "Mandates EHR adoption" or similar.
- **No visual emphasis on the initiating force**: Government is the actor
  here — it should stand out. Currently all five nodes look the same.
  **Fix**: Consider a slightly thicker stroke or a subtle highlight ring
  on the government node to show it's the force originator.

### Scene 5: The Cascade Unfolds
**Status**: Poor. This is the busiest scene and it shows.

- **Four spoke arrows create visual chaos**: The arrows for providers,
  suppliers (x2), and payers all converge near the center. Their labels
  overlap or nearly overlap. "Implementation costs + doc burden" is
  especially problematic — it's too long for a spoke label.
  **Fix**: Shorten all labels aggressively.
  "Implementation costs + doc burden" → "Compliance costs"
  "$50B implementation fees" → "$50B vendor fees"
  "Structured data → scrutiny" → "Data leverage"
  "Vendor lock-in" → keep, it's short enough.
  Move all positions to 0.7+. Consider staggering positions so labels
  don't cluster at the same radial distance.
- **The two supplier arrows (fees + lock-in) at positions 0.5 and 0.75
  create a double-arrow effect** that's visually confusing.
  **Fix**: Combine into one arrow at 0.6 with label "$50B + lock-in"
  or differentiate them more clearly (one solid, one dashed).
- **Providers label ("Small practices acquired") overlaps with the
  "Implementation costs" spoke label** — they're in the same visual zone.
  **Fix**: This is the G3 problem. Push arrow labels outward.

### Scene 6: The Settled State
**Status**: OK structurally, but the ghost trails don't read well.

- **Movement trails are too faint**: The dashed-circle ghost nodes showing
  where stakeholders came from (the "before" position) are at 0.2 opacity.
  In the screenshot they're barely visible — a reader would miss them
  entirely. This is the key visual feature of this scene.
  **Fix**: Increase ghost trail opacity to 0.35. Add a small label near
  one ghost node: "Previous position" with a thin connector line.
  Or use a subtle arrow from ghost to current position instead of just
  the dashed path.
- **Suppliers ghost node clips the left edge**: The movement trail's
  starting position extends past the viewbox.
  **Fix**: Check bounds or reduce trail distance.

### Scene 7: Continued Effects
**Status**: Mediocre. The spoke arrows work better here (only 3), but:

- **The two bottom annotations still look like afterthoughts**: They're
  small gray text ("Avg. office: 2 business days/week...") floating
  between the diagram and the caption. They don't feel anchored to
  anything.
  **Fix**: Either integrate these stats into the stakeholder sublabels
  (e.g., Providers sublabel = "2 days/week on prior auth approvals")
  or style them as a distinct callout box with a border/background.
- **"Waits for approval" appears twice**: Once as the Patients sublabel
  and once as the spoke arrow label. Redundant.
  **Fix**: Change the spoke arrow label to "Delays compound" or remove it.
- **Providers sublabel wraps badly**: "2 days/week on prior / auth" —
  orphaned "auth".
  **Fix**: Rewrite to "Prior auth: 2 days/week" (fits one line).

### Scene 8: AI Forces Projected
**Status**: The most complex scene, and it shows.

- **Patient sublabel truncation**: "Data access emerging, but who controls"
  runs to a second line for just "it?" — a terrible orphan.
  **Fix**: Rewrite to "Data access emerging — who controls it?" (em dash,
  one line at 40 chars), or just "Who controls patient data?"
- **Annotation connector lines are too subtle**: The thin dashed lines
  from "$5.6B VC" and "$13B Change Healthcare" to their respective nodes
  are nearly invisible against the hatched spoke pattern.
  **Fix**: Make connector lines slightly thicker (1.5px) and solid gray
  instead of dashed. Or use a different color (muted blue).
- **The "?" uncertainty marker on the patient node is too small** (16px)
  and gets lost against the hatched circle fill.
  **Fix**: Increase to 20px, place it on a small white circle background
  so it pops, and move it slightly further from the node edge.
- **Too many layers of information**: Spoke arrows + annotation connector
  lines + uncertainty markers + labels + sublabels. The scene is trying
  to say too much at once.
  **NYT fix**: Split into two frames — one showing the base 2024 state
  (clean), one showing AI forces overlaid (annotations only, no sublabels).
  **Textbook fix**: Use opacity/layering more aggressively. Make the base
  pentagon very faded (0.3) and render only the AI forces at full opacity.

### Scene 9: Possible Futures
**Status**: Conceptually strong, visually muddy.

- **The ghosted scenario configurations are barely visible**: At 0.15–0.18
  opacity, the four scenario overlays are essentially invisible unless
  you're looking for them. A reader would see the solid pentagon and
  miss the entire point of the scene.
  **Fix**: Increase opacity to 0.25–0.30. Use distinct hatching patterns
  or subtle color tinting per scenario (not just opacity) so they
  differentiate from each other.
- **Scenario labels ("A: Payer AI Dominates") are positioned at the
  corners** of the viewbox but don't visually connect to their respective
  ghost configurations. It's unclear which ghosted nodes belong to which
  scenario.
  **Fix**: Draw a thin connector line from each scenario label to its most
  distinguishing node (e.g., from "A: Payer AI Dominates" to the ghosted
  payer node that's furthest out). Or use color-coding: scenario A = blue
  tint, B = green tint, etc.
- **The annotation ("Each ghosted configuration is a plausible outcome")
  is unnecessary** — it explains what the visual should show on its own.
  **Fix**: Remove it. If the ghosts need explaining, the visual has failed.
  Strengthen the ghosts instead.

### Scene 10: The Complete Seesaw
**Status**: The capstone scene, and it needs to feel earned. Currently it
feels like "just another pentagon with arrows."

- **The thesis annotation is buried**: "In a system shaped by mandates,
  consolidation, and AI — who holds power on behalf of patients?" is the
  most important sentence in the entire chapter. It's rendered as small
  centered text in the dead zone between diagram and caption.
  **Fix**: Make this a first-class visual element. Render it in 13px,
  weight 600, #000000, with a thin rule above and below. Or set it inside
  a subtle box. It should be the thing the reader's eye lands on after
  taking in the pentagon.
- **Six spoke arrows create the same center-congestion problem as Scene 5**,
  but worse because they span three layers (HITECH faded, effects dashed,
  AI projected). The layering concept is invisible — all arrows look
  roughly the same shade of gray.
  **Fix**: Use distinct visual treatments per layer:
  - HITECH: solid gray, full opacity
  - Effects: dashed, medium gray
  - AI: dot-dash, lighter gray, with subtle glow or thicker stroke
  This way the reader can see the chronological layering.
  Alternatively: render each layer at a different radial position so
  they don't overlap (HITECH at 0.3, effects at 0.5, AI at 0.7).
- **The "?" on patients is too small** to carry its thematic weight.
  **Fix**: Same as Scene 8. Make it a prominent visual element — this
  question mark IS the thesis of the chapter.

---

## Priority Ranking

If doing these in phases:

**Phase 1 — High impact, low effort**:
- G1: Fix label hierarchy (sizes, weights, colors)
- G4: Fix all orphaned line breaks (rewrite sublabels)
- Scene 4/5: Push spoke arrow positions to 0.7

**Phase 2 — Medium effort, big payoff**:
- G2: Restyle spoke arrows (thicker, subtle color, pill labels)
- G3: Push all arrow labels to outer spoke positions
- G5: Restyle caption (left-align, shorter, add figure number)
- Scene 6: Increase ghost trail opacity
- Scene 9: Increase ghost scenario opacity + add connectors

**Phase 3 — Structural / editorial decisions**:
- Scene 8: Decide on complexity reduction strategy
- Scene 10: Elevate thesis annotation to first-class element
- Consider the NYT "numbered callout" approach for arrow-heavy scenes
- Consider splitting Scene 8 into two frames

---

## Design Principles to Guide Fixes

1. **If you have to squint, it's wrong.** Every element should be
   readable at the exported PNG size without zooming.
2. **Labels are content, not decoration.** If a label doesn't add
   information the diagram doesn't already show, remove it.
3. **One thing per scene.** Each scene should have ONE clear takeaway.
   If there are competing visual stories, simplify until one wins.
4. **The caption is not a paragraph.** Two sentences: what it shows,
   what it means.
5. **Orphaned words are bugs.** Every line break is a design decision.
