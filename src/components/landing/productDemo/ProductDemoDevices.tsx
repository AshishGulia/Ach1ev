import React, { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  Check,
  Clock,
  Eye,
  FileText,
  FolderOpen,
  GitBranch,
  Lock,
  Moon,
  MousePointer2,
  QrCode,
  Sliders,
  Sparkles,
  Table2,
  Timer,
  Users,
} from 'lucide-react';
import { DEMO_SECTIONS, type DemoAnchor, type DemoPanel, type DemoScene } from './productDemoData';
import { ACHIEV_EMBLEM_URL } from '../../common/AchievBrand';

const THEME1_THUMB_URL = '/assets/aistudio/theme1_preview_thumb.webp';

type Point = { x: number; y: number };

function anchorPoint(device: 'tablet' | 'laptop', anchor: DemoAnchor, navIndex: number): Point {
  if (anchor === 'nav') return { x: device === 'tablet' ? 14 : 9, y: 21 + navIndex * 7.5 };
  if (anchor === 'header') return device === 'tablet' ? { x: 86, y: 8 } : { x: 88, y: 7 };
  if (device === 'tablet') return { x: 64, y: 36 + anchor * 19 };
  return { x: [28, 56, 84][anchor] ?? 56, y: 58 };
}

const DEVICE_ANIM_CSS = `
  @keyframes pdsCatPatrol {
    0% { transform: translateX(-28px) scaleX(1); }
    46% { transform: translateX(34px) scaleX(1); }
    50% { transform: translateX(34px) scaleX(-1); }
    96% { transform: translateX(-28px) scaleX(-1); }
    100% { transform: translateX(-28px) scaleX(1); }
  }
  @keyframes pdsButterflyFloat {
    0%, 100% { transform: translate(0px, 0px) rotate(-6deg); }
    33% { transform: translate(-8px, -10px) rotate(8deg); }
    66% { transform: translate(7px, -5px) rotate(-10deg); }
  }
`;

interface MiniAlmirahSpec {
  id: string;
  label: string;
  frame: string;
  innerBg: string;
  plank: string;
  trim: string;
  lowerBg: string;
  hasGlassUpper: boolean;
  isArched?: boolean;
  isBiFold?: boolean;
  isVault?: boolean;
  lightText?: boolean;
}

const MINI_ALMIRAH_SPECS: MiniAlmirahSpec[] = [
  {
    id: 'walnut',
    label: 'Classic Walnut',
    frame: '#512d18',
    innerBg: '#271308',
    plank: '#693c21',
    trim: '#d4af37',
    lowerBg: '#3a1f10',
    hasGlassUpper: false,
  },
  {
    id: 'caramel',
    label: 'Creamy Caramel · Clear Glass',
    frame: '#9b6234',
    innerBg: '#6b3f1d',
    plank: '#b47642',
    trim: '#4b2a17',
    lowerBg: 'repeating-linear-gradient(165deg, #8e572b 0px, #9c6233 9px, #7b4821 16px)',
    hasGlassUpper: true,
    isBiFold: true,
  },
  {
    id: 'vanilla',
    label: 'Vanilla White · Bi-Fold',
    frame: '#ede6d8',
    innerBg: '#d8cfbe',
    plank: '#f4efe5',
    trim: '#8a8175',
    lowerBg: '#e4dccd',
    hasGlassUpper: true,
    isBiFold: true,
    lightText: true,
  },
  {
    id: 'mocha',
    label: 'Mocha Espresso · Arch Glass',
    frame: '#333640',
    innerBg: '#171920',
    plank: '#474c5b',
    trim: '#e5d4bc',
    lowerBg: '#23262f',
    hasGlassUpper: true,
    isArched: true,
  },
  {
    id: 'vault',
    label: 'Obsidian Steel Vault',
    frame: '#14161c',
    innerBg: '#07080a',
    plank: '#1f232c',
    trim: '#d4af37',
    lowerBg: '#0c0e12',
    hasGlassUpper: false,
    isVault: true,
  },
];

/* Animated Mini 3D Shelf Room (Cycling All 5 Almirahs + Desk Lamp + Plant + Butterfly + Walking Cat) */
const ShelfShowcaseRoom: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [almirahIdx, setAlmirahIdx] = useState(0);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    const timer = window.setInterval(() => {
      setAlmirahIdx((prev) => (prev + 1) % MINI_ALMIRAH_SPECS.length);
    }, 1250);
    return () => window.clearInterval(timer);
  }, []);

  const spec = MINI_ALMIRAH_SPECS[almirahIdx]!;
  const bookSpines = [
    { color: '#881337', h: compact ? 15 : 20, w: compact ? 5 : 6 },
    { color: '#1e3a8a', h: compact ? 17 : 22, w: compact ? 5 : 7 },
    { color: '#065f46', h: compact ? 14 : 18, w: compact ? 4.5 : 6 },
    { color: '#b45309', h: compact ? 16 : 21, w: compact ? 5 : 6.5 },
    { color: '#334155', h: compact ? 15 : 19, w: compact ? 5 : 6 },
  ];

  return (
    <div
      className="relative flex-1 min-h-0 rounded-xl border border-[#d6c7b0] overflow-hidden flex flex-col justify-between"
      style={{
        backgroundImage:
          'linear-gradient(180deg, #efe5d3 0%, #e7d7bd 64%, #b58453 64.5%, #8f6036 100%)',
      }}
    >
      <style>{DEVICE_ANIM_CSS}</style>

      {/* Sunlit Arch Window Glow Behind Almirah */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 w-[56%] h-[50%] rounded-t-full border border-[#d8c4a0]/70"
        style={{
          backgroundImage: 'linear-gradient(180deg, #fffaf0 0%, #f5e6c8 100%)',
          opacity: 0.72,
        }}
      />

      {/* Top Clean Shelf Ribbon: Library + Flowcharts on Left + Active Almirah Counter */}
      <div className="relative z-10 flex items-center justify-between px-2.5 py-1.5 border-b border-[#d6c7b0]/75 bg-[#faf6ee]/85 backdrop-blur-xs">
        <div className="flex items-center gap-1">
          <span className="inline-flex items-center gap-1 rounded-md bg-[#18110c] px-1.5 py-0.5 text-[8px] font-semibold text-[#efe4d4]">
            <BookOpen className="h-2.5 w-2.5 text-[#d4af37]" aria-hidden="true" />
            Library
          </span>
          <span className="inline-flex items-center gap-1 rounded-md border border-[#ccb79a] bg-[#f7efe0] px-1.5 py-0.5 text-[8px] font-semibold text-[#3f2918]">
            <GitBranch className="h-2.5 w-2.5 text-[#8f5f2c]" aria-hidden="true" />
            Flowcharts
          </span>
        </div>

        <span
          key={spec.id}
          className="rounded-md border border-[#c8ab7e] bg-[#fff8ea] px-1.5 py-0.5 text-[8px] font-bold text-[#5c3614] animate-[pdsFade_260ms_ease-out]"
        >
          {almirahIdx + 1}/5 · {spec.label}
        </span>
      </div>

      {/* Main Cozy Study Stage: Brass Desk Lamp (Left) · Cycling Almirah (Center) · Plant & Butterfly (Right) */}
      <div className="relative z-10 flex-1 min-h-0 flex items-end justify-between px-2 sm:px-3 pb-3 pt-1">
        {/* Warm Glow Desk Lamp on Side Table */}
        <div className="flex flex-col items-center shrink-0 mb-0.5" title="Warm Study Lamp">
          <div
            className="relative flex flex-col items-center"
            style={{
              filter: 'drop-shadow(0 4px 8px rgba(217,155,61,0.45))',
            }}
          >
            <div
              className={compact ? 'w-6 h-4 rounded-t-full border border-[#8f6020]/50' : 'w-8 h-5 rounded-t-full border border-[#8f6020]/50'}
              style={{
                backgroundImage: 'linear-gradient(180deg, #fff5cc 0%, #f1c46d 100%)',
              }}
            />
            <div className={compact ? 'w-[2px] h-6 bg-[#9b7130]' : 'w-[2.5px] h-9 bg-[#9b7130]'} />
            <div className={compact ? 'w-5 h-1 rounded-full bg-[#7c561f]' : 'w-6 h-1.5 rounded-full bg-[#7c561f]'} />
          </div>
          <div className={compact ? 'w-7 h-5 rounded-t-sm border-t-2 border-[#7c4d28] bg-[#5c3518]' : 'w-9 h-7 rounded-t-sm border-t-2 border-[#7c4d28] bg-[#5c3518]'} />
        </div>

        {/* Center Cycling 3D Almirah Cabinet */}
        <div
          key={spec.id}
          className={`relative flex flex-col items-center animate-[pdsFade_320ms_ease-out] motion-reduce:animate-none ${
            compact ? 'w-[54%] h-[92%]' : 'w-[46%] h-[94%]'
          }`}
        >
          {/* Cabinet Outer Shell */}
          <div
            className={`w-full flex-1 flex flex-col p-[4px] shadow-[0_12px_22px_rgba(24,10,3,0.36)] border transition-colors duration-300 ${
              spec.isArched ? 'rounded-t-[2.2rem] rounded-b-sm' : 'rounded-t-md rounded-b-sm'
            }`}
            style={{
              backgroundColor: spec.frame,
              borderColor: spec.trim,
            }}
          >
            {/* Brass Top Crest Banner */}
            <div className="flex justify-center pb-[2px]">
              <span
                className="px-2 py-[1px] rounded-[2px] text-[6.5px] font-bold tracking-wider uppercase"
                style={{
                  backgroundColor: spec.isVault ? '#d4af37' : '#e6c57a',
                  color: '#221006',
                }}
              >
                {spec.label.split(' · ')[0]}
              </span>
            </div>

            {/* Upper Section (Bookshelf Bays OR Steel Vault Dial Door) */}
            <div
              className={`relative flex-1 flex flex-col justify-between p-1 overflow-hidden border ${
                spec.isArched ? 'rounded-t-[1.7rem]' : 'rounded-[3px]'
              }`}
              style={{
                backgroundColor: spec.innerBg,
                borderColor: 'rgba(255,255,255,0.12)',
              }}
            >
              {spec.isVault ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-1">
                  <div className="w-8 h-8 rounded-full border-2 border-[#d4af37] bg-[#161922] flex items-center justify-center shadow-inner">
                    <Lock className="w-3.5 h-3.5 text-[#f2cf6c]" aria-hidden="true" />
                  </div>
                  <span className="text-[7px] font-mono font-bold tracking-widest text-[#d4af37]">
                    VAULT
                  </span>
                </div>
              ) : (
                <>
                  {/* Shelf Row 1 */}
                  <div
                    className="flex items-end gap-[2px] px-1 pt-1 border-b-[3px]"
                    style={{ borderColor: spec.plank }}
                  >
                    {bookSpines.map((sp, sIdx) => (
                      <div
                        key={sIdx}
                        className="rounded-t-[1.5px] border-t border-white/25"
                        style={{
                          backgroundColor: sp.color,
                          height: `${sp.h}px`,
                          width: `${sp.w}px`,
                        }}
                      />
                    ))}
                  </div>
                  {/* Shelf Row 2 */}
                  <div
                    className="flex items-end justify-end gap-[2px] px-1 pt-1 border-b-[3px]"
                    style={{ borderColor: spec.plank }}
                  >
                    {bookSpines.slice(0, 4).reverse().map((sp, sIdx) => (
                      <div
                        key={sIdx}
                        className="rounded-t-[1.5px] border-t border-white/25"
                        style={{
                          backgroundColor: sp.color,
                          height: `${sp.h - 2}px`,
                          width: `${sp.w}px`,
                        }}
                      />
                    ))}
                  </div>

                  {/* Translucent Crystal Glass Doors Overlay for Caramel / Vanilla / Mocha */}
                  {spec.hasGlassUpper && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 grid grid-cols-2"
                    >
                      <div
                        className="border-r border-white/35"
                        style={{
                          backgroundImage:
                            'linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.03) 65%)',
                        }}
                      />
                      <div
                        style={{
                          backgroundImage:
                            'linear-gradient(135deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.02) 70%)',
                        }}
                      />
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Lower Solid Wood / Steel Cabinet Doors */}
            <div
              className="mt-[3px] h-[28%] grid grid-cols-2 gap-[2px] p-[2px] rounded-b-[2px]"
              style={{ backgroundImage: spec.lowerBg.startsWith('repeating') ? spec.lowerBg : undefined, backgroundColor: spec.lowerBg.startsWith('repeating') ? undefined : spec.lowerBg }}
            >
              <div className="border border-black/20 rounded-[1px] flex items-center justify-end pr-0.5">
                <span className="w-[2px] h-2 rounded-full" style={{ backgroundColor: spec.trim }} />
              </div>
              <div className="border border-black/20 rounded-[1px] flex items-center justify-start pl-0.5">
                <span className="w-[2px] h-2 rounded-full" style={{ backgroundColor: spec.trim }} />
              </div>
            </div>
          </div>

          {/* Cabinet Feet / Plinth */}
          <div className="w-[88%] flex justify-between px-1">
            <span className="w-2 h-1.5 rounded-b-xs" style={{ backgroundColor: spec.frame }} />
            <span className="w-2 h-1.5 rounded-b-xs" style={{ backgroundColor: spec.frame }} />
          </div>
        </div>

        {/* Lush Botanical Fiddle-Leaf Fig Plant + Fluttering Butterfly on Right */}
        <div className="relative flex flex-col items-center shrink-0 mb-0.5" title="Botanical Study Plant & Butterfly">
          {/* Fluttering Butterfly */}
          <span
            aria-hidden="true"
            className="absolute -top-2 -left-2 text-[9px] select-none animate-[pdsButterflyFloat_2.8s_ease-in-out_infinite] motion-reduce:animate-none"
          >
            🦋
          </span>
          <svg
            viewBox="0 0 44 58"
            className={compact ? 'w-7 h-9' : 'w-9 h-12'}
            aria-hidden="true"
          >
            <path d="M22 36 Q18 22 12 14" stroke="#4f3926" strokeWidth="1.6" fill="none" />
            <path d="M22 36 Q26 20 32 13" stroke="#4f3926" strokeWidth="1.6" fill="none" />
            <path d="M22 36 V10" stroke="#5b432c" strokeWidth="1.8" fill="none" />
            <ellipse cx="14" cy="17" rx="7" ry="4.5" transform="rotate(-28 14 17)" fill="#3b7343" />
            <ellipse cx="30" cy="16" rx="7" ry="4.5" transform="rotate(26 30 16)" fill="#4c8c53" />
            <ellipse cx="22" cy="10" rx="5.5" ry="7" fill="#68a767" />
            <ellipse cx="16" cy="25" rx="6" ry="3.5" transform="rotate(-15 16 25)" fill="#589657" />
            <ellipse cx="28" cy="25" rx="6" ry="3.5" transform="rotate(15 28 25)" fill="#407846" />
            {/* Matte Cream Ceramic Pot + Wood Legs */}
            <path d="M13 35 L15 49 Q22 52 29 49 L31 35 Z" fill="#efe6d6" stroke="#c2b093" strokeWidth="0.9" />
            <line x1="16" y1="49" x2="14" y2="56" stroke="#6c4327" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="28" y1="49" x2="30" y2="56" stroke="#6c4327" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      {/* Woven Persian Carpet Strip + Animated Walking Tabby Cat */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative z-20 mx-auto mb-1 w-[72%] h-3 rounded-full border border-[#d4af37]/50 flex items-center justify-center"
        style={{
          backgroundImage: 'linear-gradient(90deg, #6d1f1f 0%, #8f2d27 50%, #6d1f1f 100%)',
        }}
      >
        <div
          className="flex items-center gap-0.5 animate-[pdsCatPatrol_5.5s_ease-in-out_infinite] motion-reduce:animate-none"
          title="Walking Study Cat"
        >
          <svg viewBox="0 0 36 22" className="w-6 h-3.5 drop-shadow">
            {/* Curled Tail */}
            <path d="M7 13 Q2 6 6 3" stroke="#d9873d" strokeWidth="2.3" fill="none" strokeLinecap="round" />
            {/* Legs */}
            <line x1="12" y1="15" x2="11" y2="21" stroke="#c4742d" strokeWidth="2" strokeLinecap="round" />
            <line x1="17" y1="15" x2="17" y2="21" stroke="#d9873d" strokeWidth="2" strokeLinecap="round" />
            <line x1="23" y1="15" x2="24" y2="21" stroke="#c4742d" strokeWidth="2" strokeLinecap="round" />
            {/* Ginger Tabby Torso */}
            <ellipse cx="17" cy="13" rx="8.5" ry="4.5" fill="#e59b50" />
            {/* Head + Pointed Ears */}
            <polygon points="22,8 24,2 27,7" fill="#d9873d" />
            <polygon points="27,7 30,2 31,8" fill="#d9873d" />
            <circle cx="27" cy="9.5" r="4.3" fill="#eca65e" />
            <circle cx="28.5" cy="9" r="0.8" fill="#1a0d05" />
          </svg>
        </div>
      </div>

      {/* Tiny 5-Cabinet Carousel Dots at Floor Center */}
      <div className="relative z-20 flex items-center justify-center gap-1 pb-1">
        {MINI_ALMIRAH_SPECS.map((m, idx) => (
          <span
            key={m.id}
            className={`h-1 rounded-full transition-all duration-300 ${
              idx === almirahIdx ? 'w-3.5 bg-[#5c3614]' : 'w-1 bg-[#8f6a40]/45'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

const DemoPointer: React.FC<{ point: Point; accent: string; hint: string }> = ({ point, accent, hint }) => {
  const pos = { left: `${point.x}%`, top: `${point.y}%` };
  const tooltipSide = point.x > 66 ? 'right-0' : 'left-3';

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute z-20 h-8 w-8 -translate-x-1/2 -translate-y-1/2 transition-[left,top] duration-[850ms] ease-in-out motion-reduce:transition-none"
        style={pos}
      >
        <span
          className="absolute inset-0 rounded-full border-[1.5px] opacity-80 animate-ping motion-reduce:animate-none"
          style={{ borderColor: accent }}
        />
        <span className="absolute inset-1 rounded-full border" style={{ borderColor: accent }} />
      </div>
      <div
        className="pointer-events-none absolute z-30 transition-[left,top] duration-[850ms] ease-in-out motion-reduce:transition-none"
        style={pos}
      >
        <MousePointer2 className="h-3.5 w-3.5 fill-white text-[#18110c] drop-shadow-md" aria-hidden="true" />
        <span
          key={hint}
          className={`absolute top-4 whitespace-nowrap rounded-md bg-[#18110c] px-2 py-0.5 text-[9.5px] font-semibold text-[#f8f2e8] border border-[#A47C43]/50 shadow-lg animate-[pdsFade_360ms_ease-out] motion-reduce:animate-none ${tooltipSide}`}
        >
          {hint}
        </span>
      </div>
    </>
  );
};

/* Default Theme 1 Top Utility Bar (Heritage Ivory #f8f4eb + Centered 12h Clock & Day + Focus Timer + Eye Rest) */
const ThemeOneTopBar: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div
    className={`grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center border-b border-[#e2d7c5] bg-[#f8f4eb]/95 text-[#1c140e] shrink-0 gap-1 ${
      compact ? 'h-8 px-2' : 'h-9 px-3'
    }`}
  >
    <div className="flex items-center gap-1.5 min-w-0">
      <span className="text-[9.5px] font-medium text-[#6b5340] truncate">
        {compact ? 'Pharmacology' : 'All Subjects · Default Theme 1'}
      </span>
    </div>
    <div className="flex items-center justify-center shrink-0">
      <span className="rounded-md border border-[#d6c7b0] bg-[#fdfbf7] px-2 py-0.5 text-[9px] font-semibold text-[#2a1f18] tabular-nums whitespace-nowrap">
        10:42 AM · Mon
      </span>
    </div>
    <div className="flex items-center justify-end gap-1 shrink-0">
      {!compact && (
        <span className="inline-flex items-center gap-1 rounded-md border border-[#d6c7b0] bg-[#fdfbf7] px-1.5 py-0.5 text-[8.5px] font-semibold text-[#6f4225] tabular-nums">
          <Timer className="h-2.5 w-2.5 text-[#a47c43]" aria-hidden="true" />
          05:00:00
        </span>
      )}
      <span className="inline-flex items-center gap-1 rounded-md border border-[#d6c7b0] bg-[#fdfbf7] px-1.5 py-0.5 text-[8.5px] font-semibold text-[#3f2918] tabular-nums">
        <Eye className="h-2.5 w-2.5 text-[#A47C43]" aria-hidden="true" />
        19:42
      </span>
      <span className="inline-flex items-center rounded-md border border-[#d6c7b0] bg-[#efe4d4] px-1.5 py-0.5 text-[8.5px] font-semibold text-[#4c3b31]">
        <Moon className="h-2.5 w-2.5 text-[#6f4225]" aria-hidden="true" />
      </span>
    </div>
  </div>
);

/* Default Theme 1 Panel Card Renderer inside MacBook */
const renderLaptopPanel = (
  panel: DemoPanel,
  idx: number,
  accent: string,
  checkedRows: Record<number, boolean>,
  onToggleRow: (rowIdx: number) => void
) => {
  if (panel.kind === 'sticky') {
    const doneCount = panel.rows.reduce((acc, _, i) => acc + (checkedRows[i] ? 1 : 0), 0);
    return (
      <div
        key={`${panel.title}-${idx}`}
        className="relative flex min-w-0 flex-col gap-1.5 rounded-[3px] border border-[#8a6c24]/40 bg-[#f4e4a2] p-2.5 text-[#3D3420] shadow-[0_8px_18px_-10px_rgba(42,28,4,0.42)] -rotate-[0.6deg]"
      >
        <div
          aria-hidden="true"
          className="absolute -top-1.5 left-1/2 h-3 w-12 -translate-x-1/2 -rotate-2 bg-[#fffdf4]/75 border-x border-dashed border-[#5a4820]/25"
        />
        <div className="flex items-center justify-between gap-1 pt-0.5">
          <span className="text-[11px] font-serif font-semibold">{panel.title}</span>
          <span className="text-[8.5px] font-semibold text-[#5a4820]">
            {doneCount} / {panel.rows.length}
          </span>
        </div>
        <div className="space-y-1">
          {panel.rows.map((row, rIdx) => {
            const isChecked = Boolean(checkedRows[rIdx]);
            return (
              <button
                key={row}
                type="button"
                onClick={() => onToggleRow(rIdx)}
                className="w-full text-left flex items-center gap-1.5 border-b border-[#5a4614]/20 pb-0.5 text-[9.5px] leading-tight cursor-pointer hover:bg-black/5 rounded-xs transition-colors"
              >
                <span
                  className={`flex h-3 w-3 shrink-0 items-center justify-center rounded-full border border-[#3D3420] ${
                    isChecked ? 'bg-[#3D3420] text-[#f4e4a2]' : ''
                  }`}
                >
                  {isChecked && <Check className="h-2 w-2" aria-hidden="true" />}
                </span>
                <span className={`truncate ${isChecked ? 'line-through opacity-60' : ''}`}>{row}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-auto pt-1 flex justify-center">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#3D3420] px-2.5 py-0.5 text-[8.5px] font-semibold text-[#f4e4a2]">
            + Add Task
          </span>
        </div>
      </div>
    );
  }

  if (panel.kind === 'note-paper') {
    return (
      <div
        key={`${panel.title}-${idx}`}
        className="flex min-w-0 flex-col rounded-xl border border-[#dfd2bc] bg-[#f7efe0] p-2.5 text-[#1c140e] shadow-xs"
        style={{
          backgroundImage: 'linear-gradient(to bottom, rgba(120,135,145,0.18) 1px, transparent 1px)',
          backgroundSize: '100% 18px',
        }}
      >
        <div className="flex items-center justify-between border-b border-[#d6c7b0] pb-1 mb-1.5">
          <span className="text-[10.5px] font-serif font-semibold truncate">{panel.title}</span>
          {panel.badge && (
            <span className="rounded bg-[#A47C43] px-1.5 py-0.5 text-[8px] font-semibold text-white">
              {panel.badge}
            </span>
          )}
        </div>
        <div className="space-y-1.5 pl-2 border-l-2 border-[#b46e5f]/35">
          {panel.rows.map((row) => (
            <p key={row} className="text-[9.5px] leading-[17px] text-[#2c2119] truncate">
              {row}
            </p>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      key={`${panel.title}-${idx}`}
      className="flex min-w-0 flex-col gap-1.5 rounded-xl border border-[#e3dbcf] bg-[#fdfaf4] p-2.5 text-[#1e2622] shadow-[0_8px_18px_-14px_rgba(54,40,20,0.3)]"
    >
      <div className="flex items-center justify-between gap-1 border-b border-[#ebe3d5] pb-1">
        <span className="flex items-center gap-1.5 min-w-0 text-[10.5px] font-serif font-semibold text-[#1c140e]">
          {panel.kind === 'calendar' && <Clock className="h-3 w-3 shrink-0 text-[#A47C43]" aria-hidden="true" />}
          {panel.kind === 'reminders' && <Bell className="h-3 w-3 shrink-0 text-[#A47C43]" aria-hidden="true" />}
          {panel.kind === 'feed' && <FolderOpen className="h-3 w-3 shrink-0 text-[#A47C43]" aria-hidden="true" />}
          {!['calendar', 'reminders', 'feed'].includes(panel.kind || '') && (
            <Sparkles className="h-3 w-3 shrink-0" style={{ color: accent }} aria-hidden="true" />
          )}
          <span className="truncate">{panel.title}</span>
        </span>
        {panel.badge && <span className="text-[8.5px] font-medium text-[#6b5340] shrink-0">{panel.badge}</span>}
      </div>

      <div className="space-y-1">
        {panel.rows.map((row) => (
          <div
            key={row}
            className="rounded-md border border-[#ebe3d5] bg-[#f7f2e8] px-2 py-1 text-[9.5px] font-medium text-[#3b291b] truncate"
          >
            {row}
          </div>
        ))}
      </div>
    </div>
  );
};

/* Faithful App-Matched iPad Content Renderer per Section */
const TabletAppContent: React.FC<{
  scene: DemoScene;
  checkedTasks: Record<number, boolean>;
  onToggleTask: (idx: number) => void;
}> = ({ scene, checkedTasks, onToggleTask }) => {
  const { section, tablet } = scene;

  if (section.key === 'shelf') {
    return <ShelfShowcaseRoom compact />;
  }

  if (section.key === 'cockpit') {
    const tabletItems = ['Brachial Plexus', 'KDT NSAIDs', '30 Path PYQs'];
    const doneCount = tabletItems.reduce((acc, _, i) => acc + (checkedTasks[i] ? 1 : 0), 0);
    return (
      <div className="flex-1 min-h-0 flex flex-col gap-2">
        <div className="grid grid-cols-2 gap-2 flex-1 min-h-0">
          {/* Mini Academic Calendar */}
          <div className="rounded-xl border border-[#e3dbcf] bg-[#fdfbf7]/92 p-2 flex flex-col gap-1.5">
            <div className="flex items-center justify-between border-b border-[#ebe3d5] pb-1">
              <span className="flex items-center gap-1 text-[9.5px] font-serif font-semibold text-[#1c140e]">
                <Clock className="h-2.5 w-2.5 text-[#A47C43]" aria-hidden="true" />
                Calendar
              </span>
              <span className="text-[8px] font-semibold text-[#8f5f2c]">Today</span>
            </div>
            <div className="space-y-1 text-[8.5px]">
              <div className="rounded border border-[#ebe3d5] bg-[#f7f2e8] px-1.5 py-1 truncate font-medium">
                08:30 · Medicine Rounds
              </div>
              <div className="rounded border border-[#ebe3d5] bg-[#f7f2e8] px-1.5 py-1 truncate font-medium">
                02:00 · Pharma Seminar
              </div>
            </div>
          </div>

          {/* Real Yellow 3D Tasks Sticky Note with Clickable Items */}
          <div className="relative rounded-[3px] border border-[#8a6c24]/45 bg-[#f4e4a2] p-2 text-[#3D3420] shadow-sm -rotate-[0.6deg] flex flex-col justify-between">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[9.5px] font-serif font-bold">Tasks</span>
                <span className="text-[8px] font-semibold">
                  {doneCount}/{tabletItems.length}
                </span>
              </div>
              {tabletItems.map((item, idx) => {
                const isChecked = Boolean(checkedTasks[idx]);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => onToggleTask(idx)}
                    className="w-full text-left flex items-center gap-1 border-b border-[#5a4614]/20 pb-0.5 text-[8.5px] cursor-pointer hover:bg-black/5 rounded-xs transition-colors"
                  >
                    <span
                      className={`h-2.5 w-2.5 rounded-full border border-[#3D3420] flex items-center justify-center shrink-0 ${
                        isChecked ? 'bg-[#3D3420] text-[#f4e4a2]' : ''
                      }`}
                    >
                      {isChecked && <Check className="h-1.5 w-1.5" aria-hidden="true" />}
                    </span>
                    <span className={`truncate ${isChecked ? 'line-through opacity-60' : ''}`}>{item}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex justify-center pt-1">
              <span className="rounded-full bg-[#3D3420] px-2 py-0.5 text-[7.5px] font-semibold text-[#f4e4a2]">
                + Add
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Trackers Row */}
        <div className="rounded-xl border border-[#e3dbcf] bg-[#fdfbf7]/92 px-2.5 py-1.5 flex items-center justify-between gap-2 text-[8.5px]">
          <span className="font-semibold text-[#1c140e] truncate">Daily MCQ 32/40 · Image Qs 14/20</span>
          <div className="w-20 h-1.5 rounded-full bg-[#e8dcc7] overflow-hidden shrink-0">
            <div className="h-full w-4/5 rounded-full bg-[#A47C43]" />
          </div>
        </div>
      </div>
    );
  }

  if (section.key === 'read') {
    return (
      <div className="flex-1 min-h-0 flex flex-col gap-1.5">
        <div className="flex items-center justify-between rounded-lg border border-[#dfd2bc] bg-[#faf6ee] px-2 py-1 text-[8px] font-semibold text-[#4a3728]">
          <span>Day · Sepia · Night</span>
          <span>50% | 50% Split · Snip</span>
        </div>
        <div className="flex-1 min-h-0 grid grid-cols-2 gap-1.5 relative">
          <div className="rounded-xl border border-[#e3dbcf] bg-[#fdfaf4] p-2 flex flex-col justify-between">
            <div>
              <p className="text-[8px] font-bold text-[#8f5f2c] uppercase">MAIN · Harrison&apos;s</p>
              <p className="text-[9.5px] font-serif font-semibold mt-0.5">Heart Failure Pearl</p>
            </div>
            <div className="space-y-1 my-auto">
              <div className="h-1.5 w-full rounded bg-[#ded4c2]" />
              <div className="h-1.5 w-5/6 rounded bg-[#e8c670]" />
              <div className="h-1.5 w-3/4 rounded bg-[#ded4c2]" />
            </div>
            <span className="text-[7.5px] text-[#6b5340]">Ch 14 · p. 1124</span>
          </div>
          <div className="rounded-xl border border-[#e3dbcf] bg-[#f7efe0] p-2 flex flex-col justify-between">
            <div>
              <p className="text-[8px] font-bold text-[#5b6d5b] uppercase">ATTACHED · Robbins</p>
              <p className="text-[9.5px] font-serif font-semibold mt-0.5">Myocardial Infarct</p>
            </div>
            <div className="space-y-1 my-auto">
              <div className="h-1.5 w-11/12 rounded bg-[#d5c6ab]" />
              <div className="h-1.5 w-4/5 rounded bg-[#d5c6ab]" />
              <div className="h-1.5 w-2/3 rounded bg-[#d5c6ab]" />
            </div>
            <span className="text-[7.5px] text-[#6b5340]">Drive Synced PDF</span>
          </div>
        </div>
      </div>
    );
  }

  if (section.key === 'notes') {
    return (
      <div className="flex-1 min-h-0 flex flex-col gap-1.5">
        {/* Compact Create Note Ribbon with Paper Color Folded-Page Icon & Prominent Save Note */}
        <div className="flex items-center justify-between rounded-lg border border-[#dfd2bc] bg-[#faf5ea] px-2 py-1 text-[8px] text-[#3f2918]">
          <div className="flex items-center gap-2 font-semibold">
            <span>B</span>
            <span className="italic">I</span>
            <span className="inline-flex items-center gap-0.5">
              <FileText className="w-2.5 h-2.5 text-[#8f5f2c]" aria-hidden="true" />
              Sepia
            </span>
            <span className="inline-flex items-center gap-0.5">
              <Table2 className="w-2.5 h-2.5 text-[#8f5f2c]" aria-hidden="true" />
              Table
            </span>
          </div>
          <span className="rounded-md bg-[#A47C43] px-2 py-0.5 text-[8px] font-bold text-white shadow-2xs">
            Save Note
          </span>
        </div>

        {/* Continuous Ruled Sepia Paper Sheet */}
        <div
          className="flex-1 min-h-0 rounded-xl border border-[#d6c7b0] p-2.5 pl-4 relative overflow-hidden"
          style={{
            backgroundColor: '#f7efe0',
            backgroundImage: 'linear-gradient(to bottom, rgba(120,135,145,0.2) 1px, transparent 1px)',
            backgroundSize: '100% 17px',
          }}
        >
          <div aria-hidden="true" className="absolute inset-y-0 left-3 w-[1.5px] bg-[#b46e5f]/45" />
          <div className="pl-1.5 space-y-1">
            <p className="font-serif text-[10px] font-bold text-[#221409]">Autonomic Pharmacology</p>
            <p className="text-[8.5px] leading-[17px] text-[#3a2716]">Atropine — competitive M1-M5 antagonist</p>
            <p className="text-[8.5px] leading-[17px] text-[#3a2716]">Antidote: Physostigmine crosses BBB</p>
            <div className="grid grid-cols-3 gap-1 pt-1 text-[7.5px] font-mono text-[#2e1c0e]">
              <span className="rounded bg-[#eadbb8] px-1 py-0.5 font-bold">Drug</span>
              <span className="rounded bg-[#eadbb8] px-1 py-0.5 font-bold">Receptor</span>
              <span className="rounded bg-[#eadbb8] px-1 py-0.5 font-bold">Pearl</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (section.key === 'mnemonics') {
    return (
      <div className="flex-1 min-h-0 flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-[8px] font-semibold">
          <div className="inline-flex rounded-md border border-[#d6c7b0] overflow-hidden">
            <span className="bg-[#18110c] text-[#f6eee3] px-2 py-0.5">Tree</span>
            <span className="bg-[#fdfaf4] text-[#4a3728] px-2 py-0.5">Info</span>
          </div>
          <span className="text-[#6b5340]">Ctrl + Scroll Zoom</span>
        </div>
        <div
          className="flex-1 min-h-0 rounded-xl border border-[#dfd2bc] p-2.5 flex flex-col items-center justify-center gap-1.5"
          style={{
            backgroundColor: '#fcf9f2',
            backgroundImage: 'radial-gradient(rgba(143, 95, 44, 0.22) 1px, transparent 1px)',
            backgroundSize: '12px 12px',
          }}
        >
          <div className="rounded-lg border border-[#A47C43] bg-[#fff7e6] px-3 py-1 text-[9px] font-serif font-bold text-[#241307] shadow-2xs">
            Acute Chest Pain
          </div>
          <div className="h-2.5 w-[1.5px] bg-[#A47C43]" />
          <div className="grid grid-cols-2 gap-2 w-full">
            <div className="rounded-lg border border-[#d6c7b0] bg-white px-2 py-1 text-center text-[8px] font-semibold text-[#7c2d12]">
              STEMI → PCI
            </div>
            <div className="rounded-lg border border-[#d6c7b0] bg-white px-2 py-1 text-center text-[8px] font-semibold text-[#1e3a8a]">
              NSTEMI → Troponin I
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (section.key === 'themes') {
    return (
      <div className="flex-1 min-h-0 flex flex-col gap-2">
        <div className="grid grid-cols-5 gap-1">
          {[
            { name: 'Walnut', bg: '#512d18' },
            { name: 'Sunset', bg: '#c06a38' },
            { name: 'Ocean', bg: '#2b6b7d' },
            { name: 'Cobalt', bg: '#334e7c' },
            { name: 'Emerald', bg: '#1e4a38' },
          ].map((sw, idx) => (
            <div key={sw.name} className="flex flex-col items-center gap-0.5">
              <div
                className={`w-full h-7 rounded-md border ${idx === 0 ? 'ring-2 ring-[#A47C43] border-white' : 'border-black/15'}`}
                style={{ backgroundColor: sw.bg }}
              />
              <span className="text-[7px] font-medium text-[#4a3728]">{sw.name}</span>
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-[#e3dbcf] bg-[#fdfaf4] p-2 flex-1 flex flex-col justify-between text-[8.5px]">
          <div className="flex items-center justify-between">
            <span className="font-serif font-semibold">10 Abstract Wallpapers</span>
            <span className="text-[#8f5f2c] font-semibold">5 Dark · 5 Light</span>
          </div>
          <div className="text-[8px] text-[#5e4733]">
            Handwriting · Sans-Serif · Editorial Serif applied globally
          </div>
        </div>
      </div>
    );
  }

  if (section.key === 'settings') {
    return (
      <div className="flex-1 min-h-0 grid grid-cols-[68px_minmax(0,1fr)] gap-1.5">
        <div className="rounded-xl border border-[#dfd2bc] bg-[#f3ece0] p-1.5 flex flex-col gap-1 text-[8px] font-medium text-[#3b291b]">
          <span className="rounded bg-[#18110c] text-[#f6eee3] px-1.5 py-1 font-semibold">Profile</span>
          <span className="px-1.5 py-0.5">Cloud</span>
          <span className="px-1.5 py-0.5">Sidebar</span>
          <span className="px-1.5 py-0.5">Goals</span>
          <span className="px-1.5 py-0.5">Backup</span>
        </div>
        <div className="rounded-xl border border-[#e3dbcf] bg-[#fdfaf4] p-2 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-[#ebe3d5] pb-1">
            <span className="text-[9px] font-serif font-bold text-[#1c140e]">UPI · Card · NetBanking</span>
            <QrCode className="w-3 h-3 text-[#A47C43]" aria-hidden="true" />
          </div>
          <div className="space-y-1 text-[8px] text-[#4a3728]">
            <div className="rounded border border-[#ebe3d5] bg-[#f7f2e8] px-1.5 py-1 flex items-center justify-between">
              <span>Google Drive Vault</span>
              <span className="font-bold text-[#065f46]">Synced</span>
            </div>
            <div className="rounded border border-[#ebe3d5] bg-[#f7f2e8] px-1.5 py-1 flex items-center justify-between">
              <span>Clinical Scholar Pro</span>
              <span className="font-bold text-[#8f5f2c]">₹100/mo</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Calendar / Achiever's Hub structured cards matching Theme 1
  return (
    <div className="flex-1 min-h-0 flex flex-col justify-between gap-1.5">
      {tablet.cards.map((card, cIdx) => (
        <div
          key={card}
          className={`rounded-xl border px-2.5 py-2 text-[9.5px] font-medium shadow-2xs flex items-center justify-between gap-2 ${
            cIdx === 0 && section.key === 'hub'
              ? 'bg-[#f4e4a2]/65 border-[#c9a84c] text-[#3D3420]'
              : 'bg-[#fdfaf4] border-[#e3dbcf] text-[#2a1d14]'
          }`}
        >
          <span className="flex items-center gap-1.5 truncate">
            {section.key === 'hub' ? (
              <Users className="h-3 w-3 shrink-0 text-[#8f5f2c]" aria-hidden="true" />
            ) : (
              <Sliders className="h-3 w-3 shrink-0 text-[#5B6D5B]" aria-hidden="true" />
            )}
            <span className="truncate">{card}</span>
          </span>
          <span className="text-[8px] font-semibold text-[#8f5f2c] shrink-0">Theme 1</span>
        </div>
      ))}
    </div>
  );
};

/* Latest Apple MacBook Pro Frame with High-Res Static Feature Photo */
export const LaptopFrame: React.FC<{
  scene?: DemoScene;
  photoUrl?: string;
  alt?: string;
  onSelectSection?: (idx: number) => void;
}> = ({ scene, photoUrl, alt }) => {
  const displayPhoto = photoUrl || scene?.photoUrl || '/assets/aistudio/Screenshot__561__26df074b.png';
  const displayAlt = alt || scene?.title || 'Achiev workspace showcase on MacBook Pro';
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="w-full max-w-[840px] mx-auto select-none flex flex-col items-center">
      {/* MacBook Pro Display Lid */}
      <div className="w-full relative rounded-t-[18px] sm:rounded-t-[22px] bg-[#0d0d10] p-[7px] sm:p-[10px] pb-0 shadow-[0_28px_60px_rgba(0,0,0,0.72)] border border-white/10 ring-1 ring-black/90">
        {/* Top-Bezel FaceTime HD Camera Notch */}
        <div
          aria-hidden="true"
          className="absolute top-[7px] sm:top-[10px] left-1/2 -translate-x-1/2 z-20 h-3 sm:h-3.5 w-20 sm:w-24 rounded-b-md bg-[#0d0d10] flex items-center justify-center gap-1.5 pointer-events-none"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#18262e] ring-1 ring-[#081318]" />
          <span className="h-1 w-1 rounded-full bg-[#055c2f]/70" />
        </div>

        {/* 16:10 Liquid Retina Screen Bezel */}
        <div className="relative aspect-[16/10] overflow-hidden rounded-t-[6px] sm:rounded-t-[10px] bg-[#050302]">
          {!imgFailed ? (
            <img
              key={displayPhoto}
              src={displayPhoto}
              alt={displayAlt}
              loading="lazy"
              decoding="async"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-top block pds-feature-focus-zoom transition-opacity duration-300"
            />
          ) : (
            <img
              src="/assets/aistudio/achiev_laptop_showcase.webp"
              alt={displayAlt}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-top block pds-feature-focus-zoom"
            />
          )}

          {/* Quiet-Luxury Glass Reflection Highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.02] to-white/[0.06]"
          />
        </div>
      </div>

      {/* MacBook Pro Unibody Base / Full Keyboard Deck */}
      <div className="relative w-full rounded-b-[18px] sm:rounded-b-[24px] bg-gradient-to-b from-[#222226] via-[#1a1a1e] to-[#121215] border-t border-white/20 p-2 sm:p-3 pb-2.5 sm:pb-3.5 shadow-[0_24px_55px_rgba(0,0,0,0.85)] flex flex-col items-center">
        {/* Hinge Line & Display Clutch */}
        <div className="w-48 sm:w-64 h-1 sm:h-1.5 bg-[#0a0a0c] rounded-full mx-auto -mt-1 mb-1.5 sm:mb-2 shadow-inner" />

        {/* Keyboard Well & Flanking Speaker Grills */}
        <div className="w-full flex items-stretch gap-1.5 sm:gap-3 px-1 sm:px-2">
          {/* Left Speaker Micro-Drill Grill */}
          <div className="w-3.5 sm:w-6 rounded-sm bg-[#121215] border border-white/5 p-0.5 flex flex-col justify-around items-center opacity-70">
            {Array.from({ length: 14 }).map((_, i) => (
              <div key={`spk-l-${i}`} className="w-full flex justify-around">
                <span className="w-0.5 h-0.5 rounded-full bg-black/80" />
                <span className="w-0.5 h-0.5 rounded-full bg-black/80" />
              </div>
            ))}
          </div>

          {/* Magic Keyboard Recessed Well */}
          <div className="flex-1 bg-[#09090b] rounded-lg sm:rounded-xl p-1.5 sm:p-2 border border-white/10 shadow-[inset_0_2px_4px_rgba(0,0,0,0.9)] space-y-0.5 sm:space-y-1">
            {/* Function Keys Row (F1 - F12 + Touch ID) */}
            <div className="grid grid-cols-14 gap-0.5 sm:gap-1 h-2 sm:h-3">
              <span className="rounded-[2px] bg-[#19191d] border border-white/10 text-[5px] sm:text-[7px] font-mono text-stone-400 flex items-center justify-center">esc</span>
              {Array.from({ length: 12 }).map((_, k) => (
                <span key={`fn-${k}`} className="rounded-[2px] bg-[#19191d] border border-white/10 text-[4.5px] sm:text-[6.5px] font-mono text-stone-400 flex items-center justify-center">
                  F{k + 1}
                </span>
              ))}
              <span className="rounded-[2px] bg-[#121214] border border-white/15 text-[5px] sm:text-[7px] text-stone-400 flex items-center justify-center">⏻</span>
            </div>

            {/* Number Row */}
            <div className="grid grid-cols-14 gap-0.5 sm:gap-1 h-2.5 sm:h-4">
              {['~', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'del'].map((k, ki) => (
                <span key={`n-${ki}`} className="rounded-[2px] bg-[#1d1d22] border border-white/10 text-[5px] sm:text-[7.5px] font-mono text-stone-300 flex items-center justify-center shadow-xs">
                  {k}
                </span>
              ))}
            </div>

            {/* QWERTY Row */}
            <div className="grid grid-cols-14 gap-0.5 sm:gap-1 h-2.5 sm:h-4">
              {['tab', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '\\'].map((k, ki) => (
                <span key={`q-${ki}`} className="rounded-[2px] bg-[#1d1d22] border border-white/10 text-[5px] sm:text-[7.5px] font-mono text-stone-300 flex items-center justify-center shadow-xs">
                  {k}
                </span>
              ))}
            </div>

            {/* ASDF Row */}
            <div className="grid grid-cols-13 gap-0.5 sm:gap-1 h-2.5 sm:h-4">
              {['caps', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", 'ret'].map((k, ki) => (
                <span key={`a-${ki}`} className="rounded-[2px] bg-[#1d1d22] border border-white/10 text-[5px] sm:text-[7.5px] font-mono text-stone-300 flex items-center justify-center shadow-xs">
                  {k}
                </span>
              ))}
            </div>

            {/* ZXCV Row */}
            <div className="grid grid-cols-12 gap-0.5 sm:gap-1 h-2.5 sm:h-4">
              {['shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', '<', '>', '?', 'shift'].map((k, ki) => (
                <span key={`z-${ki}`} className="rounded-[2px] bg-[#1d1d22] border border-white/10 text-[5px] sm:text-[7.5px] font-mono text-stone-300 flex items-center justify-center shadow-xs">
                  {k}
                </span>
              ))}
            </div>

            {/* Bottom Spacebar & Modifier Row */}
            <div className="flex gap-0.5 sm:gap-1 h-2.5 sm:h-4">
              <span className="w-6 sm:w-9 rounded-[2px] bg-[#1d1d22] border border-white/10 text-[4.5px] sm:text-[6.5px] font-mono text-stone-300 flex items-center justify-center">fn</span>
              <span className="w-6 sm:w-9 rounded-[2px] bg-[#1d1d22] border border-white/10 text-[4.5px] sm:text-[6.5px] font-mono text-stone-300 flex items-center justify-center">ctrl</span>
              <span className="w-6 sm:w-9 rounded-[2px] bg-[#1d1d22] border border-white/10 text-[4.5px] sm:text-[6.5px] font-mono text-stone-300 flex items-center justify-center">opt</span>
              <span className="w-8 sm:w-11 rounded-[2px] bg-[#1d1d22] border border-white/10 text-[4.5px] sm:text-[6.5px] font-mono text-stone-300 flex items-center justify-center">cmd</span>
              <span className="flex-1 rounded-[2px] bg-[#1d1d22] border border-white/10 flex items-center justify-center shadow-xs" />
              <span className="w-8 sm:w-11 rounded-[2px] bg-[#1d1d22] border border-white/10 text-[4.5px] sm:text-[6.5px] font-mono text-stone-300 flex items-center justify-center">cmd</span>
              <span className="w-6 sm:w-9 rounded-[2px] bg-[#1d1d22] border border-white/10 text-[4.5px] sm:text-[6.5px] font-mono text-stone-300 flex items-center justify-center">opt</span>
              <div className="grid grid-cols-3 gap-0.5 w-10 sm:w-14">
                <span className="rounded-[2px] bg-[#1d1d22] border border-white/10 text-[4.5px] sm:text-[6px] text-stone-300 flex items-center justify-center">◀</span>
                <div className="flex flex-col gap-0.5">
                  <span className="h-1 sm:h-1.5 rounded-[2px] bg-[#1d1d22] border border-white/10 text-[4px] text-stone-300 flex items-center justify-center">▲</span>
                  <span className="h-1 sm:h-1.5 rounded-[2px] bg-[#1d1d22] border border-white/10 text-[4px] text-stone-300 flex items-center justify-center">▼</span>
                </div>
                <span className="rounded-[2px] bg-[#1d1d22] border border-white/10 text-[4.5px] sm:text-[6px] text-stone-300 flex items-center justify-center">▶</span>
              </div>
            </div>
          </div>

          {/* Right Speaker Micro-Drill Grill */}
          <div className="w-3.5 sm:w-6 rounded-sm bg-[#121215] border border-white/5 p-0.5 flex flex-col justify-around items-center opacity-70">
            {Array.from({ length: 14 }).map((_, i) => (
              <div key={`spk-r-${i}`} className="w-full flex justify-around">
                <span className="w-0.5 h-0.5 rounded-full bg-black/80" />
                <span className="w-0.5 h-0.5 rounded-full bg-black/80" />
              </div>
            ))}
          </div>
        </div>

        {/* Large Force Touch Trackpad with Centered Bevel */}
        <div className="w-32 sm:w-52 h-10 sm:h-14 mt-1.5 sm:mt-2 rounded-xl bg-gradient-to-b from-[#1f1f23] to-[#17171a] border border-white/10 shadow-[inset_0_1px_2px_rgba(255,255,255,0.08),0_2px_5px_rgba(0,0,0,0.5)] cursor-default" />

        {/* Bottom Thumb Opening Scoop Notch */}
        <div
          aria-hidden="true"
          className="w-20 sm:w-28 h-[3.5px] sm:h-[5px] rounded-b-md bg-[#09090c] border-x border-b border-white/10 mt-1"
        />
      </div>

      {/* Ambient Countertop Reflection Shadow */}
      <div
        aria-hidden="true"
        className="w-[90%] h-4 mx-auto rounded-full bg-black/70 blur-md pointer-events-none -mt-1"
      />
    </div>
  );
};

/* Latest Apple iPad Pro Frame with High-Res Static Feature Photo */
export const TabletFrame: React.FC<{
  scene: DemoScene;
  photoUrl?: string;
  onSelectSection?: (idx: number) => void;
}> = ({ scene, photoUrl }) => {
  const displayPhoto = photoUrl || scene.photoUrl;
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="w-full max-w-[480px] mx-auto select-none">
      {/* iPad Pro Space Black Aluminum Unibody Frame */}
      <div className="relative rounded-[1.75rem] bg-[#141416] p-[9px] sm:p-[12px] ring-1 ring-white/15 shadow-[0_24px_50px_rgba(24,14,7,0.32)] border border-white/10">
        {/* Top-Bezel Landscape TrueDepth Camera Dot */}
        <div
          aria-hidden="true"
          className="absolute top-[4px] sm:top-[5px] left-1/2 -translate-x-1/2 h-1.5 w-1.5 rounded-full bg-[#1a2420] ring-1 ring-[#354840] pointer-events-none"
        />

        {/* 4:3 iPad Pro Liquid Retina Screen with High-Res Static Photo */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-[1.15rem] bg-[#0d0704] text-[#1c140e] flex flex-col">
          {!imgFailed && displayPhoto ? (
            <img
              key={displayPhoto}
              src={displayPhoto}
              alt={scene.title}
              loading="lazy"
              decoding="async"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-top block pds-feature-focus-zoom transition-opacity duration-300"
            />
          ) : (
            <div className="w-full h-full bg-[#f6f2ea] flex items-center justify-center p-4 text-center">
              <span className="font-serif text-sm font-semibold text-[#1c140e]">{scene.title}</span>
            </div>
          )}

          {/* iPadOS Bottom Home Bar */}
          <div aria-hidden="true" className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 z-20">
            <span className="block h-[3.5px] w-24 rounded-full bg-white/70 shadow-xs" />
          </div>

          {/* Subtle Screen Reflection Glare */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.02] to-white/[0.07]"
          />
        </div>
      </div>
    </div>
  );
};
