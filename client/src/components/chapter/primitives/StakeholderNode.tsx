import React from 'react';
import { type FillTier, type FillMode, getFillUrl } from './StipplePatterns';

export type StakeholderKey = 'patients' | 'providers' | 'payers' | 'government' | 'suppliers';

/** SVG icon paths for each stakeholder (24x24 viewbox) */
const ICONS: Record<StakeholderKey, string> = {
  patients: 'M12 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm0 8c-4 0-7 2-7 4v2h14v-2c0-2-3-4-7-4z',
  payers: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-1.5c-1.5-.3-2.7-1.2-2.9-2.6h1.8c.2.8.8 1.3 2.1 1.3 1.4 0 1.8-.7 1.8-1.2 0-.6-.4-1.2-2-1.6-1.8-.4-3.2-1.1-3.2-2.7 0-1.3 1-2.3 2.4-2.6V5h2v1.5c1.4.3 2.3 1.3 2.4 2.5h-1.8c-.1-.8-.6-1.2-1.6-1.2-1 0-1.6.5-1.6 1.1 0 .5.4 1 1.9 1.4 1.9.4 3.3 1.2 3.3 2.9 0 1.4-1.1 2.4-2.6 2.7V17z',
  providers: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z',
  government: 'M12 3L2 8v2h20V8L12 3zm0 2.5l6 3h-12l6-3zM4 12v7h3v-7H4zm5 0v7h3v-7H9zm5 0v7h3v-7h-3zm5 0v7h3v-7h-3zM2 21h20v2H2v-2z',
  suppliers: 'M7 2v2h1v5.2L4.3 16c-.9 1.4-.4 3.2 1 4.1.5.3 1 .4 1.5.4h10.4c1.7 0 3-1.3 3-3 0-.5-.1-1-.4-1.5L16 9.2V4h1V2H7zm2 2h6v5.5l3.5 6.5H5.5L9 9.5V4z',
};

const STAKEHOLDER_NAMES: Record<StakeholderKey, string> = {
  patients: 'Patients',
  providers: 'Providers',
  payers: 'Payers',
  government: 'Government',
  suppliers: 'Suppliers',
};

export function getStakeholderName(key: StakeholderKey): string {
  return STAKEHOLDER_NAMES[key];
}

interface StakeholderNodeProps {
  stakeholderKey: StakeholderKey;
  x: number;
  y: number;
  radius: number;
  fillTier: FillTier;
  fillMode?: FillMode;
  opacity?: number;
  strokeStyle?: 'solid' | 'dashed';
  showIcon?: boolean;
}

export function StakeholderNode({
  stakeholderKey,
  x,
  y,
  radius,
  fillTier,
  fillMode = 'stipple',
  opacity = 1,
  strokeStyle = 'solid',
  showIcon = true,
}: StakeholderNodeProps) {
  const fillUrl = getFillUrl(fillTier, fillMode);
  const iconPath = ICONS[stakeholderKey];
  // Hide icons when radius is too small to fit them
  const shouldShowIcon = showIcon && radius >= 14;
  // Scale icon proportionally to radius — larger for better readability
  // At radius 22 → scale ~1.1, at radius 34 → scale ~1.7
  const iconScale = (radius / 22) * 1.1;
  const iconOffset = 12 * iconScale; // center the icon

  return (
    <g opacity={opacity}>
      {/* Stakeholder circle */}
      <circle
        cx={x}
        cy={y}
        r={radius}
        fill={fillUrl}
        stroke="#171717"
        strokeWidth={radius >= 16 ? 2.5 : 1.5}
        strokeDasharray={strokeStyle === 'dashed' ? '4,3' : undefined}
      />
      {/* Icon inside circle */}
      {shouldShowIcon && (
        <g transform={`translate(${x - iconOffset}, ${y - iconOffset}) scale(${iconScale})`}>
          <path d={iconPath} fill="#171717" />
        </g>
      )}
    </g>
  );
}

/** Default pentagon angles for each stakeholder */
export const STAKEHOLDER_ANGLES: Record<StakeholderKey, number> = {
  patients: 90,
  payers: 18,
  providers: -54,
  government: -126,
  suppliers: 162,
};

/** All stakeholder keys in render order */
export const STAKEHOLDER_KEYS: StakeholderKey[] = [
  'patients',
  'payers',
  'providers',
  'government',
  'suppliers',
];
