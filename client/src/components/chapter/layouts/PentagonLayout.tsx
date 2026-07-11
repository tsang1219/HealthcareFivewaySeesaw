import React from 'react';
import { type StakeholderKey, STAKEHOLDER_ANGLES, StakeholderNode } from '../primitives/StakeholderNode';
import { type FillTier, type FillMode, getFillUrl, impactToRadius } from '../primitives/StipplePatterns';
import { FulcrumDisc, FULCRUM_RADIUS } from '../primitives/FulcrumDisc';

/** ViewBox constants for the pentagon layout */
export const PENTAGON_VIEWBOX = { width: 800, height: 600 };
export const PENTAGON_CENTER = { x: 400, y: 320 };
export const PENTAGON_BASE_RADIUS = 180;

export interface StakeholderPosition {
  key: StakeholderKey;
  x: number;
  y: number;
  radius: number;
  angle: number;
}

/**
 * Calculate the position of a stakeholder node in the pentagon layout.
 * Ported from PrintReadySeesaw.jsx calculatePosition(), adapted for 800x600.
 */
export function calculatePosition(
  angle: number,
  impact: number,
  centerX: number = PENTAGON_CENTER.x,
  centerY: number = PENTAGON_CENTER.y,
  baseRadius: number = PENTAGON_BASE_RADIUS,
): { x: number; y: number } {
  const baselineRadius = baseRadius * 0.65;
  const maxExtension = baseRadius * 0.55;

  // Winners extend outward, losers contract inward
  const radius = baselineRadius + (impact * maxExtension / 2);
  const clampedRadius = Math.max(baseRadius * 0.2, Math.min(baseRadius * 1.3, radius));

  const angleRad = (angle * Math.PI) / 180;
  return {
    x: centerX + clampedRadius * Math.cos(angleRad),
    y: centerY - clampedRadius * Math.sin(angleRad),
  };
}

/**
 * Calculate all stakeholder positions for a given scene configuration.
 */
export function calculateAllPositions(
  stakeholders: Array<{
    key: StakeholderKey;
    impact: number;
    angle?: number;
  }>,
): StakeholderPosition[] {
  return stakeholders.map((s) => {
    const angle = s.angle ?? STAKEHOLDER_ANGLES[s.key];
    const pos = calculatePosition(angle, s.impact);
    const radius = impactToRadius(s.impact);
    return { key: s.key, x: pos.x, y: pos.y, radius, angle };
  });
}

interface PentagonBaseProps {
  /** Show the dashed baseline circle */
  showBaseline?: boolean;
  /** Show the center dot */
  showCenter?: boolean;
}

/**
 * Renders the pentagon base elements (center dot, baseline circle).
 * Individual scenes compose this with their own nodes and arrows.
 */
export function PentagonBase({ showBaseline = true, showCenter = true }: PentagonBaseProps) {
  return (
    <g>
      {/* Baseline reference circle — where neutral (impact=0) sits */}
      {showBaseline && (
        <circle
          cx={PENTAGON_CENTER.x}
          cy={PENTAGON_CENTER.y}
          r={PENTAGON_BASE_RADIUS * 0.65}
          fill="none"
          stroke="#c0c0c0"
          strokeWidth="1"
          strokeDasharray="6,4"
        />
      )}
      {/* Fulcrum disc — structural hub connecting all spokes */}
      {showCenter && <FulcrumDisc />}
    </g>
  );
}

interface SpokeProps {
  centerX?: number;
  centerY?: number;
  targetX: number;
  targetY: number;
  fillTier: FillTier;
  fillMode?: FillMode;
  opacity?: number;
  /** Scale spoke width proportionally to node size */
  nodeRadius?: number;
  /** Radius of the fulcrum disc — spoke starts at disc edge */
  discRadius?: number;
  /** Stroke style — dashed for ghosted/transitional elements */
  strokeStyle?: 'solid' | 'dashed';
}

/**
 * Renders a spoke from fulcrum disc edge to a stakeholder position.
 * Spoke thickness scales with node radius.
 */
export function Spoke({
  centerX = PENTAGON_CENTER.x,
  centerY = PENTAGON_CENTER.y,
  targetX,
  targetY,
  fillTier,
  fillMode = 'stipple',
  opacity = 1,
  nodeRadius = 22,
  discRadius = FULCRUM_RADIUS,
  strokeStyle = 'solid',
}: SpokeProps) {
  const fillUrl = getFillUrl(fillTier, fillMode);
  // Scale spoke width: 5px at 12px radius, 7px at 22px, 9px at 34px
  const spokeWidth = Math.max(4, Math.min(9, 3 + (nodeRadius / 22) * 4));

  // Offset spoke start to disc edge
  const dx = targetX - centerX;
  const dy = targetY - centerY;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const startX = dist > 0 ? centerX + (dx / dist) * discRadius : centerX;
  const startY = dist > 0 ? centerY + (dy / dist) * discRadius : centerY;

  const dashArray = strokeStyle === 'dashed' ? '6,4' : undefined;

  return (
    <g opacity={opacity}>
      {/* Spoke outline (black border) */}
      <line
        x1={startX}
        y1={startY}
        x2={targetX}
        y2={targetY}
        stroke="#171717"
        strokeWidth={spokeWidth + 3}
        strokeLinecap="round"
        strokeDasharray={dashArray}
      />
      {/* Spoke fill (stippled interior) */}
      <line
        x1={startX}
        y1={startY}
        x2={targetX}
        y2={targetY}
        stroke={fillUrl}
        strokeWidth={spokeWidth}
        strokeLinecap="round"
        strokeDasharray={dashArray}
      />
    </g>
  );
}
