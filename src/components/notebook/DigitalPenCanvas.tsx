import React, { useRef, useEffect, useState, useCallback } from 'react';

export interface InkStroke {
  points: { x: number; y: number }[];
  color: string;
  width: number;
  tool: 'pen' | 'fountain' | 'pencil' | 'brush' | 'crayon' | 'highlighter' | 'eraser';
  pencilGrade?: '2H' | 'HB' | '2B' | '4B' | '6B';
  opacity?: number;
}
import {
  Pen,
  Highlighter,
  Eraser,
  RotateCcw,
  Trash2,
  Minimize2,
  Maximize2,
} from 'lucide-react';

interface DigitalPenCanvasProps {
  initialStrokes?: InkStroke[];
  onStrokesChange?: (strokes: InkStroke[]) => void;
  width?: number | string;
  height?: number | string;
  isActive?: boolean;
}

export const DigitalPenCanvas: React.FC<DigitalPenCanvasProps> = ({
  initialStrokes = [],
  onStrokesChange,
  width = '100%',
  height = '100%',
  isActive = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [tool, setTool] = useState<'pen' | 'fountain' | 'pencil' | 'brush' | 'highlighter' | 'eraser'>('pen');
  const [eraserMode, setEraserMode] = useState<'object' | 'pixel'>('object');
  const [color, setColor] = useState<string>('#1e3a8a'); // medical navy blue
  const [strokeWidth, setStrokeWidth] = useState<number>(2.5);
  const [eraserWidth, setEraserWidth] = useState<number>(16);
  const [penOnlyMode, setPenOnlyMode] = useState<boolean>(false);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [strokes, setStrokes] = useState<InkStroke[]>(initialStrokes);
  const [undoStack, setUndoStack] = useState<InkStroke[][]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const currentStrokeRef = useRef<InkStroke | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Sync initialStrokes when changing notebook/page
  useEffect(() => {
    setStrokes(initialStrokes);
  }, [initialStrokes]);

  // Color palette presets
  const colors = [
    { name: 'Navy Blue', hex: '#1e3a8a' },
    { name: 'Medical Red', hex: '#dc2626' },
    { name: 'Deep Black', hex: '#0f172a' },
    { name: 'Emerald Green', hex: '#059669' },
    { name: 'Purple', hex: '#7c3aed' },
    { name: 'Yellow Highlighter', hex: '#facc15' },
    { name: 'Pink Highlighter', hex: '#f43f5e' },
  ];

  // Redraw all strokes on canvas
  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const stroke of strokes) {
      if (stroke.points.length < 2) continue;

      ctx.save();
      ctx.beginPath();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (stroke.tool === 'highlighter') {
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = stroke.width * 3.5;
      } else {
        ctx.globalAlpha = 1.0;
      }

      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        // Smooth quadratic curve midpoint interpolation
        const prev = stroke.points[i - 1];
        const curr = stroke.points[i];
        const midX = (prev.x + curr.x) / 2;
        const midY = (prev.y + curr.y) / 2;
        ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
      }
      ctx.lineTo(
        stroke.points[stroke.points.length - 1].x,
        stroke.points[stroke.points.length - 1].y
      );
      ctx.stroke();
      ctx.restore();
    }
  }, [strokes]);

  // Handle resizing canvas resolution to match container
  useEffect(() => {
    const updateCanvasSize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        // High DPI sharpness
        const dpr = window.devicePixelRatio || 1;
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.scale(dpr, dpr);
        }
        redraw();
      }
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    return () => window.removeEventListener('resize', updateCanvasSize);
  }, [redraw, isFullscreen]);

  // Native DOM event listeners for pen vs finger scrolling prevention ({ passive: false })
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let activePointerIsPen = false;

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'pen' || (e as any).touchType === 'stylus') {
        activePointerIsPen = true;
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      let isStylus = activePointerIsPen;
      if (e.touches) {
        for (let i = 0; i < e.touches.length; i++) {
          const touch = e.touches[i] as any;
          if (touch.touchType === 'stylus' || touch.pointerType === 'pen') {
            isStylus = true;
            break;
          }
        }
      }
      if (isStylus) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      let isStylus = activePointerIsPen;
      if (e.touches) {
        for (let i = 0; i < e.touches.length; i++) {
          const touch = e.touches[i] as any;
          if (touch.touchType === 'stylus' || touch.pointerType === 'pen') {
            isStylus = true;
            break;
          }
        }
      }
      if (isStylus) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'pen' || e.pointerType === 'touch') {
        activePointerIsPen = false;
      }
    };

    const handleTouchEnd = () => {
      activePointerIsPen = false;
    };

    canvas.addEventListener('pointerdown', handlePointerDown as EventListener);
    canvas.addEventListener('touchstart', handleTouchStart as EventListener, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove as EventListener, { passive: false });
    canvas.addEventListener('pointerup', handlePointerUp as EventListener);
    canvas.addEventListener('pointercancel', handlePointerUp as EventListener);
    canvas.addEventListener('touchend', handleTouchEnd as EventListener);
    canvas.addEventListener('touchcancel', handleTouchEnd as EventListener);

    return () => {
      canvas.removeEventListener('pointerdown', handlePointerDown as EventListener);
      canvas.removeEventListener('touchstart', handleTouchStart as EventListener);
      canvas.removeEventListener('touchmove', handleTouchMove as EventListener);
      canvas.removeEventListener('pointerup', handlePointerUp as EventListener);
      canvas.removeEventListener('pointercancel', handlePointerUp as EventListener);
      canvas.removeEventListener('touchend', handleTouchEnd as EventListener);
      canvas.removeEventListener('touchcancel', handleTouchEnd as EventListener);
    };
  }, []);

  // Pointer event handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isActive) return;
    if (penOnlyMode && e.pointerType === 'touch') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDrawing(true);

    if (tool === 'eraser') {
      setUndoStack((prev) => [...prev, strokes]);
      eraseNear(x, y);
      return;
    }

    const newStroke: InkStroke = {
      points: [{ x, y }],
      color: tool === 'highlighter' ? color : color,
      width: strokeWidth,
      tool,
    };

    currentStrokeRef.current = newStroke;
    setUndoStack((prev) => [...prev, strokes]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !isActive) return;
    if (penOnlyMode && e.pointerType === 'touch') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (tool === 'eraser') {
      eraseNear(x, y);
      return;
    }

    if (currentStrokeRef.current) {
      currentStrokeRef.current.points.push({ x, y });

      // Real-time incremental stroke segment rendering
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.save();
        ctx.beginPath();
        ctx.strokeStyle = currentStrokeRef.current.color;
        ctx.lineWidth = currentStrokeRef.current.tool === 'highlighter' ? strokeWidth * 3.5 : strokeWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = currentStrokeRef.current.tool === 'highlighter' ? 0.35 : 1.0;

        const pts = currentStrokeRef.current.points;
        const len = pts.length;
        if (len >= 2) {
          ctx.moveTo(pts[len - 2].x, pts[len - 2].y);
          ctx.lineTo(pts[len - 1].x, pts[len - 1].y);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  };

  const handlePointerUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    if (currentStrokeRef.current && currentStrokeRef.current.points.length > 1) {
      const updated = [...strokes, currentStrokeRef.current];
      setStrokes(updated);
      onStrokesChange?.(updated);
    }
    currentStrokeRef.current = null;
    redraw();
  };

  const eraseNear = (x: number, y: number) => {
    const threshold = eraserWidth;
    if (eraserMode === 'object') {
      // Remove entire stroke object if any point is within threshold
      const filtered = strokes.filter((st) => {
        return !st.points.some((p: { x: number; y: number }) => Math.hypot(p.x - x, p.y - y) < threshold);
      });

      if (filtered.length !== strokes.length) {
        setStrokes(filtered);
        onStrokesChange?.(filtered);
        redraw();
      }
    } else {
      // Partial / cursor-touch eraser: remove only points touched and split strokes cleanly at gaps
      let changed = false;
      const updatedStrokes: InkStroke[] = [];
      for (const st of strokes) {
        const isTouched = st.points.some((p: { x: number; y: number }) => Math.hypot(p.x - x, p.y - y) < threshold);
        if (!isTouched) {
          updatedStrokes.push(st);
          continue;
        }
        changed = true;
        let run: typeof st.points = [];
        const runs: (typeof st.points)[] = [];
        for (const p of st.points as { x: number; y: number }[]) {
          if (Math.hypot(p.x - x, p.y - y) >= threshold) {
            run.push(p);
          } else if (run.length > 0) {
            if (run.length >= 2) runs.push(run);
            run = [];
          }
        }
        if (run.length >= 2) runs.push(run);
        runs.forEach((pts) => {
          updatedStrokes.push({
            ...st,
            points: pts,
          });
        });
      }

      if (changed) {
        setStrokes(updatedStrokes);
        onStrokesChange?.(updatedStrokes);
        redraw();
      }
    }
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, prev.length - 1));
    setStrokes(previous);
    onStrokesChange?.(previous);
  };

  const handleClear = () => {
    if (strokes.length === 0) return;
    setUndoStack((prev) => [...prev, strokes]);
    setStrokes([]);
    onStrokesChange?.([]);
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full select-none ${
        isFullscreen ? 'fixed inset-0 z-50 bg-white/95 dark:bg-[#140e0a]/95 p-6' : ''
      }`}
      style={{ width, height }}
    >
      {/* Floating Digital Stylus Pen & Eraser Toolbar */}
      <div className="absolute top-2 left-1/2 -translate-x-1/2 z-30 flex flex-wrap items-center gap-1.5 px-3 py-1.5 bg-[#1a120d]/95 dark:bg-[#1a120d]/95 text-[#efe4d4] backdrop-blur-md rounded-2xl shadow-xl border border-[#4b3322]/70">
        {/* Pen Suite Button & Sub-options */}
        <div className="flex items-center gap-1 bg-[#251a12] px-2 py-0.5 rounded-xl border border-[#382518]">
          <button
            onClick={() => {
              if (tool === 'eraser') setTool('pen');
            }}
            aria-pressed={tool !== 'eraser' && tool !== 'highlighter'}
            title="Pen & Brush Suite (Ballpoint, Fountain, Pencil, Brush)"
            className={`p-1.5 rounded-lg transition-colors flex items-center gap-1 ${
              tool !== 'eraser' && tool !== 'highlighter' ? 'bg-sky-600 text-white' : 'hover:bg-[#2b1e15] text-stone-300'
            }`}
          >
            <Pen className="w-4 h-4" />
            <span className="text-[10px] font-mono capitalize">{tool === 'highlighter' ? 'Pen' : tool}</span>
          </button>

          {/* Sub buttons for Pen Variants */}
          <div className="flex items-center gap-0.5 ml-0.5 border-l border-[#382518] pl-1">
            {(['pen', 'fountain', 'pencil', 'brush'] as const).map((pType) => (
              <button
                key={pType}
                type="button"
                onClick={() => {
                  setTool(pType);
                  if (pType === 'pencil') setColor('#64748b');
                }}
                aria-pressed={tool === pType}
                className={`px-1.5 py-0.5 rounded-md text-[9px] font-mono capitalize transition-colors ${
                  tool === pType
                    ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50'
                    : 'text-stone-400 hover:text-stone-200 hover:bg-[#2b1e15]'
                }`}
                title={`Switch to ${pType}`}
              >
                {pType}
              </button>
            ))}
          </div>
        </div>

        {/* Digital Pen Only (Palm Rejection) Button */}
        <button
          type="button"
          onClick={() => setPenOnlyMode(!penOnlyMode)}
          aria-pressed={penOnlyMode}
          className={`px-2.5 py-1 rounded-xl text-[10px] font-mono flex items-center gap-1.5 transition-colors cursor-pointer ${
            penOnlyMode
              ? 'bg-emerald-600 text-white font-bold border border-emerald-400'
              : 'bg-[#251a12] text-stone-300 hover:text-white border border-[#382518]'
          }`}
          title="Digital Pen Only / Palm Rejection (Ignores touch/skin inputs)"
        >
          <span>{penOnlyMode ? 'Pen Only: ON' : 'Pen Only'}</span>
        </button>

        {/* Thickness Sub-buttons */}
        <div className="flex items-center gap-0.5 bg-[#251a12] px-2 py-0.5 rounded-xl border border-[#382518]">
          <span className="text-[9px] font-mono text-stone-400 mr-0.5">Size:</span>
          {[1.5, 2.5, 4.5, 7.0].map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setStrokeWidth(w)}
              aria-pressed={strokeWidth === w}
              className={`w-5 h-5 rounded-full text-[9px] font-mono flex items-center justify-center transition-colors ${
                strokeWidth === w
                  ? 'bg-amber-500 text-[#140e0a] font-bold'
                  : 'text-stone-300 hover:bg-[#2b1e15]'
              }`}
              title={`Thickness ${w}px`}
            >
              {w}
            </button>
          ))}
        </div>

        {/* Highlighter */}
        <button
          onClick={() => setTool('highlighter')}
          aria-pressed={tool === 'highlighter'}
          title="Translucent Highlighter"
          className={`p-1.5 rounded-xl transition-colors ${
            tool === 'highlighter' ? 'bg-amber-400 text-[#140e0a] font-bold' : 'hover:bg-[#2b1e15] text-stone-300'
          }`}
        >
          <Highlighter className="w-4 h-4" />
        </button>

        <div className="w-px h-4 bg-[#382518] mx-0.5" />

        {/* Eraser with Object vs Pixel Mode Options */}
        <div className="flex items-center gap-1 bg-[#251a12] px-2 py-0.5 rounded-xl border border-[#382518]">
          <button
            onClick={() => setTool('eraser')}
            aria-pressed={tool === 'eraser'}
            title="Eraser (Whole Object vs Cursor Touch)"
            className={`p-1.5 rounded-lg transition-colors flex items-center gap-1 ${
              tool === 'eraser' ? 'bg-[#7f1d1d] text-[#fdf2f2]' : 'hover:bg-[#2b1e15] text-stone-300'
            }`}
          >
            <Eraser className="w-4 h-4" />
            <span className="text-[10px] font-mono">Eraser</span>
          </button>
          {tool === 'eraser' && (
            <div className="flex items-center gap-1.5 ml-0.5 border-l border-[#382518] pl-1 flex-wrap">
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  aria-pressed={eraserMode === 'object'}
                  onClick={() => setEraserMode('object')}
                  className={`px-1.5 py-0.5 rounded-md text-[9px] font-mono transition-colors ${
                    eraserMode === 'object'
                      ? 'bg-red-500/25 text-red-200 border border-red-400/50 font-bold'
                      : 'text-stone-300 hover:bg-[#2b1e15]'
                  }`}
                  title="Erase whole drawn object"
                >
                  Object
                </button>
                <button
                  type="button"
                  aria-pressed={eraserMode === 'pixel'}
                  onClick={() => setEraserMode('pixel')}
                  className={`px-1.5 py-0.5 rounded-md text-[9px] font-mono transition-colors ${
                    eraserMode === 'pixel'
                      ? 'bg-red-500/25 text-red-200 border border-red-400/50 font-bold'
                      : 'text-stone-300 hover:bg-[#2b1e15]'
                  }`}
                  title="Erase only where cursor touches"
                >
                  Touch
                </button>
              </div>
              <div className="flex items-center gap-1 pl-1 border-l border-[#382518]">
                <span className="text-[9px] font-mono text-stone-400">Size:</span>
                <input
                  type="range"
                  min={8}
                  max={48}
                  step={2}
                  value={eraserWidth}
                  onChange={(e) => setEraserWidth(Number(e.target.value))}
                  className="w-16 accent-red-500 cursor-pointer"
                  title={`Eraser Width: ${eraserWidth}px`}
                />
                <span className="text-[9px] font-mono text-red-300 w-5">{eraserWidth}</span>
              </div>
            </div>
          )}
        </div>

        <div className="w-px h-4 bg-[#382518] mx-0.5" />

        {/* Color Palette Section */}
        <div className="flex items-center gap-1 bg-[#251a12] px-2 py-0.5 rounded-xl border border-[#382518]">
          {colors.map((c) => (
            <button
              key={c.hex}
              onClick={() => {
                setColor(c.hex);
                if (tool === 'eraser') setTool('pen');
              }}
              title={c.name}
              className={`w-4 h-4 rounded-full border transition-transform ${
                color === c.hex && tool !== 'eraser' ? 'scale-125 border-white ring-2 ring-amber-400' : 'border-transparent hover:scale-110'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>

        <div className="w-px h-4 bg-[#382518] mx-1" />

        {/* Thickness selector */}
        <select
          value={strokeWidth}
          onChange={(e) => setStrokeWidth(Number(e.target.value))}
          className="bg-[#251a12] text-[11px] text-[#efe4d4] px-1.5 py-0.5 rounded border border-[#382518] font-mono outline-none cursor-pointer"
        >
          <option value={1.5}>Fine 1.5px</option>
          <option value={2.5}>Medium 2.5px</option>
          <option value={4}>Thick 4px</option>
          <option value={8}>Marker 8px</option>
        </select>

        <div className="w-px h-4 bg-[#382518] mx-1" />

        {/* Undo and Clear */}
        <button
          onClick={handleUndo}
          disabled={undoStack.length === 0}
          title="Undo Stroke"
          className="p-1.5 text-stone-300 hover:text-[#efe4d4] disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={handleClear}
          title="Clear Digital Ink"
          className="p-1.5 text-stone-300 hover:text-[#c94a4f]"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => setIsFullscreen(!isFullscreen)}
          title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Drawing Canvas'}
          className="p-1.5 text-stone-300 hover:text-[#efe4d4] ml-0.5"
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Drawing Canvas overlay */}
      <canvas
        ref={canvasRef}
        onPointerEnter={() => setIsHovering(true)}
        onPointerLeave={() => {
          setIsHovering(false);
          setCursorPos(null);
          handlePointerUp();
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={(e) => {
          const canvas = canvasRef.current;
          if (canvas) {
            const rect = canvas.getBoundingClientRect();
            setCursorPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
          }
          handlePointerMove(e);
        }}
        onPointerUp={handlePointerUp}
        className="absolute inset-0 z-20 touch-pan-y cursor-none"
      />

      {/* Live Scaled Cursor Indicator (Dot for pen, Box for eraser) */}
      {isHovering && cursorPos && (
        <div
          className="absolute pointer-events-none z-30"
          style={{
            left: cursorPos.x,
            top: cursorPos.y,
            transform: 'translate(-50%, -50%)',
          }}
        >
          {tool === 'eraser' ? (
            <div
              style={{
                width: `${eraserWidth}px`,
                height: `${eraserWidth}px`,
                border: '1.5px solid rgba(239, 68, 68, 0.95)',
                backgroundColor: 'rgba(239, 68, 68, 0.22)',
                borderRadius: '3px',
                boxShadow: '0 0 6px rgba(0,0,0,0.3)',
              }}
            />
          ) : (
            <div
              style={{
                width: `${Math.max(5, strokeWidth * (tool === 'highlighter' ? 3.5 : 1.3))}px`,
                height: `${Math.max(5, strokeWidth * (tool === 'highlighter' ? 3.5 : 1.3))}px`,
                backgroundColor: color,
                borderRadius: '50%',
                border: '1.5px solid rgba(255, 255, 255, 0.95)',
                boxShadow: '0 0 4px rgba(0,0,0,0.4)',
              }}
            />
          )}
        </div>
      )}
    </div>
  );
};

export const DrawingCanvas = DigitalPenCanvas;
