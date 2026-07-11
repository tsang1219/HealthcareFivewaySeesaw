import React, { useState, useRef, useCallback, useEffect } from 'react';
import { SCENES, type ChapterScene } from '@/components/chapter/scenes/sceneData';
import { SceneRenderer, type EditHandlers, type ElementType } from '@/components/chapter/SceneRenderer';
import { StipplePatterns, type FillMode } from '@/components/chapter/primitives/StipplePatterns';
import { useExport, EXPORT_SIZES } from '@/components/chapter/export/useExport';

// ─── Override Types ──────────────────────────────────────────────────────

interface DragOffset {
  dx: number;
  dy: number;
}

interface SceneOverride {
  annotations?: Record<string, {
    position?: { x: number; y: number };
    text?: string;
    fontSize?: number;
  }>;
  captionOffset?: DragOffset;
  captionText?: string;
  captionFontSize?: number;
  titleText?: string;
  titleFontSize?: number;
  titleOffset?: DragOffset;
  subtitleText?: string;
  subtitleFontSize?: number;
  subtitleOffset?: DragOffset;
  labels?: Record<string, {
    text?: string;
    sublabelText?: string;
    fontSize?: number;
    offset?: DragOffset;
  }>;
}

type OverrideMap = Record<number, SceneOverride>;

const OV_KEY = 'chapter-visuals-overrides-v1';

function loadOverrides(): OverrideMap {
  try {
    return JSON.parse(localStorage.getItem(OV_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveOverrides(ov: OverrideMap) {
  try {
    localStorage.setItem(OV_KEY, JSON.stringify(ov));
  } catch (e) {
    console.warn('Override save failed:', e);
  }
}

// ─── Global Font Sizes ──────────────────────────────────────────────────

interface GlobalFontSizes {
  title: number;
  subtitle: number;
  caption: number;
  annotation: number;
  label: number;
  sublabel: number;
}

const DEFAULT_GLOBAL_FONTS: GlobalFontSizes = {
  title: 24,
  subtitle: 15,
  caption: 13,
  annotation: 11,
  label: 14,
  sublabel: 12,
};

const GFS_KEY = 'chapter-visuals-fontsizes-v1';
const WRAP_KEY = 'chapter-visuals-wrapwidth-v1';

function loadGlobalFonts(): GlobalFontSizes {
  try {
    const stored = JSON.parse(localStorage.getItem(GFS_KEY) || '{}');
    return { ...DEFAULT_GLOBAL_FONTS, ...stored };
  } catch {
    return { ...DEFAULT_GLOBAL_FONTS };
  }
}

function saveGlobalFonts(gfs: GlobalFontSizes) {
  try { localStorage.setItem(GFS_KEY, JSON.stringify(gfs)); } catch {}
}

function loadWrapWidth(): number {
  try { return parseInt(localStorage.getItem(WRAP_KEY) || '90') || 90; } catch { return 90; }
}

function saveWrapWidth(w: number) {
  try { localStorage.setItem(WRAP_KEY, String(w)); } catch {}
}

/** Deep-set a nested path in the override map (immutable) */
function doSetOverride(
  setFn: React.Dispatch<React.SetStateAction<OverrideMap>>,
  sceneIdx: number,
  path: string[],
  value: unknown,
) {
  setFn((prev) => {
    const next = { ...prev };
    next[sceneIdx] = { ...(next[sceneIdx] || {}) };
    let obj: Record<string, unknown> = next[sceneIdx] as Record<string, unknown>;
    for (let i = 0; i < path.length - 1; i++) {
      obj[path[i]] = { ...((obj[path[i]] as Record<string, unknown>) || {}) };
      obj = obj[path[i]] as Record<string, unknown>;
    }
    obj[path[path.length - 1]] = value;
    return next;
  });
}

/** Merge overrides into base scene data (text + position overrides) */
function getEffectiveScene(base: ChapterScene, ov?: SceneOverride): ChapterScene {
  if (!ov) return base;
  return {
    ...base,
    annotations: base.annotations.map((a) => {
      const ao = ov.annotations?.[a.id];
      if (!ao) return a;
      return {
        ...a,
        position: ao.position ?? a.position,
        text: ao.text ?? a.text,
        fontSize: ao.fontSize ?? a.fontSize,
      };
    }),
  };
}

/** Convert screen coordinates to SVG coordinate space */
function screenToSVG(svgEl: SVGSVGElement, cx: number, cy: number): { x: number; y: number } {
  const pt = svgEl.createSVGPoint();
  pt.x = cx;
  pt.y = cy;
  const transformed = pt.matrixTransform(svgEl.getScreenCTM()!.inverse());
  return { x: transformed.x, y: transformed.y };
}

// ─── Drag State ──────────────────────────────────────────────────────────

interface DragInfo {
  type: ElementType;
  id: string;
  startSVG: { x: number; y: number };
  startOffset: DragOffset;
}

// ─── Helpers for selected element info ───────────────────────────────────

function getSelectedText(
  scene: ChapterScene,
  ov: SceneOverride | undefined,
  type: ElementType,
  id: string,
): string {
  switch (type) {
    case 'title': return ov?.titleText ?? scene.title;
    case 'subtitle': return ov?.subtitleText ?? scene.subtitle;
    case 'caption': return ov?.captionText ?? scene.caption ?? '';
    case 'annotation': {
      const a = scene.annotations.find((x) => x.id === id);
      return ov?.annotations?.[id]?.text ?? a?.text ?? '';
    }
    case 'label': {
      const s = scene.stakeholders.find((x) => x.key === id);
      return ov?.labels?.[id]?.text ?? s?.labelOverride ?? id.charAt(0).toUpperCase() + id.slice(1);
    }
    case 'sublabel': {
      const s = scene.stakeholders.find((x) => x.key === id);
      return ov?.labels?.[id]?.sublabelText ?? s?.sublabel ?? '';
    }
    default: return '';
  }
}

// Font sizes are now controlled globally via GlobalFontSizes panel

// ─── Component ───────────────────────────────────────────────────────────

export default function ChapterVisuals() {
  const svgRef = useRef<SVGSVGElement>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();
  const [activeScene, setActiveScene] = useState(0);
  const [fillMode, setFillMode] = useState<FillMode>('stipple');
  const [showLabels, setShowLabels] = useState(true);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [exportSizeKey, setExportSizeKey] = useState('medium');

  // Edit mode state
  const [editMode, setEditMode] = useState(false);
  const [overrides, setOverrides] = useState<OverrideMap>(loadOverrides);
  const [dragCandidate, setDragCandidate] = useState<DragInfo | null>(null);
  const [dragging, setDragging] = useState<DragInfo | null>(null);
  const [selectedElement, setSelectedElement] = useState<{ type: ElementType; id: string } | null>(null);

  // Global font sizes (apply to all scenes by category)
  const [globalFonts, setGlobalFonts] = useState<GlobalFontSizes>(loadGlobalFonts);
  const [captionWrapWidth, setCaptionWrapWidth] = useState(loadWrapWidth);

  // Debounced localStorage persistence
  useEffect(() => {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveOverrides(overrides), 500);
  }, [overrides]);

  // Persist global font sizes + wrap width
  useEffect(() => { saveGlobalFonts(globalFonts); }, [globalFonts]);
  useEffect(() => { saveWrapWidth(captionWrapWidth); }, [captionWrapWidth]);

  // Clear selection when switching scenes
  useEffect(() => {
    setSelectedElement(null);
    setDragging(null);
    setDragCandidate(null);
  }, [activeScene]);

  const { exportAsPNG, exportAsSVG } = useExport(svgRef);
  const baseScene = SCENES[activeScene];
  const sceneOv = overrides[activeScene];
  const effectiveScene = getEffectiveScene(baseScene, sceneOv);
  const exportSize = EXPORT_SIZES[exportSizeKey];

  // Keyboard navigation - disabled in edit mode to allow text input
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (editMode) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveScene((prev) => Math.min(prev + 1, SCENES.length - 1));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveScene((prev) => Math.max(prev - 1, 0));
    }
  };

  // ─── Unified Element MouseDown ─────────────────────────────────────

  const handleElementMouseDown = useCallback(
    (e: React.MouseEvent, type: ElementType, id: string) => {
      if (!editMode) return;
      e.preventDefault();
      e.stopPropagation();
      const svg = svgRef.current;
      if (!svg) return;
      const svgPt = screenToSVG(svg, e.clientX, e.clientY);

      // Get current offset for this element type
      let startOffset: DragOffset = { dx: 0, dy: 0 };
      const ov = overrides[activeScene];
      if (type === 'title') startOffset = ov?.titleOffset ?? { dx: 0, dy: 0 };
      else if (type === 'subtitle') startOffset = ov?.subtitleOffset ?? { dx: 0, dy: 0 };
      else if (type === 'caption') startOffset = ov?.captionOffset ?? { dx: 0, dy: 0 };
      else if (type === 'label') startOffset = ov?.labels?.[id]?.offset ?? { dx: 0, dy: 0 };
      // Annotations use absolute position, offset is 0
      // (actual position override computed from base + delta)

      setDragCandidate({ type, id, startSVG: svgPt, startOffset });
    },
    [editMode, activeScene, overrides],
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const svg = svgRef.current;
      if (!svg) return;

      // Hysteresis: require 3px movement before starting drag
      if (dragCandidate && !dragging) {
        const svgPt = screenToSVG(svg, e.clientX, e.clientY);
        const dist = Math.hypot(
          svgPt.x - dragCandidate.startSVG.x,
          svgPt.y - dragCandidate.startSVG.y,
        );
        if (dist < 3) return;
        setDragging(dragCandidate);
        setDragCandidate(null);
        return;
      }

      if (!dragging) return;

      const svgPt = screenToSVG(svg, e.clientX, e.clientY);
      const dx = svgPt.x - dragging.startSVG.x + dragging.startOffset.dx;
      const dy = svgPt.y - dragging.startSVG.y + dragging.startOffset.dy;
      const rdx = Math.round(dx);
      const rdy = Math.round(dy);

      switch (dragging.type) {
        case 'annotation': {
          const baseA = SCENES[activeScene].annotations.find((a) => a.id === dragging.id);
          if (baseA) {
            doSetOverride(setOverrides, activeScene, ['annotations', dragging.id, 'position'], {
              x: Math.round(baseA.position.x + dx),
              y: Math.round(baseA.position.y + dy),
            });
          }
          break;
        }
        case 'caption':
          doSetOverride(setOverrides, activeScene, ['captionOffset'], { dx: rdx, dy: rdy });
          break;
        case 'title':
          doSetOverride(setOverrides, activeScene, ['titleOffset'], { dx: rdx, dy: rdy });
          break;
        case 'subtitle':
          doSetOverride(setOverrides, activeScene, ['subtitleOffset'], { dx: rdx, dy: rdy });
          break;
        case 'label':
          doSetOverride(setOverrides, activeScene, ['labels', dragging.id, 'offset'], { dx: rdx, dy: rdy });
          break;
      }
    },
    [dragCandidate, dragging, activeScene],
  );

  const handleMouseUp = useCallback(() => {
    // If we had a drag candidate but never started dragging, treat as click-to-select
    if (dragCandidate && !dragging) {
      setSelectedElement({ type: dragCandidate.type, id: dragCandidate.id });
    }
    // If we were dragging, also select the element
    if (dragging) {
      setSelectedElement({ type: dragging.type, id: dragging.id });
    }
    setDragging(null);
    setDragCandidate(null);
  }, [dragCandidate, dragging]);

  // Click on SVG background to deselect
  const handleSvgClick = useCallback(
    (e: React.MouseEvent) => {
      if (!editMode) return;
      // Only deselect if clicking the SVG background (not a child element)
      if (e.target === svgRef.current || (e.target as SVGElement).tagName === 'rect') {
        setSelectedElement(null);
      }
    },
    [editMode],
  );

  // ─── Text/Font Override Setters ────────────────────────────────────

  const setSelectedText = (text: string) => {
    if (!selectedElement) return;
    const { type, id } = selectedElement;
    switch (type) {
      case 'title':
        doSetOverride(setOverrides, activeScene, ['titleText'], text);
        break;
      case 'subtitle':
        doSetOverride(setOverrides, activeScene, ['subtitleText'], text);
        break;
      case 'caption':
        doSetOverride(setOverrides, activeScene, ['captionText'], text);
        break;
      case 'annotation':
        doSetOverride(setOverrides, activeScene, ['annotations', id, 'text'], text);
        break;
      case 'label':
        doSetOverride(setOverrides, activeScene, ['labels', id, 'text'], text);
        break;
      case 'sublabel':
        doSetOverride(setOverrides, activeScene, ['labels', id, 'sublabelText'], text);
        break;
    }
  };

  // Reset overrides
  const handleResetScene = () => {
    setOverrides((prev) => {
      const next = { ...prev };
      delete next[activeScene];
      return next;
    });
    setSelectedElement(null);
  };

  const handleResetAll = () => {
    setOverrides({});
    setSelectedElement(null);
  };

  // ─── Export Handlers ───────────────────────────────────────────────

  const handleExportPNG = () => {
    const filename = `${effectiveScene.id}_${effectiveScene.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.png`;
    exportAsPNG(exportSize, filename);
  };

  const handleExportSVG = () => {
    const filename = `${effectiveScene.id}_${effectiveScene.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.svg`;
    exportAsSVG(filename);
  };

  const handleBatchExport = async () => {
    for (let i = 0; i < SCENES.length; i++) {
      setActiveScene(i);
      await new Promise((r) => setTimeout(r, 300));
      const s = SCENES[i];
      const filename = `${s.id}_${s.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.png`;
      exportAsPNG(exportSize, filename);
      await new Promise((r) => setTimeout(r, 500));
    }
  };

  // ─── Build EditHandlers for SceneRenderer ──────────────────────────

  const editHandlers: EditHandlers | undefined = editMode
    ? {
        onElementMouseDown: handleElementMouseDown,
        selectedElement,
        titleOffset: sceneOv?.titleOffset,
        subtitleOffset: sceneOv?.subtitleOffset,
        captionOffset: sceneOv?.captionOffset,
        labelOffsets: Object.fromEntries(
          Object.entries(sceneOv?.labels ?? {})
            .filter(([, v]) => v.offset)
            .map(([k, v]) => [k, v.offset!]),
        ),
        titleText: sceneOv?.titleText,
        subtitleText: sceneOv?.subtitleText,
        captionText: sceneOv?.captionText,
        titleFontSize: globalFonts.title,
        subtitleFontSize: globalFonts.subtitle,
        captionFontSize: globalFonts.caption,
        globalLabelFontSize: globalFonts.label,
        globalAnnotationFontSize: globalFonts.annotation,
        globalSublabelFontSize: globalFonts.sublabel,
        captionWrapWidth,
      }
    : undefined;

  const hasOverrides = !!sceneOv;

  // Selected element text for the editing panel
  const selText = selectedElement
    ? getSelectedText(baseScene, sceneOv, selectedElement.type, selectedElement.id)
    : '';

  return (
    <div
      onKeyDown={handleKeyDown}
      tabIndex={0}
      style={{
        fontFamily: "'IBM Plex Sans', -apple-system, BlinkMacSystemFont, sans-serif",
        backgroundColor: '#fafafa',
        minHeight: '100vh',
        padding: '20px',
        outline: 'none',
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@400;700&family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');
      `}</style>

      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        {/* Header */}
        <header style={{ marginBottom: '16px', textAlign: 'center' }}>
          <h1
            style={{
              fontSize: '20px',
              fontWeight: '700',
              color: '#171717',
              margin: '0 0 4px',
              letterSpacing: '-0.02em',
            }}
          >
            Chapter Visuals
          </h1>
          <p style={{ fontSize: '13px', color: '#707070', margin: 0 }}>
            The Five-Way Seesaw — 10 Progressive Visualizations
          </p>
        </header>

        {/* Scene selector tabs */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '4px',
            marginBottom: '16px',
          }}
        >
          {SCENES.map((s, i) => (
            <button
              key={s.id}
              onClick={() => setActiveScene(i)}
              style={{
                width: '36px',
                height: '36px',
                border: i === activeScene ? '2px solid #171717' : '1px solid #d0d0d0',
                borderRadius: '6px',
                backgroundColor: i === activeScene ? '#171717' : '#fff',
                color: i === activeScene ? '#fff' : '#505050',
                fontSize: '14px',
                fontWeight: i === activeScene ? '700' : '500',
                fontFamily: "'IBM Plex Mono', monospace",
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
              title={s.title}
            >
              {s.id}
            </button>
          ))}
        </div>

        {/* Main content: SVG + controls */}
        <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
          {/* SVG Canvas */}
          <div
            style={{
              flex: 1,
              backgroundColor: '#fff',
              border: editMode ? '2px solid #3b82f6' : '1px solid #e0e0e0',
              borderRadius: '8px',
              padding: '12px',
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <svg
              ref={svgRef}
              width="800"
              height="720"
              viewBox="0 0 800 720"
              style={{
                overflow: 'visible',
                maxWidth: '100%',
                height: 'auto',
                cursor: dragging ? 'grabbing' : undefined,
              }}
              onMouseMove={editMode ? handleMouseMove : undefined}
              onMouseUp={editMode ? handleMouseUp : undefined}
              onMouseLeave={editMode ? handleMouseUp : undefined}
              onClick={editMode ? handleSvgClick : undefined}
            >
              <StipplePatterns />
              <rect x="0" y="0" width="800" height="720" fill="#ffffff" />
              <SceneRenderer
                scene={effectiveScene}
                fillMode={fillMode}
                showLabels={showLabels}
                showAnnotations={showAnnotations}
                editHandlers={editHandlers}
              />
            </svg>
          </div>

          {/* Controls panel */}
          <div
            style={{
              width: '240px',
              flexShrink: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            {/* Scene info */}
            <div
              style={{
                backgroundColor: '#fff',
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
                padding: '12px',
              }}
            >
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: '600',
                  textTransform: 'uppercase' as const,
                  letterSpacing: '0.05em',
                  color: '#909090',
                  marginBottom: '6px',
                }}
              >
                Scene {effectiveScene.id} of {SCENES.length}
              </div>
              <div
                style={{
                  fontSize: '14px',
                  fontWeight: '600',
                  color: '#171717',
                  marginBottom: '4px',
                }}
              >
                {effectiveScene.title}
              </div>
              <div style={{ fontSize: '11px', color: '#707070', lineHeight: '1.4' }}>
                {effectiveScene.description}
              </div>
            </div>

            {/* Display toggles */}
            <div
              style={{
                backgroundColor: '#fff',
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
                padding: '12px',
              }}
            >
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: '600',
                  textTransform: 'uppercase' as const,
                  letterSpacing: '0.05em',
                  color: '#909090',
                  marginBottom: '8px',
                }}
              >
                Display
              </div>
              {[
                { label: 'Labels', checked: showLabels, onChange: setShowLabels },
                { label: 'Annotations', checked: showAnnotations, onChange: setShowAnnotations },
              ].map(({ label, checked, onChange }) => (
                <label
                  key={label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '12px',
                    color: '#303030',
                    marginBottom: '6px',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => onChange(e.target.checked)}
                  />
                  {label}
                </label>
              ))}
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '12px',
                  color: editMode ? '#3b82f6' : '#303030',
                  fontWeight: editMode ? '600' : '400',
                  marginBottom: '6px',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={editMode}
                  onChange={(e) => {
                    setEditMode(e.target.checked);
                    if (!e.target.checked) setSelectedElement(null);
                  }}
                />
                Edit Mode
              </label>
              <div style={{ marginTop: '8px' }}>
                <div style={{ fontSize: '11px', color: '#707070', marginBottom: '4px' }}>
                  Fill style
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {(['stipple', 'solid'] as FillMode[]).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setFillMode(mode)}
                      style={{
                        flex: 1,
                        padding: '4px 8px',
                        border:
                          fillMode === mode ? '1.5px solid #171717' : '1px solid #d0d0d0',
                        borderRadius: '4px',
                        backgroundColor: fillMode === mode ? '#f0f0f0' : '#fff',
                        fontSize: '11px',
                        fontWeight: fillMode === mode ? '600' : '400',
                        color: '#303030',
                        cursor: 'pointer',
                        textTransform: 'capitalize' as const,
                      }}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Selected element editing panel */}
            {editMode && selectedElement && (
              <div
                style={{
                  backgroundColor: '#eff6ff',
                  border: '1px solid #93c5fd',
                  borderRadius: '8px',
                  padding: '12px',
                }}
              >
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: '600',
                    textTransform: 'uppercase' as const,
                    letterSpacing: '0.05em',
                    color: '#3b82f6',
                    marginBottom: '8px',
                  }}
                >
                  Editing: {selectedElement.type}
                  {selectedElement.id !== selectedElement.type ? ` (${selectedElement.id})` : ''}
                </div>

                {/* Text content */}
                <div style={{ marginBottom: '8px' }}>
                  <div style={{ fontSize: '10px', color: '#505050', marginBottom: '3px' }}>
                    Text
                  </div>
                  <textarea
                    value={selText}
                    onChange={(e) => setSelectedText(e.target.value)}
                    rows={selectedElement.type === 'caption' ? 4 : 2}
                    style={{
                      width: '100%',
                      padding: '6px',
                      border: '1px solid #93c5fd',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontFamily: "'IBM Plex Sans', sans-serif",
                      resize: 'vertical',
                      lineHeight: '1.4',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                {/* Hint */}
                <div style={{ fontSize: '10px', color: '#909090', lineHeight: '1.3' }}>
                  Drag element in SVG to reposition. Click another element to switch.
                </div>
              </div>
            )}

            {/* Global font sizes + wrap width (always visible in edit mode) */}
            {editMode && (
              <div
                style={{
                  backgroundColor: '#f0fdf4',
                  border: '1px solid #86efac',
                  borderRadius: '8px',
                  padding: '12px',
                }}
              >
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: '600',
                    textTransform: 'uppercase' as const,
                    letterSpacing: '0.05em',
                    color: '#16a34a',
                    marginBottom: '10px',
                  }}
                >
                  Font Sizes (All Scenes)
                </div>
                {([
                  { key: 'title' as const, label: 'Titles' },
                  { key: 'subtitle' as const, label: 'Subtitles' },
                  { key: 'label' as const, label: 'Labels' },
                  { key: 'sublabel' as const, label: 'Sublabels' },
                  { key: 'annotation' as const, label: 'Annotations' },
                  { key: 'caption' as const, label: 'Captions' },
                ]).map(({ key, label }) => (
                  <div key={key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '5px' }}>
                    <span style={{ fontSize: '11px', color: '#303030', minWidth: '75px' }}>{label}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <button
                        onClick={() => setGlobalFonts((prev) => ({ ...prev, [key]: Math.max(8, prev[key] - 1) }))}
                        style={{
                          width: '20px', height: '20px', border: '1px solid #86efac', borderRadius: '3px',
                          backgroundColor: '#fff', fontSize: '12px', cursor: 'pointer', color: '#16a34a',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0,
                        }}
                      >-</button>
                      <span style={{ fontSize: '11px', fontFamily: "'IBM Plex Mono', monospace", width: '24px', textAlign: 'center', color: '#171717' }}>
                        {globalFonts[key]}
                      </span>
                      <button
                        onClick={() => setGlobalFonts((prev) => ({ ...prev, [key]: Math.min(48, prev[key] + 1) }))}
                        style={{
                          width: '20px', height: '20px', border: '1px solid #86efac', borderRadius: '3px',
                          backgroundColor: '#fff', fontSize: '12px', cursor: 'pointer', color: '#16a34a',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0,
                        }}
                      >+</button>
                    </div>
                  </div>
                ))}
                {/* Caption wrap width */}
                <div style={{ borderTop: '1px solid #bbf7d0', marginTop: '8px', paddingTop: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '11px', color: '#303030' }}>Caption width</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <button
                        onClick={() => setCaptionWrapWidth((w) => Math.max(50, w - 5))}
                        style={{
                          width: '20px', height: '20px', border: '1px solid #86efac', borderRadius: '3px',
                          backgroundColor: '#fff', fontSize: '12px', cursor: 'pointer', color: '#16a34a',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0,
                        }}
                      >-</button>
                      <span style={{ fontSize: '11px', fontFamily: "'IBM Plex Mono', monospace", width: '24px', textAlign: 'center', color: '#171717' }}>
                        {captionWrapWidth}
                      </span>
                      <button
                        onClick={() => setCaptionWrapWidth((w) => Math.min(140, w + 5))}
                        style={{
                          width: '20px', height: '20px', border: '1px solid #86efac', borderRadius: '3px',
                          backgroundColor: '#fff', fontSize: '12px', cursor: 'pointer', color: '#16a34a',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0,
                        }}
                      >+</button>
                    </div>
                  </div>
                  <div style={{ fontSize: '9px', color: '#6b7280', marginTop: '3px' }}>
                    chars/line (wider = fewer lines)
                  </div>
                </div>
                {/* Reset to defaults */}
                <button
                  onClick={() => { setGlobalFonts({ ...DEFAULT_GLOBAL_FONTS }); setCaptionWrapWidth(90); }}
                  style={{
                    width: '100%', marginTop: '8px', padding: '4px 8px',
                    border: '1px solid #86efac', borderRadius: '4px',
                    backgroundColor: '#fff', fontSize: '10px', fontWeight: '500',
                    cursor: 'pointer', color: '#16a34a',
                  }}
                >
                  Reset to Defaults
                </button>
              </div>
            )}

            {/* Edit mode hint (no selection) */}
            {editMode && !selectedElement && (
              <div style={{ fontSize: '10px', color: '#6b7280', lineHeight: '1.4', padding: '0 4px' }}>
                Click any text element to select it for text editing. Drag to reposition.
              </div>
            )}

            {/* Reset buttons (always visible in edit mode) */}
            {editMode && (
              <div style={{ display: 'flex', gap: '4px' }}>
                <button
                  onClick={handleResetScene}
                  disabled={!hasOverrides}
                  style={{
                    flex: 1,
                    padding: '5px 8px',
                    border: '1px solid #93c5fd',
                    borderRadius: '4px',
                    backgroundColor: hasOverrides ? '#fff' : '#f0f0f0',
                    fontSize: '10px',
                    fontWeight: '500',
                    cursor: hasOverrides ? 'pointer' : 'default',
                    color: hasOverrides ? '#3b82f6' : '#a0a0a0',
                  }}
                >
                  Reset Scene
                </button>
                <button
                  onClick={handleResetAll}
                  style={{
                    flex: 1,
                    padding: '5px 8px',
                    border: '1px solid #fca5a5',
                    borderRadius: '4px',
                    backgroundColor: '#fff',
                    fontSize: '10px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    color: '#ef4444',
                  }}
                >
                  Reset All
                </button>
              </div>
            )}

            {/* Export */}
            <div
              style={{
                backgroundColor: '#fff',
                border: '1px solid #e0e0e0',
                borderRadius: '8px',
                padding: '12px',
              }}
            >
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: '600',
                  textTransform: 'uppercase' as const,
                  letterSpacing: '0.05em',
                  color: '#909090',
                  marginBottom: '8px',
                }}
              >
                Export
              </div>
              <div style={{ marginBottom: '8px' }}>
                <div style={{ fontSize: '11px', color: '#707070', marginBottom: '4px' }}>
                  Size
                </div>
                <select
                  value={exportSizeKey}
                  onChange={(e) => setExportSizeKey(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '4px 6px',
                    border: '1px solid #d0d0d0',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontFamily: "'IBM Plex Sans', sans-serif",
                    backgroundColor: '#fff',
                  }}
                >
                  {Object.entries(EXPORT_SIZES).map(([key, val]) => (
                    <option key={key} value={key}>
                      {val.label}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
                <button
                  onClick={handleExportPNG}
                  style={{
                    flex: 1,
                    padding: '6px 8px',
                    border: '1px solid #d0d0d0',
                    borderRadius: '4px',
                    backgroundColor: '#fff',
                    fontSize: '11px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    color: '#303030',
                  }}
                >
                  PNG
                </button>
                <button
                  onClick={handleExportSVG}
                  style={{
                    flex: 1,
                    padding: '6px 8px',
                    border: '1px solid #d0d0d0',
                    borderRadius: '4px',
                    backgroundColor: '#fff',
                    fontSize: '11px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    color: '#303030',
                  }}
                >
                  SVG
                </button>
              </div>
              <button
                onClick={handleBatchExport}
                style={{
                  width: '100%',
                  padding: '6px 8px',
                  border: '1.5px solid #171717',
                  borderRadius: '4px',
                  backgroundColor: '#171717',
                  color: '#fff',
                  fontSize: '11px',
                  fontWeight: '600',
                  cursor: 'pointer',
                }}
              >
                Export All 10 (PNG)
              </button>
            </div>

            {/* Navigation hint */}
            <div style={{ fontSize: '10px', color: '#b0b0b0', textAlign: 'center' }}>
              Arrow keys to navigate scenes
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
