import React, { useState, useEffect, useRef } from 'react';
import {
  GitBranch,
  Plus,
  Search,
  Maximize2,
  Minimize2,
  Minus,
  Sparkles,
  Trash2,
  Check,
  X,
  FileText,
  Image as ImageIcon,
  Paperclip,
  Eye,
  Sliders,
  ChevronUp,
  ChevronLeft,
  BookOpen,
  ArrowRight,
  ArrowDown,
  Users,
  Palette,
  Columns,
  Tag,
  LayoutGrid,
} from 'lucide-react';
import {
  RoundColorColumnsPicker,
  UNIFIED_COLOR_COLUMNS,
} from '../common/RoundColorColumnsPicker';
import { useAutoSectionTour, TourTriggerButton } from '../common/ProductTour';

export type BoxShape = 'rounded' | 'rectangle' | 'pill' | 'diamond' | 'hexagon' | 'card';
export type BoxSize = 'compact' | 'normal' | 'expanded';

export interface AttachedDocument {
  id: string;
  name: string;
  size: string;
  type: 'pdf' | 'doc' | 'sheet' | 'notes';
  url?: string;
  dateAdded: string;
}

export interface StudioFlowNode {
  id: string;
  parentId?: string | null;
  level: number;
  columnIndex?: number;
  rowIndex?: number;
  phraseTag?: string;
  title: string;
  subtitle: string;
  description: string;
  pearls: string[];
  connections?: string[];
  color?: string;
  colorOverride?: boolean;
  textColor?: string;
  textColorOverride?: boolean;
  shape?: BoxShape;
  size?: BoxSize;
  photoUrl?: string;
  documents?: AttachedDocument[];
  badge?: string;
  isStarred?: boolean;
}

export interface StudioFlowchart {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  nodesCount: number;
  levelsCount: number;
  infoCount: number;
  lastUpdated: string;
  levelColors?: Record<number, string>;
  columnColors?: Record<string, string>; // keyed `${level}-${colIdx}`
  childrenHeading?: string;
  notesHeading?: string;
  nodes: StudioFlowNode[];
}

export const COMMON_FLOWCHART_PHRASES = [
  'Start / Trigger',
  'Input / Data',
  'Process Step',
  'Decision Point',
  'Condition / Criteria',
  'Branch Pathway',
  'Parallel Action',
  'Loop / Re-evaluate',
  'Sub-routine',
  'Outcome / Endpoint',
  'Reference / Note',
];

export const SHAPE_OPTIONS: { id: BoxShape; label: string; desc: string }[] = [
  { id: 'rounded', label: 'Rounded Box', desc: 'Soft 16px radius' },
  { id: 'card', label: 'Accent Card', desc: 'Top colored border band' },
  { id: 'pill', label: 'Capsule Pill', desc: 'Fully rounded pill format' },
  { id: 'rectangle', label: 'Sharp Modern', desc: 'Crisp rectangle' },
  { id: 'diamond', label: 'Decision', desc: 'Decision chamfer box' },
  { id: 'hexagon', label: 'Hexagonal', desc: 'Geometric node' },
];

export const AVATAR_PRESETS = [
  { label: 'Process', icon: '⚡' },
  { label: 'Document', icon: '📄' },
  { label: 'Core', icon: '🎯' },
  { label: 'Analysis', icon: '🔬' },
  { label: 'Idea', icon: '💡' },
  { label: 'Trend', icon: '📈' },
  { label: 'Branch', icon: '🌿' },
  { label: 'Link', icon: '🔗' },
  { label: 'Bookmark', icon: '🔖' },
  { label: 'Milestone', icon: '🏁' },
];

const SEED_STUDIO_CHART_IDS = new Set([
  'chart-shiv-parivar',
  'chart-ikshvaku',
  'chart-acs',
  'chart-shock',
]);

// Contrast utilities for color columns
const hexToRgb = (hex: string): { r: number; g: number; b: number } | null => {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return null;
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return null;
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
};

const getLuminance = (hex: string): number => {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0.5;
  const [r, g, b] = [rgb.r, rgb.g, rgb.b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const isColorLight = (hex: string): boolean => getLuminance(hex) > 0.52;

const hexWithAlpha = (hex: string, alpha: number): string => {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
};

interface ResolvedNodeStyle {
  effectiveColor: string | null;
  source: 'node' | 'column' | 'level' | 'default';
  cardBg: string;
  cardBorder: string;
  accentBar: string;
  badgeBg: string;
  badgeText: string;
  textPrimary: string;
  textSecondary: string;
}

const getResolvedNodeStyle = (
  chart: StudioFlowchart | undefined,
  node: StudioFlowNode,
  colIdx: number,
  isDark: boolean
): ResolvedNodeStyle => {
  const colKey = `${node.level}-${colIdx}`;
  const nodeColor = node.colorOverride && node.color ? node.color : undefined;
  const colColor = chart?.columnColors?.[colKey];
  const lvlColor = chart?.levelColors?.[node.level];

  const effectiveColor = nodeColor || colColor || lvlColor || null;
  const source: 'node' | 'column' | 'level' | 'default' = nodeColor
    ? 'node'
    : colColor
    ? 'column'
    : lvlColor
    ? 'level'
    : 'default';

  const baseStyle = (() => {
    if (!effectiveColor) {
      return {
        effectiveColor: null,
        source: 'default' as const,
        cardBg: isDark ? '#19120d' : '#ffffff',
        cardBorder: isDark ? '#3a2719' : '#d6cfc2',
        accentBar: isDark ? '#c99b5b' : '#a47c43',
        badgeBg: isDark ? '#2a1d14' : '#f3eee4',
        badgeText: isDark ? '#e8cfa6' : '#6c491e',
        textPrimary: isDark ? '#f5eadb' : '#1c1917',
        textSecondary: isDark ? '#bfa992' : '#57534e',
      };
    }

    const lightSwatch = isColorLight(effectiveColor);
    const badgeText = lightSwatch ? '#110c09' : '#ffffff';

    if (lightSwatch) {
      return {
        effectiveColor,
        source,
        cardBg: isDark ? hexWithAlpha(effectiveColor, 0.24) : hexWithAlpha(effectiveColor, 0.45),
        cardBorder: effectiveColor,
        accentBar: effectiveColor,
        badgeBg: effectiveColor,
        badgeText,
        textPrimary: isDark ? '#f9f2e7' : '#110c09',
        textSecondary: isDark ? '#dfd0be' : '#3a332c',
      };
    }

    return {
      effectiveColor,
      source,
      cardBg: isDark ? hexWithAlpha(effectiveColor, 0.22) : hexWithAlpha(effectiveColor, 0.14),
      cardBorder: effectiveColor,
      accentBar: effectiveColor,
      badgeBg: effectiveColor,
      badgeText,
      textPrimary: isDark ? '#f7efe3' : '#16120f',
      textSecondary: isDark ? '#d1c0ad' : '#44403c',
    };
  })();

  if (node.textColorOverride && node.textColor) {
    baseStyle.textPrimary = node.textColor;
    baseStyle.textSecondary = hexWithAlpha(node.textColor, 0.82);
  }

  return baseStyle;
};

interface FlowchartStudioProps {
  onBackToLibrary?: () => void;
  onSnipToNote?: (snip: any) => void;
}

const ACHIEV_FOCUS_WORKFLOW_CHART: StudioFlowchart = {
  id: 'chart-achiev-focus-workflow',
  title: 'How to Focus and Study Using Ach1ev',
  subtitle: '4-Level Deep Focus, Split-Screen Learning, Eye Rest & 15-Min Leisure Recovery Loop',
  category: 'Study Workflow Blueprint',
  nodesCount: 5,
  levelsCount: 4,
  infoCount: 5,
  lastUpdated: new Date().toISOString().split('T')[0],
  levelColors: {
    1: '#A47C43',
    2: '#2e5f5a',
    3: '#6e4253',
    4: '#8f5f2c',
  },
  childrenHeading: 'Next Step in Focus Loop',
  notesHeading: 'Action Checklist',
  nodes: [
    {
      id: 'n-l1-plan',
      parentId: null,
      level: 1,
      columnIndex: 0,
      phraseTag: 'Start / Trigger',
      title: 'Level 1 · Plan Goals & Create Note',
      subtitle: 'Cockpit Trackers + Calendar + Note Studio',
      description:
        'Open Cockpit to set daily Study Hours & MCQ Trackers, check Lecture Schedule on the Calendar, and open Create a Note with a structured Handwriting or Sans template.',
      pearls: [
        'Log 1 Pending goal on the sticky note before starting.',
        'Pick a Note Template matching your lecture style.',
      ],
      connections: ['n-l2-split', 'n-l2-eyetimer'],
      badge: 'Level 1',
      isStarred: true,
    },
    {
      id: 'n-l2-split',
      parentId: 'n-l1-plan',
      level: 2,
      columnIndex: 0,
      phraseTag: 'Process Step',
      title: 'Level 2 · Open Note + Textbook PDF + YouTube',
      subtitle: 'Split-Screen Active Learning Workspace',
      description:
        'Keep your structured Note open side-by-side with your Textbook PDF on the Desk/Shelf and stream the embedded timestamped YouTube explanation in one zero-distraction screen.',
      pearls: [
        'Use timestamped lecture links embedded right inside templates.',
        'Snip key tables directly from PDF into your Note.',
      ],
      connections: ['n-l3-rest'],
      badge: 'Level 2',
    },
    {
      id: 'n-l2-eyetimer',
      parentId: 'n-l1-plan',
      level: 2,
      columnIndex: 1,
      phraseTag: 'Parallel Action',
      title: 'Eye Timers · Rest Box (20-20-20)',
      subtitle: 'Ocular Protection & Pomodoro Cadence',
      description:
        'Keep the Eye Rest Timer running beside your study desk. Every 20 minutes look 20 feet away for 20 seconds, then unlock a planned rest break without losing momentum.',
      pearls: [
        'Prevents digital eye strain during multi-hour revision.',
        'Tracks rest cycles automatically alongside focus sprints.',
      ],
      connections: ['n-l3-rest'],
      badge: 'Eye Rest',
    },
    {
      id: 'n-l3-rest',
      parentId: 'n-l2-split',
      level: 3,
      columnIndex: 0,
      phraseTag: 'Sub-routine',
      title: 'Level 3 · Leisure Sounds & Study Circle Posts',
      subtitle: 'Peaceful Ambience + Achiever’s Club Feed',
      description:
        'When your break timer rings, step into the Leisure Lounge to play calming Rain/Ambient sounds or browse high-yield Study Circle posts & mnemonics shared by peers.',
      pearls: [
        'Switch between Rain noise and Study Circle flashcards.',
        'Avoid doomscrolling—stay inside calm Ach1ev zones.',
      ],
      connections: ['n-l4-return'],
      badge: 'Level 3',
    },
    {
      id: 'n-l4-return',
      parentId: 'n-l3-rest',
      level: 4,
      columnIndex: 0,
      phraseTag: 'Loop / Re-evaluate',
      title: 'Level 4 · Return to Studies After 15 Min',
      subtitle: 'Rest Reminder Ends -> Resume Next Sprint',
      description:
        'As soon as the 15-minute Leisure rest reminder completes, close the break window and jump straight back to your open Note & PDF to mark your Tracker progress.',
      pearls: [
        'Update your Cockpit Tracker count after every sprint.',
        'Cycle back to Level 1–2 for the next subject block.',
      ],
      badge: 'Level 4',
      isStarred: true,
    },
  ],
};

export const FlowchartStudio: React.FC<FlowchartStudioProps> = ({
  onBackToLibrary,
}) => {
  const [charts, setCharts] = useState<StudioFlowchart[]>(() => {
    try {
      const saved = localStorage.getItem('medden_studio_flowcharts');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const cleaned = parsed
            .filter((c: any) => !SEED_STUDIO_CHART_IDS.has(c?.id))
            .map((c: any) => ({
              ...c,
              infoCount: c.infoCount ?? c.storiesCount ?? c.nodes?.length ?? 0,
              levelColors: c.levelColors || {},
              columnColors: c.columnColors || {},
              childrenHeading: c.childrenHeading || 'Connected Next Steps',
              notesHeading: c.notesHeading || 'Key Notes & Criteria',
            }));
          const hasFocusChart = cleaned.some((c: any) => c?.id === ACHIEV_FOCUS_WORKFLOW_CHART.id);
          if (!hasFocusChart && localStorage.getItem('achiev_flowchart_seeded_v1') !== '1') {
            const withSample = [ACHIEV_FOCUS_WORKFLOW_CHART, ...cleaned];
            localStorage.setItem('achiev_flowchart_seeded_v1', '1');
            localStorage.setItem('medden_studio_flowcharts', JSON.stringify(withSample));
            return withSample;
          }
          if (cleaned.length !== parsed.length) {
            localStorage.setItem('medden_studio_flowcharts', JSON.stringify(cleaned));
          }
          return cleaned;
        }
      }
      localStorage.setItem('achiev_flowchart_seeded_v1', '1');
      localStorage.setItem('medden_studio_flowcharts', JSON.stringify([ACHIEV_FOCUS_WORKFLOW_CHART]));
      return [ACHIEV_FOCUS_WORKFLOW_CHART];
    } catch {}
    return [ACHIEV_FOCUS_WORKFLOW_CHART];
  });

  useAutoSectionTour('flowchart');

  const [activeChartId, setActiveChartId] = useState<string>(() => charts[0]?.id || '');

  const activeChart: StudioFlowchart | undefined =
    charts.find((c) => c.id === activeChartId) || charts[0];

  const [selectedNodeId, setSelectedNodeId] = useState<string>(() => {
    return activeChart?.nodes?.[0]?.id || '';
  });

  const activeNode = activeChart?.nodes?.find((n) => n.id === selectedNodeId) || activeChart?.nodes?.[0];

  const [activeViewMode, setActiveViewMode] = useState<'tree' | 'info'>('tree');
  const [infoLevelFilter, setInfoLevelFilter] = useState<'all' | number>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Bottom drawers
  const [chartsDrawerOpen, setChartsDrawerOpen] = useState(false);
  const [inspectorDrawerOpen, setInspectorDrawerOpen] = useState(false);

  useEffect(() => {
    const onTourStep = (e: Event) => {
      const detail = (e as CustomEvent<{ sectionId: string; stepId: string }>).detail;
      if (detail?.sectionId === 'flowchart') {
        setActiveViewMode('tree');
        setInspectorDrawerOpen(detail.stepId === 'inspector-panel');
      }
    };
    window.addEventListener('achiev_tour_step_change', onTourStep);
    return () => window.removeEventListener('achiev_tour_step_change', onTourStep);
  }, []);
  const [isDarkThemeMode, setIsDarkThemeMode] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );

  const addBoxCount = 1;
  // Popover state for level / column color picker on canvas
  const [activeColorPopover, setActiveColorPopover] = useState<{
    kind: 'level' | 'column' | 'node-inspector' | 'node-text-inspector';
    level: number;
    colIdx?: number;
  } | null>(null);

  const [canvasPatternId, setCanvasPatternId] = useState<string>('dashed-grid');
  const [isPatternPopoverOpen, setIsPatternPopoverOpen] = useState<boolean>(false);
  const [isCanvasColorPopoverOpen, setIsCanvasColorPopoverOpen] = useState<boolean>(false);
  const [canvasCustomColor, setCanvasCustomColor] = useState<string>('');

  const [infoBanner, setInfoBanner] = useState<string | null>(null);
  const showBanner = (msg: string) => {
    setInfoBanner(msg);
    setTimeout(() => setInfoBanner((prev) => (prev === msg ? null : prev)), 2800);
  };

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const syncDark = () => setIsDarkThemeMode(document.documentElement.classList.contains('dark'));
    syncDark();
    const observer = new MutationObserver(syncDark);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const canvasPaneRef = useRef<HTMLDivElement | null>(null);
  const canvasScrollRef = useRef<HTMLDivElement | null>(null);
  const touchPinchRef = useRef<{ dist: number; startZoom: number } | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState<number>(() => {
    if (typeof document !== 'undefined') {
      const aside = document.querySelector('aside[aria-label="Workspace sidebar"]');
      if (aside) {
        const rect = aside.getBoundingClientRect();
        return rect.right > 0 ? rect.right : 0;
      }
    }
    return 64;
  });

  // Dynamically track sidebar rail/drawer width to prevent canvas overlap in fullscreen
  useEffect(() => {
    const updateSidebarWidth = () => {
      const aside = document.querySelector('aside[aria-label="Workspace sidebar"]');
      if (aside) {
        const rect = aside.getBoundingClientRect();
        setSidebarWidth(rect.right > 0 ? rect.right : 0);
      }
    };

    updateSidebarWidth();
    window.addEventListener('resize', updateSidebarWidth);

    const aside = document.querySelector('aside[aria-label="Workspace sidebar"]');
    let ro: ResizeObserver | null = null;
    let mo: MutationObserver | null = null;
    if (aside) {
      if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(() => updateSidebarWidth());
        ro.observe(aside);
      }
      if (typeof MutationObserver !== 'undefined') {
        mo = new MutationObserver(() => updateSidebarWidth());
        mo.observe(aside, { attributes: true, attributeFilter: ['class', 'style'] });
      }
    }

    return () => {
      window.removeEventListener('resize', updateSidebarWidth);
      if (ro) ro.disconnect();
      if (mo) mo.disconnect();
    };
  }, [isFullscreen]);

  // Native non-passive Ctrl/Cmd + Mouse Scroll zoom on canvas
  useEffect(() => {
    const el = canvasScrollRef.current;
    if (!el) return;
    const handleWheelZoom = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        e.stopPropagation();
        const step = e.deltaY < 0 ? 8 : -8;
        setZoomLevel((z) => Math.max(40, Math.min(240, z + step)));
      }
    };
    el.addEventListener('wheel', handleWheelZoom, { passive: false });
    return () => el.removeEventListener('wheel', handleWheelZoom);
  }, []);

  // Hold-and-Drag Pan on Flowchart Canvas with Grab / Grabbing Hand Cursor
  const [isCanvasDragging, setIsCanvasDragging] = useState(false);
  const canvasDragStartRef = useRef<{ x: number; y: number; scrollLeft: number; scrollTop: number } | null>(null);

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    // Don't drag pan if user clicked an interactive button, input, popover, or modal
    if (target.closest('button, input, select, textarea, a, [role="button"], [role="dialog"], .popover')) {
      return;
    }
    if (!canvasScrollRef.current) return;
    setIsCanvasDragging(true);
    canvasDragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      scrollLeft: canvasScrollRef.current.scrollLeft,
      scrollTop: canvasScrollRef.current.scrollTop,
    };
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isCanvasDragging || !canvasDragStartRef.current || !canvasScrollRef.current) return;
    e.preventDefault();
    const dx = e.clientX - canvasDragStartRef.current.x;
    const dy = e.clientY - canvasDragStartRef.current.y;
    canvasScrollRef.current.scrollLeft = canvasDragStartRef.current.scrollLeft - dx;
    canvasScrollRef.current.scrollTop = canvasDragStartRef.current.scrollTop - dy;
  };

  const handleCanvasMouseUp = () => {
    if (isCanvasDragging) {
      setIsCanvasDragging(false);
      canvasDragStartRef.current = null;
    }
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsCanvasDragging(false);
      canvasDragStartRef.current = null;
    };
    window.addEventListener('mouseup', handleGlobalMouseUp);
    return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
  }, []);

  // Modals & Popovers
  const [newChartModalOpen, setNewChartModalOpen] = useState(false);
  const [photoPickerOpen, setPhotoPickerOpen] = useState(false);
  const [docUploadOpen, setDocUploadOpen] = useState(false);
  const [shapePickerOpen, setShapePickerOpen] = useState(false);
  const [newChartForm, setNewChartForm] = useState({ title: '', category: '', subtitle: '' });
  const [newDocForm, setNewDocForm] = useState({ name: '', size: '1.2 MB', type: 'pdf' as const });
  const [newPhotoInput, setNewPhotoInput] = useState('');
  const [newNoteText, setNewNoteText] = useState('');

  const saveCharts = (updatedCharts: StudioFlowchart[]) => {
    setCharts(updatedCharts);
    localStorage.setItem('medden_studio_flowcharts', JSON.stringify(updatedCharts));
  };

  const updateActiveChart = (updater: (chart: StudioFlowchart) => StudioFlowchart) => {
    if (!activeChart) return;
    const updated = charts.map((c) => (c.id === activeChart.id ? updater(c) : c));
    saveCharts(updated);
  };

  // Level & Column Color Handlers (using shared RoundColorColumnsPicker)
  const handleUpdateLevelColor = (level: number, color: string) => {
    updateActiveChart((c) => ({
      ...c,
      levelColors: { ...(c.levelColors || {}), [level]: color },
    }));
  };

  const handleClearLevelColor = (level: number) => {
    updateActiveChart((c) => {
      const next = { ...(c.levelColors || {}) };
      delete next[level];
      return { ...c, levelColors: next };
    });
  };

  const handleUpdateColumnColor = (level: number, colIdx: number, color: string) => {
    const key = `${level}-${colIdx}`;
    updateActiveChart((c) => ({
      ...c,
      columnColors: { ...(c.columnColors || {}), [key]: color },
    }));
  };

  const handleClearColumnColor = (level: number, colIdx: number) => {
    const key = `${level}-${colIdx}`;
    updateActiveChart((c) => {
      const next = { ...(c.columnColors || {}) };
      delete next[key];
      return { ...c, columnColors: next };
    });
  };

  // Node Color / Shape / Text Handlers
  const handleUpdateNodeColor = (hex: string) => {
    if (!activeChart || !activeNode) return;
    updateActiveChart((c) => ({
      ...c,
      nodes: c.nodes.map((n) => (n.id === activeNode.id ? { ...n, color: hex, colorOverride: true } : n)),
    }));
  };

  const handleClearNodeColorOverride = () => {
    if (!activeChart || !activeNode) return;
    updateActiveChart((c) => ({
      ...c,
      nodes: c.nodes.map((n) => (n.id === activeNode.id ? { ...n, colorOverride: false, color: undefined } : n)),
    }));
  };

  const handleUpdateNodeTextColor = (hex: string) => {
    if (!activeChart || !activeNode) return;
    updateActiveChart((c) => ({
      ...c,
      nodes: c.nodes.map((n) => (n.id === activeNode.id ? { ...n, textColor: hex, textColorOverride: true } : n)),
    }));
  };

  const handleClearNodeTextColorOverride = () => {
    if (!activeChart || !activeNode) return;
    updateActiveChart((c) => ({
      ...c,
      nodes: c.nodes.map((n) => (n.id === activeNode.id ? { ...n, textColorOverride: false, textColor: undefined } : n)),
    }));
  };

  const handleUpdateNodeShape = (shape: BoxShape) => {
    if (!activeChart || !activeNode) return;
    updateActiveChart((c) => ({
      ...c,
      nodes: c.nodes.map((n) => (n.id === activeNode.id ? { ...n, shape } : n)),
    }));
  };

  const handleUpdateNodeText = (
    field: 'title' | 'subtitle' | 'description' | 'phraseTag',
    val: string
  ) => {
    if (!activeChart || !activeNode) return;
    updateActiveChart((c) => ({
      ...c,
      nodes: c.nodes.map((n) => (n.id === activeNode.id ? { ...n, [field]: val } : n)),
    }));
  };

  const handleUpdateChartHeading = (field: 'childrenHeading' | 'notesHeading', val: string) => {
    updateActiveChart((c) => ({ ...c, [field]: val }));
  };

  const handleAddNodeNote = () => {
    if (!activeChart || !activeNode || !newNoteText.trim()) return;
    updateActiveChart((c) => ({
      ...c,
      nodes: c.nodes.map((n) =>
        n.id === activeNode.id ? { ...n, pearls: [...(n.pearls || []), newNoteText.trim()] } : n
      ),
    }));
    setNewNoteText('');
  };

  const handleUpdateNodeNote = (idx: number, val: string) => {
    if (!activeChart || !activeNode) return;
    updateActiveChart((c) => ({
      ...c,
      nodes: c.nodes.map((n) =>
        n.id === activeNode.id
          ? { ...n, pearls: n.pearls.map((p, i) => (i === idx ? val : p)) }
          : n
      ),
    }));
  };

  const handleDeleteNodeNote = (idx: number) => {
    if (!activeChart || !activeNode) return;
    updateActiveChart((c) => ({
      ...c,
      nodes: c.nodes.map((n) =>
        n.id === activeNode.id
          ? { ...n, pearls: n.pearls.filter((_, i) => i !== idx) }
          : n
      ),
    }));
  };

  const handleAddPhoto = (urlOrEmoji: string) => {
    if (!activeChart || !activeNode) return;
    updateActiveChart((c) => ({
      ...c,
      nodes: c.nodes.map((n) => (n.id === activeNode.id ? { ...n, photoUrl: urlOrEmoji } : n)),
    }));
    setPhotoPickerOpen(false);
    setNewPhotoInput('');
  };

  const handleRemovePhoto = () => {
    if (!activeChart || !activeNode) return;
    updateActiveChart((c) => ({
      ...c,
      nodes: c.nodes.map((n) => (n.id === activeNode.id ? { ...n, photoUrl: undefined } : n)),
    }));
  };

  const handleAttachDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeChart || !activeNode || !newDocForm.name.trim()) return;
    const newDoc: AttachedDocument = {
      id: `doc-${Date.now()}`,
      name: newDocForm.name.trim(),
      size: newDocForm.size || '1.5 MB',
      type: newDocForm.type,
      dateAdded: 'Today',
    };
    updateActiveChart((c) => ({
      ...c,
      nodes: c.nodes.map((n) =>
        n.id === activeNode.id ? { ...n, documents: [...(n.documents || []), newDoc] } : n
      ),
    }));
    setDocUploadOpen(false);
    setNewDocForm({ name: '', size: '1.2 MB', type: 'pdf' });
  };

  const handleRemoveDocument = (docId: string) => {
    if (!activeChart || !activeNode || !activeNode.documents) return;
    updateActiveChart((c) => ({
      ...c,
      nodes: c.nodes.map((n) =>
        n.id === activeNode.id
          ? { ...n, documents: (n.documents || []).filter((d) => d.id !== docId) }
          : n
      ),
    }));
  };

  // Add N boxes Sideways (same level, new column) or Below (same level & column, stacked vertically)
  const handleAddBoxes = (
    anchorNode: StudioFlowNode,
    direction: 'sideways' | 'below',
    count = addBoxCount
  ) => {
    if (!activeChart) return;
    const safeCount = Math.max(1, Math.min(12, count));
    const targetLevel = anchorNode.level;
    const createdNodes: StudioFlowNode[] = [];

    if (direction === 'below') {
      // BOTTOM PLUS: STAY IN THE EXACT SAME LEVEL & SAME COLUMN, INSERT DIRECTLY BELOW ANCHOR NODE
      const targetCol = typeof anchorNode.columnIndex === 'number' ? anchorNode.columnIndex : 0;
      const anchorRow = typeof anchorNode.rowIndex === 'number' ? anchorNode.rowIndex : 0;

      for (let i = 0; i < safeCount; i++) {
        const newRow = anchorRow + 1 + i;
        createdNodes.push({
          id: `node-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          parentId: anchorNode.id,
          level: targetLevel,
          columnIndex: targetCol,
          rowIndex: newRow,
          phraseTag: 'Process Step',
          title: safeCount === 1 ? `Next Step in Col ${targetCol + 1}` : `Step ${newRow + 1} (Col ${targetCol + 1})`,
          subtitle: `Level ${targetLevel} · Col ${targetCol + 1} · Step ${newRow + 1}`,
          description: 'Document key criteria, body content, or actions here.',
          pearls: ['Add supporting note or reference here.'],
          connections: [anchorNode.title],
          shape: anchorNode.shape || 'rounded',
          size: 'normal',
          badge: `L${targetLevel}`,
        });
      }

      // Shift subsequent rowIndex for any existing nodes in this same column & level
      const updatedExistingNodes = activeChart.nodes.map((n) => {
        if (
          n.level === targetLevel &&
          (typeof n.columnIndex === 'number' ? n.columnIndex : 0) === targetCol &&
          (typeof n.rowIndex === 'number' ? n.rowIndex : 0) > anchorRow
        ) {
          return {
            ...n,
            rowIndex: (typeof n.rowIndex === 'number' ? n.rowIndex : 0) + safeCount,
          };
        }
        return n;
      });

      const anchorIdx = updatedExistingNodes.findIndex((n) => n.id === anchorNode.id);
      const nextNodes: StudioFlowNode[] = [
        ...updatedExistingNodes.slice(0, anchorIdx + 1),
        ...createdNodes,
        ...updatedExistingNodes.slice(anchorIdx + 1),
      ];

      updateActiveChart((c) => ({
        ...c,
        nodes: nextNodes,
        nodesCount: nextNodes.length,
        levelsCount: Math.max(...nextNodes.map((n) => n.level), 1),
        infoCount: nextNodes.length,
      }));

      setSelectedNodeId(createdNodes[0].id);
      showBanner(
        `Added ${safeCount} box${safeCount > 1 ? 'es' : ''} below inside Level ${targetLevel} (Col ${targetCol + 1})`
      );
    } else {
      // RIGHT PLUS: ADD SIBLING HORIZONTALLY IN SAME LEVEL AND SAME ROW
      const anchorRow = typeof anchorNode.rowIndex === 'number' ? anchorNode.rowIndex : 0;
      const anchorCol = typeof anchorNode.columnIndex === 'number' ? anchorNode.columnIndex : 0;
      const existingSameLevelAndRow = activeChart.nodes.filter(
        (n) => n.level === targetLevel && (typeof n.rowIndex === 'number' ? n.rowIndex : 0) === anchorRow
      );
      const maxCol = existingSameLevelAndRow.reduce(
        (max, n) => Math.max(max, typeof n.columnIndex === 'number' ? n.columnIndex : 0),
        -1
      );
      const targetColStart = Math.max(maxCol + 1, anchorCol + 1);

      for (let i = 0; i < safeCount; i++) {
        const colIdx = targetColStart + i;
        createdNodes.push({
          id: `node-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          parentId: anchorNode.parentId || null,
          level: targetLevel,
          columnIndex: colIdx,
          rowIndex: anchorRow,
          phraseTag: anchorNode.phraseTag || 'Branch Pathway',
          title: `Branch ${colIdx + 1}`,
          subtitle: `Level ${targetLevel} · Row ${anchorRow + 1} · Column ${colIdx + 1}`,
          description: 'Document key criteria, body content, or actions here.',
          pearls: ['Add supporting note or reference here.'],
          connections: [anchorNode.title],
          shape: anchorNode.shape || 'rounded',
          size: 'normal',
          badge: `L${targetLevel}`,
        });
      }

      const anchorIdx = activeChart.nodes.findIndex((n) => n.id === anchorNode.id);
      const nextNodes: StudioFlowNode[] = [
        ...activeChart.nodes.slice(0, anchorIdx + 1),
        ...createdNodes,
        ...activeChart.nodes.slice(anchorIdx + 1),
      ];

      updateActiveChart((c) => ({
        ...c,
        nodes: nextNodes,
        nodesCount: nextNodes.length,
        levelsCount: Math.max(...nextNodes.map((n) => n.level), 1),
        infoCount: nextNodes.length,
      }));

      setSelectedNodeId(createdNodes[0].id);
      showBanner(
        `Added ${safeCount} column${safeCount > 1 ? 's' : ''} sideways on Level ${targetLevel}`
      );
    }
  };

  const handleAddNextLevel = () => {
    if (!activeChart) return;
    const currentMaxLevel =
      activeChart.nodes.length > 0
        ? Math.max(...activeChart.nodes.map((n) => n.level))
        : 0;
    const nextLevel = currentMaxLevel + 1;
    const newNode: StudioFlowNode = {
      id: `node-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      parentId: activeChart.nodes[activeChart.nodes.length - 1]?.id || null,
      level: nextLevel,
      columnIndex: 0,
      rowIndex: 0,
      phraseTag: 'Process Step',
      title: `Level ${nextLevel} · Milestone`,
      subtitle: `Level ${nextLevel} · Column 1`,
      description: 'Document key criteria, body content, or actions for this level.',
      pearls: ['Add supporting notes or references here.'],
      connections: [],
      shape: 'rounded',
      size: 'normal',
      badge: `L${nextLevel}`,
    };

    const nextNodes = [...activeChart.nodes, newNode];
    updateActiveChart((c) => ({
      ...c,
      nodes: nextNodes,
      nodesCount: nextNodes.length,
      levelsCount: nextLevel,
      infoCount: nextNodes.length,
    }));
    setSelectedNodeId(newNode.id);
    showBanner(`Added Level ${nextLevel} band`);
  };

  const handleDeleteNode = (nodeId: string) => {
    if (!activeChart) return;
    const deletedNode = activeChart.nodes.find((n) => n.id === nodeId);
    const updatedNodes = activeChart.nodes
      .filter((n) => n.id !== nodeId)
      .map((n) => (n.parentId === nodeId ? { ...n, parentId: null } : n));

    // If deleted node was in a multi-step column, re-index rows in that column
    if (deletedNode) {
      const delLvl = deletedNode.level;
      const delCol = deletedNode.columnIndex ?? 0;
      const remainingInCol = updatedNodes
        .filter((n) => n.level === delLvl && (n.columnIndex ?? 0) === delCol)
        .sort((a, b) => (a.rowIndex ?? 0) - (b.rowIndex ?? 0));
      remainingInCol.forEach((n, idx) => {
        n.rowIndex = idx;
      });
    }

    updateActiveChart((c) => ({
      ...c,
      nodes: updatedNodes,
      nodesCount: updatedNodes.length,
      levelsCount: updatedNodes.length > 0 ? Math.max(...updatedNodes.map((n) => n.level), 1) : 1,
      infoCount: updatedNodes.length,
    }));
    if (selectedNodeId === nodeId) {
      setSelectedNodeId(updatedNodes[0]?.id || '');
    }
  };

  const handleAddRootBox = () => {
    if (!activeChart) return;
    const rootNode: StudioFlowNode = {
      id: `n_${Date.now()}`,
      title: 'Root Topic',
      subtitle: 'Start here',
      description: 'Click to edit heading, subheading, body & color.',
      level: 1,
      parentId: null,
      phraseTag: COMMON_FLOWCHART_PHRASES[0] || 'Main Topic',
      shape: 'rounded',
      pearls: [],
    };
    updateActiveChart((c) => ({
      ...c,
      nodes: [rootNode],
      nodesCount: 1,
      levelsCount: 1,
      infoCount: 1,
    }));
    setSelectedNodeId(rootNode.id);
    setInspectorDrawerOpen(true);
  };

  // Dynamic unlimited levels 1..N
  const chartNodes = activeChart?.nodes || [];
  const levelNumbers: number[] = Array.from(new Set(chartNodes.map((n) => n.level))).sort((a, b) => a - b);
  const totalLevels = levelNumbers.length > 0 ? Math.max(...levelNumbers) : 1;

  return (
    <div
      className={`flex flex-col bg-[#fcfbf8] dark:bg-[#110c09] text-stone-900 dark:text-[#efe4d4] select-text overflow-hidden transition-all duration-200 ${
        isFullscreen ? 'fixed top-0 bottom-0 right-0 z-40' : 'relative h-full w-full'
      }`}
      style={{
        left: isFullscreen ? `${sidebarWidth}px` : undefined,
        width: isFullscreen ? `calc(100vw - ${sidebarWidth}px)` : undefined,
      }}
    >
      <style>{`
        @keyframes fcDrawerSlideUp {
          from { opacity: 0; transform: translateY(20px) scaleY(0.95); }
          to { opacity: 1; transform: translateY(0) scaleY(1); }
        }
        .fc-drawer-slide-up {
          transform-origin: bottom;
          animation: fcDrawerSlideUp 0.22s cubic-bezier(0.22, 1, 0.36, 1);
        }
      `}</style>

      {/* ========================================================================= */}
      {/* SINGLE UNIFIED COMPACT SLEEK FLOWCHART RIBBON                             */}
      {/* ========================================================================= */}
      <header className="px-2.5 py-1 border-b border-stone-200/90 dark:border-[#382518] bg-[#f8f6f0] dark:bg-[#140e0a] flex items-center justify-between gap-1.5 shrink-0 shadow-2xs flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
          {onBackToLibrary && (
            <button
              type="button"
              onClick={() => {
                if (isFullscreen) setIsFullscreen(false);
                onBackToLibrary();
              }}
              className="px-2 py-1 rounded-lg border border-stone-300 dark:border-[#382518] hover:bg-stone-200 dark:hover:bg-[#211711] text-stone-700 dark:text-[#efe4d4] text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
              title="Back to Shelf"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Back to Shelf</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setNewChartModalOpen(true)}
            className="themed-accent-btn px-2.5 py-1 rounded-lg bg-[#A47C43] hover:bg-[#8e6834] text-white text-[11px] font-semibold flex items-center gap-1 shadow-2xs cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>Create chart</span>
          </button>
          {activeChart && (
            <span className="font-serif font-bold text-xs sm:text-sm text-stone-900 dark:text-[#efe4d4] truncate max-w-[160px] sm:max-w-[220px]" title={activeChart.title}>
              {activeChart.title}
            </span>
          )}
          {infoBanner && (
            <span className="app-contrast-notification px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold">
              {infoBanner}
            </span>
          )}
          <div className="relative min-w-[130px] max-w-[190px] flex-1">
            <Search className="w-3 h-3 text-stone-400 dark:text-[#a69079] absolute left-2 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={activeViewMode === 'tree' ? 'Search boxes...' : 'Search info...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-[#1a120d] border border-stone-300/80 dark:border-[#382518] rounded-lg pl-7 pr-5 py-0.5 text-[11px] text-stone-900 dark:text-[#efe4d4] outline-none focus:border-amber-500 shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-[#efe4d4] cursor-pointer p-0.5"
                title="Clear search"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <TourTriggerButton sectionId="flowchart" />
        </div>
      </header>

      {/* ========================================================================= */}
      {/* 2. WORKSPACE + ENDLESS SCROLLBAR & PINCH-ZOOMABLE CANVAS                  */}
      {/* ========================================================================= */}
      <div className="flex-1 flex overflow-hidden relative p-0.5">
        <main
          ref={canvasPaneRef}
          className="flex-1 min-w-0 flex flex-col bg-[#fcfbf8] dark:bg-[#0e0907] border border-stone-200/80 dark:border-[#382518] rounded-xl overflow-hidden relative"
        >
          {activeChart && (
            <div
              data-tour="flowchart-view-modes"
              className="absolute top-3 right-3 z-40 bg-white/92 dark:bg-[#160f0b]/92 backdrop-blur-md border border-stone-200/90 dark:border-[#382518] p-1.5 rounded-2xl shadow-xl flex items-center gap-1.5 flex-wrap"
            >
              <div className="flex items-center gap-0.5 bg-stone-200/70 dark:bg-[#211711] p-0.5 rounded-xl shrink-0 border border-stone-300/80 dark:border-[#382518]">
                <button
                  type="button"
                  onClick={() => setActiveViewMode('tree')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                    activeViewMode === 'tree'
                      ? 'bg-white dark:bg-[#efe4d4] text-stone-900 dark:text-[#110c09] shadow-xs'
                      : 'text-stone-600 dark:text-[#a69079] hover:text-stone-900 dark:hover:text-[#efe4d4]'
                  }`}
                >
                  <GitBranch className="w-3.5 h-3.5" />
                  <span>Tree</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveViewMode('info')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                    activeViewMode === 'info'
                      ? 'bg-white dark:bg-[#efe4d4] text-stone-900 dark:text-[#110c09] shadow-xs'
                      : 'text-stone-600 dark:text-[#a69079] hover:text-stone-900 dark:hover:text-[#efe4d4]'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Info</span>
                  <span className="text-[10px] font-mono px-1 rounded-full bg-stone-300/70 dark:bg-[#382518] text-stone-800 dark:text-[#d8c7b0]">
                    {activeChart.nodes.length}
                  </span>
                </button>
              </div>

              {activeViewMode === 'info' && (
                <div className="flex items-center gap-1 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setInfoLevelFilter('all')}
                    className={`px-2 py-1 rounded-lg text-[11px] font-mono font-semibold cursor-pointer ${
                      infoLevelFilter === 'all'
                        ? 'themed-accent-btn bg-[#5c351c] text-white dark:bg-[#a47c43]'
                        : 'bg-white dark:bg-[#1a120d] text-stone-600 dark:text-[#a69079] border border-stone-300 dark:border-[#382518]'
                    }`}
                  >
                    All
                  </button>
                  {levelNumbers.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setInfoLevelFilter(lvl)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-mono font-semibold cursor-pointer ${
                        infoLevelFilter === lvl
                          ? 'themed-accent-btn bg-[#5c351c] text-white dark:bg-[#a47c43]'
                          : 'bg-white dark:bg-[#1a120d] text-stone-600 dark:text-[#a69079] border border-stone-300 dark:border-[#382518]'
                      }`}
                    >
                      L{lvl}
                    </button>
                  ))}
                </div>
              )}

              {/* Pattern Button with 10 Sober Simple Patterns */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsCanvasColorPopoverOpen(false);
                    setIsPatternPopoverOpen((v) => !v);
                  }}
                  className="p-1.5 px-2.5 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-200 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
                  title="Canvas Background Patterns (10 sober styles)"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-[#A47C43]" />
                  <span className="hidden sm:inline">Pattern</span>
                </button>

                {isPatternPopoverOpen && (
                  <div className="absolute right-0 top-full mt-2 z-50 w-64 bg-white dark:bg-[#160f0b] border border-stone-200 dark:border-[#382518] rounded-2xl shadow-2xl p-3 space-y-2">
                    <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-[#382518]">
                      <span className="text-xs font-bold text-stone-900 dark:text-[#efe4d4]">Canvas Patterns (10)</span>
                      <button onClick={() => setIsPatternPopoverOpen(false)} className="text-stone-400 hover:text-stone-700">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 max-h-60 overflow-y-auto custom-scrollbar pr-1">
                      {[
                        { id: 'dot-grid', label: '1. Dot Grid' },
                        { id: 'dashed-grid', label: '2. Dashed Grid' },
                        { id: 'crosshatch', label: '3. Crosshatch' },
                        { id: 'solid-parchment', label: '4. Parchment' },
                        { id: 'minimal-lines', label: '5. Ruling Lines' },
                        { id: 'diagonal-stripe', label: '6. Diagonal' },
                        { id: 'oxford-linen', label: '7. Oxford Linen' },
                        { id: 'warm-sepia', label: '8. Warm Sepia' },
                        { id: 'blueprint-grid', label: '9. Blueprint' },
                        { id: 'clean-minimal', label: '10. Clean Minimal' },
                      ].map((pat) => (
                        <button
                          key={pat.id}
                          type="button"
                          onClick={() => {
                            setCanvasPatternId(pat.id);
                            setIsPatternPopoverOpen(false);
                            showBanner(`Canvas pattern: ${pat.label}`);
                          }}
                          className={`px-2 py-1.5 rounded-lg text-left text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                            canvasPatternId === pat.id
                              ? 'bg-[#A47C43] text-white font-bold'
                              : 'bg-stone-100 dark:bg-[#211711] text-stone-700 dark:text-[#d8c7b0] hover:bg-amber-100/50'
                          }`}
                        >
                          <span className="truncate">{pat.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Colors Button with Colour Columns */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsPatternPopoverOpen(false);
                    setIsCanvasColorPopoverOpen((v) => !v);
                  }}
                  className="p-1.5 px-2.5 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-200 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
                  title="Canvas Theme Color Columns"
                >
                  <Palette className="w-3.5 h-3.5 text-[#A47C43]" />
                  <span className="hidden sm:inline">Colors</span>
                </button>

                {isCanvasColorPopoverOpen && (
                  <div className="absolute right-0 top-full mt-2 z-50 w-72 bg-white dark:bg-[#160f0b] border border-stone-200 dark:border-[#382518] rounded-2xl shadow-2xl p-3 space-y-2.5">
                    <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-[#382518]">
                      <span className="text-xs font-bold text-stone-900 dark:text-[#efe4d4]">Canvas Color Columns</span>
                      <button onClick={() => setIsCanvasColorPopoverOpen(false)} className="text-stone-400 hover:text-stone-700">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <RoundColorColumnsPicker
                      columns={UNIFIED_COLOR_COLUMNS}
                      selectedColor={canvasCustomColor}
                      onSelectColor={(hex) => {
                        setCanvasCustomColor(hex);
                        setIsCanvasColorPopoverOpen(false);
                        showBanner(`Canvas theme color updated`);
                      }}
                    />
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-1.5 rounded-xl border border-stone-300 dark:border-stone-700 hover:bg-stone-200 dark:hover:bg-stone-800 text-stone-600 dark:text-stone-300 transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold"
                title={isFullscreen ? 'Exit Fullscreen Canvas' : 'Expand Canvas Fullscreen'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setNewChartModalOpen(true)}
                className="themed-accent-btn px-3 py-1.5 rounded-xl bg-[#A47C43] hover:bg-[#8e6834] text-white text-xs font-semibold flex items-center gap-1 shadow-2xs cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Flowchart</span>
              </button>
            </div>
          )}
          <div
            ref={canvasScrollRef}
            onMouseDown={handleCanvasMouseDown}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            className={`flex-1 overflow-auto p-6 relative custom-scrollbar select-none ${
              isCanvasDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            style={{
              overflowX: 'auto',
              overflowY: 'auto',
              touchAction: 'pan-x pan-y pinch-zoom',
              cursor: isCanvasDragging ? 'grabbing' : 'grab',
              userSelect: isCanvasDragging ? 'none' : undefined,
              backgroundColor: canvasCustomColor || (isDarkThemeMode ? '#0e0907' : '#f8f5ee'),
              backgroundImage: (() => {
                switch (canvasPatternId) {
                  case 'dot-grid':
                    return isDarkThemeMode
                      ? `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Ccircle cx='3' cy='3' r='1.2' fill='rgba(226,192,146,0.2)'/%3E%3C/svg%3E")`
                      : `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Ccircle cx='3' cy='3' r='1.2' fill='rgba(104,78,48,0.2)'/%3E%3C/svg%3E")`;
                  case 'crosshatch':
                    return isDarkThemeMode
                      ? `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Cpath d='M0 20L20 0M0 0L20 20' stroke='rgba(226,192,146,0.1)' stroke-width='1'/%3E%3C/svg%3E")`
                      : `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20'%3E%3Cpath d='M0 20L20 0M0 0L20 20' stroke='rgba(104,78,48,0.1)' stroke-width='1'/%3E%3C/svg%3E")`;
                  case 'minimal-lines':
                    return isDarkThemeMode
                      ? `repeating-linear-gradient(to bottom, transparent, transparent 27px, rgba(226,192,146,0.12) 27px, rgba(226,192,146,0.12) 28px)`
                      : `repeating-linear-gradient(to bottom, transparent, transparent 27px, rgba(104,78,48,0.12) 27px, rgba(104,78,48,0.12) 28px)`;
                  case 'blueprint-grid':
                    return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32'%3E%3Crect width='32' height='32' fill='none' stroke='%233b82f6' stroke-width='0.4' stroke-opacity='0.25'/%3E%3C/svg%3E")`;
                  case 'solid-parchment':
                    return 'none';
                  default:
                    return isDarkThemeMode
                      ? `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28'%3E%3Cline x1='0' y1='0' x2='28' y2='0' stroke='rgba(226,192,146,0.13)' stroke-width='1' stroke-dasharray='1.5 4'/%3E%3Cline x1='0' y1='0' x2='0' y2='28' stroke='rgba(226,192,146,0.13)' stroke-width='1' stroke-dasharray='1.5 4'/%3E%3C/svg%3E")`
                      : `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28'%3E%3Cline x1='0' y1='0' x2='28' y2='0' stroke='rgba(104,78,48,0.13)' stroke-width='1' stroke-dasharray='1.5 4'/%3E%3Cline x1='0' y1='0' x2='0' y2='28' stroke='rgba(104,78,48,0.13)' stroke-width='1' stroke-dasharray='1.5 4'/%3E%3C/svg%3E")`;
                }
              })(),
              backgroundSize: '28px 28px',
            }}
            onTouchStart={(e) => {
              if (e.touches.length === 2) {
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                touchPinchRef.current = { dist: Math.hypot(dx, dy), startZoom: zoomLevel };
              }
            }}
            onTouchMove={(e) => {
              if (e.touches.length === 2 && touchPinchRef.current) {
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                const d = Math.hypot(dx, dy);
                if (touchPinchRef.current.dist > 0) {
                  const next = Math.round(touchPinchRef.current.startZoom * (d / touchPinchRef.current.dist));
                  setZoomLevel(Math.max(40, Math.min(240, next)));
                }
              }
            }}
            onTouchEnd={() => {
              touchPinchRef.current = null;
            }}
          >
            {!activeChart ? (
              <div className="h-full flex items-center justify-center p-6">
                <div className="max-w-md w-full rounded-3xl border border-stone-200 dark:border-[#382518] bg-white/85 dark:bg-[#160f0b] p-8 text-center space-y-4 shadow-lg">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-[#8f5f2c] dark:text-[#d4a373] flex items-center justify-center mx-auto">
                    <GitBranch className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-serif font-bold text-lg text-stone-900 dark:text-[#efe4d4]">
                      No flowcharts yet
                    </h3>
                    <p className="text-xs text-stone-500 dark:text-[#a69079]">
                      Build your first flowchart with endless horizontal &amp; vertical canvas, per-level &amp; per-column colors.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNewChartModalOpen(true)}
                    className="themed-accent-btn px-5 py-2.5 rounded-full bg-[#A47C43] hover:bg-[#8e6834] text-white text-xs font-semibold inline-flex items-center gap-2 shadow-sm cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create First Flowchart</span>
                  </button>
                </div>
              </div>
            ) : activeChart.nodes.length === 0 ? (
              <div className="h-full flex items-center justify-center p-6">
                <div className="max-w-sm w-full rounded-3xl border border-stone-200 dark:border-[#382518] bg-white/85 dark:bg-[#160f0b] p-7 text-center space-y-3 shadow-md">
                  <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-[#8f5f2c] dark:text-[#d4a373] flex items-center justify-center mx-auto">
                    <GitBranch className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-serif font-bold text-base text-stone-900 dark:text-[#efe4d4]">
                      Canvas is empty
                    </h4>
                    <p className="text-xs text-stone-500 dark:text-[#a69079]">
                      Add a starting box to begin building your flowchart.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddRootBox}
                    className="themed-accent-btn px-4 py-2 rounded-full bg-[#A47C43] hover:bg-[#8e6834] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add First Box</span>
                  </button>
                </div>
              </div>
            ) : activeViewMode === 'tree' ? (
              <div
                className="min-w-max min-h-max pb-32 pr-32 transition-transform duration-150 origin-top-left"
                style={{
                  transform: zoomLevel === 100 ? undefined : `scale(${zoomLevel / 100})`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '48px',
                }}
              >
                {levelNumbers.map((lvl, lvlIdx) => {
                  const nodesInLevel = chartNodes.filter((n) => n.level === lvl);
                  const levelColor = activeChart.levelColors?.[lvl];
                  const isLevelPopoverOpen =
                    activeColorPopover?.kind === 'level' && activeColorPopover.level === lvl;

                  return (
                    <React.Fragment key={lvl}>
                      {lvlIdx > 0 && (
                        <div className="flex items-center pl-48 -my-4 pointer-events-none">
                          <div
                            className="w-0.5 h-10 rounded-full"
                            style={{ backgroundColor: levelColor || (isDarkThemeMode ? '#a47c43' : '#8f5f2c') }}
                          />
                        </div>
                      )}

                      <div className="flex items-start gap-5 min-w-max">
                        {/* Sticky Left Level Control Card with Level Color Picker */}
                        <div
                          data-tour={lvlIdx === 0 ? 'flowchart-levels' : undefined}
                          className="w-36 shrink-0 relative pt-2"
                        >
                          <div
                            className="p-2.5 rounded-xl border text-center space-y-1.5 shadow-2xs"
                            style={{
                              backgroundColor: levelColor
                                ? hexWithAlpha(levelColor, isDarkThemeMode ? 0.22 : 0.16)
                                : isDarkThemeMode
                                ? '#1b130e'
                                : '#ffffff',
                              borderColor: levelColor || (isDarkThemeMode ? '#382518' : '#d6cfc2'),
                            }}
                          >
                            <div className="text-[11px] font-mono font-bold uppercase tracking-wider">
                              LEVEL {lvl}
                            </div>
                            <div className="text-[10px] text-stone-500 dark:text-[#bfa992]">
                              {nodesInLevel.length} {nodesInLevel.length === 1 ? 'box' : 'boxes'}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setActiveColorPopover(
                                  isLevelPopoverOpen ? null : { kind: 'level', level: lvl }
                                )
                              }
                              className="w-full px-2 py-1 rounded-lg bg-white/80 dark:bg-[#2a1d14] border border-stone-300 dark:border-[#4b3322] text-[10px] font-semibold flex items-center justify-center gap-1 hover:border-[#A47C43] cursor-pointer"
                              title="Pick color for entire Level"
                            >
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-black/20"
                                style={{ backgroundColor: levelColor || '#a47c43' }}
                              />
                              <span>Level Color</span>
                            </button>
                          </div>

                          {/* Level Color Picker Popover using Shared Color Columns */}
                          {isLevelPopoverOpen && (
                            <div className="absolute left-0 top-full mt-2 z-40 w-[260px] p-3 rounded-2xl bg-white dark:bg-[#1a120d] border border-stone-300 dark:border-[#4b3322] shadow-2xl space-y-2">
                              <div className="flex items-center justify-between text-[11px] font-bold">
                                <span>Level {lvl} Color</span>
                                <div className="flex items-center gap-1.5">
                                  {levelColor && (
                                    <button
                                      type="button"
                                      onClick={() => handleClearLevelColor(lvl)}
                                      className="text-[10px] text-red-500 hover:underline cursor-pointer"
                                    >
                                      Reset
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setActiveColorPopover(null)}
                                    className="p-0.5 rounded hover:bg-stone-200 dark:hover:bg-[#2a1d14] cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                              <RoundColorColumnsPicker
                                columns={UNIFIED_COLOR_COLUMNS}
                                selectedColor={levelColor}
                                onSelectColor={(col) => handleUpdateLevelColor(lvl, col)}
                                showStandardRow
                                swatchSizeClass="w-4 h-4"
                              />
                            </div>
                          )}
                        </div>

                        {/* Horizontal Non-Wrapping Endless Track of Columns in this Level */}
                        <div className="flex items-start gap-6 min-w-max">
                          {(() => {
                            const colIndices = Array.from(
                              new Set(
                                nodesInLevel.map((n, idx) =>
                                  typeof n.columnIndex === 'number' ? n.columnIndex : idx
                                )
                              )
                            ).sort((a, b) => a - b);
                            if (colIndices.length === 0 && nodesInLevel.length > 0) {
                              colIndices.push(0);
                            }

                            return colIndices.map((colIdx) => {
                              const colKey = `${lvl}-${colIdx}`;
                              const colColor = activeChart.columnColors?.[colKey];
                              const isColPopoverOpen =
                                activeColorPopover?.kind === 'column' &&
                                activeColorPopover.level === lvl &&
                                activeColorPopover.colIdx === colIdx;

                              const nodesInCol = nodesInLevel
                                .filter(
                                  (n, idx) =>
                                    (typeof n.columnIndex === 'number' ? n.columnIndex : idx) === colIdx
                                )
                                .sort((a, b) => (a.rowIndex ?? 0) - (b.rowIndex ?? 0));

                              return (
                                <div key={colIdx} className="flex flex-col items-center relative">
                                  {/* Per-Column Header Pill + Color Picker */}
                                  <div className="mb-2 flex items-center gap-1.5 relative">
                                    <span className="text-[10px] font-mono text-stone-500 dark:text-[#a69079] px-2 py-0.5 rounded-md bg-stone-200/70 dark:bg-[#211711]">
                                      Col {colIdx + 1}
                                      {nodesInCol.length > 1 && (
                                        <span className="ml-1 opacity-75 font-sans font-normal">
                                          ({nodesInCol.length} steps)
                                        </span>
                                      )}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setActiveColorPopover(
                                          isColPopoverOpen
                                            ? null
                                            : { kind: 'column', level: lvl, colIdx }
                                        )
                                      }
                                      className="px-2 py-0.5 rounded-md bg-white dark:bg-[#1e1510] border border-stone-300 dark:border-[#4b3322] text-[10px] font-semibold flex items-center gap-1 hover:border-[#A47C43] cursor-pointer"
                                      title={`Pick color for Level ${lvl}, Column ${colIdx + 1}`}
                                    >
                                      <span
                                        className="w-2.5 h-2.5 rounded-full border border-black/20"
                                        style={{ backgroundColor: colColor || levelColor || '#a47c43' }}
                                      />
                                      <Columns className="w-2.5 h-2.5 opacity-70" />
                                    </button>

                                    {isColPopoverOpen && (
                                      <div className="absolute left-0 top-full mt-1.5 z-40 w-[260px] p-3 rounded-2xl bg-white dark:bg-[#1a120d] border border-stone-300 dark:border-[#4b3322] shadow-2xl space-y-2">
                                        <div className="flex items-center justify-between text-[11px] font-bold">
                                          <span>L{lvl} · Column {colIdx + 1} Color</span>
                                          <div className="flex items-center gap-1.5">
                                            {colColor && (
                                              <button
                                                type="button"
                                                onClick={() => handleClearColumnColor(lvl, colIdx)}
                                                className="text-[10px] text-red-500 hover:underline cursor-pointer"
                                              >
                                                Reset
                                              </button>
                                            )}
                                            <button
                                              type="button"
                                              onClick={() => setActiveColorPopover(null)}
                                              className="p-0.5 rounded hover:bg-stone-200 dark:hover:bg-[#2a1d14] cursor-pointer"
                                            >
                                              <X className="w-3.5 h-3.5" />
                                            </button>
                                          </div>
                                        </div>
                                        <RoundColorColumnsPicker
                                          columns={UNIFIED_COLOR_COLUMNS}
                                          selectedColor={colColor}
                                          onSelectColor={(c) => handleUpdateColumnColor(lvl, colIdx, c)}
                                          showStandardRow
                                          swatchSizeClass="w-4 h-4"
                                        />
                                      </div>
                                    )}
                                  </div>

                                  {/* Vertically Stacked Boxes within this Column */}
                                  <div className="flex flex-col items-center">
                                    {nodesInCol.map((node, rowIdx) => {
                                      const resolved = getResolvedNodeStyle(
                                        activeChart,
                                        node,
                                        colIdx,
                                        isDarkThemeMode
                                      );
                                      return (
                                        <React.Fragment key={node.id}>
                                          {rowIdx > 0 && (
                                            <div className="flex flex-col items-center my-1 pointer-events-none">
                                              <div
                                                className="w-0.5 h-6 rounded-full transition-colors"
                                                style={{
                                                  backgroundColor:
                                                    colColor ||
                                                    levelColor ||
                                                    (isDarkThemeMode ? '#a47c43' : '#8f5f2c'),
                                                }}
                                              />
                                            </div>
                                          )}
                                          <NodeBox
                                            node={node}
                                            colIdx={colIdx}
                                            isFirstNode={lvlIdx === 0 && colIdx === 0 && rowIdx === 0}
                                            styleTokens={resolved}
                                            isSelected={selectedNodeId === node.id}
                                            onSelect={() => {
                                              setSelectedNodeId(node.id);
                                              setInspectorDrawerOpen(true);
                                            }}
                                            onAddSideways={() => handleAddBoxes(node, 'sideways', addBoxCount)}
                                            onAddBelow={() => handleAddBoxes(node, 'below', addBoxCount)}
                                            onDelete={() => handleDeleteNode(node.id)}
                                            addBoxCount={addBoxCount}
                                            searchQuery={searchQuery}
                                          />
                                        </React.Fragment>
                                      );
                                    })}
                                  </div>
                                </div>
                              );
                            });
                          })()}
                        </div>
                      </div>
                    </React.Fragment>
                  );
                })}

                {/* Add Next Level Band Button at the bottom */}
                <div className="flex items-center gap-3 pl-44 pt-2">
                  <button
                    type="button"
                    onClick={handleAddNextLevel}
                    className="px-4 py-2 rounded-xl border border-dashed border-[#A47C43]/70 hover:border-[#A47C43] bg-white/70 dark:bg-[#1a120d]/70 hover:bg-[#A47C43]/15 text-xs font-bold text-[#A47C43] flex items-center gap-2 cursor-pointer transition-all shadow-xs"
                    title="Add a new Level band directly below"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Level {Math.max(...levelNumbers, 0) + 1} Band</span>
                  </button>
                </div>
              </div>
            ) : (
              /* VIEW B: GATHER INFO CARDS */
              <div className="space-y-4 w-full max-w-6xl mx-auto pb-28">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-stone-200/80 dark:border-[#382518]">
                  <div className="text-xs text-stone-500 dark:text-[#a69079] font-medium font-serif">
                    {activeChart.nodes.length} info entries across {totalLevels} levels
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {activeChart.nodes
                    .filter((n) => infoLevelFilter === 'all' || n.level === infoLevelFilter)
                    .filter((n) => {
                      if (!searchQuery.trim()) return true;
                      const q = searchQuery.toLowerCase();
                      return (
                        n.title.toLowerCase().includes(q) ||
                        n.subtitle.toLowerCase().includes(q) ||
                        n.description.toLowerCase().includes(q) ||
                        (n.phraseTag || '').toLowerCase().includes(q) ||
                        n.pearls.some((p) => p.toLowerCase().includes(q))
                      );
                    })
                    .map((node, idx) => {
                      const resolved = getResolvedNodeStyle(activeChart, node, idx, isDarkThemeMode);
                      return (
                        <div
                          key={node.id}
                          className="p-5 rounded-2xl border shadow-xs space-y-3 relative overflow-hidden"
                          style={{
                            backgroundColor: resolved.cardBg,
                            borderColor: resolved.cardBorder,
                            borderLeftColor: resolved.accentBar,
                            borderLeftWidth: '4px',
                          }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div
                                className="w-9 h-9 rounded-full font-bold flex items-center justify-center text-sm border shrink-0 shadow-2xs"
                                style={{
                                  backgroundColor: resolved.badgeBg,
                                  color: resolved.badgeText,
                                  borderColor: resolved.accentBar,
                                }}
                              >
                                {node.photoUrl || node.title.charAt(0)}
                              </div>
                              <div className="min-w-0">
                                <h4
                                  className="font-bold text-sm truncate"
                                  style={{ color: resolved.textPrimary }}
                                >
                                  {node.title}
                                </h4>
                                <p
                                  className="text-[10px] font-mono truncate"
                                  style={{ color: resolved.textSecondary }}
                                >
                                  L{node.level} · {node.phraseTag || 'Step'} · {node.subtitle}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedNodeId(node.id);
                                  setActiveViewMode('tree');
                                }}
                                className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                                title="View node in flowchart tree"
                              >
                                <GitBranch className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => showBanner(`Gathered all info for ${node.title}`)}
                                className="px-2.5 py-1 rounded-xl bg-white/80 dark:bg-black/35 hover:bg-white dark:hover:bg-black/50 text-stone-800 dark:text-stone-100 font-semibold text-xs flex items-center gap-1 border border-stone-300/60 dark:border-white/15 transition-colors cursor-pointer"
                              >
                                <Sparkles className="w-3 h-3 text-[#A47C43]" />
                                <span>Gather Info</span>
                              </button>
                            </div>
                          </div>

                          <p className="text-xs leading-relaxed" style={{ color: resolved.textSecondary }}>
                            {node.description}
                          </p>

                          <div className="space-y-1.5 pt-2 border-t border-black/10 dark:border-white/10">
                            {node.pearls.map((pearl, pIdx) => (
                              <div
                                key={pIdx}
                                className="flex items-start gap-2 text-xs"
                                style={{ color: resolved.textPrimary }}
                              >
                                <span
                                  className="w-4 h-4 rounded-full font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5"
                                  style={{ backgroundColor: resolved.badgeBg, color: resolved.badgeText }}
                                >
                                  {pIdx + 1}
                                </span>
                                <p className="leading-relaxed">{pearl}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </div>
        </main>

        {/* ======================================================================= */}
        {/* BOTTOM DRAWERS (Charts Bottom-Left & Inspector Bottom-Right)            */}
        {/* ======================================================================= */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 px-3 sm:px-5 z-30 flex items-end justify-end">
          {/* RIGHT CHATBOX DRAWER: INSPECTOR */}
          <div data-tour="flowchart-inspector" className="pointer-events-auto flex flex-col items-end">
            {inspectorDrawerOpen ? (
              <div className="fc-drawer-slide-up w-[320px] sm:w-[395px] max-h-[75vh] rounded-t-2xl border border-b-0 border-stone-300 dark:border-[#3d291b] bg-[#fcfbf8] dark:bg-[#140e0a] shadow-2xl flex flex-col overflow-hidden">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setInspectorDrawerOpen(false)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setInspectorDrawerOpen(false)}
                  className="px-4 py-2.5 border-b border-stone-200/80 dark:border-[#352317] bg-[#eee9de] dark:bg-[#1e1510] flex items-center justify-between gap-2 shrink-0 cursor-pointer select-none hover:bg-[#e5dfd2] dark:hover:bg-[#261a13]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Sliders className="w-3.5 h-3.5 text-[#8f5f2c] dark:text-[#d4a373] shrink-0" />
                    <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-stone-800 dark:text-[#efe4d4]">
                      Inspector
                    </span>
                    {activeNode && (
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-md border truncate max-w-[140px] border-stone-400/50">
                        L{activeNode.level} · {activeNode.title}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setInspectorDrawerOpen(false);
                    }}
                    className="p-1 rounded-md text-stone-500 dark:text-[#a69079] hover:text-stone-900 dark:hover:text-[#efe4d4] cursor-pointer shrink-0"
                    aria-label="Minimize Inspector"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {activeNode ? (
                  <div className="flex-1 flex flex-col overflow-y-auto p-3.5 space-y-4 custom-scrollbar text-xs">
                    {/* Box Format: Heading, Subheading, Phrase Tag */}
                    <div className="space-y-2.5 border-b border-stone-200/80 dark:border-[#352317] pb-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div
                          onClick={() => setPhotoPickerOpen(true)}
                          className="w-11 h-11 rounded-2xl text-lg font-bold flex items-center justify-center shrink-0 cursor-pointer hover:ring-2 hover:ring-[#A47C43] border border-stone-300 dark:border-[#4b3322] bg-stone-100 dark:bg-[#211711]"
                          title="Click to change icon / photo"
                        >
                          {activeNode.photoUrl || activeNode.title.charAt(0)}
                        </div>
                        <div className="flex-1 space-y-1.5">
                          <div>
                            <label className="block text-[9.5px] font-mono uppercase text-stone-400">
                              Heading
                            </label>
                            <input
                              type="text"
                              value={activeNode.title}
                              onChange={(e) => handleUpdateNodeText('title', e.target.value)}
                              className="w-full font-bold text-sm text-stone-900 dark:text-[#efe4d4] bg-white dark:bg-[#1a120d] border border-stone-200 dark:border-[#382518] rounded-lg px-2.5 py-1 outline-none focus:border-amber-500"
                            />
                          </div>
                          <div>
                            <label className="block text-[9.5px] font-mono uppercase text-stone-400">
                              Subheading
                            </label>
                            <input
                              type="text"
                              value={activeNode.subtitle}
                              onChange={(e) => handleUpdateNodeText('subtitle', e.target.value)}
                              className="w-full text-xs text-stone-700 dark:text-[#d8c7b0] bg-white dark:bg-[#1a120d] border border-stone-200 dark:border-[#382518] rounded-lg px-2.5 py-1 outline-none focus:border-amber-500"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className="text-[10.5px] font-mono font-bold px-2 py-0.5 rounded-full border border-stone-300 dark:border-[#4b3322]">
                            L{activeNode.level} · Col {(activeNode.columnIndex ?? 0) + 1}
                            {(activeNode.rowIndex ?? 0) > 0 ? ` · Step ${(activeNode.rowIndex ?? 0) + 1}` : ''}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteNode(activeNode.id)}
                            className="p-1 rounded text-stone-400 hover:text-red-500 cursor-pointer"
                            title="Delete Box"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* 4 Action Buttons: Box Colours, Add Icon, Attach Doc, Change Shape (no Node Colour section title) */}
                    <div className="p-3 rounded-2xl bg-stone-100/70 dark:bg-[#1a120d] border border-stone-200 dark:border-[#382518] space-y-2.5">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setShapePickerOpen(false);
                            setActiveColorPopover(
                              activeColorPopover?.kind === 'node-inspector'
                                ? null
                                : { kind: 'node-inspector', level: 0 }
                            );
                          }}
                          className="p-2 rounded-xl bg-white dark:bg-[#231912] border border-stone-300 dark:border-[#382518] hover:border-amber-400 text-stone-700 dark:text-[#efe4d4] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                            style={{ backgroundColor: activeNode.colorOverride ? activeNode.color : '#a47c43' }}
                          />
                          <span>Box Colours</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPhotoPickerOpen(true)}
                          className="p-2 rounded-xl bg-white dark:bg-[#231912] border border-stone-300 dark:border-[#382518] hover:border-amber-400 text-stone-700 dark:text-[#efe4d4] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <ImageIcon className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          <span>Add Icon</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setDocUploadOpen(true)}
                          className="p-2 rounded-xl bg-white dark:bg-[#231912] border border-stone-300 dark:border-[#382518] hover:border-amber-400 text-stone-700 dark:text-[#efe4d4] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Paperclip className="w-3.5 h-3.5 text-[#8f5f2c] dark:text-amber-400 shrink-0" />
                          <span>Attach Doc</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setActiveColorPopover(null);
                            setShapePickerOpen((prev) => !prev);
                          }}
                          className="p-2 rounded-xl bg-white dark:bg-[#231912] border border-stone-300 dark:border-[#382518] hover:border-amber-400 text-stone-700 dark:text-[#efe4d4] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <LayoutGrid className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span>Change Shape</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setShapePickerOpen(false);
                          setActiveColorPopover(
                            activeColorPopover?.kind === 'node-text-inspector'
                              ? null
                              : { kind: 'node-text-inspector', level: 0 }
                          );
                        }}
                        className="w-full p-2 rounded-xl bg-white dark:bg-[#231912] border border-stone-300 dark:border-[#382518] hover:border-amber-400 text-stone-700 dark:text-[#efe4d4] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer mt-2"
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                          style={{ backgroundColor: activeNode.textColorOverride ? activeNode.textColor : '#1c1917' }}
                        />
                        <span>Select Box Text Colour</span>
                      </button>

                      {activeColorPopover?.kind === 'node-inspector' && (
                        <div className="p-3 rounded-xl bg-white dark:bg-[#110c09] border border-stone-300 dark:border-[#4b3322] shadow-xl space-y-2">
                          <div className="flex items-center justify-between text-[10px] font-mono text-stone-500">
                            <span>Select Box Colour</span>
                            {activeNode.colorOverride && (
                              <button
                                type="button"
                                onClick={handleClearNodeColorOverride}
                                className="text-[#8f5f2c] dark:text-[#d4a373] hover:underline cursor-pointer"
                              >
                                Reset
                              </button>
                            )}
                          </div>
                          <RoundColorColumnsPicker
                            columns={UNIFIED_COLOR_COLUMNS}
                            selectedColor={activeNode.colorOverride ? activeNode.color : undefined}
                            onSelectColor={(col) => {
                              handleUpdateNodeColor(col);
                              setActiveColorPopover(null);
                            }}
                            showStandardRow
                            swatchSizeClass="w-4 h-4"
                          />
                        </div>
                      )}

                      {activeColorPopover?.kind === 'node-text-inspector' && (
                        <div className="p-3 rounded-xl bg-white dark:bg-[#110c09] border border-stone-300 dark:border-[#4b3322] shadow-xl space-y-2">
                          <div className="flex items-center justify-between text-[10px] font-mono text-stone-500">
                            <span>Select Box Text Colour</span>
                            {activeNode.textColorOverride && (
                              <button
                                type="button"
                                onClick={handleClearNodeTextColorOverride}
                                className="text-[#8f5f2c] dark:text-[#d4a373] hover:underline cursor-pointer"
                              >
                                Reset
                              </button>
                            )}
                          </div>
                          <RoundColorColumnsPicker
                            columns={UNIFIED_COLOR_COLUMNS}
                            selectedColor={activeNode.textColorOverride ? activeNode.textColor : undefined}
                            onSelectColor={(col) => {
                              handleUpdateNodeTextColor(col);
                              setActiveColorPopover(null);
                            }}
                            showStandardRow
                            swatchSizeClass="w-4 h-4"
                          />
                        </div>
                      )}

                      {shapePickerOpen && (
                        <div className="p-2.5 rounded-xl bg-white dark:bg-[#110c09] border border-stone-300 dark:border-[#4b3322] shadow-xl space-y-2">
                          <div className="flex items-center justify-between text-[10px] font-mono text-stone-500">
                            <span>Select Box Shape</span>
                            <button
                              type="button"
                              onClick={() => setShapePickerOpen(false)}
                              className="text-stone-400 hover:text-stone-700 dark:hover:text-white cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            {SHAPE_OPTIONS.map((opt) => {
                              const isSelectedShape = (activeNode.shape || 'rounded') === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => {
                                    handleUpdateNodeShape(opt.id);
                                    setShapePickerOpen(false);
                                  }}
                                  className={`px-2.5 py-1.5 rounded-lg border text-left transition-all cursor-pointer ${
                                    isSelectedShape
                                      ? 'border-amber-500 bg-amber-500/15 text-stone-900 dark:text-amber-200 font-bold'
                                      : 'border-stone-200 dark:border-[#352317] bg-stone-50 dark:bg-[#1c130e] text-stone-700 dark:text-stone-300 hover:border-amber-400'
                                  }`}
                                >
                                  <div className="text-[11px] font-semibold truncate">{opt.label}</div>
                                  <div className="text-[9.5px] opacity-70 truncate">{opt.desc}</div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {activeNode.documents && activeNode.documents.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          <span className="text-[10px] font-mono font-bold uppercase text-stone-400">
                            Attachments ({activeNode.documents.length}):
                          </span>
                          {activeNode.documents.map((doc) => (
                            <div
                              key={doc.id}
                              className="p-2 rounded-xl bg-white dark:bg-[#231912] border border-stone-200 dark:border-[#382518] flex items-center justify-between text-xs"
                            >
                              <span className="truncate font-medium">{doc.name}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveDocument(doc.id)}
                                className="text-stone-400 hover:text-red-500 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Body & Details Section Only */}
                    <div className="space-y-3.5">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-stone-500 dark:text-[#a69079]">
                          <span className="w-4 h-4 rounded-full bg-stone-200 dark:bg-[#2a1d14] text-center leading-4 text-[10px]">
                            1
                          </span>
                          <span>BODY / DETAILS</span>
                        </div>
                        <textarea
                          rows={4}
                          value={activeNode.description}
                          onChange={(e) => handleUpdateNodeText('description', e.target.value)}
                          className="w-full p-2.5 rounded-xl bg-white dark:bg-[#1a120d] border border-stone-200 dark:border-[#382518] text-xs text-stone-800 dark:text-[#efe4d4] outline-none focus:border-amber-500 resize-none leading-relaxed"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 text-center text-xs text-stone-400">
                    Select a box in the tree to inspect or edit details.
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setInspectorDrawerOpen(true)}
                className="px-3.5 py-2 rounded-t-2xl border border-b-0 border-stone-300 dark:border-[#3d291b] bg-[#eee9de] dark:bg-[#1e1510] hover:bg-[#e5dfd2] dark:hover:bg-[#281c14] text-stone-800 dark:text-[#efe4d4] shadow-xl flex items-center gap-2 text-xs font-semibold cursor-pointer"
              >
                <Sliders className="w-3.5 h-3.5 text-[#8f5f2c] dark:text-[#d4a373]" />
                <span className="font-mono uppercase tracking-wider text-[11px] font-bold">Inspector</span>
                {activeNode && (
                  <span className="hidden sm:inline-block text-[10px] font-mono px-1.5 py-0.2 rounded-md border truncate max-w-[125px] border-stone-400/50">
                    L{activeNode.level} · {activeNode.title}
                  </span>
                )}
                <ChevronUp className="w-3.5 h-3.5 opacity-70 ml-1" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. ICON / PHOTO PICKER MODAL                                              */}
      {/* ========================================================================= */}
      {photoPickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-[#fcfbf8] dark:bg-[#18110c] border border-stone-300 dark:border-[#382518] rounded-3xl max-w-md w-full p-6 text-stone-900 dark:text-[#efe4d4] shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-[#352317] pb-3">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-amber-500" />
                <h3 className="font-serif font-bold text-lg">Box Icon &amp; Avatar</h3>
              </div>
              <button
                type="button"
                onClick={() => setPhotoPickerOpen(false)}
                className="text-stone-400 hover:text-stone-700 dark:hover:text-[#efe4d4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {AVATAR_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => handleAddPhoto(p.icon)}
                  className="p-3 rounded-xl bg-white dark:bg-[#231912] border border-stone-200 dark:border-[#382518] hover:border-amber-500 text-2xl flex items-center justify-center cursor-pointer"
                  title={p.label}
                >
                  {p.icon}
                </button>
              ))}
            </div>

            <div className="flex gap-2 text-xs pt-2 border-t border-stone-200 dark:border-[#352317]">
              <input
                type="text"
                placeholder="Paste emoji or image URL..."
                value={newPhotoInput}
                onChange={(e) => setNewPhotoInput(e.target.value)}
                className="flex-1 bg-white dark:bg-[#110c09] border border-stone-300 dark:border-[#382518] rounded-xl px-3 py-2 text-xs outline-none"
              />
              <button
                type="button"
                onClick={() => newPhotoInput && handleAddPhoto(newPhotoInput)}
                className="themed-accent-btn px-4 py-2 rounded-xl bg-[#A47C43] text-white font-semibold text-xs cursor-pointer"
              >
                Apply
              </button>
            </div>

            {activeNode?.photoUrl && (
              <div className="pt-2 flex justify-between items-center text-xs text-stone-500">
                <span>Current: {activeNode.photoUrl}</span>
                <button type="button" onClick={handleRemovePhoto} className="text-red-500 hover:underline cursor-pointer">
                  Remove
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. DOCUMENT ATTACH MODAL                                                  */}
      {/* ========================================================================= */}
      {docUploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-[#fcfbf8] dark:bg-[#18110c] border border-stone-300 dark:border-[#382518] rounded-3xl max-w-md w-full p-6 text-stone-900 dark:text-[#efe4d4] shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-[#352317] pb-3">
              <div className="flex items-center gap-2">
                <Paperclip className="w-4 h-4 text-[#8f5f2c] dark:text-amber-400" />
                <h3 className="font-serif font-bold text-lg">Attach Document</h3>
              </div>
              <button type="button" onClick={() => setDocUploadOpen(false)} className="text-stone-400 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAttachDocument} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold mb-1">Document Title:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Reference_Summary.pdf"
                  value={newDocForm.name}
                  onChange={(e) => setNewDocForm({ ...newDocForm, name: e.target.value })}
                  className="w-full bg-white dark:bg-[#110c09] border border-stone-300 dark:border-[#382518] rounded-xl px-3.5 py-2 text-xs outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDocUploadOpen(false)}
                  className="px-4 py-2 rounded-xl bg-stone-200 dark:bg-[#231912] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="themed-accent-btn px-4 py-2 rounded-xl bg-[#A47C43] text-white font-semibold cursor-pointer"
                >
                  Attach
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. NEW CHART CREATION MODAL                                               */}
      {/* ========================================================================= */}
      {newChartModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4">
          <div className="bg-[#fcfbf8] dark:bg-[#18110c] border border-stone-300 dark:border-[#382518] rounded-3xl max-w-md w-full p-6 text-stone-900 dark:text-[#efe4d4] shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-[#352317] pb-3">
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-500" />
                <h3 className="font-serif font-bold text-lg">Create New Flowchart</h3>
              </div>
              <button type="button" onClick={() => setNewChartModalOpen(false)} className="text-stone-400 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newChartForm.title.trim()) return;
                const newChart: StudioFlowchart = {
                  id: `chart-${Date.now()}`,
                  title: newChartForm.title.trim(),
                  subtitle: newChartForm.subtitle.trim() || 'Interactive multi-level flowchart',
                  category: newChartForm.category.trim() || 'General',
                  nodesCount: 1,
                  levelsCount: 1,
                  infoCount: 1,
                  lastUpdated: 'Just now',
                  levelColors: {},
                  columnColors: {},
                  childrenHeading: 'Connected Next Steps',
                  notesHeading: 'Key Notes & Criteria',
                  nodes: [
                    {
                      id: `node-${Date.now()}-root`,
                      level: 1,
                      columnIndex: 0,
                      phraseTag: 'Start / Trigger',
                      title: newChartForm.title.trim(),
                      subtitle: 'Primary entry point',
                      description: 'Add your main concept, starting trigger, or overview here.',
                      pearls: ['Double-click to edit notes or click corners to add boxes.'],
                      shape: 'card',
                      size: 'normal',
                      badge: 'L1',
                    },
                  ],
                };
                const updated = [...charts, newChart];
                saveCharts(updated);
                setActiveChartId(newChart.id);
                setSelectedNodeId(newChart.nodes[0].id);
                setNewChartModalOpen(false);
                setNewChartForm({ title: '', category: '', subtitle: '' });
              }}
              className="space-y-3.5 text-xs"
            >
              <div>
                <label className="block font-semibold mb-1">Flowchart Title:</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Research Pipeline / System Architecture"
                  value={newChartForm.title}
                  onChange={(e) => setNewChartForm({ ...newChartForm, title: e.target.value })}
                  className="w-full bg-white dark:bg-[#110c09] border border-stone-300 dark:border-[#382518] rounded-xl px-3.5 py-2 text-xs outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Subject / Domain:</label>
                <input
                  type="text"
                  placeholder="e.g. Biology, Physics, History, Software..."
                  value={newChartForm.category}
                  onChange={(e) => setNewChartForm({ ...newChartForm, category: e.target.value })}
                  className="w-full bg-white dark:bg-[#110c09] border border-stone-300 dark:border-[#382518] rounded-xl px-3.5 py-2 text-xs outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Subheading:</label>
                <input
                  type="text"
                  placeholder="Short description of this flowchart"
                  value={newChartForm.subtitle}
                  onChange={(e) => setNewChartForm({ ...newChartForm, subtitle: e.target.value })}
                  className="w-full bg-white dark:bg-[#110c09] border border-stone-300 dark:border-[#382518] rounded-xl px-3.5 py-2 text-xs outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-stone-200 dark:border-[#352317]">
                <button
                  type="button"
                  onClick={() => setNewChartModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-stone-200 dark:bg-[#231912] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="themed-accent-btn px-4 py-2 rounded-xl bg-[#A47C43] hover:bg-[#8e6834] text-white font-semibold cursor-pointer"
                >
                  Create Flowchart
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// =============================================================================
// SUB-COMPONENT: FLOWCHART NODE BOX (Heading, Subheading, Body + Corner Adders)
// =============================================================================
const NodeBox: React.FC<{
  node: StudioFlowNode;
  colIdx: number;
  isFirstNode?: boolean;
  styleTokens: ResolvedNodeStyle;
  isSelected: boolean;
  onSelect: () => void;
  onAddSideways: () => void;
  onAddBelow: () => void;
  onDelete?: () => void;
  addBoxCount: number;
  searchQuery?: string;
}> = ({
  node,
  colIdx,
  isFirstNode = false,
  styleTokens,
  isSelected,
  onSelect,
  onAddSideways,
  onAddBelow,
  onDelete,
  addBoxCount,
  searchQuery = '',
}) => {
  const shape = node.shape || 'rounded';

  const isSearchMatch = searchQuery.trim()
    ? node.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      node.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      node.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (node.phraseTag || '').toLowerCase().includes(searchQuery.toLowerCase())
    : false;

  const isDimmedBySearch = searchQuery.trim() && !isSearchMatch;

  let shapeClass = 'rounded-2xl';
  if (shape === 'pill') shapeClass = 'rounded-full px-6';
  else if (shape === 'rectangle') shapeClass = 'rounded-none';
  else if (shape === 'diamond') shapeClass = 'rounded-lg border-2';
  else if (shape === 'hexagon') shapeClass = 'rounded-xl';

  return (
    <div
      data-tour={isFirstNode ? 'flowchart-first-node' : undefined}
      className="relative group pb-4 pr-4"
    >
      <div
        onClick={onSelect}
        className={`w-[245px] p-3.5 border transition-all duration-150 cursor-pointer shadow-sm relative ${shapeClass} ${
          isSearchMatch
            ? 'ring-4 ring-amber-400 shadow-xl scale-[1.03] z-20'
            : isSelected
            ? 'ring-2 ring-amber-500 shadow-md'
            : isDimmedBySearch
            ? 'opacity-35'
            : 'hover:shadow-md'
        }`}
        style={{
          backgroundColor: styleTokens.cardBg,
          borderColor: isSelected ? styleTokens.accentBar : styleTokens.cardBorder,
          borderTopColor: styleTokens.accentBar,
          borderTopWidth: shape === 'card' ? '4px' : '2px',
        }}
      >
        {/* Top-Right Hover Delete Cross */}
        {onDelete && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            title="Delete this box"
            aria-label={`Delete ${node.title}`}
            className="raw-icon-btn absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all hover:scale-110 z-30 cursor-pointer"
          >
            <X className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        )}
        {/* Top Row: Phrase Tag + Avatar */}
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span
            className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold truncate"
            style={{ backgroundColor: styleTokens.badgeBg, color: styleTokens.badgeText }}
          >
            {node.phraseTag || `Level ${node.level}`}
          </span>
          <div
            className="w-6 h-6 rounded-full border text-[11px] font-bold flex items-center justify-center shrink-0"
            style={{
              backgroundColor: styleTokens.badgeBg,
              color: styleTokens.badgeText,
              borderColor: styleTokens.accentBar,
            }}
          >
            {node.photoUrl || node.title.charAt(0)}
          </div>
        </div>

        {/* Heading & Subheading */}
        <div className="mb-1.5">
          <div
            className="font-bold text-sm leading-snug truncate"
            style={{ color: styleTokens.textPrimary }}
          >
            {node.title}
          </div>
          <div
            className="text-[11px] font-medium truncate"
            style={{ color: styleTokens.textSecondary }}
          >
            {node.subtitle}
          </div>
        </div>

        {/* Body */}
        <p
          className="text-[11px] line-clamp-3 leading-relaxed mb-2"
          style={{ color: styleTokens.textSecondary }}
        >
          {node.description}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between text-[9.5px] font-mono border-t border-black/10 dark:border-white/10 pt-1.5 opacity-80">
          <span style={{ color: styleTokens.textSecondary }}>L{node.level}</span>
          {node.documents && node.documents.length > 0 && (
            <span className="flex items-center gap-1 font-semibold" style={{ color: styleTokens.textPrimary }}>
              <Paperclip className="w-2.5 h-2.5" />
              <span>{node.documents.length}</span>
            </span>
          )}
        </div>
      </div>

      {/* Right-Edge Corner Control: Add box Sideways (same level) */}
      <button
        type="button"
        data-tour={isFirstNode ? 'flowchart-right-plus' : undefined}
        onClick={(e) => {
          e.stopPropagation();
          onAddSideways();
        }}
        title={`Add box sideways on Level ${node.level}`}
        className="themed-accent-btn absolute right-0 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#A47C43]/85 hover:bg-[#A47C43] text-white shadow-md flex items-center justify-center cursor-pointer transition-transform hover:scale-110 z-20 opacity-85 hover:opacity-100"
        aria-label="Add box sideways"
      >
        <Plus className="w-3 h-3" />
      </button>

      {/* Bottom Corner Control: Add box Below (same level & column) */}
      <button
        type="button"
        data-tour={isFirstNode ? 'flowchart-bottom-plus' : undefined}
        onClick={(e) => {
          e.stopPropagation();
          onAddBelow();
        }}
        title={`Add box below in same Level ${node.level} (Col ${(node.columnIndex ?? colIdx) + 1})`}
        className="themed-accent-btn absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-[#A47C43]/85 hover:bg-[#A47C43] text-white shadow-md flex items-center justify-center cursor-pointer transition-transform hover:scale-110 z-20 opacity-85 hover:opacity-100"
        aria-label="Add box below in same level"
      >
        <Plus className="w-3 h-3" />
      </button>
    </div>
  );
};
