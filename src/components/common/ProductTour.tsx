import React, { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { HelpCircle, ChevronLeft, ChevronRight, X, Sparkles, Check } from 'lucide-react';

export type TourSectionId =
  | 'cockpit'
  | 'create_note'
  | 'flowchart'
  | 'shelf'
  | 'library'
  | 'mnemonics'
  | 'goals';

export interface TourStepConfig {
  id: string;
  title: string;
  description: string;
  selector: string;
  fallbackSelectors?: string[];
  preferredPlacement?: 'top' | 'bottom' | 'left' | 'right';
}

export interface TourSectionConfig {
  id: TourSectionId;
  sectionLabel: string;
  storageKey: string;
  steps: TourStepConfig[];
}

export const TOUR_STORAGE_KEYS: Record<TourSectionId, string> = {
  cockpit: 'achiev_tour_cockpit_done',
  create_note: 'achiev_tour_create_note_done',
  flowchart: 'achiev_tour_flowchart_done',
  shelf: 'achiev_tour_shelf_done',
  library: 'achiev_tour_library_done',
  mnemonics: 'achiev_tour_mnemonics_done',
  goals: 'achiev_tour_goals_done',
};

export const TOUR_CONFIGS: Record<TourSectionId, TourSectionConfig> = {
  create_note: {
    id: 'create_note',
    sectionLabel: 'Create Note',
    storageKey: TOUR_STORAGE_KEYS.create_note,
    steps: [
      {
        id: 'rich-note-editor',
        title: 'Rich Note Editor',
        description:
          'Use the formatting bar, custom fonts, headings, and structured ruled or plain paper area to craft high-yield clinical notes.',
        selector: '[data-tour="create-note-editor"]',
        fallbackSelectors: ['.an-note-ribbon', '.an-sheet'],
        preferredPlacement: 'bottom',
      },
      {
        id: 'study-callouts-toggles',
        title: 'Study Callouts & Toggles',
        description:
          'Insert high-yield callout boxes, clinical pearls, collapsible toggles, tables, and medical or science equations from templates and More tools.',
        selector: '[data-tour="create-note-callouts"]',
        fallbackSelectors: ['.an-ribbon-pin-right', '.an-note-ribbon'],
        preferredPlacement: 'bottom',
      },
      {
        id: 'pen-studio-canvas',
        title: 'Pen Studio (Canvas)',
        description:
          'Open the drawing canvas and switch between fountain, ballpoint, gel, brush, highlighter, and pencil modes with custom colors, width slider, and undo/redo.',
        selector: '[data-tour="create-note-pen-studio"]',
        fallbackSelectors: ['.an-note-ribbon'],
        preferredPlacement: 'bottom',
      },
      {
        id: 'side-by-side-pdf',
        title: 'Side-by-Side PDF Workspace',
        description:
          'Switch to Split view or click Side Book Window to open a textbook PDF right beside your note for seamless split-screen studying.',
        selector: '[data-tour="create-note-pdf-workspace"]',
        fallbackSelectors: ['.an-top'],
        preferredPlacement: 'bottom',
      },
      {
        id: 'pdf-clipping-extraction',
        title: 'PDF Clipping & Extraction',
        description:
          'Select text or images, capture vector screenshots, or use pen-boundary area clipping from your open PDF directly onto your note sheet.',
        selector: '[data-tour="create-note-pdf-clipping"]',
        fallbackSelectors: ['[data-tour="create-note-pdf-workspace"]', '.an-top'],
        preferredPlacement: 'bottom',
      },
      {
        id: 'audio-voice-notes',
        title: 'Audio & Voice Notes',
        description:
          'Attach external audio files or record live microphone voice notes directly inside your note (exclusive to Chief Fellow Master).',
        selector: '[data-tour="create-note-voice-audio"]',
        fallbackSelectors: ['.an-note-ribbon'],
        preferredPlacement: 'bottom',
      },
      {
        id: 'flashcards-page-linking',
        title: 'Flashcards & Page Linking',
        description:
          'Turn key study points into Q/A flashcards and link related pages together with instant thumbnail previews.',
        selector: '[data-tour="create-note-flashcards-linking"]',
        fallbackSelectors: ['.an-sheet-quick-tools', '.an-sheet'],
        preferredPlacement: 'bottom',
      },
      {
        id: 'save-tags-organize',
        title: 'Save, Tags & Organize',
        description:
          'Name your note, attach categorized study resources, and save everything cleanly to your Library and 3D Shelf.',
        selector: '[data-tour="create-note-save-organize"]',
        fallbackSelectors: ['.an-title-wrap', '.an-top'],
        preferredPlacement: 'bottom',
      },
    ],
  },

  flowchart: {
    id: 'flowchart',
    sectionLabel: 'Flowchart Builder',
    storageKey: TOUR_STORAGE_KEYS.flowchart,
    steps: [
      {
        id: 'levels-structure',
        title: 'Levels & Structure',
        description:
          'Organize clinical algorithms and study pathways across horizontal levels (LEVEL 1, LEVEL 2, LEVEL 3, and beyond).',
        selector: '[data-tour="flowchart-levels"]',
        fallbackSelectors: ['main'],
        preferredPlacement: 'right',
      },
      {
        id: 'add-sibling-column',
        title: 'Add Sibling Column (Right +)',
        description:
          'Click the right-side + button on any box to branch out and add a parallel sibling column within the same Level.',
        selector: '[data-tour="flowchart-right-plus"]',
        fallbackSelectors: ['[data-tour="flowchart-first-node"]'],
        preferredPlacement: 'right',
      },
      {
        id: 'stack-vertically',
        title: 'Stack Vertically (Bottom +)',
        description:
          'Click the bottom + button on a box to stack a connected step directly below within the exact same Level and column.',
        selector: '[data-tour="flowchart-bottom-plus"]',
        fallbackSelectors: ['[data-tour="flowchart-first-node"]'],
        preferredPlacement: 'bottom',
      },
      {
        id: 'inspector-panel',
        title: 'Inspector Panel',
        description:
          'Use the Inspector panel to edit any box’s title, step type (Start/Trigger, Process Step, Condition/Criteria, Sub-routine), shape, and body criteria.',
        selector: '[data-tour="flowchart-inspector"]',
        preferredPlacement: 'top',
      },
      {
        id: 'level-colors-view-modes',
        title: 'Level Colors & View Modes',
        description:
          'Customize per-level and canvas colors, switch between Tree and Info views or background patterns, and create a + New Flowchart anytime.',
        selector: '[data-tour="flowchart-view-modes"]',
        preferredPlacement: 'bottom',
      },
    ],
  },

  cockpit: {
    id: 'cockpit',
    sectionLabel: 'Main Dashboard (Cockpit)',
    storageKey: TOUR_STORAGE_KEYS.cockpit,
    steps: [
      {
        id: 'study-trackers',
        title: 'Study Trackers',
        description:
          'Track your daily Study Hours, MCQs solved, and custom study habits in real time to build exam consistency.',
        selector: '[data-tour="cockpit-trackers"]',
        preferredPlacement: 'bottom',
      },
      {
        id: 'eye-rest-focus-timers',
        title: 'Eye Rest & Focus Timers',
        description:
          'Run the Daily Focus Pomodoro timer alongside the 20-20-20 ocular rest timer in the top ribbon to protect your eyes during long study blocks.',
        selector: '[data-tour="cockpit-timers"]',
        preferredPlacement: 'bottom',
      },
      {
        id: 'tasks-reminders',
        title: 'Tasks & Reminders',
        description:
          'Manage daily study tasks across All, Pending, and Completed filters alongside pinned sticky reminders.',
        selector: '[data-tour="cockpit-tasks-reminders"]',
        preferredPlacement: 'top',
      },
      {
        id: 'medical-news-feed',
        title: 'Medical News Feed',
        description:
          'Toggle the collapsible Medical News section below Favourites for country-specific exam counselling and global medical research updates.',
        selector: '[data-tour="cockpit-medical-news"]',
        preferredPlacement: 'top',
      },
    ],
  },

  shelf: {
    id: 'shelf',
    sectionLabel: 'Shelf (3D Almirah)',
    storageKey: TOUR_STORAGE_KEYS.shelf,
    steps: [
      {
        id: 'pick-open-books',
        title: 'Pick & Open Books',
        description:
          'Click any book inside your wooden and glass 3D almirah to open and read it in the distraction-free Read Studio.',
        selector: '[data-tour="shelf-pick-book"]',
        fallbackSelectors: ['.sh-almirah-wrap'],
        preferredPlacement: 'bottom',
      },
      {
        id: 'save-new-books',
        title: 'Save New Books',
        description:
          'Click Upload Document on any shelf rack to add new textbooks, PDFs, or notebooks directly onto your almirah.',
        selector: '[data-tour="shelf-save-book"]',
        fallbackSelectors: ['.sh-almirah-wrap'],
        preferredPlacement: 'left',
      },
      {
        id: 'shift-between-racks',
        title: 'Shift Between Racks',
        description:
          'Use the rack arrows or pick-and-drop books to shift volumes between upper and lower compartments by priority or subject.',
        selector: '[data-tour="shelf-shift-racks"]',
        fallbackSelectors: ['.sh-almirah-wrap'],
        preferredPlacement: 'bottom',
      },
      {
        id: 'change-book-color',
        title: 'Change Book Color',
        description:
          'Click the palette badge on any book cover to customize its leather spine tone, cover colors, and subject icon.',
        selector: '[data-tour="shelf-book-color"]',
        fallbackSelectors: ['[data-tour="shelf-pick-book"]'],
        preferredPlacement: 'top',
      },
      {
        id: 'edit-book-text',
        title: 'Edit Book Text',
        description:
          'Customize the monogram, title text, and font displayed on the book spine/cover or click any rack header to rename the compartment.',
        selector: '[data-tour="shelf-book-text"]',
        fallbackSelectors: ['[data-tour="shelf-pick-book"]'],
        preferredPlacement: 'bottom',
      },
    ],
  },

  library: {
    id: 'library',
    sectionLabel: 'Library',
    storageKey: TOUR_STORAGE_KEYS.library,
    steps: [
      {
        id: 'browse-filter',
        title: 'Browse & Filter',
        description:
          'Search and filter all your saved notes, textbook PDFs, and study materials by category or recency.',
        selector: '[data-tour="library-browse-filter"]',
        preferredPlacement: 'bottom',
      },
      {
        id: 'quick-preview-open',
        title: 'Quick Preview & Open',
        description:
          'Select any saved item to inspect its details or open it directly inside Create Note or the PDF Workspace.',
        selector: '[data-tour="library-preview-open"]',
        preferredPlacement: 'top',
      },
      {
        id: 'organize-manage',
        title: 'Organize & Manage',
        description:
          'Organize files into custom subject folders, shelve items onto your 3D Almirah, or move old drafts to Trash.',
        selector: '[data-tour="library-organize-manage"]',
        preferredPlacement: 'right',
      },
    ],
  },

  mnemonics: {
    id: 'mnemonics',
    sectionLabel: 'Mnemonics',
    storageKey: TOUR_STORAGE_KEYS.mnemonics,
    steps: [
      {
        id: 'create-mnemonic',
        title: 'Create Mnemonic',
        description:
          'Add custom memory hooks, acronyms, and high-yield recall tricks—or generate clinical mnemonics with Gemini.',
        selector: '[data-tour="mnemonics-create"]',
        preferredPlacement: 'bottom',
      },
      {
        id: 'tag-by-subject',
        title: 'Tag by Subject',
        description:
          'Organize and filter your mnemonics by Pharmacology, Anatomy, Pathology, or custom clinical subject folders.',
        selector: '[data-tour="mnemonics-subject-tags"]',
        preferredPlacement: 'bottom',
      },
      {
        id: 'quick-review',
        title: 'Quick Review',
        description:
          'Search, filter, and rapidly revise your saved mnemonics and letter-by-letter breakdowns right before exams.',
        selector: '[data-tour="mnemonics-quick-review"]',
        preferredPlacement: 'top',
      },
    ],
  },

  goals: {
    id: 'goals',
    sectionLabel: 'Goals',
    storageKey: TOUR_STORAGE_KEYS.goals,
    steps: [
      {
        id: 'set-study-goals',
        title: 'Set Study Goals',
        description:
          'Configure your daily Focus Hours target and daily MCQ target using quick presets or custom exam milestones.',
        selector: '[data-tour="goals-set-targets"]',
        preferredPlacement: 'top',
      },
      {
        id: 'track-progress',
        title: 'Track Progress',
        description:
          'Monitor your 14-day focus hours chart, goal-hit streak, and daily consistency against your target line.',
        selector: '[data-tour="goals-track-progress"]',
        preferredPlacement: 'bottom',
      },
      {
        id: 'review-adjust',
        title: 'Review & Adjust',
        description:
          'Check completed focus sessions and review your daily timer log history to fine-tune your study pace.',
        selector: '[data-tour="goals-review-adjust"]',
        preferredPlacement: 'top',
      },
    ],
  },
};

export function triggerSectionTour(sectionId: TourSectionId) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent('achiev_start_tour', {
      detail: { sectionId },
    })
  );
}

/**
 * Automatically launches the section's interactive tour the first time a user visits that section.
 */
export function useAutoSectionTour(sectionId: TourSectionId, enabled: boolean = true) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;
    const storageKey = TOUR_STORAGE_KEYS[sectionId];
    try {
      if (localStorage.getItem(storageKey) === 'true') {
        return;
      }
    } catch {
      return;
    }

    const timer = window.setTimeout(() => {
      try {
        if (localStorage.getItem(storageKey) !== 'true') {
          triggerSectionTour(sectionId);
        }
      } catch {}
    }, 520);

    return () => window.clearTimeout(timer);
  }, [sectionId, enabled]);
}

export interface TourTriggerButtonProps {
  sectionId: TourSectionId;
  label?: string;
  compact?: boolean;
  className?: string;
  style?: React.CSSProperties;
  title?: string;
}

export const TourTriggerButton: React.FC<TourTriggerButtonProps> = ({
  sectionId,
  label = 'Tour',
  compact = false,
  className = '',
  style,
  title,
}) => {
  const sectionName = TOUR_CONFIGS[sectionId]?.sectionLabel || 'Section';
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        triggerSectionTour(sectionId);
      }}
      title={title || `Replay ${sectionName} Interactive Tour`}
      aria-label={title || `Replay ${sectionName} Interactive Tour`}
      style={style}
      className={`inline-flex items-center gap-1.5 rounded-full border border-[#A47C43]/45 bg-[#A47C43]/12 hover:bg-[#A47C43]/22 text-[#7a5626] dark:text-[#e8cfa6] font-semibold transition-all cursor-pointer shadow-2xs active:scale-95 shrink-0 ${
        compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${className}`}
    >
      <HelpCircle className="w-3.5 h-3.5 text-[#A47C43] dark:text-[#d4a359] shrink-0" />
      <span>{label}</span>
    </button>
  );
};

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

function findTargetElement(step: TourStepConfig): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  const candidates = [step.selector, ...(step.fallbackSelectors || [])];
  for (const sel of candidates) {
    if (!sel) continue;
    const els = Array.from(document.querySelectorAll(sel)) as HTMLElement[];
    for (const el of els) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 4 && rect.height > 4) {
        return el;
      }
    }
  }
  return null;
}

function scrollElementIntoContainerView(el: HTMLElement) {
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight;
  const vw = window.innerWidth;
  const isOutVertical = rect.top < 64 || rect.bottom > vh - 64;
  const isOutHorizontal = rect.left < 16 || rect.right > vw - 16;

  if (isOutVertical || isOutHorizontal) {
    try {
      el.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
        inline: 'center',
      });
    } catch {
      el.scrollIntoView();
    }
    // Keep outer app shell clamped at (0, 0)
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }
}

export const ProductTourOverlay: React.FC = () => {
  const [activeSectionId, setActiveSectionId] = useState<TourSectionId | null>(null);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [targetRect, setTargetRect] = useState<SpotlightRect | null>(null);
  const [viewport, setViewport] = useState<{ w: number; h: number }>({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  });
  const cardRef = useRef<HTMLDivElement | null>(null);

  const activeConfig = activeSectionId ? TOUR_CONFIGS[activeSectionId] : null;
  const activeStep = activeConfig ? activeConfig.steps[stepIndex] : null;

  const markSectionDone = useCallback((secId: TourSectionId) => {
    try {
      localStorage.setItem(TOUR_STORAGE_KEYS[secId], 'true');
    } catch {}
  }, []);

  const closeTour = useCallback(() => {
    if (activeSectionId) {
      markSectionDone(activeSectionId);
      window.dispatchEvent(
        new CustomEvent('achiev_tour_closed', { detail: { sectionId: activeSectionId } })
      );
    }
    setActiveSectionId(null);
    setStepIndex(0);
    setTargetRect(null);
  }, [activeSectionId, markSectionDone]);

  // Listen for global tour trigger events
  useEffect(() => {
    const handleStartTour = (e: Event) => {
      const custom = e as CustomEvent<{ sectionId?: TourSectionId }>;
      const secId = custom.detail?.sectionId;
      if (!secId || !TOUR_CONFIGS[secId]) return;
      setActiveSectionId(secId);
      setStepIndex(0);
    };

    window.addEventListener('achiev_start_tour', handleStartTour);
    return () => window.removeEventListener('achiev_start_tour', handleStartTour);
  }, []);

  // Notify sections when a tour step becomes active so they can prepare drawers/doors
  useEffect(() => {
    if (!activeSectionId || !activeStep) return;
    window.dispatchEvent(
      new CustomEvent('achiev_tour_step_change', {
        detail: {
          sectionId: activeSectionId,
          stepIndex,
          stepId: activeStep.id,
        },
      })
    );
  }, [activeSectionId, stepIndex, activeStep]);

  // Measure and track the target element's bounding rect
  useEffect(() => {
    if (!activeConfig || !activeStep) {
      setTargetRect(null);
      return;
    }

    let rafId: number | null = null;
    let initialScrolled = false;

    const updateMeasurement = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
      const el = findTargetElement(activeStep);
      if (!el) {
        setTargetRect(null);
        return;
      }
      if (!initialScrolled) {
        initialScrolled = true;
        scrollElementIntoContainerView(el);
      }
      const r = el.getBoundingClientRect();
      // Clamp spotlight box to sensible bounds if element is huge
      const pad = 6;
      const top = Math.max(8, r.top - pad);
      const left = Math.max(8, r.left - pad);
      const right = Math.min(window.innerWidth - 8, r.right + pad);
      const bottom = Math.min(window.innerHeight - 8, r.bottom + pad);
      const width = Math.max(24, right - left);
      const height = Math.max(24, bottom - top);

      setTargetRect((prev) => {
        if (
          prev &&
          Math.abs(prev.top - top) < 1 &&
          Math.abs(prev.left - left) < 1 &&
          Math.abs(prev.width - width) < 1 &&
          Math.abs(prev.height - height) < 1
        ) {
          return prev;
        }
        return { top, left, width, height };
      });
    };

    // Give any step-triggered drawer/door animation 80ms to start + continuous tracking
    const timer = window.setTimeout(updateMeasurement, 60);
    const interval = window.setInterval(updateMeasurement, 180);

    const onResizeOrScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateMeasurement);
    };

    window.addEventListener('resize', onResizeOrScroll);
    window.addEventListener('scroll', onResizeOrScroll, true);

    return () => {
      window.clearTimeout(timer);
      window.clearInterval(interval);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResizeOrScroll);
      window.removeEventListener('scroll', onResizeOrScroll, true);
    };
  }, [activeConfig, activeStep, stepIndex]);

  // Keyboard navigation: Esc, ArrowRight, ArrowLeft
  useEffect(() => {
    if (!activeConfig) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeTour();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (stepIndex < activeConfig.steps.length - 1) {
          setStepIndex((i) => i + 1);
        } else {
          closeTour();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (stepIndex > 0) {
          setStepIndex((i) => i - 1);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [activeConfig, stepIndex, closeTour]);

  if (!activeConfig || !activeStep || typeof document === 'undefined') {
    return null;
  }

  const totalSteps = activeConfig.steps.length;
  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === totalSteps - 1;

  // Compute smart floating card position near targetRect
  const computeCardStyle = (): React.CSSProperties => {
    const cardW = Math.min(350, viewport.w - 24);
    const cardH = 215;
    const gap = 14;

    if (!targetRect || viewport.w < 540) {
      // On narrow mobile screens or when target is off-screen, dock cleanly so target stays visible
      if (targetRect && viewport.w < 540) {
        const targetCenterY = targetRect.top + targetRect.height / 2;
        const placeAtTop = targetCenterY > viewport.h * 0.52;
        return {
          position: 'fixed',
          width: `${cardW}px`,
          left: `${Math.round((viewport.w - cardW) / 2)}px`,
          top: placeAtTop ? '16px' : undefined,
          bottom: placeAtTop ? undefined : '16px',
        };
      }
      return {
        position: 'fixed',
        width: `${cardW}px`,
        left: `${Math.round((viewport.w - cardW) / 2)}px`,
        top: `${Math.max(24, Math.round((viewport.h - cardH) / 2))}px`,
      };
    }

    const spaceBottom = viewport.h - (targetRect.top + targetRect.height);
    const spaceTop = targetRect.top;
    const spaceRight = viewport.w - (targetRect.left + targetRect.width);
    const spaceLeft = targetRect.left;

    const pref = activeStep.preferredPlacement || 'bottom';
    let chosen: 'top' | 'bottom' | 'left' | 'right' = pref;

    const fits = (dir: 'top' | 'bottom' | 'left' | 'right') => {
      if (dir === 'bottom') return spaceBottom >= cardH + gap;
      if (dir === 'top') return spaceTop >= cardH + gap;
      if (dir === 'right') return spaceRight >= cardW + gap;
      return spaceLeft >= cardW + gap;
    };

    if (!fits(chosen)) {
      const order: Array<'bottom' | 'top' | 'right' | 'left'> = ['bottom', 'top', 'right', 'left'];
      const found = order.find((d) => fits(d));
      if (found) {
        chosen = found;
      } else {
        chosen = spaceBottom >= spaceTop ? 'bottom' : 'top';
      }
    }

    let left = targetRect.left + targetRect.width / 2 - cardW / 2;
    let top = targetRect.top + targetRect.height + gap;

    if (chosen === 'top') {
      top = targetRect.top - cardH - gap;
    } else if (chosen === 'right') {
      left = targetRect.left + targetRect.width + gap;
      top = targetRect.top + Math.min(20, targetRect.height / 4);
    } else if (chosen === 'left') {
      left = targetRect.left - cardW - gap;
      top = targetRect.top + Math.min(20, targetRect.height / 4);
    }

    // Clamp inside viewport
    left = Math.max(12, Math.min(viewport.w - cardW - 12, Math.round(left)));
    top = Math.max(12, Math.min(viewport.h - cardH - 12, Math.round(top)));

    return {
      position: 'fixed',
      width: `${cardW}px`,
      left: `${left}px`,
      top: `${top}px`,
    };
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] select-none"
      role="dialog"
      aria-modal="true"
      aria-label={`${activeConfig.sectionLabel} Interactive Tour`}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
    >
      {/* Dimmed Backdrop with Spotlight SVG Cutout (rgba(0, 0, 0, 0.55)) */}
      <svg
        className="fixed inset-0 w-full h-full pointer-events-auto"
        onClick={closeTour}
        style={{ width: '100vw', height: '100vh' }}
      >
        <defs>
          <mask id="achiev-tour-spotlight-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {targetRect && (
              <rect
                x={targetRect.left}
                y={targetRect.top}
                width={targetRect.width}
                height={targetRect.height}
                rx={14}
                ry={14}
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(0, 0, 0, 0.55)"
          mask="url(#achiev-tour-spotlight-mask)"
        />
      </svg>

      {/* Active Spotlight Glow Frame around Target Element (pointer-events-none so user can see/inspect clearly) */}
      {targetRect && (
        <div
          className="fixed pointer-events-none transition-all duration-200 ease-out"
          style={{
            top: `${targetRect.top}px`,
            left: `${targetRect.left}px`,
            width: `${targetRect.width}px`,
            height: `${targetRect.height}px`,
            borderRadius: '14px',
            border: '2px solid #A47C43',
            boxShadow:
              '0 0 0 4px rgba(164, 124, 67, 0.28), 0 0 28px rgba(164, 124, 67, 0.45), inset 0 0 0 1px rgba(255, 248, 231, 0.35)',
          }}
        />
      )}

      {/* Floating Glassmorphic Quiet-Luxury Study Popover Card */}
      <div
        ref={cardRef}
        style={computeCardStyle()}
        onClick={(e) => e.stopPropagation()}
        className="z-[100000] rounded-2xl border border-[#d6c7b0] dark:border-[#4b3322] bg-[#fcfaf5]/95 dark:bg-[#17100b]/95 backdrop-blur-xl shadow-2xl p-4 text-[#1c140e] dark:text-[#f5eadb] transition-all duration-200"
      >
        {/* Top Row: Section Eyebrow + Step Counter + Close Button */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-mono font-bold bg-[#A47C43]/18 text-[#8f5f2c] dark:text-[#e8cfa6] border border-[#A47C43]/35">
              <Sparkles className="w-2.5 h-2.5 text-[#A47C43] shrink-0" />
              <span>
                Step {stepIndex + 1} of {totalSteps}
              </span>
            </span>
            <span className="text-[10.5px] font-mono uppercase tracking-wider text-stone-500 dark:text-[#bfa992] truncate">
              {activeConfig.sectionLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={closeTour}
            title="Close tour (Esc)"
            aria-label="Close tour"
            className="p-1 rounded-lg text-stone-400 hover:text-stone-700 dark:text-[#a69079] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Title & 1-2 Line Explanation */}
        <div className="space-y-1.5 mb-3.5">
          <h4 className="font-serif font-bold text-sm sm:text-[15px] text-[#1c140e] dark:text-[#fdf6e7] leading-snug">
            {activeStep.title}
          </h4>
          <p className="text-xs text-[#57493d] dark:text-[#d5c3ae] leading-relaxed">
            {activeStep.description}
          </p>
        </div>

        {/* Step Progress Dots */}
        <div className="flex items-center gap-1 mb-3">
          {activeConfig.steps.map((st, idx) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStepIndex(idx)}
              aria-label={`Go to step ${idx + 1}: ${st.title}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === stepIndex
                  ? 'w-5 bg-[#A47C43]'
                  : idx < stepIndex
                  ? 'w-2 bg-[#A47C43]/55'
                  : 'w-2 bg-stone-300 dark:bg-[#382518]'
              }`}
            />
          ))}
        </div>

        {/* Footer Action Controls: Skip Tour, Back, Next / Finish */}
        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#e5dccb] dark:border-[#322217]">
          <button
            type="button"
            onClick={closeTour}
            className="px-2 py-1 rounded-lg text-[11px] font-semibold text-stone-500 hover:text-stone-800 dark:text-[#a69079] dark:hover:text-[#f5eadb] transition-colors cursor-pointer"
          >
            Skip Tour
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={isFirstStep}
              onClick={() => !isFirstStep && setStepIndex((i) => i - 1)}
              className="px-2.5 py-1.5 rounded-xl border border-[#d6c7b0] dark:border-[#3d291b] bg-white/80 dark:bg-[#231811] hover:bg-stone-100 dark:hover:bg-[#2d1f16] text-xs font-semibold text-[#2b2118] dark:text-[#efe4d4] flex items-center gap-1 disabled:opacity-35 disabled:pointer-events-none transition-all cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (isLastStep) {
                  closeTour();
                } else {
                  setStepIndex((i) => i + 1);
                }
              }}
              className="px-3.5 py-1.5 rounded-xl bg-[#A47C43] hover:bg-[#8e6834] text-white text-xs font-bold flex items-center gap-1 shadow-sm transition-all cursor-pointer active:scale-95"
            >
              {isLastStep ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Finish</span>
                </>
              ) : (
                <>
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
