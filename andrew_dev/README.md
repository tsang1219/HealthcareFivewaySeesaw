# andrew_dev/ — Working Files & Decision Log

This folder contains the original source artifacts that started the healthcare seesaw project. Everything here was built on Replit and dropped into this repo for reference and further development.

---

## What's In Here

### 1. `healthcare-seesaw (2).tsx` — The Interactive MVP
The original five-way seesaw that got Andrew invited to contribute a book chapter. A single React component (~640 lines) with:
- Pentagon visualization with 5 colored stakeholder dots
- 7 prebuilt **hypothetical/future** scenarios (Medicare for All, Price Transparency, AI Diagnosis, etc.)
- 3 timeframes (Now, 5Y, 10Y)
- Client-side Claude API integration for AI-generated scenarios
- Impact scores on a -2 to +2 scale with color coding
- Simple, self-contained, immediately understandable

**Strength**: Illustrative. Anyone can look at it and grasp the trade-off insight in 5 seconds.
**Gap**: The scenarios are hypothetical, the justifications are generic, there's no power dynamics, no sense of *why* some stakeholders get crushed and others don't. It shows the seesaw moving but doesn't explain the physics.

### 2. `PrintReadySeesaw.jsx` — The Book Chapter Version
Built for grayscale/B&W print publication. ~900 lines with significant enhancements:
- 10 **real historical** scenarios (HITECH Act, ACA, Medicare Part D, No Surprises Act, IRA Drug Pricing, Consolidation Wave, COVID Telehealth, Value-Based Care, Prior Auth Expansion, AI in Healthcare)
- 4 timeframes (Now, 5Y, 10Y, **15Y**)
- Grayscale stipple patterns instead of color (print-compatible)
- SVG path icons instead of lucide-react (no external dependencies for rendering)
- Draggable labels for layout control
- Editable justifications and titles (author tooling)
- PNG/SVG export at 4 sizes (400px, 600px, 800px, 1200px print)
- Structured justifications with `{impact, why}` format (not just strings)
- IBM Plex Sans typography

**Strength**: The writing. The HITECH, Prior Auth, and Consolidation justifications have real voice and analytical depth. The `{impact, why}` structure forces precision.
**Gap**: Still a flat visualization — spokes extend/contract but there's no visual representation of power, mass, or why some stakeholders absorb hits and others get displaced. The seesaw metaphor is there but the physics aren't visible yet.

### 3. `healthcare-seesaw-kickoff.md` — V2 Enhancement Plan
A comprehensive kickoff document for V2 with sub-stakeholder drill-downs, power-as-dot-size, improved AI generation, and language cleanup. Written when the vision was to build a full interactive platform.

**Status**: Useful as a reference for ideas, but the priorities have shifted. The book chapter comes first. Some V2 ideas (sub-stakeholder variance, power visualization) may inform the print version.

### 4. `seesaw_physics_framework.md` — The Analytical Framework
A mental model document defining mechanical properties for reading healthcare dynamics:
- **Mass**: Who has weight (market power, inertia, switching costs)
- **Torque**: Force times leverage (why some pushes move the system and others don't)
- **Displacement**: Who moves, how far, in what direction (asymmetric, determined by mass)
- **Momentum**: Once moving, hard to stop (consolidation begets consolidation)
- **Drag**: What resists movement or makes it irreversible (lock-in, embedded infrastructure)
- **Joints**: How movement transfers between stakeholder pairs (rigid vs. loose connections)

**Status**: This is a *writing* framework, not necessarily a UI framework. It informs how the chapter narrates seesaw dynamics. Some properties (mass/power shown as dot size, momentum shown across timeframes) could become visual features later.

---

## Current Priority: Book Chapter

The immediate goal is producing publication-ready figures for the book chapter. This means enhancing the PrintReadySeesaw to:

1. **Make the physics visible** — The seesaw metaphor implies dynamics that the current flat visualization doesn't show. Power/mass should be *seen*, not just described in text.
2. **Support the chapter's narrative arc** — The figures need to work in sequence, telling a story across scenarios and timeframes that builds the reader's intuition.
3. **Remain print-compatible** — Grayscale, high-resolution, clean enough for professional publication.

### What the Print Version Needs (Planned Enhancements)
- [ ] Power/mass as visual weight (dot size varies by stakeholder influence)
- [ ] Better visual encoding that works in B&W (current stipple system needs refinement)
- [ ] Figure sequencing support (numbering, captions, cross-references)
- [ ] Possibly: momentum visualization across timeframe progression
- [ ] Possibly: joint rigidity indicators between stakeholder pairs
- [ ] Export workflow optimized for book production pipeline

### What the Interactive MVP Needs (Future — Not Current Priority)
- [ ] Replace "Big Win/Loss" with "Strong Benefit/Heavy Burden" language
- [ ] Add power dynamics (dot size = stakeholder power, impacts adjusted by power formula)
- [ ] Real historical scenarios (port from print version) alongside hypothetical ones
- [ ] Sub-stakeholder drill-down (the V2 vision) — show variance WITHIN groups
- [ ] Structured justifications with `{impact, why}` format
- [ ] Better AI prompt engineering (structured inputs, power-aware generation)
- [ ] The physics framework vocabulary where it adds insight
- [ ] Make it meaningful, not just illustrative

---

## Repo Simplification (Future)

The main repo has a full-stack app (Express + SQLite + 2,790-line monolithic home.tsx) that grew beyond what's currently needed. Future cleanup:
- Decide if the full-stack architecture serves the actual use cases
- Consider whether the `andrew_dev/` files should become the new source of truth
- Potentially rebuild from the simpler artifacts rather than retrofitting the complex app

---

*Last updated: February 2026*
