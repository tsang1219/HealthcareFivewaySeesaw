# Ideal Visualization Spec — Work Backward from Here

What would a NYT graphics desk or a Tufte-quality textbook expect from these figures?
This spec defines the target. We iterate until screenshots match it.

---

## The Gold Standard (what we're aiming for)

Picture a figure from *Thinking, Fast and Slow* or a NYT Upshot explainer.
The qualities:

1. **Instant legibility** — You understand the structure in <3 seconds
2. **Clear visual hierarchy** — Your eye moves: title → diagram → thesis → caption
3. **Nothing competes** — Every element has ONE job. If two elements fight for attention, one must go
4. **Breathing room** — White space is not wasted space, it's pacing
5. **Consistent craft** — Every label at the same distance. Every icon the same weight. No "almost aligned"
6. **The diagram IS the argument** — You shouldn't need to read text to get the point

---

## Current Problems (honest assessment)

### A. The icons look like clip art
The current 24×24 SVG paths (person silhouette, dollar sign, medical cross, capitol building, flask)
are functional but not beautiful. They're filled solid black on a hatched background, which makes
them hard to read. At small node sizes they become unrecognizable blobs.

**Ideal**: Icons should be single-weight line drawings (stroke, not fill), sized to ~60% of the
circle diameter. Think of how The Economist or McKinsey reports use simple, consistent iconography.
The icon should be visible but secondary to the circle's size and fill pattern.

### B. The hatching patterns fight the icons
Stipple/hatching inside circles is the fill encoding (win/loss). But when combined with solid-fill
icons on top, the visual result is muddy — dark icon on dark hatching = low contrast.

**Ideal**: Either (a) put icons on a small white disc inside the circle so they pop from the
hatching, or (b) use outline-only icons that work on any background density, or (c) move icons
outside the circle as small glyphs next to the label.

### C. The spokes are too visually heavy
The spoke system (outer stroke border + inner fill) creates thick structural lines that dominate
the diagram. They look like rigid beams rather than analytical connections. Combined with force
arrows running along them, the center hub becomes a dark mass.

**Ideal**: Thin spokes — 2px solid gray lines, no outer stroke border. The spoke should be
a structural connection, not a feature. The force arrows should be the visual emphasis, not
the spokes themselves.

### D. The fulcrum disc is too prominent
The center hub is a large filled circle that draws the eye. But it's not data — it's structure.
It competes with the stakeholder nodes that ARE data.

**Ideal**: Small, unfilled circle or dot. Just enough to anchor the spokes. The stakeholder
nodes should be the largest circles in the diagram.

### E. Force arrow labels are still too small and too close to center
Even at position 0.7, the labels on scenes 4, 5, 7, 8, 10 read as whispered annotations
rather than the key analytical content they are. "Compliance costs" at 9px gray is not how
you'd label the most important force in the diagram.

**Ideal**: Arrow labels at 10-11px, weight 600, on a white pill with 1px border. They should
read as the second most important text after the stakeholder names. Think of how the NYT
labels force arrows in economics diagrams — bold, clear, unmissable.

### F. Label positioning is not symmetric
- "Patients" (top) is centered → good
- "Payers" (upper right) is left-aligned from the node → fine
- "Suppliers" (upper left) is right-aligned toward the node → fine
- "Government" (lower left) and "Providers" (lower right) are below and beside the circle

But the DISTANCES vary. Patients is further from its circle than Government is from its circle.
The left-side labels are at different x-positions than the right-side ones. It doesn't feel
like a deliberate grid.

**Ideal**: Each label should be at a fixed distance from the circle edge, measured radially.
For side-positioned labels, they should align to an invisible vertical guide so left-side
labels form a column and right-side labels form a column.

### G. The caption area needs tighter design
The "Figure X." + body text is better than before, but it still feels disconnected from the
diagram. There's too much dead space between the bottom of the pentagon and the caption.

**Ideal**: Caption should start 30px below the lowest diagram element. The figure number
should be on the same line as the first sentence: "**Figure 4.** The HITECH Act directed..."
This is how most book publishers set figure captions.

### H. Scene 9 ghost states are still confusing
Even at 0.28 opacity, the four overlapping ghost configurations create a visual mess.
You can't tell which ghost node belongs to which scenario. The scenario labels at the
corners ("A: Payer AI Dominates") don't have visual connections to their configurations.

**Ideal**: Instead of overlaying all four at once, show them as four small INSET pentagons
in the corners of the figure, each clearly labeled. The main pentagon shows the present.
The four corners show the four possible futures at small scale. This is how Tufte would
handle it — small multiples rather than overlapping transparencies.

OR: Keep the overlay approach but use 4 distinct hatching patterns/densities so each
scenario is visually separable. Add thin connector lines from each corner label to its
most extreme node.

---

## The Iteration Loop

For each round:
1. Make code changes
2. Run Playwright screenshots
3. Compare each scene against this spec
4. Log what improved and what's still off
5. Repeat

### Priority order for iterations:

**Round 1: Structural cleanup**
- Thin the spokes (2px, no border)
- Shrink the fulcrum disc
- Fix icon rendering (outline or white-disc background)

**Round 2: Arrow labels**
- Increase arrow label size to 10-11px, weight 600
- Ensure pill backgrounds have 1px border
- Push further from spoke (22-24px perpendicular offset)

**Round 3: Label positioning grid**
- Standardize label distances from circles
- Align left-column and right-column labels vertically
- Reduce label padding so labels feel connected to their circles

**Round 4: Caption tightness**
- Figure number inline with first sentence
- Reduce gap between diagram bottom and caption
- Verify no overlap at print export size

**Round 5: Scene 9 rethink**
- Prototype small-multiples approach
- OR add connector lines from scenario labels to nodes
- Evaluate which reads better

**Round 6: Polish pass**
- Pixel-level consistency check on all 10 scenes
- Verify at both medium (800px) and print (1600px) export sizes
- Final Playwright screenshot set
