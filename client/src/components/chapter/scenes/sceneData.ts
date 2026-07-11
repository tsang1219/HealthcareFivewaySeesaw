import type { StakeholderKey } from '../primitives/StakeholderNode';
import type { FillTier } from '../primitives/StipplePatterns';
import type { LayerVisibility } from '../primitives/LayerGroup';
import type { AnnotationStyle } from '../primitives/AnnotationLabel';

// ─── Types ───────────────────────────────────────────────────────────────

export type LayoutType = 'seesaw' | 'pentagon' | 'zoomed-pair';

export interface SceneStakeholder {
  key: StakeholderKey;
  visible: boolean;
  /** Impact score (-2 to +2). Drives radial position, node size, and fill tier. */
  impact: number;
  /** Override the default pentagon angle (degrees, 0=right, 90=top) */
  angle?: number;
  /** Override label text */
  labelOverride?: string;
  /** Sub-label (smaller text below name) */
  sublabel?: string;
  /** For seesaw layout: which side */
  seesawSide?: 'left' | 'right';
  /** Node + spoke opacity (0-1, default 1) */
  opacity?: number;
  /** Node + spoke stroke style (default 'solid') */
  strokeStyle?: 'solid' | 'dashed';
}

export interface SceneForceArrow {
  id: string;
  from: StakeholderKey | 'external';
  to: StakeholderKey | 'center';
  label: string;
  style: 'solid' | 'dashed' | 'projected';
  /** 0-1, affects thickness */
  strength: number;
  /** Which layer this belongs to */
  layer: 'hitech' | 'effects' | 'ai' | 'base';
  /** Curve offset to avoid overlapping other elements */
  curveOffset?: number;
}

export interface SceneAnnotation {
  id: string;
  text: string;
  position: { x: number; y: number };
  style: AnnotationStyle;
  connectTo?: StakeholderKey;
  textAnchor?: 'start' | 'middle' | 'end';
  fontSize?: number;
}

export interface SceneUncertainty {
  id: string;
  stakeholder: StakeholderKey;
  type: 'question' | 'dashed-outline' | 'range';
  size?: number;
  /** Offset from stakeholder position */
  offset?: { x: number; y: number };
}

export interface SceneMovementTrail {
  id: string;
  stakeholder: StakeholderKey;
  /** Previous impact value (determines the "from" position) */
  fromImpact: number;
  fromAngle?: number;
}

export interface SceneLayers {
  hitech: LayerVisibility;
  effects: LayerVisibility;
  ai: LayerVisibility;
}

/** A ghosted future-state overlay showing one possible outcome configuration */
export interface GhostedState {
  id: string;
  label: string;
  labelPosition: { x: number; y: number };
  stakeholders: Array<{ key: StakeholderKey; impact: number }>;
  /** Group opacity (default 0.18) */
  opacity?: number;
}

/** Force arrow that runs along a spoke (disc edge → node edge) */
export interface SpokeForce {
  id: string;
  /** The stakeholder this force acts on */
  stakeholder: StakeholderKey;
  /** Direction along the spoke: outward = gaining, inward = losing/pressure */
  direction: 'outward' | 'inward';
  label: string;
  style: 'solid' | 'dashed' | 'projected';
  /** 0-1, affects thickness */
  strength: number;
  /** Which layer this belongs to */
  layer: 'hitech' | 'effects' | 'ai' | 'base';
  /** Where on the spoke (0 = at disc, 1 = at node). Default 0.5 */
  position?: number;
  /** Arrow length as fraction of spoke (0-1). Default 0.3 */
  length?: number;
  /** Which side of spoke the label sits */
  labelSide?: 'left' | 'right';
}

export interface ChapterScene {
  id: number;
  title: string;
  subtitle: string;
  layout: LayoutType;
  /** Editorial description (not rendered in SVG, shown in UI for author reference) */
  description: string;
  /** Editorial caption rendered inside SVG below the scene (for print figures) */
  caption?: string;
  stakeholders: SceneStakeholder[];
  forceArrows: SceneForceArrow[];
  /** Spoke-aligned force arrows (new system — runs along spokes, not between nodes) */
  spokeForces?: SpokeForce[];
  annotations: SceneAnnotation[];
  uncertainties: SceneUncertainty[];
  movementTrails: SceneMovementTrail[];
  layers: SceneLayers;
  /** Multi-state overlay for uncertainty visualization (Scene 9) */
  ghostedStates?: GhostedState[];
}

// ─── Scene Definitions ───────────────────────────────────────────────────

export const SCENES: ChapterScene[] = [
  // ── VISUAL #1: The Simple Seesaw ──────────────────────────────────────
  {
    id: 1,
    title: 'The Simple Seesaw',
    subtitle: 'Provider\u2013Payer Relationship',
    layout: 'seesaw',
    description:
      'Classic two-seat seesaw \u2014 fulcrum in the center, perfectly level. Deliberately simple. The "before" photograph.',
    caption:
      'Before the HITECH Act, healthcare\u2019s central power dynamic was bilateral: providers set prices, payers resisted costs. The seesaw captures the mechanical constraint \u2014 every movement has a countermovement.',
    stakeholders: [
      {
        key: 'providers',
        visible: true,
        impact: 0,
        seesawSide: 'left',
        labelOverride: 'Providers',
        sublabel: 'Hospitals, doctors',
      },
      {
        key: 'payers',
        visible: true,
        impact: 0,
        seesawSide: 'right',
        labelOverride: 'Payers',
        sublabel: 'Insurers',
      },
      { key: 'patients', visible: false, impact: 0 },
      { key: 'government', visible: false, impact: 0 },
      { key: 'suppliers', visible: false, impact: 0 },
    ],
    forceArrows: [],
    annotations: [
      {
        id: 'lever-left',
        text: 'When one side is pushed down\u2026',
        position: { x: 160, y: 420 },
        style: 'secondary',
        textAnchor: 'start',
        fontSize: 10,
      },
      {
        id: 'lever-right',
        text: '\u2026the other rises',
        position: { x: 640, y: 420 },
        style: 'secondary',
        textAnchor: 'end',
        fontSize: 10,
      },
    ],
    uncertainties: [],
    movementTrails: [],
    layers: { hitech: 'hidden', effects: 'hidden', ai: 'hidden' },
  },

  // ── VISUAL #2: The Overhead View (BRIDGE) ─────────────────────────────
  {
    id: 2,
    title: 'The Overhead View',
    subtitle: 'Two Seats Become Five',
    layout: 'pentagon',
    description:
      'The seesaw viewed from above. Providers and payers are solid \u2014 the two seats from Scene 1. Three more spokes appear as ghosted outlines, showing where patients, government, and suppliers will attach.',
    caption:
      'Rotate the seesaw ninety degrees and view it from above. Three more seats become visible \u2014 patients, government, and suppliers were always present, but the bilateral framing concealed them.',
    stakeholders: [
      { key: 'patients', visible: true, impact: 0, sublabel: 'Receives care', opacity: 0.35, strokeStyle: 'dashed' },
      { key: 'providers', visible: true, impact: 0, sublabel: 'Hospitals, doctors', opacity: 1, strokeStyle: 'solid' },
      { key: 'payers', visible: true, impact: 0, sublabel: 'Insurers', opacity: 1, strokeStyle: 'solid' },
      { key: 'government', visible: true, impact: 0, sublabel: 'Policy and regulation', opacity: 0.35, strokeStyle: 'dashed' },
      { key: 'suppliers', visible: true, impact: 0, sublabel: 'Pharma, health IT', opacity: 0.35, strokeStyle: 'dashed' },
    ],
    forceArrows: [],
    annotations: [
      {
        id: 'bridge-note',
        text: 'Same seesaw, seen from above \u2014 three more seats attach here',
        position: { x: 400, y: 530 },
        style: 'secondary',
        fontSize: 10,
      },
    ],
    uncertainties: [],
    movementTrails: [],
    layers: { hitech: 'hidden', effects: 'hidden', ai: 'hidden' },
  },

  // ── VISUAL #3: Five Seats Added ───────────────────────────────────────
  {
    id: 3,
    title: 'Five Seats Added',
    subtitle: 'The Strange Geometry',
    layout: 'pentagon',
    description:
      'Five seats at angles around a central fulcrum. Still level, no forces applied. The geometry looks inherently unstable.',
    caption:
      'The framework at rest: five stakeholders around a shared fulcrum, no forces applied. Unlike a two-party seesaw, a five-way system produces ambiguous consequences from any single push.',
    stakeholders: [
      { key: 'patients', visible: true, impact: 0, sublabel: 'Receives healthcare' },
      { key: 'providers', visible: true, impact: 0, sublabel: 'Hospitals, doctors' },
      { key: 'payers', visible: true, impact: 0, sublabel: 'Insurers, health plans' },
      { key: 'government', visible: true, impact: 0, sublabel: 'Policy and regulation' },
      { key: 'suppliers', visible: true, impact: 0, sublabel: 'Pharma, health IT' },
    ],
    forceArrows: [],
    annotations: [],
    uncertainties: [],
    movementTrails: [],
    layers: { hitech: 'hidden', effects: 'hidden', ai: 'hidden' },
  },

  // ── VISUAL #4: Government Pushes ──────────────────────────────────────
  {
    id: 4,
    title: 'Government Pushes',
    subtitle: 'The Seesaw Moves (2009)',
    layout: 'pentagon',
    description:
      'Government seat presses down with $27B mandate. Providers start sinking. Suppliers begin rising. First experience of the seesaw in motion.',
    caption:
      'The HITECH Act directed $27 billion toward EHR adoption. The government seat pushed outward \u2014 but on a five-way seesaw, no force acts in isolation. Three other seats began to shift.',
    stakeholders: [
      { key: 'patients', visible: true, impact: 0 },
      { key: 'providers', visible: true, impact: -1.2 },
      { key: 'payers', visible: true, impact: 0 },
      { key: 'government', visible: true, impact: 0.8 },
      { key: 'suppliers', visible: true, impact: 1.6 },
    ],
    forceArrows: [],
    spokeForces: [
      {
        id: 'gov-push',
        stakeholder: 'government',
        direction: 'outward',
        label: '$27B mandate',
        style: 'solid',
        strength: 0.85,
        layer: 'hitech',
        position: 0.7,
        labelSide: 'left',
      },
      {
        id: 'providers-sink',
        stakeholder: 'providers',
        direction: 'inward',
        label: 'EHR burden',
        style: 'solid',
        strength: 0.7,
        layer: 'hitech',
        position: 0.6,
        labelSide: 'left',
      },
      {
        id: 'suppliers-rise',
        stakeholder: 'suppliers',
        direction: 'outward',
        label: 'Vendor revenue',
        style: 'solid',
        strength: 0.7,
        layer: 'hitech',
        position: 0.7,
        labelSide: 'left',
      },
    ],
    annotations: [],
    uncertainties: [],
    movementTrails: [],
    layers: { hitech: 'active', effects: 'hidden', ai: 'hidden' },
  },

  // ── VISUAL #5: The Cascade Unfolds ────────────────────────────────────
  {
    id: 5,
    title: 'The Cascade Unfolds',
    subtitle: 'HITECH Effects Multiply',
    layout: 'pentagon',
    description:
      'Multiple movements visible. Providers dropping further. Suppliers rising. Payers pivoting with new leverage. The diagram is getting busy \u2014 intentionally.',
    caption:
      'One legislative push, five simultaneous movements. Suppliers rose on $50B in fees. Payers gained data leverage. Providers sank under compliance costs. Patients barely moved.',
    stakeholders: [
      { key: 'patients', visible: true, impact: 0 },
      { key: 'providers', visible: true, impact: -1.5 },
      { key: 'payers', visible: true, impact: 1.0 },
      { key: 'government', visible: true, impact: -0.3 },
      { key: 'suppliers', visible: true, impact: 2.0 },
    ],
    forceArrows: [],
    spokeForces: [
      {
        id: 'providers-burden',
        stakeholder: 'providers',
        direction: 'inward',
        label: 'Compliance costs',
        style: 'solid',
        strength: 0.7,
        layer: 'hitech',
        position: 0.6,
        labelSide: 'left',
      },
      {
        id: 'suppliers-fees',
        stakeholder: 'suppliers',
        direction: 'outward',
        label: '$50B + lock-in',
        style: 'solid',
        strength: 0.7,
        layer: 'hitech',
        position: 0.7,
        labelSide: 'left',
      },
      {
        id: 'payers-data',
        stakeholder: 'payers',
        direction: 'outward',
        label: 'Data leverage',
        style: 'solid',
        strength: 0.6,
        layer: 'hitech',
        position: 0.7,
        labelSide: 'left',
      },
    ],
    annotations: [],
    uncertainties: [],
    movementTrails: [],
    layers: { hitech: 'active', effects: 'hidden', ai: 'hidden' },
  },

  // ── VISUAL #6: The Settled State ──────────────────────────────────────
  {
    id: 6,
    title: 'The Settled State',
    subtitle: 'All Weight in Place (2024)',
    layout: 'pentagon',
    description:
      'Fully annotated HITECH outcome. All seats in final 2024 positions. Movement trails faded. Stillness should feel earned and slightly ominous.',
    caption:
      'By 2024, HITECH\u2019s force has played out. Ghost nodes mark where each stakeholder began. The seesaw is not where it started, and it will never return \u2014 the resting state has permanently shifted.',
    stakeholders: [
      { key: 'patients', visible: true, impact: 0.3 },
      { key: 'providers', visible: true, impact: -0.5 },
      { key: 'payers', visible: true, impact: 1.2 },
      { key: 'government', visible: true, impact: -0.5 },
      { key: 'suppliers', visible: true, impact: 1.5 },
    ],
    forceArrows: [],
    annotations: [],
    uncertainties: [],
    movementTrails: [
      { id: 'trail-providers', stakeholder: 'providers', fromImpact: -1.5 },
      { id: 'trail-suppliers', stakeholder: 'suppliers', fromImpact: 2.0 },
      { id: 'trail-payers', stakeholder: 'payers', fromImpact: 1.0 },
    ],
    layers: { hitech: 'active', effects: 'hidden', ai: 'hidden' },
  },

  // ── VISUAL #7: Continued Effects ──────────────────────────────────────
  {
    id: 7,
    title: 'Continued Effects',
    subtitle: 'Prior Auth & Consolidation',
    layout: 'pentagon',
    description:
      'Same base as #6, but with downstream effects annotated. Prior auth as payer\u2192provider force. Consolidation as weight shift. The "settled" seesaw isn\'t stable.',
    caption:
      'A settled seesaw is not a stable one. Prior authorization becomes automated denial at volume. UnitedHealth/Optum emerges as the largest employer of physicians in America, collapsing the payer-provider distinction.',
    stakeholders: [
      { key: 'patients', visible: true, impact: -0.3 },
      { key: 'providers', visible: true, impact: -1.0 },
      { key: 'payers', visible: true, impact: 1.5 },
      { key: 'government', visible: true, impact: -0.3 },
      { key: 'suppliers', visible: true, impact: 1.2 },
    ],
    forceArrows: [],
    spokeForces: [
      {
        id: 'prior-auth',
        stakeholder: 'payers',
        direction: 'outward',
        label: 'Prior auth',
        style: 'dashed',
        strength: 0.6,
        layer: 'effects',
        position: 0.7,
        labelSide: 'right',
      },
      {
        id: 'providers-squeezed',
        stakeholder: 'providers',
        direction: 'inward',
        label: 'Consolidation',
        style: 'dashed',
        strength: 0.5,
        layer: 'effects',
        position: 0.7,
        labelSide: 'right',
      },
      {
        id: 'patients-wait',
        stakeholder: 'patients',
        direction: 'inward',
        label: 'Delays compound',
        style: 'dashed',
        strength: 0.4,
        layer: 'effects',
        position: 0.7,
        labelSide: 'left',
      },
    ],
    annotations: [],
    uncertainties: [],
    movementTrails: [],
    layers: { hitech: 'faded', effects: 'active', ai: 'hidden' },
  },

  // ── VISUAL #8: AI Forces Projected ────────────────────────────────────
  {
    id: 8,
    title: 'AI Forces Projected',
    subtitle: 'New Layer on a Deformed Seesaw',
    layout: 'pentagon',
    description:
      'HITECH layer faded. AI layer overlaid with dashed lines and uncertainty markers. Supplier\u2192provider familiar. Counter-arrows: AI scribes push providers up, patient data access adds weight.',
    caption:
      'AI arrives on a seesaw already deformed by fifteen years of structural change. The projected forces follow familiar patterns \u2014 suppliers gain, patients remain peripheral \u2014 but the scale is categorically different.',
    stakeholders: [
      { key: 'patients', visible: true, impact: 0.5 },
      { key: 'providers', visible: true, impact: 0.2 },
      { key: 'payers', visible: true, impact: 1.0 },
      { key: 'government', visible: true, impact: -0.2 },
      { key: 'suppliers', visible: true, impact: 1.8 },
    ],
    forceArrows: [],
    spokeForces: [
      {
        id: 'payers-ai',
        stakeholder: 'payers',
        direction: 'outward',
        label: 'AI denials',
        style: 'projected',
        strength: 0.6,
        layer: 'ai',
        position: 0.7,
        labelSide: 'right',
      },
      {
        id: 'suppliers-ai',
        stakeholder: 'suppliers',
        direction: 'outward',
        label: 'EHR-to-AI',
        style: 'projected',
        strength: 0.6,
        layer: 'ai',
        position: 0.7,
        labelSide: 'left',
      },
      {
        id: 'providers-ai',
        stakeholder: 'providers',
        direction: 'outward',
        label: 'AI scribes',
        style: 'projected',
        strength: 0.5,
        layer: 'ai',
        position: 0.7,
        labelSide: 'right',
      },
      {
        id: 'patients-data',
        stakeholder: 'patients',
        direction: 'outward',
        label: 'Data access',
        style: 'projected',
        strength: 0.4,
        layer: 'ai',
        position: 0.7,
        labelSide: 'left',
      },
    ],
    annotations: [
      {
        id: 'change-hc',
        text: '$13B Change Healthcare acquisition',
        position: { x: 720, y: 170 },
        style: 'uncertainty',
        connectTo: 'payers',
        textAnchor: 'end',
        fontSize: 10,
      },
      {
        id: 'vc-flood',
        text: '$5.6B VC in healthcare AI (2024)',
        position: { x: 80, y: 170 },
        style: 'uncertainty',
        connectTo: 'suppliers',
        textAnchor: 'start',
        fontSize: 10,
      },
    ],
    uncertainties: [
      { id: 'patient-q', stakeholder: 'patients', type: 'question', size: 22, offset: { x: 32, y: -12 } },
    ],
    movementTrails: [],
    layers: { hitech: 'faded', effects: 'faded', ai: 'active' },
  },

  // ── VISUAL #9: Possible Futures (MULTI-STATE) ─────────────────────────
  {
    id: 9,
    title: 'Possible Futures',
    subtitle: 'The Probability Cloud',
    layout: 'pentagon',
    description:
      'The seesaw\u2019s future is not a single position but a cloud of possibilities. Current positions shown solid; ghosted states show how AI could shift the geometry in different directions. This visual should feel fundamentally different from all previous ones.',
    caption:
      'Four ghosted configurations show plausible equilibria. The solid nodes show the present; the ghosts show where the system could land. The seesaw has not decided.',
    stakeholders: [
      { key: 'patients', visible: true, impact: 0.3 },
      { key: 'providers', visible: true, impact: 0 },
      { key: 'payers', visible: true, impact: 1.0 },
      { key: 'government', visible: true, impact: -0.2 },
      { key: 'suppliers', visible: true, impact: 1.5 },
    ],
    forceArrows: [],
    annotations: [],
    uncertainties: [
      { id: 'patient-q-9', stakeholder: 'patients', type: 'question', size: 22, offset: { x: 28, y: 0 } },
    ],
    movementTrails: [],
    layers: { hitech: 'hidden', effects: 'hidden', ai: 'active' },
    ghostedStates: [
      {
        id: 'scenario-a',
        label: 'A: Payer AI Dominates',
        labelPosition: { x: 700, y: 100 },
        stakeholders: [
          { key: 'payers', impact: 2.0 },
          { key: 'providers', impact: -1.5 },
          { key: 'patients', impact: -0.5 },
          { key: 'government', impact: -0.3 },
          { key: 'suppliers', impact: 1.8 },
        ],
        opacity: 0.28,
      },
      {
        id: 'scenario-b',
        label: 'B: Provider AI Rebalances',
        labelPosition: { x: 700, y: 520 },
        stakeholders: [
          { key: 'providers', impact: 1.0 },
          { key: 'payers', impact: 0.5 },
          { key: 'patients', impact: 0.5 },
          { key: 'government', impact: 0 },
          { key: 'suppliers', impact: 1.0 },
        ],
        opacity: 0.28,
      },
      {
        id: 'scenario-c',
        label: 'C: Patient Seat Grows',
        labelPosition: { x: 100, y: 100 },
        stakeholders: [
          { key: 'patients', impact: 1.5 },
          { key: 'providers', impact: 0.3 },
          { key: 'payers', impact: 0.3 },
          { key: 'government', impact: 0.5 },
          { key: 'suppliers', impact: 0.5 },
        ],
        opacity: 0.28,
      },
      {
        id: 'scenario-d',
        label: 'D: Supplier Capture',
        labelPosition: { x: 100, y: 520 },
        stakeholders: [
          { key: 'suppliers', impact: 2.0 },
          { key: 'payers', impact: -0.5 },
          { key: 'providers', impact: -1.0 },
          { key: 'patients', impact: -0.3 },
          { key: 'government', impact: -0.5 },
        ],
        opacity: 0.25,
      },
    ],
  },

  // ── VISUAL #10: The Complete Seesaw ───────────────────────────────────
  {
    id: 10,
    title: 'The Complete Seesaw',
    subtitle: 'Everything the Reader Built',
    layout: 'pentagon',
    description:
      'Full five-seat pentagon in its most complete form. HITECH layer solid/settled. Continued effects dashed. AI layer projected. All labels visible but organized. The cumulative weight of the entire chapter.',
    caption:
      'Three layers of force \u2014 HITECH, its downstream effects, and AI \u2014 coexist on one diagram. This is the five-way seesaw: not a model that produces answers, but a framework that makes the right questions impossible to avoid.',
    stakeholders: [
      { key: 'patients', visible: true, impact: 0.3 },
      { key: 'providers', visible: true, impact: -0.3 },
      { key: 'payers', visible: true, impact: 1.2 },
      { key: 'government', visible: true, impact: -0.3 },
      { key: 'suppliers', visible: true, impact: 1.5 },
    ],
    forceArrows: [],
    spokeForces: [
      // HITECH layer (faded) — inner position
      {
        id: 'hitech-gov-10',
        stakeholder: 'government',
        direction: 'inward',
        label: 'HITECH',
        style: 'solid',
        strength: 0.5,
        layer: 'hitech',
        position: 0.55,
        labelSide: 'left',
      },
      // Effects layer (dashed) — mid position
      {
        id: 'prior-auth-10',
        stakeholder: 'payers',
        direction: 'outward',
        label: 'Prior auth',
        style: 'dashed',
        strength: 0.5,
        layer: 'effects',
        position: 0.4,
        labelSide: 'right',
      },
      {
        id: 'consolidation-10',
        stakeholder: 'providers',
        direction: 'inward',
        label: 'Consolidation',
        style: 'dashed',
        strength: 0.4,
        layer: 'effects',
        position: 0.4,
        labelSide: 'left',
      },
      // AI layer (projected) — outer position
      {
        id: 'ai-denials-10',
        stakeholder: 'payers',
        direction: 'outward',
        label: 'AI denials',
        style: 'projected',
        strength: 0.5,
        layer: 'ai',
        position: 0.85,
        labelSide: 'right',
      },
      {
        id: 'ai-scribes-10',
        stakeholder: 'providers',
        direction: 'outward',
        label: 'AI scribes',
        style: 'projected',
        strength: 0.4,
        layer: 'ai',
        position: 0.85,
        labelSide: 'right',
      },
      {
        id: 'platform-10',
        stakeholder: 'suppliers',
        direction: 'outward',
        label: 'Lock-in',
        style: 'projected',
        strength: 0.5,
        layer: 'ai',
        position: 0.7,
        labelSide: 'left',
      },
    ],
    annotations: [
      {
        id: 'thesis',
        text: 'Who holds power on behalf of patients?',
        position: { x: 400, y: 530 },
        style: 'primary',
        fontSize: 13,
      },
    ],
    uncertainties: [
      { id: 'patient-q-10', stakeholder: 'patients', type: 'question', size: 22, offset: { x: 28, y: -10 } },
    ],
    movementTrails: [],
    layers: { hitech: 'faded', effects: 'active', ai: 'active' },
  },
];
