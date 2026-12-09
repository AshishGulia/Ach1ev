import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Pen,
  PenTool,
  Brush,
  Pencil,
  Highlighter,
  Feather,
  Undo2,
  Redo2,
  Trash2,
  Download,
  ChevronDown,
  ArrowLeft,
  Sparkles,
  Check,
  Eraser,
} from 'lucide-react';
import {
  UNIFIED_COLOR_COLUMNS,
  UNIFIED_HIGHLIGHT_COLUMNS,
  SwatchColor,
} from './common/RoundColorColumnsPicker';

export const PENCIL_GREY_COLUMNS: SwatchColor[][] = [
  [
    { color: '#111111', label: 'Graphite 9B' },
    { color: '#333333', label: 'Graphite 4B' },
    { color: '#555555', label: 'Graphite 2B' },
    { color: '#777777', label: 'Graphite HB' },
    { color: '#999999', label: 'Graphite 2H' },
    { color: '#bbbbbb', label: 'Graphite 4H' },
  ],
];

export type PenModeId =
  | 'pen'
  | 'calligraphy'
  | 'brush'
  | 'pencil'
  | 'crayon'
  | 'highlighter'
  | 'ballpoint'
  | 'fountain';

export interface PenStudioStroke {
  id: string;
  points: Array<[number, number]>;
  color: string;
  width: number;
  mode?: PenModeId;
  opacity?: number;
}

export interface PenModeDefinition {
  id: PenModeId;
  label: string;
  short: string;
  defaultWidth: number;
  defaultOpacity: number;
  description: string;
}

export const PENCIL_FIXED_COLOR = '#9ca3af';

export const PEN_MODES: PenModeDefinition[] = [
  {
    id: 'pen',
    label: 'Pen',
    short: 'Pen',
    defaultWidth: 2.6,
    defaultOpacity: 1,
    description: 'Precision gel ink with crisp edges',
  },
  {
    id: 'calligraphy',
    label: 'Calligraphy',
    short: 'Callig',
    defaultWidth: 5.2,
    defaultOpacity: 0.96,
    description: 'Chisel-nib angled ribbon stroke',
  },
  {
    id: 'brush',
    label: 'Brush',
    short: 'Brush',
    defaultWidth: 7.5,
    defaultOpacity: 0.92,
    description: 'Expressive tapered bristle flow',
  },
  {
    id: 'pencil',
    label: 'Pencil',
    short: 'Pencil',
    defaultWidth: 2.4,
    defaultOpacity: 0.78,
    description: 'Light gray graphite grain shading',
  },
  {
    id: 'crayon',
    label: 'Crayon',
    short: 'Crayon',
    defaultWidth: 6.5,
    defaultOpacity: 0.88,
    description: 'Waxy coarse pigment texture',
  },
  {
    id: 'highlighter',
    label: 'Highlighter',
    short: 'Highlt',
    defaultWidth: 10,
    defaultOpacity: 0.34,
    description: 'Translucent marker overlay',
  },
  {
    id: 'ballpoint',
    label: 'Ballpoint',
    short: 'Ballpt',
    defaultWidth: 1.8,
    defaultOpacity: 0.96,
    description: 'Fine smooth everyday roller',
  },
  {
    id: 'fountain',
    label: 'Fountain',
    short: 'Fntn',
    defaultWidth: 3.4,
    defaultOpacity: 0.95,
    description: 'Tapered steel nib with ink pooling',
  },
];

export const RIBBON_PEN_MODES: PenModeDefinition[] = PEN_MODES.filter(
  (m) => m.id !== 'calligraphy' && m.id !== 'ballpoint'
);

export const PEN_WIDTH_PRESETS = [
  { label: 'Hairline', value: 1.2 },
  { label: 'Fine', value: 2.4 },
  { label: 'Medium', value: 4.2 },
  { label: 'Bold', value: 7.5 },
  { label: 'Marker', value: 14 },
];

export const renderPenModeIcon = (mode: PenModeId, className = 'w-4 h-4') => {
  switch (mode) {
    case 'calligraphy':
      return <Feather className={className} />;
    case 'brush':
      return <Brush className={className} />;
    case 'pencil':
      return <Pencil className={className} />;
    case 'crayon':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="m18 2 4 4-11 11H7v-4L18 2Z" />
          <path d="m14.5 5.5 4 4" />
          <path d="M5 19h14" />
        </svg>
      );
    case 'highlighter':
      return <Highlighter className={className} />;
    case 'ballpoint':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M20 4 8.5 15.5 4 20l4.5-4.5" />
          <circle cx="19" cy="5" r="2" />
          <path d="M13 7 17 11" />
        </svg>
      );
    case 'fountain':
      return <PenTool className={className} />;
    case 'pen':
    default:
      return <Pen className={className} />;
  }
};

function pointsToSmoothPath(pts: Array<[number, number]>): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) {
    return `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)} L${(pts[0][0] + 0.1).toFixed(1)},${pts[0][1].toFixed(1)}`;
  }
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i][0] + pts[i + 1][0]) / 2;
    const midY = (pts[i][1] + pts[i + 1][1]) / 2;
    d += ` Q${pts[i][0].toFixed(1)},${pts[i][1].toFixed(1)} ${midX.toFixed(1)},${midY.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L${last[0].toFixed(1)},${last[1].toFixed(1)}`;
  return d;
}

/**
 * Generates a closed variable-width polygon outline for Calligraphy, Brush & Fountain modes.
 */
function buildVariableRibbonPath(
  pts: Array<[number, number]>,
  baseWidth: number,
  mode: 'calligraphy' | 'brush' | 'fountain'
): string {
  if (pts.length < 2) return '';
  const leftSide: Array<[number, number]> = [];
  const rightSide: Array<[number, number]> = [];
  const nibAngle = -Math.PI / 4; // 45 deg chisel nib
  const nibCos = Math.cos(nibAngle);
  const nibSin = Math.sin(nibAngle);

  for (let i = 0; i < pts.length; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    const dx = next[0] - prev[0];
    const dy = next[1] - prev[1];
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;
    const nx = -uy;
    const ny = ux;

    const t = i / Math.max(1, pts.length - 1);
    let halfW = baseWidth * 0.5;

    if (mode === 'calligraphy') {
      // Chisel nib projects width along 45 deg nib axis vs stroke perpendicular
      const projection = Math.abs(nx * nibCos + ny * nibSin);
      halfW = Math.max(baseWidth * 0.18, baseWidth * 0.72 * (0.28 + 0.85 * projection));
      // Offset along fixed nib axis for authentic calligraphic flats
      const ox = nibCos * halfW;
      const oy = nibSin * halfW;
      leftSide.push([pts[i][0] - ox, pts[i][1] - oy]);
      rightSide.push([pts[i][0] + ox, pts[i][1] + oy]);
      continue;
    } else if (mode === 'brush') {
      const taper = Math.sin(Math.min(1, t * 4) * (Math.PI / 2)) * Math.sin(Math.min(1, (1 - t) * 4) * (Math.PI / 2));
      const speedFactor = Math.max(0.45, Math.min(1.25, 1.18 - dist * 0.015));
      halfW = Math.max(baseWidth * 0.16, baseWidth * 0.65 * (0.35 + 0.65 * taper) * speedFactor);
    } else {
      // fountain: crisp start/end taper + slight pooling at slower curves
      const endTaper =
        i < 3
          ? 0.45 + (i / 3) * 0.55
          : i > pts.length - 4
            ? 0.45 + ((pts.length - 1 - i) / 3) * 0.55
            : 1;
      const speedMod = Math.max(0.65, Math.min(1.22, 1.12 - dist * 0.012));
      halfW = Math.max(0.6, baseWidth * 0.52 * endTaper * speedMod);
    }

    leftSide.push([pts[i][0] + nx * halfW, pts[i][1] + ny * halfW]);
    rightSide.push([pts[i][0] - nx * halfW, pts[i][1] - ny * halfW]);
  }

  const all = [...leftSide, ...rightSide.reverse()];
  if (all.length === 0) return '';
  return (
    all
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`)
      .join(' ') + ' Z'
  );
}

export const PenStrokeSvgDefs: React.FC<{ prefix?: string }> = ({ prefix = 'penstudio' }) => (
  <defs>
    <filter id={`${prefix}-pencil-grain`} x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.6" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id={`${prefix}-crayon-grain`} x="-15%" y="-15%" width="130%" height="130%">
      <feTurbulence type="turbulence" baseFrequency="0.45" numOctaves="3" result="waxNoise" />
      <feDisplacementMap in="SourceGraphic" in2="waxNoise" scale="3.2" xChannelSelector="R" yChannelSelector="B" />
    </filter>
  </defs>
);

export const PenStrokeSvgRenderer: React.FC<{
  strokes: PenStudioStroke[];
  prefix?: string;
}> = ({ strokes, prefix = 'penstudio' }) => {
  return (
    <>
      {strokes.map((st) => {
        const mode: PenModeId = st.mode || 'pen';
        const opacity =
          typeof st.opacity === 'number'
            ? st.opacity
            : PEN_MODES.find((m) => m.id === mode)?.defaultOpacity ?? 1;

        if (
          (mode === 'calligraphy' || mode === 'brush' || mode === 'fountain') &&
          st.points.length >= 3
        ) {
          const ribbonD = buildVariableRibbonPath(st.points, st.width, mode);
          if (ribbonD) {
            return (
              <g key={st.id} opacity={opacity}>
                <path
                  d={ribbonD}
                  fill={st.color}
                  stroke={st.color}
                  strokeWidth={mode === 'brush' ? 0.8 : 0.35}
                  strokeLinejoin="round"
                />
              </g>
            );
          }
        }

        const d = pointsToSmoothPath(st.points);
        if (!d) return null;

        if (mode === 'highlighter') {
          return (
            <path
              key={st.id}
              d={d}
              fill="none"
              stroke={st.color}
              strokeWidth={Math.max(8, st.width * 2.8)}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={opacity || 0.34}
              style={{ mixBlendMode: 'multiply' }}
            />
          );
        }

        if (mode === 'pencil') {
          return (
            <path
              key={st.id}
              d={d}
              fill="none"
              stroke={PENCIL_FIXED_COLOR}
              strokeWidth={st.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={opacity || 0.78}
              filter={`url(#${prefix}-pencil-grain)`}
            />
          );
        }

        if (mode === 'crayon') {
          return (
            <g key={st.id} opacity={opacity || 0.88} filter={`url(#${prefix}-crayon-grain)`}>
              <path
                d={d}
                fill="none"
                stroke={st.color}
                strokeWidth={Math.max(3, st.width * 1.15)}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={d}
                fill="none"
                stroke={st.color}
                strokeWidth={Math.max(1.5, st.width * 0.55)}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1.5 2.5"
                opacity={0.65}
              />
            </g>
          );
        }

        const effectiveWidth = mode === 'ballpoint' ? Math.max(0.8, st.width * 0.82) : st.width;
        return (
          <path
            key={st.id}
            d={d}
            fill="none"
            stroke={st.color}
            strokeWidth={effectiveWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={opacity}
          />
        );
      })}
    </>
  );
};

interface ColorPaletteColumnPanelProps {
  columns: SwatchColor[][];
  selectedColor: string;
  onSelectColor: (color: string) => void;
}

/**
 * Vertical Column-organized Color Palette (zero hex codes shown in UI).
 */
export const ColorPaletteColumnPanel: React.FC<ColorPaletteColumnPanelProps> = ({
  columns,
  selectedColor,
  onSelectColor,
}) => {
  const normSel = selectedColor.trim().toLowerCase();
  return (
    <div className="space-y-1.5">
      <div
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}
      >
        {columns.map((col, colIdx) => (
          <div key={colIdx} className="flex flex-col items-center gap-1.5">
            {col.map((sw, rowIdx) => {
              const isSelected = normSel === sw.color.toLowerCase();
              const isWhite = sw.color.toLowerCase() === '#ffffff';
              return (
                <button
                  key={`${colIdx}-${rowIdx}`}
                  type="button"
                  onClick={() => onSelectColor(sw.color)}
                  title={sw.label}
                  aria-label={sw.label}
                  aria-pressed={isSelected}
                  className={`w-4 h-4 rounded-full transition-transform hover:scale-125 cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-offset-1 ring-[#A47C43] dark:ring-[#e8be82] scale-115 shadow-sm'
                      : isWhite
                        ? 'ring-1 ring-stone-300 dark:ring-stone-600'
                        : 'ring-1 ring-black/15 dark:ring-white/15'
                  }`}
                  style={{ backgroundColor: sw.color }}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

export interface PenStudioToolbarProps {
  activeMode: PenModeId;
  onSelectMode: (mode: PenModeId) => void;
  activeColor: string;
  onSelectColor: (color: string) => void;
  strokeWidth: number;
  onChangeWidth: (width: number) => void;
  isDrawingActive: boolean;
  onActivateDrawing: () => void;
  isEraserActive?: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onClearInk?: () => void;
  onOpenFullStudio?: () => void;
}

/**
 * Compact Ribbon/Toolbar integration of PenStudio for Create Note.
 * Exposes all 8 pen modes, Color Palette Column, Width Spectrum, and Ink Undo/Redo.
 */
export const PenStudioToolbar: React.FC<PenStudioToolbarProps> = ({
  activeMode,
  onSelectMode,
  activeColor,
  onSelectColor,
  strokeWidth,
  onChangeWidth,
  isDrawingActive,
  onActivateDrawing,
  isEraserActive = false,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onClearInk,
  onOpenFullStudio,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [popoverPos, setPopoverPos] = useState<{ left: number; top: number }>({ left: 16, top: 112 });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const currentModeDef =
    RIBBON_PEN_MODES.find((m) => m.id === activeMode) ||
    PEN_MODES.find((m) => m.id === activeMode) ||
    RIBBON_PEN_MODES[0];
  const isPencilMode = activeMode === 'pencil';
  const effectiveColor = isPencilMode ? PENCIL_FIXED_COLOR : activeColor;

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (ev: MouseEvent) => {
      const target = ev.target as Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setIsOpen(false);
      }
    };
    const handleEsc = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen]);

  const togglePopover = () => {
    if (!isOpen && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const popW = 360;
      const clampedLeft = Math.max(12, Math.min(window.innerWidth - popW - 12, rect.left - 80));
      const clampedTop = Math.min(window.innerHeight - 460, rect.bottom + 8);
      setPopoverPos({ left: clampedLeft, top: Math.max(56, clampedTop) });
    }
    setIsOpen((prev) => !prev);
  };

  const handleChooseMode = (mode: PenModeId) => {
    onSelectMode(mode);
    const def = PEN_MODES.find((m) => m.id === mode);
    if (def) {
      onChangeWidth(def.defaultWidth);
    }
    onActivateDrawing();
  };

  const paletteColumns =
    activeMode === 'highlighter' ? UNIFIED_HIGHLIGHT_COLUMNS : UNIFIED_COLOR_COLUMNS;

  return (
    <div className="inline-flex items-center gap-1 shrink-0">
      {/* Split Pen Button + Attached Down-Arrow Supplement */}
      <div
        className={`an-pen-split inline-flex items-center rounded-xl border transition-all ${
          isDrawingActive && !isEraserActive
            ? 'is-drawing border-[var(--an-brass)] bg-[color-mix(in_srgb,var(--an-brass)_18%,transparent)]'
            : 'border-[var(--an-line)] bg-[var(--an-page)]'
        }`}
      >
        <button
          type="button"
          onClick={onActivateDrawing}
          aria-pressed={isDrawingActive && !isEraserActive}
          title={`Pen Mode: ${currentModeDef.label} (${strokeWidth.toFixed(1)}px) — Click to draw`}
          className={`px-2 py-1.5 rounded-l-xl flex items-center gap-1.5 text-[11px] font-bold cursor-pointer transition-colors ${
            isDrawingActive && !isEraserActive
              ? 'text-[var(--an-brass)]'
              : 'text-[var(--an-ink)] hover:bg-black/5 dark:hover:bg-white/5'
          }`}
        >
          <span
            className="w-2.5 h-2.5 rounded-full border border-black/25 dark:border-white/30 shrink-0"
            style={{ backgroundColor: effectiveColor }}
          />
          {renderPenModeIcon(
            activeMode,
            `w-3.5 h-3.5 shrink-0 ${isPencilMode ? 'text-[#9ca3af]' : 'text-[#A47C43]'}`
          )}
          <span>{currentModeDef.label}</span>
          <span className="text-[9.5px] font-mono opacity-70">{strokeWidth.toFixed(1)}</span>
        </button>

        <span className="w-px h-4 bg-[var(--an-line)] shrink-0" />

        <button
          ref={triggerRef}
          type="button"
          onClick={togglePopover}
          aria-expanded={isOpen}
          aria-label="Pen types, colors and width options"
          title="Pen types, colors & width options"
          className={`px-1.5 py-1.5 rounded-r-xl flex items-center justify-center cursor-pointer transition-colors ${
            isOpen
              ? 'bg-[var(--an-brass)]/20 text-[var(--an-brass)]'
              : 'text-[var(--an-muted)] hover:text-[var(--an-ink)] hover:bg-black/5 dark:hover:bg-white/5'
          }`}
        >
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Quick Ink Undo / Redo directly in Ribbon */}
      <button
        type="button"
        onClick={onUndo}
        disabled={!canUndo}
        title="Undo Pen Stroke"
        aria-label="Undo Pen Stroke"
        className="an-icon-btn sm disabled:opacity-30 disabled:cursor-not-allowed"
      >
        <Undo2 className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={onRedo}
        disabled={!canRedo}
        title="Redo Pen Stroke"
        aria-label="Redo Pen Stroke"
        className="an-icon-btn sm disabled:opacity-30 disabled:cursor-not-allowed"
      >
        <Redo2 className="w-3.5 h-3.5" />
      </button>

      {/* PenStudio Popover Panel */}
      {isOpen && (
        <div
          ref={popoverRef}
          className="fixed z-[160] w-[360px] max-w-[calc(100vw-24px)] rounded-2xl border p-3.5 shadow-2xl space-y-3.5 backdrop-blur-md"
          style={{
            left: popoverPos.left,
            top: popoverPos.top,
            background: 'var(--an-paper, #fffaf3)',
            borderColor: 'var(--an-line, rgba(164,124,67,0.3))',
            color: 'var(--an-ink, #23160c)',
          }}
          onMouseDown={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--an-line)]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#A47C43]" />
              <div>
                <div className="text-xs font-bold leading-tight">Pen Studio</div>
                <div className="text-[10px] opacity-70">{currentModeDef.description}</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                title="Undo Stroke"
                className="p-1.5 rounded-lg border border-[var(--an-line)] hover:border-[#A47C43] disabled:opacity-30 cursor-pointer"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onRedo}
                disabled={!canRedo}
                title="Redo Stroke"
                className="p-1.5 rounded-lg border border-[var(--an-line)] hover:border-[#A47C43] disabled:opacity-30 cursor-pointer"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
              {onClearInk && (
                <button
                  type="button"
                  onClick={() => {
                    onClearInk();
                    setIsOpen(false);
                  }}
                  title="Clear All Ink on Page"
                  className="p-1.5 rounded-lg border border-[var(--an-line)] text-red-600 hover:bg-red-500/10 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Live Stroke Preview */}
          <div
            className="h-12 rounded-xl border border-[var(--an-line)] flex items-center justify-center px-3 overflow-hidden"
            style={{ background: 'var(--an-page, #fffdf9)' }}
          >
            <svg viewBox="0 0 280 42" className="w-full h-10">
              <PenStrokeSvgDefs prefix="penstudio-preview" />
              <PenStrokeSvgRenderer
                prefix="penstudio-preview"
                strokes={[
                  {
                    id: 'preview-curve',
                    points: [
                      [16, 28],
                      [54, 12],
                      [98, 30],
                      [146, 11],
                      [194, 29],
                      [238, 15],
                      [264, 22],
                    ],
                    color: effectiveColor,
                    width: strokeWidth,
                    mode: activeMode,
                  },
                ]}
              />
            </svg>
          </div>

          {/* Pen Types Selector (Calligraphy & Ballpoint removed) */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-mono uppercase tracking-wider opacity-70">
              Pen Types
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {RIBBON_PEN_MODES.map((m) => {
                const selected = activeMode === m.id;
                const isThisPencil = m.id === 'pencil';
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleChooseMode(m.id)}
                    className={`px-2 py-1.5 rounded-xl border text-[10.5px] font-semibold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                      selected
                        ? isThisPencil
                          ? 'border-[#9ca3af] bg-[#9ca3af]/20 text-stone-700 dark:text-stone-200 ring-1 ring-[#9ca3af]/60 shadow-xs'
                          : 'border-[#A47C43] bg-[#A47C43]/18 text-[#8f5f2c] dark:text-amber-300 ring-1 ring-[#A47C43]/50 shadow-xs'
                        : 'border-[var(--an-line)] hover:border-[#A47C43]/60 hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                    title={`${m.label}: ${m.description}`}
                  >
                    {renderPenModeIcon(
                      m.id,
                      `w-3.5 h-3.5 ${isThisPencil ? 'text-[#9ca3af]' : ''}`
                    )}
                    <span className="truncate w-full text-center">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Width Spectrum */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider opacity-75">
              <span>Width Spectrum</span>
              <span className="font-bold text-[#A47C43]">{strokeWidth.toFixed(1)} px</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60 shrink-0" />
              <div className="relative flex-1 flex items-center">
                <div
                  className="absolute inset-x-0 h-2 rounded-full pointer-events-none opacity-45"
                  style={{
                    background: `linear-gradient(90deg, rgba(164,124,67,0.2) 0%, ${effectiveColor} 100%)`,
                    clipPath: 'polygon(0 45%, 100% 0, 100% 100%, 0 55%)',
                  }}
                />
                <input
                  type="range"
                  min={0.8}
                  max={24}
                  step={0.2}
                  value={strokeWidth}
                  onChange={(e) => {
                    onChangeWidth(Number(e.target.value));
                    onActivateDrawing();
                  }}
                  aria-label="Pen width spectrum"
                  className="w-full relative z-10 accent-[#A47C43] cursor-pointer"
                />
              </div>
              <span className="w-4 h-4 rounded-full bg-current opacity-75 shrink-0" />
            </div>
            <div className="flex items-center justify-between gap-1 pt-0.5">
              {PEN_WIDTH_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    onChangeWidth(p.value);
                    onActivateDrawing();
                  }}
                  className={`flex-1 py-1 rounded-lg border text-[10px] font-medium cursor-pointer transition-colors ${
                    Math.abs(strokeWidth - p.value) < 0.35
                      ? 'border-[#A47C43] bg-[#A47C43]/15 font-bold text-[#8f5f2c] dark:text-amber-300'
                      : 'border-[var(--an-line)] opacity-80 hover:opacity-100'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Color Palette Column (Hidden for Pencil which stays light gray) */}
          {!isPencilMode && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider opacity-75">
                <span>Colors</span>
                {activeMode === 'highlighter' && (
                  <span className="text-amber-600 dark:text-amber-300">Highlighter Tints</span>
                )}
              </div>
              <ColorPaletteColumnPanel
                columns={paletteColumns}
                selectedColor={activeColor}
                onSelectColor={(c) => {
                  onSelectColor(c);
                  onActivateDrawing();
                }}
              />
            </div>
          )}

          {onOpenFullStudio && (
            <div className="pt-2 border-t border-[var(--an-line)] flex items-center justify-end">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenFullStudio();
                }}
                className="text-[11px] font-semibold text-[#A47C43] hover:underline cursor-pointer"
              >
                Open Full Pen Studio →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export interface PenStudioProps {
  initialStrokes?: PenStudioStroke[];
  onStrokesChange?: (strokes: PenStudioStroke[]) => void;
  onExportToNote?: (dataUrl: string) => void;
  onBack?: () => void;
}

/**
 * Full Standalone PenStudio Workspace View (also usable directly from App.tsx).
 */
export const PenStudio: React.FC<PenStudioProps> = ({
  initialStrokes = [],
  onStrokesChange,
  onExportToNote,
  onBack,
}) => {
  const [mode, setMode] = useState<PenModeId>('pen');
  const [color, setColor] = useState<string>('#2563EB');
  const [strokeWidth, setStrokeWidth] = useState<number>(2.6);
  const [isEraser, setIsEraser] = useState<boolean>(false);
  const [strokes, setStrokes] = useState<PenStudioStroke[]>(initialStrokes);
  const [undoStack, setUndoStack] = useState<PenStudioStroke[][]>([]);
  const [redoStack, setRedoStack] = useState<PenStudioStroke[][]>([]);
  const [liveStroke, setLiveStroke] = useState<PenStudioStroke | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }, []);

  const commitStrokes = useCallback(
    (next: PenStudioStroke[]) => {
      setUndoStack((prev) => [...prev.slice(-49), strokes]);
      setRedoStack([]);
      setStrokes(next);
      onStrokesChange?.(next);
    },
    [strokes, onStrokesChange]
  );

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((u) => u.slice(0, -1));
    setRedoStack((r) => [...r, strokes]);
    setStrokes(prev);
    onStrokesChange?.(prev);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, strokes]);
    setStrokes(next);
    onStrokesChange?.(next);
  };

  const handleClear = () => {
    if (strokes.length === 0) return;
    commitStrokes([]);
    flash('Canvas cleared');
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      if (mod && !e.shiftKey && !e.altKey && key === 'z') {
        e.preventDefault();
        handleUndo();
      } else if ((mod && key === 'y') || (mod && e.shiftKey && key === 'z')) {
        e.preventDefault();
        handleRedo();
      } else if (mod && key === 's') {
        e.preventDefault();
        onStrokesChange?.(strokes);
        flash('Pen Studio canvas saved');
      } else if (e.key === 'Escape') {
        setIsEraser(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undoStack, redoStack, strokes, onStrokesChange]);

  const toLocalPt = (ev: PointerEvent | React.PointerEvent): [number, number] => {
    const svg = svgRef.current;
    if (!svg) return [0, 0];
    const rect = svg.getBoundingClientRect();
    return [
      Math.max(0, Math.round((ev.clientX - rect.left) * 10) / 10),
      Math.max(0, Math.round((ev.clientY - rect.top) * 10) / 10),
    ];
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {}
    const preventScroll = (ev: Event) => {
      ev.preventDefault();
    };
    window.addEventListener('touchmove', preventScroll, { passive: false });
    window.addEventListener('wheel', preventScroll, { passive: false });
    const cleanupScrollLock = () => {
      window.removeEventListener('touchmove', preventScroll);
      window.removeEventListener('wheel', preventScroll);
    };

    const pt = toLocalPt(e);

    if (isEraser) {
      const threshold = Math.max(14, strokeWidth * 3);
      const eraseAt = (x: number, y: number, current: PenStudioStroke[]) =>
        current.filter((st) => !st.points.some((p) => Math.hypot(p[0] - x, p[1] - y) < threshold));

      const initialFiltered = eraseAt(pt[0], pt[1], strokes);
      if (initialFiltered.length !== strokes.length) {
        commitStrokes(initialFiltered);
      }
      const onMove = (ev: PointerEvent) => {
        ev.preventDefault();
        const [mx, my] = toLocalPt(ev);
        setStrokes((cur) => {
          const next = eraseAt(mx, my, cur);
          if (next.length !== cur.length) onStrokesChange?.(next);
          return next;
        });
      };
      const onUp = () => {
        cleanupScrollLock();
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
      return;
    }

    const modeDef = PEN_MODES.find((m) => m.id === mode);
    let current: PenStudioStroke = {
      id: `ps-${Date.now()}`,
      points: [pt],
      color: mode === 'pencil' ? PENCIL_FIXED_COLOR : color,
      width: strokeWidth,
      mode,
      opacity: modeDef?.defaultOpacity ?? 1,
    };
    setLiveStroke(current);

    const onMove = (ev: PointerEvent) => {
      ev.preventDefault();
      const mpt = toLocalPt(ev);
      current = { ...current, points: [...current.points, mpt] };
      setLiveStroke(current);
    };
    const onUp = () => {
      cleanupScrollLock();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (current.points.length >= 2) {
        commitStrokes([...strokes, current]);
      }
      setLiveStroke(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const handleExportSvg = () => {
    const svg = svgRef.current;
    if (!svg) return;
    const serializer = new XMLSerializer();
    const xml = serializer.serializeToString(svg);
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
    if (onExportToNote) {
      onExportToNote(dataUrl);
      flash('Sketch exported to Note');
      return;
    }
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `Ach1ev_PenStudio_${Date.now()}.svg`;
    a.click();
    flash('SVG downloaded');
  };

  const paletteCols = mode === 'pencil' ? PENCIL_GREY_COLUMNS : mode === 'highlighter' ? UNIFIED_HIGHLIGHT_COLUMNS : UNIFIED_COLOR_COLUMNS;

  return (
    <div className="flex-1 h-full w-full flex flex-col overflow-hidden bg-[var(--th-bg,#f6efe4)] dark:bg-[#120b07] text-[var(--th-ink,#23160c)] dark:text-[#efe4d4]">
      {/* Studio Top Bar */}
      <header className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-[var(--th-border,rgba(164,124,67,0.25))] bg-[var(--th-header,#fbf5eb)] dark:bg-[#1a110b]">
        <div className="flex items-center gap-2.5">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="px-2.5 py-1.5 rounded-xl border border-stone-300/60 dark:border-[#3d291b] hover:border-[#A47C43] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          )}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#A47C43]/15 text-[#A47C43] flex items-center justify-center border border-[#A47C43]/35">
              {renderPenModeIcon(mode, 'w-4 h-4')}
            </div>
            <div>
              <h1 className="text-sm font-bold leading-tight">Pen Studio</h1>
              <p className="text-[10.5px] opacity-70">
                8 Ink Engines · Color Columns · Width Spectrum
              </p>
            </div>
          </div>
        </div>

        {/* Modes Strip */}
        <div className="flex flex-wrap items-center gap-1">
          {RIBBON_PEN_MODES.map((m) => {
            const active = !isEraser && mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setIsEraser(false);
                  setMode(m.id);
                  setStrokeWidth(m.defaultWidth);
                }}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'border-[#A47C43] bg-[#A47C43] text-white shadow-sm'
                    : 'border-stone-300/60 dark:border-[#3d291b] hover:border-[#A47C43]/60'
                }`}
                title={m.description}
              >
                {renderPenModeIcon(m.id, `w-3.5 h-3.5 ${m.id === 'pencil' ? 'text-[#9ca3af]' : ''}`)}
                <span>{m.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            aria-pressed={isEraser}
            onClick={() => setIsEraser((v) => !v)}
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
              isEraser
                ? 'border-red-500 bg-red-600 text-white shadow-sm'
                : 'border-stone-300/60 dark:border-[#3d291b] hover:border-red-400'
            }`}
          >
            <Eraser className="w-3.5 h-3.5" />
            <span>Eraser</span>
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="p-2 rounded-xl border border-stone-300/60 dark:border-[#3d291b] disabled:opacity-30 cursor-pointer"
            title="Undo"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={redoStack.length === 0}
            className="p-2 rounded-xl border border-stone-300/60 dark:border-[#3d291b] disabled:opacity-30 cursor-pointer"
            title="Redo"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="p-2 rounded-xl border border-stone-300/60 dark:border-[#3d291b] text-red-600 dark:text-red-400 cursor-pointer"
            title="Clear Canvas"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleExportSvg}
            className="px-3 py-1.5 rounded-xl bg-[#A47C43] hover:bg-[#8e6834] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{onExportToNote ? 'Send to Note' : 'Export SVG'}</span>
          </button>
        </div>
      </header>

      {/* Main Studio Body: Left Color Palette Column + Width Spectrum, Right Drawing Sheet */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
        <aside className="shrink-0 w-full md:w-64 border-b md:border-b-0 md:border-r border-[var(--th-border,rgba(164,124,67,0.25))] bg-[var(--th-surface,#fbf5eb)] dark:bg-[#17100b] p-3.5 space-y-4 overflow-y-auto">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider opacity-75">
              <span>Width Spectrum</span>
              <span className="font-bold text-[#A47C43]">{strokeWidth.toFixed(1)} px</span>
            </div>
            <input
              type="range"
              min={0.8}
              max={24}
              step={0.2}
              value={strokeWidth}
              onChange={(e) => {
                setIsEraser(false);
                setStrokeWidth(Number(e.target.value));
              }}
              className="w-full accent-[#A47C43] cursor-pointer"
            />
            <div className="grid grid-cols-5 gap-1">
              {PEN_WIDTH_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setIsEraser(false);
                    setStrokeWidth(p.value);
                  }}
                  className={`py-1 rounded-lg border text-[10px] font-medium cursor-pointer ${
                    Math.abs(strokeWidth - p.value) < 0.35
                      ? 'border-[#A47C43] bg-[#A47C43]/20 font-bold'
                      : 'border-stone-300/50 dark:border-[#3d291b]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {mode !== 'pencil' && (
            <div className="space-y-2">
              <div className="text-[10px] font-mono uppercase tracking-wider opacity-75">
                Color Palette Column
              </div>
              <ColorPaletteColumnPanel
                columns={paletteCols}
                selectedColor={color}
                onSelectColor={(c) => {
                  setIsEraser(false);
                  setColor(c);
                }}
              />
            </div>
          )}
        </aside>

        <main className="flex-1 p-4 md:p-6 overflow-auto flex items-center justify-center">
          <div className="relative w-full h-full min-h-[480px] max-w-4xl rounded-2xl border border-[#d6c096]/60 bg-[#F3E5C8] shadow-xl overflow-hidden">
            <svg
              ref={svgRef}
              onPointerDown={handlePointerDown}
              className={`w-full h-full touch-none pen-cursor-${isEraser ? 'eraser' : mode}`}
            >
              <PenStrokeSvgDefs prefix="penstudio-main" />
              <PenStrokeSvgRenderer
                prefix="penstudio-main"
                strokes={[...strokes, ...(liveStroke ? [liveStroke] : [])]}
              />
            </svg>
          </div>
        </main>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-3.5 py-2 rounded-xl bg-[#23160c] text-[#f5ebd9] text-xs font-semibold shadow-xl flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5 text-amber-400" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
};

export default PenStudio;
