import React, { useRef, useEffect, useState, useCallback } from 'react';
import { InkStroke } from '../../types';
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
  const [tool, setTool] = useState<'pen' | 'fountain' | 'pencil' | 'brush' | 'crayon' | 'highlighter' | 'eraser'>('pen');
  const [pencilGrade, setPencilGrade] = useState<'2H' | 'HB' | '2B' | '4B' | '6B'>('HB');
  const [eraserMode, setEraserMode] = useState<'object' | 'pixel'>('object');
  const [color, setColor] = useState<string>('#1e3a8a');
  const [strokeWidth, setStrokeWidth] = useState<number>(2.5);
  const [strokes, setStrokes] = useState<InkStroke[]>(initialStrokes);
  const [undoStack, setUndoStack] = useState<InkStroke[][]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const currentStrokeRef = useRef<InkStroke | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setStrokes(initialStrokes);
  }, [initialStrokes]);

  const colors = [
    { name: 'Navy Blue', hex: '#1e3a8a' },
    { name: 'Medical Red', hex: '#dc2626' },
    { name: 'Deep Black', hex: '#0f172a' },
    { name: 'Emerald Green', hex: '#059669' },
    { name: 'Purple', hex: '#7c3aed' },
    { name: 'Yellow', hex: '#facc15' },
    { name: 'Pink', hex: '#f43f5e' },
  ];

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
        ctx.setLineDash([]);
      } else if (stroke.tool === 'pencil') {
        const gradeAlpha = stroke.pencilGrade === '2H' ? 0.45 : stroke.pencilGrade === 'HB' ? 0.7 : stroke.pencilGrade === '2B' ? 0.85 : stroke.pencilGrade === '4B' ? 0.95 : 1.0;
        ctx.globalAlpha = gradeAlpha;
        ctx.setLineDash([1, 2.5]);
      } else if (stroke.tool === 'crayon') {
        ctx.globalAlpha = 0.88;
        ctx.setLineDash([3, 1.5]);
      } else if (stroke.tool === 'brush') {
        ctx.globalAlpha = 0.92;
        ctx.shadowBlur = 3;
        ctx.shadowColor = stroke.color;
        ctx.setLineDash([]);
      } else {
        ctx.globalAlpha = 1.0;
        ctx.setLineDash([]);
      }

      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        const prev = stroke.points[i - 1];
        const curr = stroke.points[i];
        const midX = (prev.x + curr.x) / 2;
        const midY = (prev.y + curr.y) / 2;

        if (stroke.tool === 'fountain') {
          const dist = Math.hypot(curr.x - prev.x, curr.y - prev.y);
          ctx.lineWidth = Math.max(1, stroke.width * Math.max(0.6, Math.min(1.8, 15 / (dist + 5))));
        }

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

  useEffect(() => {
    const updateCanvasSize = () => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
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

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isActive) return;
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
      color,
      width: strokeWidth,
      tool,
      pencilGrade: tool === 'pencil' ? pencilGrade : undefined,
    };
    currentStrokeRef.current = newStroke;
    setUndoStack((prev) => [...prev, strokes]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !isActive) return;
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
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.save();
        ctx.beginPath();
        ctx.strokeStyle = currentStrokeRef.current.color;
        ctx.lineWidth = currentStrokeRef.current.tool === 'highlighter' ? strokeWidth * 3.5 : strokeWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (currentStrokeRef.current.tool === 'highlighter') {
          ctx.globalAlpha = 0.35;
          ctx.setLineDash([]);
        } else if (currentStrokeRef.current.tool === 'pencil') {
          const gAlpha = pencilGrade === '2H' ? 0.45 : pencilGrade === 'HB' ? 0.7 : pencilGrade === '2B' ? 0.85 : pencilGrade === '4B' ? 0.95 : 1.0;
          ctx.globalAlpha = gAlpha;
          ctx.setLineDash([1, 2.5]);
        } else if (currentStrokeRef.current.tool === 'crayon') {
          ctx.globalAlpha = 0.88;
          ctx.setLineDash([3, 1.5]);
        } else if (currentStrokeRef.current.tool === 'brush') {
          ctx.globalAlpha = 0.92;
          ctx.shadowBlur = 3;
          ctx.shadowColor = currentStrokeRef.current.color;
          ctx.setLineDash([]);
        } else if (currentStrokeRef.current.tool === 'fountain') {
          ctx.globalAlpha = 1.0;
          const pts = currentStrokeRef.current.points;
          if (pts.length >= 2) {
            const p1 = pts[pts.length - 2];
            const p2 = pts[pts.length - 1];
            const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
            ctx.lineWidth = Math.max(1, strokeWidth * Math.max(0.6, Math.min(1.8, 15 / (dist + 5))));
          }
          ctx.setLineDash([]);
        } else {
          ctx.globalAlpha = 1.0;
          ctx.setLineDash([]);
        }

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
    const threshold = strokeWidth * 6;
    if (eraserMode === 'object') {
      const filtered = strokes.filter((st) => {
        return !st.points.some((p: { x: number; y: number }) => Math.hypot(p.x - x, p.y - y) < threshold);
      });
      if (filtered.length !== strokes.length) {
        setStrokes(filtered);
        onStrokesChange?.(filtered);
        redraw();
      }
    } else {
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
        for (const p of st.points) {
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

  const penCursorUrl = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%23A47C43' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z'/%3E%3C/svg%3E") 2 22, crosshair`;
  const eraserCursorUrl = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%23dc2626' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21'/%3E%3Cpath d='M22 21H7'/%3E%3Cpath d='m5 11 9 9'/%3E%3C/svg%3E") 3 21, crosshair`;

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
        {/* Pen Suite Sub-Buttons: Pen, Fountain, Pencil, Brush, Crayon */}
        <div className="flex items-center gap-1 bg-[#251a12] px-2 py-0.5 rounded-xl border border-[#382518]">
          <span className="text-[9px] font-mono text-stone-400">Tool:</span>
          {(['pen', 'fountain', 'pencil', 'brush', 'crayon'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTool(t)}
              aria-pressed={tool === t}
              className={`px-1.5 py-0.5 rounded-md text-[9px] font-mono capitalize transition-colors ${
                tool === t
                  ? 'bg-amber-500 text-[#140e0a] font-bold shadow-xs'
                  : 'text-stone-300 hover:bg-[#2b1e15]'
              }`}
              title={`Switch to ${t}`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Pencil Darkness Sub-buttons (only when pencil is active) */}
        {tool === 'pencil' && (
          <div className="flex items-center gap-0.5 bg-[#251a12] px-2 py-0.5 rounded-xl border border-[#382518]">
            <span className="text-[9px] font-mono text-amber-300 mr-0.5">Grade:</span>
            {(['2H', 'HB', '2B', '4B', '6B'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setPencilGrade(g)}
                aria-pressed={pencilGrade === g}
                className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold transition-colors ${
                  pencilGrade === g
                    ? 'bg-amber-400 text-[#140e0a]'
                    : 'text-stone-300 hover:bg-[#2b1e15]'
                }`}
                title={`Pencil Darkness ${g}`}
              >
                {g}
              </button>
            ))}
          </div>
        )}

        {/* Thickness Spectrum of Pen Tip */}
        <div className="flex items-center gap-0.5 bg-[#251a12] px-2 py-0.5 rounded-xl border border-[#382518]">
          <span className="text-[9px] font-mono text-stone-400 mr-0.5">Tip:</span>
          {[1, 2, 4, 6, 10].map((w) => (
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

        {/* Ink Color Column */}
        <div className="flex items-center gap-1 bg-[#251a12] px-2 py-0.5 rounded-xl border border-[#382518]">
          <span className="text-[9px] font-mono text-stone-400">Ink:</span>
          {colors.map((c) => (
            <button
              key={c.hex}
              type="button"
              onClick={() => setColor(c.hex)}
              className={`w-4 h-4 rounded-full border transition-transform ${
                color === c.hex ? 'scale-125 border-white ring-1 ring-amber-400' : 'border-transparent hover:scale-110'
              }`}
              style={{ backgroundColor: c.hex }}
              title={c.name}
            />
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

        {/* Undo, Clear, Fullscreen */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
            className="p-1.5 rounded-lg hover:bg-[#2b1e15] text-stone-300 disabled:opacity-40 cursor-pointer"
            title="Undo last stroke"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="p-1.5 rounded-lg hover:bg-red-500/20 text-red-400 cursor-pointer"
            title="Clear canvas"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg hover:bg-[#2b1e15] text-stone-300 cursor-pointer"
            title={isFullscreen ? 'Exit full screen' : 'Full screen canvas'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Drawing Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="touch-pan-y w-full h-full bg-transparent"
        style={{ cursor: tool === 'eraser' ? eraserCursorUrl : penCursorUrl }}
      />
    </div>
  );
};

export const DrawingCanvas = DigitalPenCanvas;
