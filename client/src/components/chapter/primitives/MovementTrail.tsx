import React from 'react';
import { type FillTier, type FillMode, getFillUrl } from './StipplePatterns';

interface MovementTrailProps {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  /** Radius of the ghost circle at the "from" position */
  ghostRadius: number;
  fillTier: FillTier;
  fillMode?: FillMode;
}

export function MovementTrail({
  fromX,
  fromY,
  toX,
  toY,
  ghostRadius,
  fillTier,
  fillMode = 'stipple',
}: MovementTrailProps) {
  const fillUrl = getFillUrl(fillTier, fillMode);

  // Curve control point — perpendicular offset from midpoint
  const midX = (fromX + toX) / 2;
  const midY = (fromY + toY) / 2;
  const dx = toX - fromX;
  const dy = toY - fromY;
  const len = Math.sqrt(dx * dx + dy * dy);
  const curveAmount = len * 0.15;
  const nx = len > 0 ? -dy / len : 0;
  const ny = len > 0 ? dx / len : 0;
  const cpX = midX + nx * curveAmount;
  const cpY = midY + ny * curveAmount;

  return (
    <g opacity={0.35}>
      {/* Ghost circle at previous position */}
      <circle
        cx={fromX}
        cy={fromY}
        r={ghostRadius}
        fill={fillUrl}
        stroke="#171717"
        strokeWidth={1}
        strokeDasharray="3,2"
      />
      {/* Curved trail path */}
      <path
        d={`M ${fromX} ${fromY} Q ${cpX} ${cpY} ${toX} ${toY}`}
        fill="none"
        stroke="#909090"
        strokeWidth={1}
        strokeDasharray="4,3"
      />
    </g>
  );
}
