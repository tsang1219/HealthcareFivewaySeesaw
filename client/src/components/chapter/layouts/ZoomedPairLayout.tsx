import React from 'react';
import { type StakeholderKey, StakeholderNode } from '../primitives/StakeholderNode';
import { type FillTier, type FillMode, CHAPTER_FONT } from '../primitives/StipplePatterns';

interface PairNode {
  stakeholderKey: StakeholderKey;
  fillTier: FillTier;
  radius: number;
  label: string;
  sublabel?: string;
}

interface ZoomedPairLayoutProps {
  leftNode: PairNode;
  rightNode: PairNode;
  /** Optional small node shown at bottom edge */
  edgeNode?: PairNode & { position: 'bottom' | 'top' };
  centerX?: number;
  centerY?: number;
  spread?: number;
  fillMode?: FillMode;
}

/**
 * Isolates two stakeholders in a focused horizontal layout.
 * Used for Visual #8 (payer-provider AI arms race, level).
 */
export function ZoomedPairLayout({
  leftNode,
  rightNode,
  edgeNode,
  centerX = 400,
  centerY = 280,
  spread = 200,
  fillMode = 'stipple',
}: ZoomedPairLayoutProps) {
  const leftX = centerX - spread;
  const rightX = centerX + spread;

  // Edge node position
  const edgeX = centerX;
  const edgeY = edgeNode?.position === 'top' ? centerY - 160 : centerY + 140;

  return (
    <g>
      {/* Connecting line between the pair (thin, indicates relationship) */}
      <line
        x1={leftX + leftNode.radius + 4}
        y1={centerY}
        x2={rightX - rightNode.radius - 4}
        y2={centerY}
        stroke="#c0c0c0"
        strokeWidth="1"
        strokeDasharray="6,4"
      />

      {/* Left node */}
      <StakeholderNode
        stakeholderKey={leftNode.stakeholderKey}
        x={leftX}
        y={centerY}
        radius={leftNode.radius}
        fillTier={leftNode.fillTier}
        fillMode={fillMode}
      />
      <text
        x={leftX}
        y={centerY - leftNode.radius - 18}
        textAnchor="middle"
        fontSize="15"
        fontFamily={CHAPTER_FONT}
        fontWeight="700"
        fill="#000000"
      >
        {leftNode.label}
      </text>

      {/* Right node */}
      <StakeholderNode
        stakeholderKey={rightNode.stakeholderKey}
        x={rightX}
        y={centerY}
        radius={rightNode.radius}
        fillTier={rightNode.fillTier}
        fillMode={fillMode}
      />
      <text
        x={rightX}
        y={centerY - rightNode.radius - 18}
        textAnchor="middle"
        fontSize="15"
        fontFamily={CHAPTER_FONT}
        fontWeight="700"
        fill="#000000"
      >
        {rightNode.label}
      </text>

      {/* Edge node (e.g., patients at the periphery) */}
      {edgeNode && (
        <g>
          {/* Connector line to center */}
          <line
            x1={edgeX}
            y1={edgeY + (edgeNode.position === 'top' ? edgeNode.radius + 4 : -edgeNode.radius - 4)}
            x2={centerX}
            y2={centerY}
            stroke="#d0d0d0"
            strokeWidth="0.75"
            strokeDasharray="4,3"
          />
          <StakeholderNode
            stakeholderKey={edgeNode.stakeholderKey}
            x={edgeX}
            y={edgeY}
            radius={edgeNode.radius}
            fillTier={edgeNode.fillTier}
            fillMode={fillMode}
          />
          <text
            x={edgeX}
            y={edgeY + edgeNode.radius + 20}
            textAnchor="middle"
            fontSize="13"
            fontFamily={CHAPTER_FONT}
            fontWeight="700"
            fill="#000000"
          >
            {edgeNode.label}
          </text>
        </g>
      )}
    </g>
  );
}
