import React from 'react';
import { CHAPTER_FONT } from './StipplePatterns';

export type AnnotationStyle = 'primary' | 'secondary' | 'uncertainty';

interface AnnotationLabelProps {
  text: string;
  x: number;
  y: number;
  style?: AnnotationStyle;
  /** Max width before text wraps (characters) */
  maxWidth?: number;
  /** Draw a thin connector line to this point */
  connectTo?: { x: number; y: number };
  textAnchor?: 'start' | 'middle' | 'end';
  fontSize?: number;
}

const STYLE_MAP: Record<AnnotationStyle, { color: string; weight: number; opacity: number }> = {
  primary: { color: '#171717', weight: 600, opacity: 1 },
  secondary: { color: '#505050', weight: 400, opacity: 0.85 },
  uncertainty: { color: '#707070', weight: 400, opacity: 0.7 },
};

/** Simple word-wrap: split text into lines of maxChars width */
function wrapText(text: string, maxChars: number): string[] {
  if (text.length <= maxChars) return [text];
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    if (current.length + word.length + 1 > maxChars && current.length > 0) {
      lines.push(current);
      current = word;
    } else {
      current = current ? `${current} ${word}` : word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function AnnotationLabel({
  text,
  x,
  y,
  style = 'primary',
  maxWidth = 50,
  connectTo,
  textAnchor = 'middle',
  fontSize = 10,
}: AnnotationLabelProps) {
  const { color, weight, opacity } = STYLE_MAP[style];
  const lines = wrapText(text, maxWidth);
  const lineHeight = fontSize * 1.3;

  return (
    <g opacity={opacity}>
      {/* Connector line */}
      {connectTo && (
        <line
          x1={x}
          y1={y}
          x2={connectTo.x}
          y2={connectTo.y}
          stroke="#c0c0c0"
          strokeWidth={0.75}
          strokeDasharray="3,2"
        />
      )}
      {/* Text lines */}
      {lines.map((line, i) => (
        <text
          key={i}
          x={x}
          y={y + i * lineHeight}
          textAnchor={textAnchor}
          dominantBaseline="central"
          fontSize={fontSize}
          fontFamily={CHAPTER_FONT}
          fontWeight={weight}
          fill={color}
        >
          {line}
        </text>
      ))}
    </g>
  );
}
