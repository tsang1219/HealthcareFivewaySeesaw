import React from 'react';
import type { ChapterScene, SceneForceArrow, SpokeForce } from './scenes/sceneData';
import type { FillMode } from './primitives/StipplePatterns';
import { impactToTier, impactToRadius, CHAPTER_FONT } from './primitives/StipplePatterns';
import { StakeholderNode, STAKEHOLDER_ANGLES, type StakeholderKey } from './primitives/StakeholderNode';
import { ForceArrow } from './primitives/ForceArrow';
import { LayerGroup } from './primitives/LayerGroup';
import { AnnotationLabel } from './primitives/AnnotationLabel';
import { MovementTrail } from './primitives/MovementTrail';
import { UncertaintyMarker } from './primitives/UncertaintyMarker';
import {
  calculatePosition,
  PentagonBase,
  Spoke,
  PENTAGON_CENTER,
} from './layouts/PentagonLayout';
import { LiteralSeesaw } from './layouts/LiteralSeesaw';
import { ZoomedPairLayout } from './layouts/ZoomedPairLayout';
import { SpokeForceArrow } from './primitives/SpokeForceArrow';
import { FULCRUM_RADIUS } from './primitives/FulcrumDisc';

// ─── Types ───────────────────────────────────────────────────────────────

export type ElementType = 'title' | 'subtitle' | 'annotation' | 'caption' | 'label' | 'sublabel';

export interface EditHandlers {
  /** Unified mousedown for any draggable/selectable element */
  onElementMouseDown: (e: React.MouseEvent, type: ElementType, id: string) => void;
  /** Currently selected element (for highlight) */
  selectedElement?: { type: ElementType; id: string } | null;
  /** Positional offsets */
  titleOffset?: { dx: number; dy: number };
  subtitleOffset?: { dx: number; dy: number };
  captionOffset?: { dx: number; dy: number };
  labelOffsets?: Record<string, { dx: number; dy: number }>;
  /** Text overrides (merged at render time for elements not in ChapterScene) */
  titleText?: string;
  subtitleText?: string;
  captionText?: string;
  /** Font size overrides */
  titleFontSize?: number;
  subtitleFontSize?: number;
  captionFontSize?: number;
  annotationFontSizes?: Record<string, number>;
  labelFontSizes?: Record<string, number>;
  /** Global (category-level) font size fallbacks */
  globalLabelFontSize?: number;
  globalAnnotationFontSize?: number;
  globalSublabelFontSize?: number;
  /** Caption wrap width in characters */
  captionWrapWidth?: number;
}

interface SceneRendererProps {
  scene: ChapterScene;
  fillMode?: FillMode;
  showLabels?: boolean;
  showAnnotations?: boolean;
  editHandlers?: EditHandlers;
}

// ─── Helpers ──────────────────────────────────────────────────────────────

/** Word-wrap text for SVG caption rendering */
function wrapCaptionText(text: string, maxChars: number = 80): string[] {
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

/** Check if an element is currently selected */
function isSelected(eh: EditHandlers | undefined, type: ElementType, id: string): boolean {
  return !!eh?.selectedElement && eh.selectedElement.type === type && eh.selectedElement.id === id;
}

/** Resolve a force arrow's endpoint coordinates */
function resolveArrowEndpoints(
  arrow: SceneForceArrow,
  positionMap: Map<StakeholderKey, { x: number; y: number; radius: number }>,
): { fromX: number; fromY: number; toX: number; toY: number } | null {
  let fromPos: { x: number; y: number; radius: number } | undefined;
  let toPos: { x: number; y: number; radius: number } | undefined;

  if (arrow.from === 'external') {
    const target = arrow.to === 'center'
      ? { x: PENTAGON_CENTER.x, y: PENTAGON_CENTER.y, radius: FULCRUM_RADIUS }
      : positionMap.get(arrow.to as StakeholderKey);
    if (!target) return null;
    const dx = target.x - PENTAGON_CENTER.x;
    const dy = target.y - PENTAGON_CENTER.y;
    const len = Math.sqrt(dx * dx + dy * dy);
    const nx = len > 0 ? dx / len : 0;
    const ny = len > 0 ? dy / len : -1;
    fromPos = { x: target.x + nx * 80, y: target.y + ny * 80, radius: 0 };
    toPos = target;
  } else {
    fromPos = positionMap.get(arrow.from);
    toPos = arrow.to === 'center'
      ? { x: PENTAGON_CENTER.x, y: PENTAGON_CENTER.y, radius: FULCRUM_RADIUS }
      : positionMap.get(arrow.to as StakeholderKey);
  }

  if (!fromPos || !toPos) return null;

  const dx = toPos.x - fromPos.x;
  const dy = toPos.y - fromPos.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  if (dist === 0) return null;
  const nx = dx / dist;
  const ny = dy / dist;

  return {
    fromX: fromPos.x + nx * (fromPos.radius + 4),
    fromY: fromPos.y + ny * (fromPos.radius + 4),
    toX: toPos.x - nx * (toPos.radius + 4),
    toY: toPos.y - ny * (toPos.radius + 4),
  };
}

// ─── Pentagon Scene View ──────────────────────────────────────────────────

function PentagonSceneView({
  scene,
  fillMode,
  showLabels,
  showAnnotations,
  editHandlers,
}: SceneRendererProps) {
  const positionMap = new Map<StakeholderKey, { x: number; y: number; radius: number }>();
  const visibleStakeholders = scene.stakeholders.filter((s) => s.visible);
  const isEditing = !!editHandlers;

  for (const s of visibleStakeholders) {
    const angle = s.angle ?? STAKEHOLDER_ANGLES[s.key];
    const pos = calculatePosition(angle, s.impact);
    const radius = impactToRadius(s.impact);
    positionMap.set(s.key, { ...pos, radius });
  }

  // Group force arrows by layer (old system)
  const layerArrows: Record<string, SceneForceArrow[]> = {
    hitech: [], effects: [], ai: [], base: [],
  };
  for (const arrow of scene.forceArrows) {
    layerArrows[arrow.layer]?.push(arrow);
  }

  // Group spoke forces by layer (new system)
  const layerSpokeForces: Record<string, SpokeForce[]> = {
    hitech: [], effects: [], ai: [], base: [],
  };
  for (const sf of scene.spokeForces ?? []) {
    layerSpokeForces[sf.layer]?.push(sf);
  }

  const renderArrows = (arrows: SceneForceArrow[]) =>
    arrows.map((arrow) => {
      const endpoints = resolveArrowEndpoints(arrow, positionMap);
      if (!endpoints) return null;
      return (
        <ForceArrow
          key={arrow.id}
          fromX={endpoints.fromX}
          fromY={endpoints.fromY}
          toX={endpoints.toX}
          toY={endpoints.toY}
          label={arrow.label}
          style={arrow.style}
          strength={arrow.strength}
          curveOffset={arrow.curveOffset}
          showLabel={showAnnotations}
        />
      );
    });

  return (
    <g>
      <PentagonBase />

      {/* Render layers in order: hitech (back) → effects → ai (front) */}
      <LayerGroup visibility={scene.layers.hitech}>
        {renderArrows(layerArrows.hitech)}
      </LayerGroup>
      <LayerGroup visibility={scene.layers.effects}>
        {renderArrows(layerArrows.effects)}
      </LayerGroup>
      <LayerGroup visibility={scene.layers.ai}>
        {renderArrows(layerArrows.ai)}
      </LayerGroup>
      {renderArrows(layerArrows.base)}

      {/* Movement trails (rendered before nodes so nodes are on top) */}
      {scene.movementTrails.map((trail) => {
        const currentPos = positionMap.get(trail.stakeholder);
        if (!currentPos) return null;
        const fromAngle = trail.fromAngle ?? STAKEHOLDER_ANGLES[trail.stakeholder];
        const fromPos = calculatePosition(fromAngle, trail.fromImpact);
        const ghostRadius = impactToRadius(trail.fromImpact);
        return (
          <MovementTrail
            key={trail.id}
            fromX={fromPos.x}
            fromY={fromPos.y}
            toX={currentPos.x}
            toY={currentPos.y}
            ghostRadius={ghostRadius}
            fillTier={impactToTier(trail.fromImpact)}
            fillMode={fillMode}
          />
        );
      })}

      {/* Ghosted future states (rendered BEHIND solid nodes) */}
      {scene.ghostedStates?.map((gs) => {
        const ghostOpacity = gs.opacity ?? 0.18;
        return (
          <g key={gs.id} opacity={ghostOpacity}>
            {gs.stakeholders.map((gStk) => {
              const angle = STAKEHOLDER_ANGLES[gStk.key];
              const pos = calculatePosition(angle, gStk.impact);
              const radius = impactToRadius(gStk.impact);
              const tier = impactToTier(gStk.impact);
              return (
                <g key={`${gs.id}-${gStk.key}`}>
                  <Spoke
                    targetX={pos.x}
                    targetY={pos.y}
                    fillTier={tier}
                    fillMode={fillMode}
                    nodeRadius={radius}
                    opacity={0.5}
                    strokeStyle="dashed"
                  />
                  <StakeholderNode
                    stakeholderKey={gStk.key}
                    x={pos.x}
                    y={pos.y}
                    radius={radius}
                    fillTier={tier}
                    fillMode={fillMode}
                    strokeStyle="dashed"
                  />
                </g>
              );
            })}
            {/* Scenario label with background for readability */}
            {(() => {
              const gAnchor = gs.labelPosition.x < 400 ? 'start' : 'end';
              const gLabelW = gs.label.length * 6 + 8;
              const gLabelX = gAnchor === 'start' ? gs.labelPosition.x : gs.labelPosition.x - gLabelW;
              return (
                <>
                  <rect
                    x={gLabelX}
                    y={gs.labelPosition.y - 8}
                    width={gLabelW}
                    height={16}
                    fill="white"
                    opacity={0.7}
                    rx="2"
                  />
                  <text
                    x={gs.labelPosition.x}
                    y={gs.labelPosition.y}
                    textAnchor={gAnchor}
                    dominantBaseline="central"
                    fontSize="10"
                    fontFamily={CHAPTER_FONT}
                    fontWeight="500"
                    fill="#606060"
                    fontStyle="italic"
                  >
                    {gs.label}
                  </text>
                </>
              );
            })()}
          </g>
        );
      })}

      {/* Spokes and nodes */}
      {visibleStakeholders.map((s) => {
        const pos = positionMap.get(s.key)!;
        const tier = impactToTier(s.impact);
        return (
          <g key={s.key}>
            <Spoke
              targetX={pos.x}
              targetY={pos.y}
              fillTier={tier}
              fillMode={fillMode}
              nodeRadius={pos.radius}
              opacity={s.opacity}
              strokeStyle={s.strokeStyle}
            />
            <StakeholderNode
              stakeholderKey={s.key}
              x={pos.x}
              y={pos.y}
              radius={pos.radius}
              fillTier={tier}
              fillMode={fillMode}
              opacity={s.opacity}
              strokeStyle={s.strokeStyle}
            />
          </g>
        );
      })}

      {/* Spoke-aligned force arrows (new system — rendered above spokes) */}
      {(['hitech', 'effects', 'ai'] as const).map((layer) =>
        layerSpokeForces[layer].length > 0 ? (
          <LayerGroup key={`sf-${layer}`} visibility={scene.layers[layer]}>
            {layerSpokeForces[layer].map((sf) => {
              const pos = positionMap.get(sf.stakeholder);
              if (!pos) return null;
              return (
                <SpokeForceArrow
                  key={sf.id}
                  nodeX={pos.x}
                  nodeY={pos.y}
                  nodeRadius={pos.radius}
                  direction={sf.direction}
                  label={sf.label}
                  style={sf.style}
                  strength={sf.strength}
                  position={sf.position}
                  length={sf.length}
                  labelSide={sf.labelSide}
                  showLabel={showAnnotations}
                />
              );
            })}
          </LayerGroup>
        ) : null,
      )}
      {layerSpokeForces.base.map((sf) => {
        const pos = positionMap.get(sf.stakeholder);
        if (!pos) return null;
        return (
          <SpokeForceArrow
            key={sf.id}
            nodeX={pos.x}
            nodeY={pos.y}
            nodeRadius={pos.radius}
            direction={sf.direction}
            label={sf.label}
            style={sf.style}
            strength={sf.strength}
            position={sf.position}
            length={sf.length}
            labelSide={sf.labelSide}
            showLabel={showAnnotations}
          />
        );
      })}

      {/* Stakeholder labels */}
      {showLabels &&
        visibleStakeholders.map((s) => {
          const pos = positionMap.get(s.key)!;
          const angle = s.angle ?? STAKEHOLDER_ANGLES[s.key];
          const labelName = s.labelOverride ?? s.key.charAt(0).toUpperCase() + s.key.slice(1);
          const labelFontSize = editHandlers?.labelFontSizes?.[s.key] ?? editHandlers?.globalLabelFontSize ?? 14;
          const labelOffset = editHandlers?.labelOffsets?.[s.key];
          const odx = labelOffset?.dx ?? 0;
          const ody = labelOffset?.dy ?? 0;

          const labelAngleRad = (angle * Math.PI) / 180;
          // Generous padding between circle edge and label text
          const labelPad = 28;
          let labelX = pos.x;
          let labelY = pos.y;
          let textAnchor: 'start' | 'middle' | 'end' = 'middle';

          if (angle > 60 && angle < 120) {
            // Top (patients) — centered above with generous gap
            labelY = pos.y - pos.radius - labelPad;
            labelX = pos.x;
          } else if (angle >= 0 && angle <= 60) {
            // Upper-right (payers)
            labelX = pos.x + pos.radius + labelPad - 8;
            labelY = pos.y - 12;
            textAnchor = 'start';
          } else if (angle < 0 && angle >= -90) {
            // Lower-right (providers)
            labelX = pos.x + pos.radius + labelPad - 8;
            labelY = pos.y + 8;
            textAnchor = 'start';
          } else if (angle < -90) {
            // Lower-left (government)
            labelX = pos.x - pos.radius - labelPad + 8;
            labelY = pos.y + 8;
            textAnchor = 'end';
          } else {
            // Upper-left (suppliers)
            labelX = pos.x - pos.radius - labelPad + 8;
            labelY = pos.y - 12;
            textAnchor = 'end';
          }

          // Soft-clamp labels — only prevent extreme edge overflow
          // Use label name width (not sublabel) to avoid pulling labels into circles
          const margin = 16;
          const labelTextWidth = labelName.length * 8;
          if (textAnchor === 'start') {
            labelX = Math.max(margin, labelX);
          } else if (textAnchor === 'end') {
            labelX = Math.max(margin + labelTextWidth, labelX);
            labelX = Math.min(800 - margin, labelX);
          } else {
            labelX = Math.max(margin + labelTextWidth / 2, Math.min(800 - margin - labelTextWidth / 2, labelX));
          }
          labelY = Math.max(92, Math.min(640, labelY));

          labelX += odx;
          labelY += ody;

          const labelSelected = isSelected(editHandlers, 'label', s.key);

          return (
            <g
              key={`label-${s.key}`}
              opacity={s.opacity}
              style={isEditing ? { cursor: 'grab' } : undefined}
              onMouseDown={isEditing ? (e) => editHandlers!.onElementMouseDown(e, 'label', s.key) : undefined}
            >
              <text
                x={labelX}
                y={labelY}
                textAnchor={textAnchor}
                fontSize={labelFontSize}
                fontFamily={CHAPTER_FONT}
                fontWeight="700"
                fill="#000000"
              >
                {labelName}
              </text>
              {/* Edit highlight */}
              {isEditing && labelSelected && (
                <rect
                  x={labelX - (textAnchor === 'end' ? 80 : textAnchor === 'start' ? -4 : 40)}
                  y={labelY - 14}
                  width={84}
                  height={20}
                  fill="transparent"
                  stroke="#3b82f6"
                  strokeWidth="1"
                  strokeDasharray="3,3"
                  rx="2"
                />
              )}
            </g>
          );
        })}

      {/* Uncertainty markers */}
      {scene.uncertainties.map((u) => {
        const pos = positionMap.get(u.stakeholder);
        if (!pos) return null;
        const ox = u.offset?.x ?? 0;
        const oy = u.offset?.y ?? 0;
        return (
          <UncertaintyMarker
            key={u.id}
            x={pos.x + ox}
            y={pos.y + oy}
            type={u.type}
            size={u.size}
          />
        );
      })}

      {/* Annotations */}
      {showAnnotations &&
        scene.annotations.map((a) => {
          const connectorTarget = a.connectTo ? positionMap.get(a.connectTo) : undefined;
          const aFontSize = editHandlers?.annotationFontSizes?.[a.id] ?? editHandlers?.globalAnnotationFontSize ?? a.fontSize;
          const aSelected = isSelected(editHandlers, 'annotation', a.id);
          return (
            <g
              key={a.id}
              style={isEditing ? { cursor: 'grab' } : undefined}
              onMouseDown={isEditing ? (e) => editHandlers!.onElementMouseDown(e, 'annotation', a.id) : undefined}
            >
              <AnnotationLabel
                text={a.text}
                x={a.position.x}
                y={a.position.y}
                style={a.style}
                textAnchor={a.textAnchor}
                fontSize={aFontSize}
                connectTo={connectorTarget ? { x: connectorTarget.x, y: connectorTarget.y } : undefined}
              />
              {isEditing && aSelected && (
                <rect
                  x={a.position.x - 60}
                  y={a.position.y - 12}
                  width={120}
                  height={24}
                  fill="transparent"
                  stroke="#3b82f6"
                  strokeWidth="1"
                  strokeDasharray="3,3"
                  rx="2"
                />
              )}
            </g>
          );
        })}
    </g>
  );
}

// ─── Seesaw Scene View ───────────────────────────────────────────────────

function SeesawSceneView({ scene, fillMode }: SceneRendererProps) {
  const left = scene.stakeholders.find((s) => s.seesawSide === 'left' && s.visible);
  const right = scene.stakeholders.find((s) => s.seesawSide === 'right' && s.visible);

  if (!left || !right) return null;

  return (
    <LiteralSeesaw
      centerX={400}
      centerY={320}
      beamWidth={360}
      tiltAngle={0}
      leftNode={{
        stakeholderKey: left.key,
        fillTier: impactToTier(left.impact),
        radius: impactToRadius(left.impact),
        label: left.labelOverride ?? left.key.charAt(0).toUpperCase() + left.key.slice(1),
        sublabel: left.sublabel,
      }}
      rightNode={{
        stakeholderKey: right.key,
        fillTier: impactToTier(right.impact),
        radius: impactToRadius(right.impact),
        label: right.labelOverride ?? right.key.charAt(0).toUpperCase() + right.key.slice(1),
        sublabel: right.sublabel,
      }}
      fillMode={fillMode}
    />
  );
}

// ─── Zoomed Pair Scene View ──────────────────────────────────────────────

function ZoomedPairSceneView({
  scene,
  fillMode,
  showAnnotations,
}: SceneRendererProps) {
  const payer = scene.stakeholders.find((s) => s.key === 'payers' && s.visible);
  const provider = scene.stakeholders.find((s) => s.key === 'providers' && s.visible);
  const patient = scene.stakeholders.find((s) => s.key === 'patients' && s.visible);

  if (!payer || !provider) return null;

  const positions = new Map<StakeholderKey, { x: number; y: number; radius: number }>();
  const payerRadius = impactToRadius(payer.impact);
  const providerRadius = impactToRadius(provider.impact);
  positions.set('payers', { x: 200, y: 280, radius: payerRadius });
  positions.set('providers', { x: 600, y: 280, radius: providerRadius });
  if (patient) {
    const patientRadius = impactToRadius(patient.impact);
    positions.set('patients', { x: 400, y: 420, radius: patientRadius });
  }

  return (
    <g>
      <ZoomedPairLayout
        leftNode={{
          stakeholderKey: 'payers',
          fillTier: impactToTier(payer.impact),
          radius: payerRadius,
          label: payer.labelOverride ?? 'Payers',
          sublabel: payer.sublabel,
        }}
        rightNode={{
          stakeholderKey: 'providers',
          fillTier: impactToTier(provider.impact),
          radius: providerRadius,
          label: provider.labelOverride ?? 'Providers',
          sublabel: provider.sublabel,
        }}
        edgeNode={
          patient
            ? {
                stakeholderKey: 'patients',
                fillTier: impactToTier(patient.impact),
                radius: impactToRadius(patient.impact),
                label: patient.labelOverride ?? 'Patients',
                sublabel: patient.sublabel,
                position: 'bottom',
              }
            : undefined
        }
        fillMode={fillMode}
      />

      {/* Force arrows */}
      {scene.forceArrows.map((arrow) => {
        const endpoints = resolveArrowEndpoints(arrow, positions);
        if (!endpoints) return null;
        return (
          <ForceArrow
            key={arrow.id}
            fromX={endpoints.fromX}
            fromY={endpoints.fromY}
            toX={endpoints.toX}
            toY={endpoints.toY}
            label={arrow.label}
            style={arrow.style}
            strength={arrow.strength}
            curveOffset={arrow.curveOffset ?? 30}
            showLabel={showAnnotations}
          />
        );
      })}

      {/* Uncertainty markers */}
      {scene.uncertainties.map((u) => {
        const pos = positions.get(u.stakeholder);
        if (!pos) return null;
        const ox = u.offset?.x ?? 0;
        const oy = u.offset?.y ?? 0;
        return (
          <UncertaintyMarker
            key={u.id}
            x={pos.x + ox}
            y={pos.y + oy}
            type={u.type}
            size={u.size}
          />
        );
      })}
    </g>
  );
}

// ─── Main SceneRenderer ──────────────────────────────────────────────────

export function SceneRenderer(props: SceneRendererProps) {
  const { scene, fillMode = 'stipple', showAnnotations = true, editHandlers } = props;

  const isEditing = !!editHandlers;
  const titleY = scene.layout === 'seesaw' ? 55 : 36;

  // Resolve overrides
  const titleText = editHandlers?.titleText ?? scene.title;
  const subtitleText = editHandlers?.subtitleText ?? scene.subtitle;
  const captionText = editHandlers?.captionText ?? scene.caption;
  const titleFontSize = editHandlers?.titleFontSize ?? 24;
  const subtitleFontSize = editHandlers?.subtitleFontSize ?? 15;
  const captionFontSize = editHandlers?.captionFontSize ?? 13;
  const titleDx = editHandlers?.titleOffset?.dx ?? 0;
  const titleDy = editHandlers?.titleOffset?.dy ?? 0;
  const subtitleDx = editHandlers?.subtitleOffset?.dx ?? 0;
  const subtitleDy = editHandlers?.subtitleOffset?.dy ?? 0;
  const captionDx = editHandlers?.captionOffset?.dx ?? 0;
  const captionDy = editHandlers?.captionOffset?.dy ?? 0;

  const titleSelected = isSelected(editHandlers, 'title', 'title');
  const subtitleSelected = isSelected(editHandlers, 'subtitle', 'subtitle');
  const captionSelected = isSelected(editHandlers, 'caption', 'caption');

  return (
    <g>
      {/* Title */}
      <g
        style={isEditing ? { cursor: 'grab' } : undefined}
        onMouseDown={isEditing ? (e) => editHandlers!.onElementMouseDown(e, 'title', 'title') : undefined}
      >
        <text
          x={400 + titleDx}
          y={titleY + titleDy}
          textAnchor="middle"
          fontSize={titleFontSize}
          fontFamily={CHAPTER_FONT}
          fontWeight="700"
          fill="#171717"
          letterSpacing="-0.02em"
        >
          {titleText}
        </text>
        {isEditing && titleSelected && (
          <rect
            x={200 + titleDx} y={titleY - 16 + titleDy} width={400} height={24}
            fill="transparent" stroke="#3b82f6" strokeWidth="1" strokeDasharray="3,3" rx="2"
          />
        )}
      </g>

      {/* Subtitle */}
      <g
        style={isEditing ? { cursor: 'grab' } : undefined}
        onMouseDown={isEditing ? (e) => editHandlers!.onElementMouseDown(e, 'subtitle', 'subtitle') : undefined}
      >
        <text
          x={400 + subtitleDx}
          y={titleY + 28 + subtitleDy}
          textAnchor="middle"
          fontSize={subtitleFontSize}
          fontFamily={CHAPTER_FONT}
          fontWeight="400"
          fill="#505050"
        >
          {subtitleText}
        </text>
        {isEditing && subtitleSelected && (
          <rect
            x={200 + subtitleDx} y={titleY + 14 + subtitleDy} width={400} height={20}
            fill="transparent" stroke="#3b82f6" strokeWidth="1" strokeDasharray="3,3" rx="2"
          />
        )}
      </g>

      {/* Thin separator line */}
      {/* Thin separator line below subtitle */}
      <line x1={200} y1={titleY + 44} x2={600} y2={titleY + 44} stroke="#d0d0d0" strokeWidth="0.5" />

      {/* Scene content */}
      {scene.layout === 'seesaw' && <SeesawSceneView {...props} fillMode={fillMode} />}
      {scene.layout === 'pentagon' && <PentagonSceneView {...props} fillMode={fillMode} />}
      {scene.layout === 'zoomed-pair' && <ZoomedPairSceneView {...props} fillMode={fillMode} />}

      {/* Annotations for non-pentagon layouts */}
      {scene.layout !== 'pentagon' && showAnnotations &&
        scene.annotations.map((a) => {
          const aFontSize = editHandlers?.annotationFontSizes?.[a.id] ?? editHandlers?.globalAnnotationFontSize ?? a.fontSize;
          const aSelected = isSelected(editHandlers, 'annotation', a.id);
          return (
            <g
              key={a.id}
              style={isEditing ? { cursor: 'grab' } : undefined}
              onMouseDown={isEditing ? (e) => editHandlers!.onElementMouseDown(e, 'annotation', a.id) : undefined}
            >
              <AnnotationLabel
                text={a.text}
                x={a.position.x}
                y={a.position.y}
                style={a.style}
                textAnchor={a.textAnchor}
                fontSize={aFontSize}
              />
              {isEditing && aSelected && (
                <rect
                  x={a.position.x - 60} y={a.position.y - 12} width={120} height={24}
                  fill="transparent" stroke="#3b82f6" strokeWidth="1" strokeDasharray="3,3" rx="2"
                />
              )}
            </g>
          );
        })}

      {/* Editorial caption — left-aligned with figure number */}
      {captionText && (() => {
        const wrapWidth = editHandlers?.captionWrapWidth ?? 80;
        const captionLines = wrapCaptionText(captionText, wrapWidth);
        const captionBaseY = 560;
        const captionTextStartY = captionBaseY + 16;
        const captionLineHeight = captionFontSize + 4;
        const captionBlockHeight = captionLines.length * captionLineHeight + 24;
        const captionLeft = 80;
        const figureLabel = `Figure ${scene.id}.`;
        return (
          <g
            style={isEditing ? { cursor: 'grab' } : undefined}
            onMouseDown={isEditing ? (e) => editHandlers!.onElementMouseDown(e, 'caption', 'caption') : undefined}
          >
            <line
              x1={captionLeft + captionDx}
              y1={captionBaseY + captionDy}
              x2={720 + captionDx}
              y2={captionBaseY + captionDy}
              stroke="#b0b0b0"
              strokeWidth="0.5"
            />
            {/* Figure number prefix */}
            <text
              x={captionLeft + captionDx}
              y={captionTextStartY + captionDy}
              textAnchor="start"
              fontSize={captionFontSize}
              fontFamily={CHAPTER_FONT}
              fontWeight="700"
              fill="#000000"
            >
              {figureLabel}
            </text>
            {/* Caption body — left-aligned, regular weight */}
            {captionLines.map((line, i) => (
              <text
                key={`caption-${i}`}
                x={captionLeft + captionDx}
                y={captionTextStartY + (i + 1) * captionLineHeight + captionDy}
                textAnchor="start"
                fontSize={captionFontSize}
                fontFamily={CHAPTER_FONT}
                fontWeight="400"
                fill="#303030"
              >
                {line}
              </text>
            ))}
            {isEditing && captionSelected && (
              <rect
                x={captionLeft + captionDx} y={captionBaseY - 5 + captionDy}
                width={640} height={captionBlockHeight}
                fill="transparent" stroke="#3b82f6" strokeWidth="1" strokeDasharray="3,3" rx="2"
              />
            )}
          </g>
        );
      })()}
    </g>
  );
}
