# Seed Prompt — The Five-Way Seesaw, rebuilt (for Fable)

*Andrew Tsang / Health Is Other People. This is the build brief for a Fable agent. Andrew reviews the output; he is not the dev. Make strong creative calls where this brief leaves room — that's why you're the one building it.*

---

## What this is and why it matters

The Five-Way Seesaw is Andrew's **signature interactive** — his worldview rendered playable. Andrew is a healthcare writer (healthisotherpeople.com) whose whole thesis is that healthcare is a dysfunctional family where five stakeholders fight while patients get hurt. This tool makes that legible: pick a policy change, and watch how it lands across **patients, providers, payers, government, suppliers** — and, crucially, how **power** determines who *actually* wins once the theoretical impact meets the real world.

A version already exists (a Claude artifact linked on his site: https://claude.ai/public/artifacts/30d555ea-ca2c-41dd-a1cb-60310cca62b1). **Study it — it's the version he likes.** But it renders the five-way relationship as a flat radar/starburst, which doesn't *show the concept*. This is a **rebuild**, not a refactor: keep the data model and the math, reimagine the experience as a **balance beam**.

The reason the metaphor is right: **a balance is the perfect picture of zero-sum.** Lift one side, the others drop. That's exactly what power does in Andrew's model. The visual should make that felt.

---

## The core interaction (locked with Andrew)

1. **Balance geometry — "radial mobile."** A central fulcrum with **five arms**, one per stakeholder, each ending in a platform. A stakeholder's platform **rises when they're winning** (positive net impact) and **sinks when they're losing**. Think Calder mobile meets seesaw.
2. **Isometric, clean, conceptual.** Andrew wants "this little clean artifact that looks like a seesaw" in an isometric view. Light 3D is welcome **if it earns its keep** — it does not need to be graphically heavy. Your call on the rendering approach (2.5D isometric SVG/CSS transforms is a premium, low-risk default; react-three-fiber is fine if real 3D genuinely elevates it). Prioritize *legible and calm* over *flashy*.
3. **Sliders drive, the beam animates.** Keep power **sliders** (analytical control, precision) — this is NOT direct-drag. When the user adjusts a stakeholder's power, the beam **rebalances in real time**: the zero-sum transfer ripples out and you *see* other platforms move. The animation is the payoff.
4. **Timeframe toggle stays:** immediate / 5-year / 10-year. The balance re-settles per horizon.

---

## What you REUSE (do not reinvent the model)

The data model and power math already work and are validated. Copy them forward; build a new front end around them.

- **Curated scenario data (already exported as clean JSON):** `client/public/data/scenarios/*.json` + list at `client/public/data/scenarios.json` + zero-sum relationships at `client/public/data/relationships/ps_*.json`. **Ship the 10 polished scenarios `ps_001`–`ps_010` plus the two examples `ex_001`/`ex_002`** (all have full data across all three timeframes + sub-stakeholders + relationship sets). Ignore the `gen_*` experiments. Final curation list can be trimmed with Andrew.
- **Power model & math:** `shared/powerModel.ts` (discrete power levels per stakeholder), `shared/powerProfiles.ts` (4 weighted power dimensions), `shared/powerAdjustment.ts` (impact recalculation), plus the transfer-ratio relationships. The key formulas:
  - Actual impact = `theoretical × (power/10)` when positive; `theoretical × (1 − power/10)` when negative. (Power amplifies gains, resists losses.)
  - Zero-sum rebalancing: when a stakeholder gains power by δ, related stakeholders lose `δ × transferRatio` per the relationship set.
  - Default power levels: Patients 2, Providers 9, Payers 7, Government 6, Suppliers 5.
- **Design reference:** `design_guidelines.md` in this repo, but bias toward the **HIOP site aesthetic** (calm, prestige-editorial, serif headings / clean sans body, generous whitespace — "pictures that hold up to a thirty-second look and a thirty-minute one").

---

## Build constraints

- **Pure static, no backend (v1).** Match the deploy pattern of Andrew's revenue-cycle tool: React 18 + TypeScript + Vite + Tailwind, `vite build` → static assets, deployable to a **standalone subdomain** (proposed: `seesaw.healthisotherpeople.com`). All scenario data loads from the static JSON above. No server, no API key, no runtime cost.
- **Scaffold into a fresh directory** (proposed `projects/five_way_seesaw/` — confirm with Andrew) so the rebuild is clean and independently deployable. Copy the JSON + shared model in.
- **Data integrity is non-negotiable.** Every number shown traces to the scenario data. Do not fabricate figures. This carries Andrew's name and credibility with healthcare executives.
- **Mobile-respectable.** It will be opened on phones from LinkedIn. The balance must degrade gracefully to a small screen (a simplified/stacked view is fine).

## Leave clean seams for phase 2 (build so these slot in later, don't build them now)

- **Live generation:** a "describe your own policy → generate the five-way analysis" path (will call Fable server-side). Keep the data-loading layer abstracted so a live source can replace the static JSON.
- **Sub-stakeholder drill-down:** click a stakeholder to open its 5 sub-parts on their own balance. The data is already present in the JSON (`subStakeholders`) — just don't surface it in v1.

---

## Deliverable & review

- A running static app + a short note on: the rendering approach you chose and why, how the zero-sum animation works, and any curation/data calls you made.
- Andrew reviews the live experience and the *feel* of the balance — that's the thing that has to land. Flag anywhere you were unsure so he can make the taste call.
