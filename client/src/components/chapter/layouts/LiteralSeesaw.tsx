import React from 'react';
import { type StakeholderKey, StakeholderNode } from '../primitives/StakeholderNode';
import { type FillTier, type FillMode, getFillUrl, CHAPTER_FONT } from '../primitives/StipplePatterns';

interface LiteralSeesawProps {
  centerX?: number;
  centerY?: number;
  beamWidth?: number;
  /** Tilt angle in degrees (0 = level, positive = left side down) */
  tiltAngle?: number;
  leftNode: {
    stakeholderKey: StakeholderKey;
    fillTier: FillTier;
    radius: number;
    label: string;
    sublabel?: string;
  };
  rightNode: {
    stakeholderKey: StakeholderKey;
    fillTier: FillTier;
    radius: number;
    label: string;
    sublabel?: string;
  };
  fillMode?: FillMode;
}

export function LiteralSeesaw({
  centerX = 400,
  centerY = 320,
  beamWidth = 360,
  tiltAngle = 0,
  leftNode,
  rightNode,
  fillMode = 'stipple',
}: LiteralSeesawProps) {
  const halfBeam = beamWidth / 2;
  const beamThickness = 6;
  const fulcrumHeight = 40;
  const fulcrumBase = 50;

  // Calculate beam endpoints based on tilt
  const tiltRad = (tiltAngle * Math.PI) / 180;
  const leftX = centerX - halfBeam * Math.cos(tiltRad);
  const leftY = centerY - halfBeam * Math.sin(tiltRad);
  const rightX = centerX + halfBeam * Math.cos(tiltRad);
  const rightY = centerY + halfBeam * Math.sin(tiltRad);

  // Seat positions (slightly above beam)
  const seatOffset = beamThickness / 2 + 4;
  const leftSeatY = leftY - seatOffset - leftNode.radius;
  const rightSeatY = rightY - seatOffset - rightNode.radius;

  // Fulcrum sits below center
  const fulcrumTop = centerY;
  const fulcrumBottom = centerY + fulcrumHeight;

  return (
    <g>
      {/* Fulcrum — equilateral triangle */}
      <polygon
        points={`
          ${centerX},${fulcrumTop}
          ${centerX - fulcrumBase / 2},${fulcrumBottom}
          ${centerX + fulcrumBase / 2},${fulcrumBottom}
        `}
        fill="none"
        stroke="#171717"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Ground line */}
      <line
        x1={centerX - fulcrumBase * 0.8}
        y1={fulcrumBottom}
        x2={centerX + fulcrumBase * 0.8}
        y2={fulcrumBottom}
        stroke="#171717"
        strokeWidth="1.5"
      />

      {/* Beam */}
      <line
        x1={leftX}
        y1={leftY}
        x2={rightX}
        y2={rightY}
        stroke="#171717"
        strokeWidth={beamThickness}
        strokeLinecap="round"
      />

      {/* Left seat node */}
      <StakeholderNode
        stakeholderKey={leftNode.stakeholderKey}
        x={leftX}
        y={leftSeatY}
        radius={leftNode.radius}
        fillTier={leftNode.fillTier}
        fillMode={fillMode}
      />

      {/* Right seat node */}
      <StakeholderNode
        stakeholderKey={rightNode.stakeholderKey}
        x={rightX}
        y={rightSeatY}
        radius={rightNode.radius}
        fillTier={rightNode.fillTier}
        fillMode={fillMode}
      />

      {/* Left label */}
      <text
        x={leftX}
        y={leftSeatY - leftNode.radius - 18}
        textAnchor="middle"
        fontSize="15"
        fontFamily={CHAPTER_FONT}
        fontWeight="700"
        fill="#000000"
      >
        {leftNode.label}
      </text>

      {/* Right label */}
      <text
        x={rightX}
        y={rightSeatY - rightNode.radius - 18}
        textAnchor="middle"
        fontSize="15"
        fontFamily={CHAPTER_FONT}
        fontWeight="700"
        fill="#000000"
      >
        {rightNode.label}
      </text>
    </g>
  );
}
