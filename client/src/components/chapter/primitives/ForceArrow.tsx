import React from 'react';
import { CHAPTER_FONT } from './StipplePatterns';

interface ForceArrowProps {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  label: string;
  style?: 'solid' | 'dashed' | 'projected';
  /** 0-1 scale, affects stroke width (1.5 to 5px) */
  strength?: number;
  opacity?: number;
  /** Offset the path with a curve to avoid overlapping other elements */
  curveOffset?: number;
  showLabel?: boolean;
}

export function ForceArrow({
  fromX,
  fromY,
  toX,
  toY,
  label,
  style = 'solid',
  strength = 0.5,
  opacity = 1,
  curveOffset = 0,
  showLabel = true,
}: ForceArrowProps) {
  // Slightly thicker arrows for better visibility
  const strokeWidth = 1.5 + strength * 2;
  const color = style === 'solid' ? '#404040' : style === 'dashed' ? '#606060' : '#808080';
  const markerId = style === 'solid' ? 'arrowhead' : style === 'dashed' ? 'arrowhead-dashed' : 'arrowhead-projected';
  const dashArray = style === 'solid' ? undefined : style === 'dashed' ? '8,4' : '6,4,2,4';

  // Calculate path — straight line or curved
  let pathD: string;
  const midX = (fromX + toX) / 2;
  const midY = (fromY + toY) / 2;

  if (curveOffset !== 0) {
    // Perpendicular offset for curve control point
    const dx = toX - fromX;
    const dy = toY - fromY;
    const len = Math.sqrt(dx * dx + dy * dy);
    const nx = -dy / len; // normal x
    const ny = dx / len;  // normal y
    const cpX = midX + nx * curveOffset;
    const cpY = midY + ny * curveOffset;
    pathD = `M ${fromX} ${fromY} Q ${cpX} ${cpY} ${toX} ${toY}`;
  } else {
    pathD = `M ${fromX} ${fromY} L ${toX} ${toY}`;
  }

  // Label position — at midpoint, offset slightly from the line
  const dx = toX - fromX;
  const dy = toY - fromY;
  const len = Math.sqrt(dx * dx + dy * dy);
  const nx = len > 0 ? -dy / len : 0;
  const ny = len > 0 ? dx / len : 0;
  const labelOffset = curveOffset !== 0 ? curveOffset * 0.5 + 12 : 12;
  const labelX = midX + nx * labelOffset;
  const labelY = midY + ny * labelOffset;

  // Estimate label width for background rect
  const labelWidth = label.length * 5.5 + 8;
  const labelHeight = 14;

  return (
    <g opacity={opacity}>
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={dashArray}
        markerEnd={`url(#${markerId})`}
      />
      {showLabel && label && (
        <>
          {/* White background for label readability */}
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
            fontSize="9"
            fontFamily={CHAPTER_FONT}
            fontWeight="500"
            fill={color}
          >
            {label}
          </text>
        </>
      )}
    </g>
  );
}
