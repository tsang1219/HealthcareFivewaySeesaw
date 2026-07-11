# Scene 9 Redesign: Small-Multiples Grid

## Summary
Replace the single pentagon with four overlapping ghost states with a 2×2 grid
of mini-pentagons. Each panel shows one scenario at full opacity with a ghosted
"current state" reference underneath.

## Panel Grid (800×720 viewbox)

```
Panel A (top-left):     bounds (40, 92) to (380, 322)    center (210, 207)
Panel B (top-right):    bounds (420, 92) to (760, 322)   center (590, 207)
Panel C (bottom-left):  bounds (40, 332) to (380, 562)   center (210, 447)
Panel D (bottom-right): bounds (420, 332) to (760, 562)  center (590, 447)

Panel size: 340×230px each
Gutter: 10px between rows
Caption line: y=572
```

## Scaling
- Mini base radius: 72 (40% of 180)
- Mini fulcrum radius: 9 (40% of 22)
- Node radius range: 8–18px (compressed from 12–34)
- Icons: hidden at this scale (showIcon={false})
- Spoke width: 2–4px (scaled from 4–9)
- Stakeholder labels: 2-letter abbreviations (Pt, Pr, Pa, Gv, Su) at 8px

## Per-Panel Rendering (bottom to top)
1. Panel frame: rect with 4px radius, 0.5px stroke #d0d0d0
2. Panel label: centered at top, 11px, weight 600
3. Ghost layer (current state): all nodes + spokes at opacity 0.15, dashed
4. Scenario layer: nodes + spokes at full opacity, solid
5. Mini labels: 2-letter abbreviations outside each node

## Scenarios
- A: Payer AI Dominates — payers 2.0, providers -1.5
- B: Provider AI Rebalances — providers 1.0, balanced
- C: Patient Seat Grows — patients 1.5
- D: Supplier Capture — suppliers 2.0, providers -1.0

## Files to Create
- `/client/src/components/chapter/layouts/SmallMultiplesLayout.tsx`

## Files to Modify
- `sceneData.ts` — add 'small-multiples' layout type, SmallMultiplesPanel interface, update scene 9
- `SceneRenderer.tsx` — add small-multiples rendering branch

## Implementation Notes
- `calculatePosition()` already accepts custom center and baseRadius params
- `StakeholderNode` already accepts `showIcon` prop
- Edit mode handlers can be ignored for small-multiples (not draggable)
- Caption may need to shift down slightly; panels extend to y=562
