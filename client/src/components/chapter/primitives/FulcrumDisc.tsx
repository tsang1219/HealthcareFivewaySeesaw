import React from 'react';
import { PENTAGON_CENTER } from '../layouts/PentagonLayout';

export const FULCRUM_RADIUS = 22;

interface FulcrumDiscProps {
  cx?: number;
  cy?: number;
  radius?: number;
  opacity?: number;
}

/**
 * The central fulcrum hub that all spokes connect to.
 * Solid dark fill — structural anchor distinct from stakeholder nodes.
 */
export function FulcrumDisc({
  cx = PENTAGON_CENTER.x,
  cy = PENTAGON_CENTER.y,
  radius = FULCRUM_RADIUS,
  opacity = 1,
}: FulcrumDiscProps) {
  return (
    <circle
      cx={cx}
      cy={cy}
      r={radius}
      fill="#808080"
      stroke="#606060"
      strokeWidth={2.5}
      opacity={opacity}
    />
  );
}
