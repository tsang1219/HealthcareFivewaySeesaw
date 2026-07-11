import React from 'react';

/**
 * SVG <defs> block with 5-tier stipple patterns and arrowhead markers.
 * Ported from PrintReadySeesaw.jsx with arrowhead additions.
 */
export function StipplePatterns() {
  return (
    <defs>
      {/* Dense hatching for big winners (+1.5 to +2) — tight diagonal lines */}
      <pattern id="stippleDense" patternUnits="userSpaceOnUse" width="4" height="4" patternTransform="rotate(45)">
        <rect width="4" height="4" fill="#f0f0f0" />
        <line x1="0" y1="0" x2="0" y2="4" stroke="#303030" strokeWidth="1" />
      </pattern>
      {/* Medium hatching for winners (+0.5 to +1.5) */}
      <pattern id="stippleMedium" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)">
        <rect width="5" height="5" fill="#f2f2f2" />
        <line x1="0" y1="0" x2="0" y2="5" stroke="#404040" strokeWidth="0.75" />
      </pattern>
      {/* Sparse hatching for neutral (-0.5 to +0.5) */}
      <pattern id="stippleSparse" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
        <rect width="6" height="6" fill="#f5f5f5" />
        <line x1="0" y1="0" x2="0" y2="6" stroke="#505050" strokeWidth="0.6" />
      </pattern>
      {/* Very sparse hatching for loss (-1.5 to -0.5) */}
      <pattern id="stippleVerySparse" patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(45)">
        <rect width="8" height="8" fill="#f8f8f8" />
        <line x1="0" y1="0" x2="0" y2="8" stroke="#606060" strokeWidth="0.5" />
      </pattern>
      {/* Minimal hatching for big loss (-2 to -1.5) */}
      <pattern id="stippleMinimal" patternUnits="userSpaceOnUse" width="12" height="12" patternTransform="rotate(45)">
        <rect width="12" height="12" fill="#fafafa" />
        <line x1="0" y1="0" x2="0" y2="12" stroke="#707070" strokeWidth="0.4" />
      </pattern>

      {/* Solid grayscale alternatives */}
      <pattern id="solidDense" patternUnits="userSpaceOnUse" width="1" height="1">
        <rect width="1" height="1" fill="#404040" />
      </pattern>
      <pattern id="solidMedium" patternUnits="userSpaceOnUse" width="1" height="1">
        <rect width="1" height="1" fill="#707070" />
      </pattern>
      <pattern id="solidSparse" patternUnits="userSpaceOnUse" width="1" height="1">
        <rect width="1" height="1" fill="#a0a0a0" />
      </pattern>
      <pattern id="solidVerySparse" patternUnits="userSpaceOnUse" width="1" height="1">
        <rect width="1" height="1" fill="#c8c8c8" />
      </pattern>
      <pattern id="solidMinimal" patternUnits="userSpaceOnUse" width="1" height="1">
        <rect width="1" height="1" fill="#e8e8e8" />
      </pattern>

      {/* Arrowhead markers for force arrows — clean, proportional triangles */}
      <marker
        id="arrowhead"
        markerWidth="12"
        markerHeight="9"
        refX="11"
        refY="4.5"
        orient="auto"
        markerUnits="userSpaceOnUse"
      >
        <polygon points="0 0.5, 12 4.5, 0 8.5" fill="#404040" />
      </marker>
      <marker
        id="arrowhead-dashed"
        markerWidth="12"
        markerHeight="9"
        refX="11"
        refY="4.5"
        orient="auto"
        markerUnits="userSpaceOnUse"
      >
        <polygon points="0 0.5, 12 4.5, 0 8.5" fill="#606060" />
      </marker>
      <marker
        id="arrowhead-projected"
        markerWidth="12"
        markerHeight="9"
        refX="11"
        refY="4.5"
        orient="auto"
        markerUnits="userSpaceOnUse"
      >
        <polygon points="0 0.5, 12 4.5, 0 8.5" fill="#808080" />
      </marker>
    </defs>
  );
}

/** Font for all chapter SVG labels and callouts */
export const CHAPTER_FONT = "'IBM Plex Sans', sans-serif";

export type FillTier = 1 | 2 | 3 | 4 | 5;
export type FillMode = 'stipple' | 'solid';

const stippleMap: Record<FillTier, string> = {
  1: 'stippleDense',
  2: 'stippleMedium',
  3: 'stippleSparse',
  4: 'stippleVerySparse',
  5: 'stippleMinimal',
};

const solidMap: Record<FillTier, string> = {
  1: 'solidDense',
  2: 'solidMedium',
  3: 'solidSparse',
  4: 'solidVerySparse',
  5: 'solidMinimal',
};

const tierLabels: Record<FillTier, string> = {
  1: 'Big Win',
  2: 'Win',
  3: 'Neutral',
  4: 'Loss',
  5: 'Big Loss',
};

export function getFillPatternId(tier: FillTier, mode: FillMode = 'stipple'): string {
  return mode === 'solid' ? solidMap[tier] : stippleMap[tier];
}

export function getFillUrl(tier: FillTier, mode: FillMode = 'stipple'): string {
  return `url(#${getFillPatternId(tier, mode)})`;
}

export function getTierLabel(tier: FillTier): string {
  return tierLabels[tier];
}

/** Map an impact score (-2 to +2) to a fill tier */
export function impactToTier(impact: number): FillTier {
  if (impact >= 1.5) return 1;
  if (impact >= 0.5) return 2;
  if (impact > -0.5) return 3;
  if (impact > -1.5) return 4;
  return 5;
}

/** Map an impact score (-2 to +2) to a node radius */
export function impactToRadius(impact: number): number {
  // Range: 12px (big loss) to 34px (big win), 22px neutral
  const clamped = Math.max(-2, Math.min(2, impact));
  // Linear interpolation: -2 -> 12, 0 -> 22, +2 -> 34
  if (clamped >= 0) {
    return 22 + (clamped / 2) * 12; // 22 to 34
  }
  return 22 + (clamped / 2) * 10; // 22 to 12
}
