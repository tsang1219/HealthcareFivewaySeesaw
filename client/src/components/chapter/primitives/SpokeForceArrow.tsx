import React from 'react';
import { CHAPTER_FONT } from './StipplePatterns';
import { PENTAGON_CENTER } from '../layouts/PentagonLayout';
import { FULCRUM_RADIUS } from './FulcrumDisc';

export interface SpokeForceArrowProps {
  /** Position of the stakeholder node */
  nodeX: number;
  nodeY: number;
  nodeRadius: number;
  /** Direction of force: 'outward' = gaining, 'inward' = losing/pressure */
  direction: 'outward' | 'inward';
  /** Label text beside the arrow */
  label: string;
  /** Arrow visual style */
  style?: 'solid' | 'dashed' | 'projected';
  /** 0-1, affects stroke thickness */
  strength?: number;
  /** Where on the spoke the arrow sits (0 = at disc, 1 = at node). Default 0.5 */
  position?: number;
  /** Arrow length as fraction of spoke length. Default 0.3 */
  length?: number;
  /** Which side of the spoke the label sits on */
  labelSide?: 'left' | 'right';
  /** Show the label text */
  showLabel?: boolean;
  /** Center coordinates */
  centerX?: number;
  centerY?: number;
  /** Disc radius */
  discRadius?: number;
  opacity?: number;
  /** 2D offset for repositioning the entire arrow freely */
  arrowDx?: number;
  arrowDy?: number;
  /** 2D offset for repositioning the label independently */
  labelDx?: number;
  labelDy?: number;
}

/**
 * Force arrow that runs along a spoke between the fulcrum disc and a stakeholder node.
 * Replaces the old curved node-to-node ForceArrow for pentagon scenes.
 */
export function SpokeForceArrow({
  nodeX,
  nodeY,
  nodeRadius,
  direction,
  label,
  style = 'solid',
  strength = 0.5,
  position = 0.5,
  length = 0.3,
  labelSide = 'right',
  showLabel = true,
  centerX = PENTAGON_CENTER.x,
  centerY = PENTAGON_CENTER.y,
  discRadius = FULCRUM_RADIUS,
  opacity = 1,
  arrowDx = 0,
  arrowDy = 0,
  labelDx = 0,
  labelDy = 0,
}: SpokeForceArrowProps) {
  // Spoke direction vector
  const dx = nodeX - centerX;
  const dy = nodeY - centerY;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist === 0) return null;

  const ux = dx / dist; // unit vector center → node
  const uy = dy / dist;

  // Available segment: disc edge to node edge
  const spokeStart = discRadius;
  const spokeEnd = dist - nodeRadius;
  const spokeLength = spokeEnd - spokeStart;
  if (spokeLength <= 0) return null;

  // Arrow placement along spoke
  const arrowLen = spokeLength * length;
  const arrowCenter = spokeStart + spokeLength * position;
  const arrowStartDist = arrowCenter - arrowLen / 2;
  const arrowEndDist = arrowCenter + arrowLen / 2;

  // Convert to coordinates
  const ax1 = centerX + ux * arrowStartDist;
  const ay1 = centerY + uy * arrowStartDist;
  const ax2 = centerX + ux * arrowEndDist;
  const ay2 = centerY + uy * arrowEndDist;

  // Direction determines which end gets the arrowhead
  const [rawFromX, rawFromY, rawToX, rawToY] =
    direction === 'outward'
      ? [ax1, ay1, ax2, ay2] // arrowhead at outer end (toward node)
      : [ax2, ay2, ax1, ay1]; // arrowhead at inner end (toward disc)
  // Apply 2D offset so arrows can be freely repositioned
  const fromX = rawFromX + arrowDx;
  const fromY = rawFromY + arrowDy;
  const toX = rawToX + arrowDx;
  const toY = rawToY + arrowDy;

  // Styling — bold enough to read as force, not noise
  const strokeWidth = 2 + strength * 2.5;
  const color = style === 'solid' ? '#404040' : style === 'dashed' ? '#606060' : '#808080';
  const markerId = style === 'solid' ? 'arrowhead' : style === 'dashed' ? 'arrowhead-dashed' : 'arrowhead-projected';
  const dashArray = style === 'solid' ? undefined : style === 'dashed' ? '8,4' : '6,4,2,4';

  // Label position — perpendicular to spoke at arrow midpoint, pushed further out
  const perpX = -uy; // perpendicular vector
  const perpY = ux;
  const side = labelSide === 'right' ? 1 : -1;
  const labelOffsetDist = 24;
  const labelCenterDist = arrowCenter;
  const labelX = centerX + ux * labelCenterDist + perpX * labelOffsetDist * side + arrowDx + labelDx;
  const labelY = centerY + uy * labelCenterDist + perpY * labelOffsetDist * side + arrowDy + labelDy;

  // Label background width estimate
  const labelWidth = label.length * 6.5 + 12;
  const labelHeight = 17;

  return (
    <g opacity={opacity}>
      {/* Arrow line */}
      <line
        x1={fromX}
        y1={fromY}
        x2={toX}
        y2={toY}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={dashArray}
        markerEnd={`url(#${markerId})`}
      />
      {/* Label */}
      {showLabel && label && (
        <>
          {/* White background for readability against spokes/fills */}
          <rect
            x={labelX - labelWidth / 2}
            y={labelY - labelHeight / 2}
            width={labelWidth}
            height={labelHeight}
            fill="white"
            opacity={0.85}
            rx="2"
          />
          <text
            x={labelX}
            y={labelY}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="11"
            fontFamily={CHAPTER_FONT}
            fontWeight="600"
            fill={color}
          >
            {label}
          </text>
        </>
      )}
    </g>
  );
}
