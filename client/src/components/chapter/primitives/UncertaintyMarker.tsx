import React from 'react';
import { CHAPTER_FONT } from './StipplePatterns';

type MarkerType = 'question' | 'dashed-outline' | 'range';

interface UncertaintyMarkerProps {
  x: number;
  y: number;
  type: MarkerType;
  size?: number;
  opacity?: number;
}

export function UncertaintyMarker({
  x,
  y,
  type,
  size = 20,
  opacity = 0.7,
}: UncertaintyMarkerProps) {
  switch (type) {
    case 'question':
      return (
        <text
          x={x}
          y={y}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={size}
          fontFamily={CHAPTER_FONT}
          fontWeight="700"
          fill="#707070"
          opacity={opacity}
        >
          ?
        </text>
      );

    case 'dashed-outline':
      return (
        <circle
          cx={x}
          cy={y}
          r={size}
          fill="none"
          stroke="#909090"
          strokeWidth={1.5}
          strokeDasharray="5,3"
          opacity={opacity}
        />
      );

    case 'range': {
      // Two thin arrows diverging from the position — forking possibilities
      const spread = size * 0.6;
      const length = size * 1.5;
      return (
        <g opacity={opacity}>
          {/* Upward fork */}
          <line
            x1={x}
            y1={y}
            x2={x - spread}
            y2={y - length}
            stroke="#909090"
            strokeWidth={1}
            strokeDasharray="4,3"
            markerEnd="url(#arrowhead-projected)"
          />
          {/* Downward fork */}
          <line
            x1={x}
            y1={y}
            x2={x + spread}
            y2={y + length}
            stroke="#909090"
            strokeWidth={1}
            strokeDasharray="4,3"
            markerEnd="url(#arrowhead-projected)"
          />
        </g>
      );
    }
  }
}
