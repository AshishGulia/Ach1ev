import React, { useState, useRef, useEffect, useCallback } from 'react';
import './atelierNote.css';
import {
  Feather,
  PenLine,
  Calendar,
  Brain,
  Users,
  Coffee,
  Trash2,
  Menu,
  Square,
  Columns2,
  Columns3,
  Cloud,
  Paperclip,
  Sparkles,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Search,
  Link2,
  Maximize2,
  Minimize2,
  Undo2,
  Redo2,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Highlighter,
  List,
  ListOrdered,
  ListChecks,
  Lightbulb,
  Link as LinkIcon,
  Play,
  Pause,
  CirclePlay,
  Image as ImageIcon,
  MoreHorizontal,
  X,
  Globe,
  FileText,
  Music,
  RotateCcw,
  RotateCw,
  Clock,
  Plus,
  Download,
  Printer,
  Copy,
  RemoveFormatting,
  TriangleAlert,
  Layers,
  EyeOff,
  Star,
  CalendarClock,
  Sigma,
  Heading1,
  Heading2,
  Heading3,
  Quote,
  ChevronsDownUp,
  Minus,
  Check,
  Tag,
  BookOpen,
  Folder,
  Folders,
  ExternalLink,
  Loader2,
  Scissors,
  Clipboard,
  Move,
  Mic,
  MicOff,
  Type,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  IndentIncrease,
  IndentDecrease,
  Subscript,
  Superscript,
  PenTool,
  UploadCloud,
  Lock,
  Unlock,
  SlidersHorizontal,
  LayoutTemplate,
  GripVertical,
  Camera,
  Eraser,
  SquarePen,
  Crown,
  Crop,
} from 'lucide-react';
import { Notebook, DesignId, MedicalBook } from '../../types';
import { AUTO_NOTE_TEMPLATES, AutoNoteTemplate } from '../../data/noteTemplates';
import {
  createDefaultSampleNotebook,
  createAllDefaultSampleNotebooks,
  createSampleNotebookById,
} from '../../data/defaultSampleNote';
import { getPlanLimits, openSubscriptionUpgradeModal, type PlanLimits } from '../../utils/subscriptionLimits';
import { getDrivePreviewUrl } from '../../services/googleDriveService';
import { SmartDocumentFrame } from '../common/SmartDocumentFrame';
import { useAuth } from '../../contexts/AuthContext';
import {
  RoundColorColumnsPicker,
  UNIFIED_COLOR_COLUMNS,
  UNIFIED_HIGHLIGHT_COLUMNS,
} from '../common/RoundColorColumnsPicker';
import { saveFileToAch1evDeviceFolder } from '../../utils/deviceStorage';
import { CloudDriveSaveModal, CloudDriveTargetFile } from '../common/CloudDriveSaveModal';
import {
  PenStudioToolbar,
  PenStrokeSvgDefs,
  PenStrokeSvgRenderer,
  PenModeId,
  PenStudioStroke,
  PEN_MODES,
  PENCIL_FIXED_COLOR,
} from '../PenStudio';
import {
  PdfWorkspace,
  PdfWorkspaceClipPayload,
  PdfWorkspaceTextPayload,
} from '../PdfWorkspace';
import { useAutoSectionTour, TourTriggerButton } from '../common/ProductTour';
import {
  getUploadedDocuments,
  UploadedDocumentRecord,
} from '../../services/uploadedFilesStore';

export interface AtelierCreateNoteProps {
  notebook?: Notebook;
  onUpdateNotebook?: (updated: Notebook) => void;
  onDeleteNotebook?: (notebookId: string) => void;
  activePageIndex?: number;
  books?: MedicalBook[];
  onBack?: () => void;
  activeDesign?: DesignId;
}

interface SideNotePageItem {
  id: string;
  title: string;
  contentHtml: string;
}

interface DocumentItem {
  id: string;
  type: 'book' | 'web' | 'pdf' | 'image';
  title: string;
  short: string;
  tag?: string;
  url?: string;
  pages?: string[];
  sourceNotebookId?: string;
  notePagesList?: SideNotePageItem[];
}

interface AttachedResource {
  id: string;
  type: 'youtube' | 'web' | 'doc' | 'image' | 'audio';
  title: string;
  meta: string;
  vid?: string;
  url?: string;
  docId?: string;
}

interface VideoWindowState {
  id: string;
  title: string;
  vid: string;
  left: number;
  top: number;
  width: number;
  height: number;
  zIndex: number;
  isPlaying: boolean;
  currentTime: number;
  initialStartTime?: number;
  playbackRate: number;
  isMinimized: boolean;
  isMaximized: boolean;
  preMaxStyle?: { left: number; top: number; width: number; height: number };
}

export interface OpenDocPane {
  id: string;
  docId: string;
  tag: string;
  tagColorClass?: string;
  zoom: number;
  searchOpen: boolean;
  searchQuery: string;
  searchHits: string;
  isMinimized: boolean;
  isClosed: boolean;
  pageIndex: number;
}

const INITIAL_DOCS: DocumentItem[] = [];

const mapBookToDocItem = (b: MedicalBook): DocumentItem => {
  const driveOrPdfUrl = b.driveFileId
    ? getDrivePreviewUrl(b.driveFileId)
    : b.pdfFileUrl
    ? getDrivePreviewUrl(b.pdfFileUrl) || b.pdfFileUrl
    : undefined;
  if (driveOrPdfUrl) {
    return {
      id: b.id,
      type: 'pdf',
      title: b.title,
      short: b.title,
      tag: b.subject || 'PDF',
      url: driveOrPdfUrl,
    };
  }
  return {
    id: b.id,
    type: 'book',
    title: b.title,
    short: b.title,
    tag: b.subject || 'Book',
    pages: (b.pages || []).map(
      (p) =>
        `<div class="run"><span>${b.title} · ${p.keyTopic || b.subject}</span><span>Page ${p.pageNumber}</span></div><h2>${p.title}</h2>${p.contentHtml || ''}`
    ),
  };
};

/**
 * Uncontrolled contentEditable block for floating text boxes so React never resets
 * DOM text nodes or snaps the Backspace caret back to character index 0.
 */
const FloatingBoxEditable: React.FC<{
  text: string;
  locked: boolean;
  onChangeText: (next: string) => void;
}> = ({ text, locked, onChangeText }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (document.activeElement !== el && el.textContent !== text) {
      el.textContent = text;
    }
  }, [text]);

  return (
    <div
      ref={ref}
      contentEditable={!locked}
      suppressContentEditableWarning
      onInput={(e) => onChangeText(e.currentTarget.textContent || '')}
      onBlur={(e) => onChangeText(e.currentTarget.textContent || '')}
      className="outline-none text-xs sm:text-sm leading-relaxed w-full h-full cursor-text"
    />
  );
};

const PageContentEditor: React.FC<{
  initialHtml: string;
  fontSizePx: number;
  onUpdate: (html: string) => void;
  editorRefCallback: (el: HTMLDivElement | null) => void;
  onClick: (e: React.MouseEvent) => void;
  onMouseMove: (e: React.MouseEvent) => void;
  onPointerDown: (e: React.PointerEvent) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onKeyUp: () => void;
  onBlur: () => void;
}> = ({
  initialHtml,
  fontSizePx,
  onUpdate,
  editorRefCallback,
  onClick,
  onMouseMove,
  onPointerDown,
  onKeyDown,
  onKeyUp,
  onBlur,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && document.activeElement !== el && el.innerHTML !== initialHtml) {
      el.innerHTML = initialHtml;
    }
  }, [initialHtml]);

  return (
    <div
      className="an-ed"
      contentEditable
      suppressContentEditableWarning
      spellCheck
      ref={(el) => {
        ref.current = el;
        editorRefCallback(el);
      }}
      onInput={(e) => onUpdate(e.currentTarget.innerHTML)}
      onClick={onClick}
      onMouseMove={onMouseMove}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onBlur={onBlur}
      style={{ fontSize: `${fontSizePx}px` }}
    />
  );
};

const INITIAL_RESOURCES: AttachedResource[] = [];

const CUSTOMIZABLE_RIBBON_TOOLS: Array<{
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
}> = [
  { id: 'paper-style', label: 'Paper Style', icon: FileText, title: 'Ruled / Plain / Grid / Dot' },
  { id: 'table', label: 'Table', icon: Columns3, title: 'Insert 3x3 table' },
  { id: 'pearl', label: 'Pearl', icon: Lightbulb, title: 'Clinical pearl callout' },
  { id: 'warn', label: 'Caution', icon: TriangleAlert, title: 'Caution callout' },
  { id: 'mnemonic', label: 'Mnemonic', icon: Brain, title: 'Mnemonic block' },
  { id: 'flash', label: 'Flashcard', icon: Layers, title: 'Flashcard Q / A' },
  { id: 'hy', label: 'High-Yield', icon: Star, title: 'High-Yield badge' },
  { id: 'superscript', label: 'x² Superscript', icon: Superscript, title: 'Superscript' },
  { id: 'subscript', label: 'x₂ Subscript', icon: Subscript, title: 'Subscript' },
  { id: 'indent', label: 'Indent +/-', icon: IndentIncrease, title: 'Indent controls' },
  { id: 'equation', label: 'Equation', icon: Sigma, title: 'Equation block' },
  { id: 'code', label: 'Code', icon: FileText, title: 'Code / formula block' },
  { id: 'youtube', label: 'YouTube', icon: CirclePlay, title: 'Attach YouTube video' },
  { id: 'image', label: 'Image', icon: ImageIcon, title: 'Insert image' },
  { id: 'clear', label: 'Clear Format', icon: RemoveFormatting, title: 'Clear formatting' },
  { id: 'copy', label: 'Copy', icon: Copy, title: 'Copy note plain text' },
  { id: 'md', label: 'Export MD', icon: Download, title: 'Export Markdown (.md)' },
  { id: 'print', label: 'Print', icon: Printer, title: 'Print / Save PDF' },
];

const TOOL_GROUPS: Array<{
  category: string;
  items: Array<{ id: string; icon: React.ComponentType<{ className?: string }>; label: string; kbd?: string }>;
}> = [
  {
    category: 'Headings & Format',
    items: [
      { id: 'h1', icon: Heading1, label: 'Title (H1)' },
      { id: 'h2', icon: Heading2, label: 'Heading (H2)' },
      { id: 'h3', icon: Heading3, label: 'Subheading (H3)' },
      { id: 'quote', icon: Quote, label: 'Quote' },
      { id: 'superscript', icon: Superscript, label: 'Superscript (x²)' },
      { id: 'subscript', icon: Subscript, label: 'Subscript (x₂)' },
      { id: 'clear', icon: RemoveFormatting, label: 'Clear formatting' },
    ],
  },
  {
    category: 'Study Blocks',
    items: [
      { id: 'table', icon: Columns3, label: 'Table (3×3)' },
      { id: 'pearl', icon: Lightbulb, label: 'Pearl callout' },
      { id: 'warn', icon: TriangleAlert, label: 'Caution callout' },
      { id: 'mnemonic', icon: Brain, label: 'Mnemonic block' },
      { id: 'flash', icon: Layers, label: 'Flashcard Q / A' },
      { id: 'hy', icon: Star, label: 'High-Yield badge' },
      { id: 'equation', icon: Sigma, label: 'Equation block' },
      { id: 'code', icon: FileText, label: 'Code / formula block' },
    ],
  },
  {
    category: 'Clipboard',
    items: [
      { id: 'copy', icon: Copy, label: 'Copy plain text' },
    ],
  },
];

const NOTE_FONT_OPTIONS: Array<{
  id: string;
  key: string;
  short: string;
  label: string;
  category: 'Handwriting' | 'Casual' | 'Official';
  family: string;
  isHandwriting?: boolean;
}> = [
  // Handwriting (9)
  { id: 'font-annie-use-your-telescope', key: 'annie-use-your-telescope', short: 'Annie Use Your Telescope', label: 'Annie Use Your Telescope', category: 'Handwriting', family: "'Annie Use Your Telescope', cursive", isHandwriting: true },
  { id: 'font-caveat-brush', key: 'caveat-brush', short: 'Caveat Brush', label: 'Caveat Brush', category: 'Handwriting', family: "'Caveat Brush', cursive", isHandwriting: true },
  { id: 'font-comic-neue', key: 'comic-neue', short: 'Comic Neue', label: 'Comic Neue', category: 'Handwriting', family: "'Comic Neue', cursive", isHandwriting: true },
  { id: 'font-delius', key: 'delius', short: 'Delius', label: 'Delius', category: 'Handwriting', family: "'Delius', cursive", isHandwriting: true },
  { id: 'font-indie-flower', key: 'indie-flower', short: 'Indie Flower', label: 'Indie Flower', category: 'Handwriting', family: "'Indie Flower', cursive", isHandwriting: true },
  { id: 'font-lobster-two', key: 'lobster-two', short: 'Lobster Two', label: 'Lobster Two', category: 'Handwriting', family: "'Lobster Two', cursive", isHandwriting: true },
  { id: 'font-dancing-script', key: 'dancing-script', short: 'Dancing Script', label: 'Dancing Script', category: 'Handwriting', family: "'Dancing Script', cursive", isHandwriting: true },
  { id: 'font-patrick-hand', key: 'patrick-hand', short: 'Patrick Hand', label: 'Patrick Hand', category: 'Handwriting', family: "'Patrick Hand', cursive", isHandwriting: true },
  { id: 'font-jojoba', key: 'jojoba', short: 'Jojoba', label: 'Jojoba', category: 'Handwriting', family: "'Jojoba', 'Patrick Hand', cursive", isHandwriting: true },

  // Casual (9)
  { id: 'font-urbanist', key: 'urbanist', short: 'Urbanist', label: 'Urbanist', category: 'Casual', family: "'Urbanist', sans-serif" },
  { id: 'font-calibri', key: 'calibri', short: 'Calibri', label: 'Calibri', category: 'Casual', family: "Calibri, 'Urbanist', sans-serif" },
  { id: 'font-alata', key: 'alata', short: 'Alata', label: 'Alata', category: 'Casual', family: "'Alata', sans-serif" },
  { id: 'font-bahnschrift', key: 'bahnschrift', short: 'Bahnschrift', label: 'Bahnschrift', category: 'Casual', family: "'Bahnschrift', 'Afacad', sans-serif" },
  { id: 'font-century-gothic', key: 'century-gothic', short: 'Century Gothic', label: 'Century Gothic', category: 'Casual', family: "'Century Gothic', CenturyGothic, AppleGothic, 'Urbanist', sans-serif" },
  { id: 'font-zen-maru-gothic', key: 'zen-maru-gothic', short: 'Zen Maru Gothic', label: 'Zen Maru Gothic', category: 'Casual', family: "'Zen Maru Gothic', sans-serif" },
  { id: 'font-afacad', key: 'afacad', short: 'Afacad', label: 'Afacad', category: 'Casual', family: "'Afacad', sans-serif" },
  { id: 'font-arsenal', key: 'arsenal', short: 'Arsenal', label: 'Arsenal', category: 'Casual', family: "'Arsenal', sans-serif" },
  { id: 'font-cascadia-mono', key: 'cascadia-mono', short: 'Cascadia Mono', label: 'Cascadia Mono', category: 'Casual', family: "'Cascadia Mono', monospace" },

  // Official (10)
  { id: 'font-times-new-roman', key: 'times-new-roman', short: 'Times New Roman', label: 'Times New Roman', category: 'Official', family: "'Times New Roman', Times, serif" },
  { id: 'font-amiri-quran', key: 'amiri-quran', short: 'Amiri Quran', label: 'Amiri Quran', category: 'Official', family: "'Amiri Quran', serif" },
  { id: 'font-abhaya-libre', key: 'abhaya-libre', short: 'Abhaya Libre', label: 'Abhaya Libre', category: 'Official', family: "'Abhaya Libre', serif" },
  { id: 'font-antic', key: 'antic', short: 'Antic', label: 'Antic', category: 'Official', family: "'Antic', sans-serif" },
  { id: 'font-didone', key: 'didone', short: 'Didone', label: 'Didone', category: 'Official', family: "'Didone', 'Antic Didone', 'Bodoni Moda', 'Didot', serif" },
  { id: 'font-bellefair', key: 'bellefair', short: 'Bellefair', label: 'Bellefair', category: 'Official', family: "'Bellefair', serif" },
  { id: 'font-bodoni-moda', key: 'bodoni-moda', short: 'Bodoni Moda', label: 'Bodoni Moda', category: 'Official', family: "'Bodoni Moda', 'Bodoni MT', serif" },
  { id: 'font-bona-nova', key: 'bona-nova', short: 'Bona Nova', label: 'Bona Nova', category: 'Official', family: "'Bona Nova', serif" },
  { id: 'font-caudex', key: 'caudex', short: 'Caudex', label: 'Caudex', category: 'Official', family: "'Caudex', serif" },
  { id: 'font-domine', key: 'domine', short: 'Domine', label: 'Domine', category: 'Official', family: "'Domine', serif" },
];

const normalizeNoteFontKey = (raw: string): string => {
  if (!raw || raw === 'baskerville') return 'urbanist';
  if (raw === 'sans' || raw === 'helvetica' || raw === 'inter' || raw === 'roboto' || raw === 'open-sans' || raw === 'lato' || raw === 'montserrat' || raw === 'source-sans-3' || raw === 'arial' || raw === 'futura') {
    return 'urbanist';
  }
  if (raw === 'serif' || raw === 'merriweather' || raw === 'georgia' || raw === 'garamond' || raw === 'playfair' || raw === 'palatino' || raw === 'lora' || raw === 'cinzel') {
    return 'domine';
  }
  if (raw === 'bodoni') return 'bodoni-moda';
  if (raw === 'hand' || raw === 'caveat' || raw === 'pacifico' || raw === 'architects-daughter' || raw === 'brush-script' || raw === 'marker-felt' || raw === 'chalkduster' || raw === 'alex-brush' || raw === 'great-vibes' || raw === 'satisfy') {
    return 'caveat-brush';
  }
  const matched = NOTE_FONT_OPTIONS.some((f) => f.key === raw);
  return matched ? raw : 'urbanist';
};

const formatTodayDate = () =>
  new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

const formatTime = (s: number) => {
  s = Math.max(0, Math.floor(s));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const x = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`;
};

interface TableStylePreset {
  id: string;
  name: string;
  swatch: string;
  headerBg: string;
  headerText: string;
  stripeBg: string;
  cellBg: string;
  cellText: string;
  borderColor: string;
}

const MS_WORD_TABLE_STYLES: TableStylePreset[] = [
  {
    id: 'caramel',
    name: 'Caramel Brass',
    swatch: '#A47C43',
    headerBg: '#A47C43',
    headerText: '#FFFFFF',
    stripeBg: 'rgba(164, 124, 67, 0.12)',
    cellBg: 'transparent',
    cellText: 'inherit',
    borderColor: '#C9B18A',
  },
  {
    id: 'espresso',
    name: 'Espresso Wood',
    swatch: '#4A2B18',
    headerBg: '#4A2B18',
    headerText: '#FFF8EC',
    stripeBg: 'rgba(92, 53, 28, 0.10)',
    cellBg: 'transparent',
    cellText: 'inherit',
    borderColor: '#8D6E57',
  },
  {
    id: 'navy',
    name: 'Clinical Navy',
    swatch: '#1E3A5F',
    headerBg: '#1E3A5F',
    headerText: '#FFFFFF',
    stripeBg: 'rgba(30, 58, 95, 0.09)',
    cellBg: 'transparent',
    cellText: 'inherit',
    borderColor: '#93B0D1',
  },
  {
    id: 'sage',
    name: 'Forest Sage',
    swatch: '#355346',
    headerBg: '#355346',
    headerText: '#FFFFFF',
    stripeBg: 'rgba(53, 83, 70, 0.10)',
    cellBg: 'transparent',
    cellText: 'inherit',
    borderColor: '#8FAEA0',
  },
  {
    id: 'burgundy',
    name: 'Burgundy Rose',
    swatch: '#6E232A',
    headerBg: '#6E232A',
    headerText: '#FFF5F5',
    stripeBg: 'rgba(110, 35, 42, 0.09)',
    cellBg: 'transparent',
    cellText: 'inherit',
    borderColor: '#C99AA0',
  },
  {
    id: 'minimal',
    name: 'Clean Minimal',
    swatch: '#94A3B8',
    headerBg: 'rgba(148, 163, 184, 0.18)',
    headerText: 'inherit',
    stripeBg: 'rgba(148, 163, 184, 0.06)',
    cellBg: 'transparent',
    cellText: 'inherit',
    borderColor: '#CBD5E1',
  },
];

const LIGHT_MODE_RIBBON_BG: Record<string, string> = {
  '1': '#f8f4eb',
  '2': 'rgba(253, 241, 244, 0.94)',
  '3': 'rgba(249, 238, 237, 0.94)',
  '4': 'rgba(240, 243, 247, 0.94)',
  '5': 'rgba(222, 239, 211, 0.94)',
};

type NoteSurroundMode = 'dashboard' | 'ribbon' | 'light-ribbon';

export const AtelierCreateNote: React.FC<AtelierCreateNoteProps> = ({
  notebook,
  onUpdateNotebook,
  onDeleteNotebook,
  activePageIndex = 0,
  books = [],
  onBack,
  activeDesign = '1',
}) => {
  const { user, googleUser, phoneUser, exitGuestToLogin } = useAuth();
  const resolvedAuthEmail = user?.email || googleUser?.email || null;
  const [activePlanLimits, setActivePlanLimits] = useState<PlanLimits>(() =>
    getPlanLimits(undefined, resolvedAuthEmail)
  );
  const [showVoiceUpgradeBanner, setShowVoiceUpgradeBanner] = useState<boolean>(false);

  useEffect(() => {
    const syncPlanLimits = () => {
      const next = getPlanLimits(undefined, resolvedAuthEmail);
      setActivePlanLimits(next);
      if (next.canRecordVoiceNotes) {
        setShowVoiceUpgradeBanner(false);
      }
    };
    syncPlanLimits();
    window.addEventListener('achiev_tier_updated', syncPlanLimits);
    window.addEventListener('achiev_owner_friends_updated', syncPlanLimits);
    window.addEventListener('storage', syncPlanLimits);
    return () => {
      window.removeEventListener('achiev_tier_updated', syncPlanLimits);
      window.removeEventListener('achiev_owner_friends_updated', syncPlanLimits);
      window.removeEventListener('storage', syncPlanLimits);
    };
  }, [resolvedAuthEmail]);

  const openChiefFellowVoiceUpgrade = useCallback(() => {
    openSubscriptionUpgradeModal({
      title: 'Upgrade to Chief Fellow Master to record voice notes',
      message:
        'Live microphone voice-note recording with compact storage inside Create Note is exclusive to Chief Fellow Master (₹300/mo). Audio file attachments (Attach → Audio) remain available on all plans.',
      requiredPlanId: 'master-ultimate',
      featureKey: 'voice-notes',
    });
  }, []);

  const [noteSurroundMode, setNoteSurroundMode] = useState<NoteSurroundMode>(() => {
    try {
      if (localStorage.getItem('achiev_note_theme_cycle_v1')) {
        localStorage.removeItem('achiev_note_theme_cycle_v1');
        localStorage.removeItem('achiev_note_surround_mode_v2');
        return 'dashboard';
      }
      const v2 = localStorage.getItem('achiev_note_surround_mode_v2');
      if (v2 === 'dashboard' || v2 === 'ribbon' || v2 === 'light-ribbon') return v2;
    } catch {}
    return 'dashboard';
  });
  useEffect(() => {
    try {
      localStorage.setItem('achiev_note_surround_mode_v2', noteSurroundMode);
    } catch {}
  }, [noteSurroundMode]);
  const [noteSplitOrder, setNoteSplitOrder] = useState<'doc-first' | 'note-first'>('doc-first');
  const [draggedSplitPane, setDraggedSplitPane] = useState<string | null>(null);
  const [dropTargetPane, setDropTargetPane] = useState<string | null>(null);
  const [wsLeftPadPct, setWsLeftPadPct] = useState<number>(0);
  const [wsRightPadPct, setWsRightPadPct] = useState<number>(0);
  // Multi-page stack (MS Word document page view)
  const initialTitle = notebook?.title || 'Untitled Note';
  const [notePages, setNotePages] = useState<Array<{ id: string; title: string; contentHtml: string }>>(() => {
    if (notebook?.pages && notebook.pages.length > 0) {
      return notebook.pages.map((p, idx) => ({
        id: p.id || `pg-${idx}`,
        title: p.title || `Page ${idx + 1}`,
        contentHtml: p.contentHtml || '<p><br></p>',
      }));
    }
    return [
      {
        id: 'pg-0',
        title: initialTitle,
        contentHtml: notebook?.pages?.[activePageIndex]?.contentHtml || '<p><br></p>',
      },
    ];
  });
  const pageEditorRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const pageSheetRefs = useRef<Record<string, HTMLElement | null>>({});
  const editorRef = useRef<HTMLDivElement | null>(null);
  const notePagesRef = useRef(notePages);
  notePagesRef.current = notePages;

  useEffect(() => {
    const firstId = notePages[0]?.id;
    if (firstId && pageEditorRefs.current[firstId] && (!editorRef.current || !document.contains(editorRef.current))) {
      editorRef.current = pageEditorRefs.current[firstId];
    }
  }, [notePages]);

  useEffect(() => {
    if (onUpdateNotebook && notebook) {
      const updatedPages = notePages.map((p, i) => ({
        id: p.id,
        pageNumber: i + 1,
        title: p.title,
        contentHtml: p.contentHtml,
        updatedAt: new Date().toISOString(),
        inkStrokes: notebook.pages?.[i]?.inkStrokes || [],
        screenshots: notebook.pages?.[i]?.screenshots || [],
        date: notebook.pages?.[i]?.date || new Date().toISOString().split('T')[0],
      }));
      onUpdateNotebook({
        ...notebook,
        pages: updatedPages,
        updatedAt: new Date().toISOString(),
      });
    }
  }, [notePages]);

  const [noteTitle, setNoteTitle] = useState(initialTitle);
  const [todayDate, setTodayDate] = useState<string>(() => formatTodayDate());

  useEffect(() => {
    const syncDate = () => {
      const next = formatTodayDate();
      setTodayDate((prev) => (prev === next ? prev : next));
    };
    const interval = setInterval(syncDate, 60000);
    window.addEventListener('focus', syncDate);
    document.addEventListener('visibilitychange', syncDate);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', syncDate);
      document.removeEventListener('visibilitychange', syncDate);
    };
  }, []);
  const [layout, setLayout] = useState<'split' | 'triple' | 'stacked' | 'focus'>('focus');
  const [mobileTab, setMobileTab] = useState<string>('note');
  const [paperStyle, setPaperStyle] = useState<'ruled' | 'plain' | 'grid' | 'dot'>('ruled');
  const [isDarkThemeDoc, setIsDarkThemeDoc] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );
  const [docDesignId, setDocDesignId] = useState<string>(() =>
    typeof document !== 'undefined'
      ? document.documentElement.getAttribute('data-design') || String(activeDesign || '1')
      : String(activeDesign || '1')
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const syncThemeAttrs = () => {
      setIsDarkThemeDoc(document.documentElement.classList.contains('dark'));
      setDocDesignId(
        document.documentElement.getAttribute('data-design') || String(activeDesign || '1')
      );
    };
    syncThemeAttrs();
    const obs = new MutationObserver(syncThemeAttrs);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-design'],
    });
    return () => obs.disconnect();
  }, [activeDesign]);

  const [paperColor, setPaperColor] = useState<string>('sepia');
  const [isPaperMenuOpen, setIsPaperMenuOpen] = useState<boolean>(false);
  const [paperMenuPos, setPaperMenuPos] = useState<{ left: number; top: number }>({ left: 16, top: 112 });
  const paperBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('achiev_note_paper_color_v1', paperColor);
    } catch {}
  }, [paperColor]);
  const [fontStyle, setFontStyle] = useState<string>(() => {
    if (notebook?.id?.startsWith('sample-nb-')) {
      return 'patrick-hand';
    }
    try {
      const saved = localStorage.getItem('medden_note_font_style');
      if (!saved || saved === 'baskerville') return 'urbanist';
      return saved;
    } catch {
      return 'urbanist';
    }
  });

  useEffect(() => {
    if (notebook?.id?.startsWith('sample-nb-')) {
      setFontStyle('patrick-hand');
    }
  }, [notebook?.id]);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [linkUrlInput, setLinkUrlInput] = useState('https://');
  const [linkLabelInput, setLinkLabelInput] = useState('');
  const [editorFontSizePx, setEditorFontSizePx] = useState<number>(15.5);
  const [underlineMode, setUnderlineMode] = useState<'straight' | 'hand'>('hand');
  const [underlineThickness, setUnderlineThickness] = useState<number>(2.2);
  const [isUnderlineEnabled, setIsUnderlineEnabled] = useState<boolean>(false);
  const [openUnderlineMenu, setOpenUnderlineMenu] = useState<{ left: number; top: number } | null>(null);
  const [libraryPickerSearch, setLibraryPickerSearch] = useState<string>('');
  const [selectedSidePagesMap, setSelectedSidePagesMap] = useState<Record<string, number[]>>({});
  const [editedSidePagesMap, setEditedSidePagesMap] = useState<Record<string, Record<number, string>>>({});
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<'pdf' | 'doc'>('pdf');
  const [pressedExportBtn, setPressedExportBtn] = useState<'pdf' | 'doc' | null>(null);
  const [selectedLinkTargetIdx, setSelectedLinkTargetIdx] = useState<number | null>(null);

  const handleExecuteExport = (overrideFormat?: 'pdf' | 'doc') => {
    const chosenFormat = overrideFormat || exportFormat;
    if (overrideFormat) setExportFormat(overrideFormat);
    const safeTitle = (noteTitle || 'Untitled_Note').trim();
    const allPagesHtml = notePages
      .map(
        (p, idx) =>
          `<div style="${idx > 0 ? 'page-break-before: always; break-before: page; margin-top: 40px;' : ''}"><h2>${p.title || `Page ${idx + 1}`}</h2>${p.contentHtml}</div>`
      )
      .join('');
    const snapsHtml = paperVectorSnaps
      .map(
        (s) =>
          `<div style="margin:18px 0;width:${s.displayWidth || 100}%;border:1px solid #d6c7b0;border-radius:10px;overflow:hidden;"><div style="padding:6px 10px;background:#f8f3ea;font-weight:700;font-size:12px;">${s.title}</div><div style="position:relative;"><img src="${s.svgDataUrl}" style="width:100%;display:block;"/><svg viewBox="0 0 ${s.width} ${s.height}" style="position:absolute;inset:0;width:100%;height:100%;">${s.strokes
            .map((st) => {
              const d = st.points.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt[0].toFixed(1)},${pt[1].toFixed(1)}`).join(' ');
              return `<path d="${d}" fill="none" stroke="${st.color}" stroke-width="${st.width}" stroke-linecap="round" stroke-linejoin="round"/>`;
            })
            .join('')}</svg></div></div>`
      )
      .join('');

    const fullDoc = `<!doctype html><html><head><meta charset="utf-8"/><title>${safeTitle}</title><style>@page { size: A4; margin: 20mm; } body{font-family:Arial,sans-serif;max-width:820px;margin:30px auto;padding:24px;color:#23160c;background:#fffdf8;line-height:1.65;} h1{margin-bottom:12px;font-size:24px;border-bottom:2px solid #a47c43;padding-bottom:6px;}</style></head><body><h1>${safeTitle}</h1>${allPagesHtml}${snapsHtml}</body></html>`;

    if (chosenFormat === 'doc') {
      const blob = new Blob([fullDoc], { type: 'application/msword;charset=utf-8' });
      const fileName = `${safeTitle.replace(/[^a-zA-Z0-9._-]+/g, '_')}_A4.doc`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Downloaded Word document successfully!');
    } else {
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        showToast('Popup blocked. Please allow popups to save as PDF.');
        return;
      }
      printWindow.document.write(fullDoc + '<script>window.onload=function(){window.print();}</script>');
      printWindow.document.close();
      showToast('Preparing PDF print & save...');
    }
    setIsExportModalOpen(false);
  };

  // Page-to-Page Chain Connections within the same Note Document
  const pageLinksStorageKey = `achiev_note_page_links_v1_${notebook?.id || 'draft'}`;
  const pageLinkLocksStorageKey = `achiev_note_page_link_locks_v1_${notebook?.id || 'draft'}`;
  const [pageLinks, setPageLinks] = useState<Record<number, number[]>>(() => {
    try {
      const raw = localStorage.getItem(`achiev_note_page_links_v1_${notebook?.id || 'draft'}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {}
    if (notebook?.id?.startsWith('sample-nb-')) {
      return { 0: [1], 1: [0] };
    }
    return {};
  });

  const [pageLinkLocks, setPageLinkLocks] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(`achiev_note_page_link_locks_v1_${notebook?.id || 'draft'}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {}
    return {};
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(pageLinksStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          setPageLinks(parsed);
        }
      } else if (notebook?.id?.startsWith('sample-nb-')) {
        setPageLinks({ 0: [1], 1: [0] });
      }
      const rawLocks = localStorage.getItem(pageLinkLocksStorageKey);
      if (rawLocks) {
        const parsedLocks = JSON.parse(rawLocks);
        if (parsedLocks && typeof parsedLocks === 'object') {
          setPageLinkLocks(parsedLocks);
        }
      }
    } catch {}
  }, [pageLinksStorageKey, pageLinkLocksStorageKey, notebook?.id]);

  const togglePageLinkLock = (fromIdx: number, toIdx: number) => {
    const [minIdx, maxIdx] = fromIdx < toIdx ? [fromIdx, toIdx] : [toIdx, fromIdx];
    const lockKey = `${minIdx}-${maxIdx}`;
    setPageLinkLocks((prev) => {
      const nextLocked = !prev[lockKey];
      const updated = { ...prev, [lockKey]: nextLocked };
      try {
        localStorage.setItem(pageLinkLocksStorageKey, JSON.stringify(updated));
      } catch {}
      showToast(
        nextLocked
          ? `Position locked for Page ${fromIdx + 1} ↔ Page ${toIdx + 1}`
          : `Position unlocked for Page ${fromIdx + 1} ↔ Page ${toIdx + 1}`
      );
      return updated;
    });
  };

  const [activeLinkedPreviewModal, setActiveLinkedPreviewModal] = useState<{
    sourcePageIdx: number;
    targetPageIdx: number;
  } | null>(null);
  const [isSinglePagePickerOpen, setIsSinglePagePickerOpen] = useState<boolean>(true);
  const verticalWheelScrollRef = useRef<HTMLDivElement>(null);

  const savePageLinks = (next: Record<number, number[]>) => {
    setPageLinks(next);
    try {
      localStorage.setItem(pageLinksStorageKey, JSON.stringify(next));
    } catch {}
  };

  const togglePageLink = (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx) return;
    const currentFrom = pageLinks[fromIdx] || [];
    const currentTo = pageLinks[toIdx] || [];
    const alreadyLinked = currentFrom.includes(toIdx);

    const nextFrom = alreadyLinked
      ? currentFrom.filter((i) => i !== toIdx)
      : [...currentFrom, toIdx].sort((a, b) => a - b);
    const nextTo = alreadyLinked
      ? currentTo.filter((i) => i !== fromIdx)
      : [...currentTo.filter((i) => i !== fromIdx), fromIdx].sort((a, b) => a - b);

    const nextMap: Record<number, number[]> = {
      ...pageLinks,
      [fromIdx]: nextFrom,
      [toIdx]: nextTo,
    };
    savePageLinks(nextMap);
    triggerSave();
    showToast(
      alreadyLinked
        ? `Unlinked Page ${fromIdx + 1} and Page ${toIdx + 1}`
        : `Linked Page ${fromIdx + 1} ↔ Page ${toIdx + 1}`
    );
  };

  const jumpToLinkedPage = (targetIdx: number) => {
    setCurrentActivePageIndex(targetIdx);
    setTimeout(() => {
      const el = document.getElementById(`an-page-sheet-${targetIdx}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 40);
  };

  const openLinkPagesDrawerFor = (pageIdx: number) => {
    setCurrentActivePageIndex(pageIdx);
    setSelectedLinkTargetIdx(null);
    setIsToolsOpen(true);
    setTimeout(() => {
      const el = document.getElementById('an-more-link-pages-section');
      el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  };

  const renderPageLinkBadges = (pageIdx: number) => {
    const linked = (pageLinks[pageIdx] || []).filter((idx) => idx >= 0 && idx < notePages.length && idx !== pageIdx);
    if (linked.length === 0) return null;
    return (
      <div
        className="flex flex-col items-end gap-1.5"
        contentEditable={false}
        onPointerDown={(e) => e.stopPropagation()}
        onPointerDownCapture={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
      >
        {linked.map((targetIdx) => {
          const [minIdx, maxIdx] = pageIdx < targetIdx ? [pageIdx, targetIdx] : [targetIdx, pageIdx];
          const lockKey = `${minIdx}-${maxIdx}`;
          const isLocked = !!pageLinkLocks[lockKey];

          return (
            <span
              key={`plink-${pageIdx}-${targetIdx}`}
              className={`an-sheet-quick-btn inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-mono font-bold border shadow-xs transition-all ${
                isLocked ? 'ring-1 ring-amber-400/50' : ''
              }`}
              style={{
                backgroundColor: 'var(--an-page, #f3e5c8)',
                background: 'var(--an-page, #f3e5c8)',
                color: 'var(--an-ink, #23160c)',
                borderColor: 'color-mix(in srgb, var(--an-ink, #23160c) 32%, transparent)',
              }}
            >
              {isLocked && <Lock className="w-2.5 h-2.5 shrink-0" style={{ color: 'var(--an-ink, #23160c)' }} />}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveLinkedPreviewModal({ sourcePageIdx: pageIdx, targetPageIdx: targetIdx });
                }}
                className="an-sheet-quick-btn !border-0 !p-0 !shadow-none inline-flex items-center gap-1.5 hover:underline cursor-pointer"
                style={{
                  backgroundColor: 'transparent',
                  background: 'transparent',
                  color: 'var(--an-ink, #23160c)',
                }}
                title={`Page ${pageIdx + 1} ↔ Page ${targetIdx + 1} — Click to view thumbnail preview & manage link`}
              >
                <Link2 className="w-3 h-3 shrink-0" style={{ color: 'var(--an-ink, #23160c)' }} />
                <span>Page {pageIdx + 1} ↔ Page {targetIdx + 1}</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  togglePageLink(pageIdx, targetIdx);
                }}
                className="ml-0.5 opacity-75 hover:opacity-100 hover:text-red-600 cursor-pointer text-xs leading-none"
                style={{ color: 'var(--an-ink, #23160c)' }}
                title={`Unlink Page ${targetIdx + 1}`}
              >
                ×
              </button>
            </span>
          );
        })}
      </div>
    );
  };

  const handleAddPageBreak = () => {
    const newPageId = `pg-${Date.now()}`;
    const newPageNum = notePages.length + 1;
    const newPage = {
      id: newPageId,
      title: `Page ${newPageNum}`,
      contentHtml: '<p><br></p>',
    };
    const nextIdx = notePages.length;
    setNotePages((prev) => [...prev, newPage]);
    setCurrentActivePageIndex(nextIdx);
    ensureTableDragHandles();
    pushHistorySnapshot();
    triggerSave();
    showToast(`Added Page ${newPageNum}`);

    setTimeout(() => {
      const newEd = pageEditorRefs.current[newPageId];
      if (newEd) {
        editorRef.current = newEd;
      }
      const targetEl = document.getElementById(`an-page-sheet-${nextIdx}`);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        const pageEls = document.querySelectorAll('.an-sheet');
        const lastPageEl = pageEls[pageEls.length - 1];
        if (lastPageEl) {
          lastPageEl.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }
      }
    }, 60);
  };

  // Canvas Text Selection Floating Menu & Gemini AI popover
  const [canvasSelection, setCanvasSelection] = useState<{
    visible: boolean;
    x: number;
    y: number;
    text: string;
  }>({
    visible: false,
    x: 0,
    y: 0,
    text: '',
  });

  const [geminiExplainTerm, setGeminiExplainTerm] = useState<string | null>(null);
  const [geminiExplanation, setGeminiExplanation] = useState<string | null>(null);
  const [isGeminiLoading, setIsGeminiLoading] = useState(false);
  const [activeTableEl, setActiveTableEl] = useState<HTMLTableElement | null>(null);
  const [activeCellEl, setActiveCellEl] = useState<HTMLTableCellElement | null>(null);
  const [tableWidthPct, setTableWidthPct] = useState<number>(100);
  const [activeTableStyleId, setActiveTableStyleId] = useState<string>('caramel');
  const [tableBorderStyle, setTableBorderStyle] = useState<'grid' | 'horizontal' | 'none'>('grid');

  // Text Color & Highlighter popovers (clean round color columns, zero hex)
  const [activeTextColor, setActiveTextColor] = useState<string>('#5C351C');
  const [activeHighlightColor, setActiveHighlightColor] = useState<string>('#FEF08A');
  const [openColorMenu, setOpenColorMenu] = useState<{
    type: 'text' | 'highlight';
    left: number;
    top: number;
  } | null>(null);

  // Ruler Lines Customization (spacing, color via RoundColorColumnsPicker, line style)
  const [rulerSpacingPx, setRulerSpacingPx] = useState<number>(() => {
    try {
      const s = Number(localStorage.getItem('achiev_note_ruler_spacing_v1'));
      return Number.isFinite(s) && s >= 20 && s <= 48 ? s : 28;
    } catch {
      return 28;
    }
  });
  const [rulerColor, setRulerColor] = useState<string>(() => {
    try {
      return localStorage.getItem('achiev_note_ruler_color_v1') || '#d6c7b0';
    } catch {
      return '#d6c7b0';
    }
  });
  const [rulerStyle, setRulerStyle] = useState<'solid' | 'dotted' | 'dashed' | 'double'>(() => {
    try {
      const val = localStorage.getItem('achiev_note_ruler_style_v1');
      if (val === 'dotted' || val === 'dashed' || val === 'double' || val === 'solid') return val;
    } catch {}
    return 'solid';
  });
  const [isRulerMenuOpen, setIsRulerMenuOpen] = useState<boolean>(false);
  const [rulerMenuPos, setRulerMenuPos] = useState<{ left: number; top: number }>({ left: 16, top: 112 });
  const rulerBtnRef = useRef<HTMLButtonElement | null>(null);

  const sepiaLightMap: Record<string, string> = {
    '1': '#F3E5C8',
    '2': '#EDE4CC',
    '3': '#F5E7CE',
    '4': '#EFE4CF',
    '5': '#F0E6CB',
  };
  const sepiaDarkMap: Record<string, string> = {
    '1': '#251A10',
    '2': '#1B2219',
    '3': '#26191D',
    '4': '#1A2029',
    '5': '#161D17',
  };
  const activeSepiaHex = sepiaLightMap[docDesignId] || '#F3E5C8';

  useEffect(() => {
    try {
      localStorage.setItem('achiev_note_ruler_spacing_v1', String(rulerSpacingPx));
      localStorage.setItem('achiev_note_ruler_color_v1', rulerColor);
      localStorage.setItem('achiev_note_ruler_style_v1', rulerStyle);
    } catch {}
  }, [rulerSpacingPx, rulerColor, rulerStyle]);

  // Floating Custom Text Boxes on Note Sheet
  interface NoteFloatingBox {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
    text: string;
    shape: 'rect' | 'rounded' | 'pill' | 'sticky' | 'banner';
    bgColor: string;
    textColor: string;
    locked: boolean;
  }
  const boxesStorageKey = `achiev_note_boxes_v1_${notebook?.id || 'draft'}::${activePageIndex}`;
  const [customBoxes, setCustomBoxes] = useState<NoteFloatingBox[]>(() => {
    try {
      const raw = localStorage.getItem(boxesStorageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [activeTextBoxId, setActiveTextBoxId] = useState<string | null>(null);
  const [boxColorPickerTarget, setBoxColorPickerTarget] = useState<{
    boxId: string;
    mode: 'bg' | 'text';
  } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(boxesStorageKey);
      setCustomBoxes(raw ? JSON.parse(raw) : []);
      setActiveTextBoxId(null);
      setBoxColorPickerTarget(null);
    } catch {
      setCustomBoxes([]);
    }
  }, [boxesStorageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(boxesStorageKey, JSON.stringify(customBoxes));
    } catch {}
  }, [boxesStorageKey, customBoxes]);

  const handleAddTextBox = () => {
    const newId = `tb-${Date.now()}`;
    const newBox: NoteFloatingBox = {
      id: newId,
      x: 56 + ((customBoxes.length * 24) % 160),
      y: 120 + ((customBoxes.length * 32) % 200),
      width: 240,
      height: 110,
      text: 'Type key clinical pearl or callout...',
      shape: 'rounded',
      bgColor: '#FEF9C3',
      textColor: '#1E293B',
      locked: false,
    };
    setCustomBoxes((prev) => [...prev, newBox]);
    setActiveTextBoxId(newId);
    showToast('Text Box added — drag to position or lock');
  };

  const [isTemplatePickerOpen, setIsTemplatePickerOpen] = useState(false);

  const handleApplyAutoTemplate = (tpl: AutoNoteTemplate) => {
    setNoteTitle(tpl.title);
    setFontStyle(tpl.fontKey);
    setPaperColor(tpl.paperColor);
    if (sheetTitleRef.current) {
      sheetTitleRef.current.textContent = tpl.title;
    }
    if (editorRef.current) {
      editorRef.current.innerHTML = tpl.htmlContent;
      ensureTableDragHandles();
      pushHistorySnapshot(tpl.htmlContent);
      updateCounts();
    }
    const stamp = Date.now();
    setCustomBoxes(
      tpl.floatingBoxes.map((b, idx) => ({
        ...b,
        id: `${b.id}-${stamp}-${idx}`,
      }))
    );
    const ytRes: AttachedResource = {
      id: tpl.resourceId,
      type: 'youtube',
      title: tpl.youtubeTitle,
      vid: tpl.youtubeId,
      url: tpl.youtubeUrl,
      meta: `YouTube @ ${tpl.timestampLabel}`,
    };
    setResources((prev) => (prev.some((r) => r.id === tpl.resourceId) ? prev : [...prev, ytRes]));

    if (onUpdateNotebook && notebook) {
      const pages = [...(notebook.pages || [])];
      if (pages[activePageIndex]) {
        pages[activePageIndex] = {
          ...pages[activePageIndex],
          title: tpl.title,
          contentHtml: tpl.htmlContent,
          updatedAt: new Date().toISOString(),
        };
      }
      onUpdateNotebook({
        ...notebook,
        title: tpl.title,
        paperColor: tpl.paperColor,
        pages,
        updatedAt: new Date().toISOString(),
      });
    } else {
      triggerSave();
    }

    setIsTemplatePickerOpen(false);
    showToast(`Applied template: ${tpl.title} (${tpl.fontLabel})`);
  };

  const handleLoadSampleNote = () => {
    const sampleNotebook = createDefaultSampleNotebook(`sample-nb-${Date.now()}`);

    // Save to library / notebooks list in localStorage
    try {
      const stored = localStorage.getItem('medden_notebooks');
      const list = stored ? JSON.parse(stored) : [];
      const updatedList = [sampleNotebook, ...list.filter((n: any) => n.id !== sampleNotebook.id)];
      localStorage.setItem('medden_notebooks', JSON.stringify(updatedList));
    } catch {}

    // Populate sample resources in Attachments drawer
    setResources([
      { id: 'res-yt-1', type: 'youtube', title: 'Aminoglycoside Peak Trough Kinetics & Dosing', meta: 'YouTube · 12:45', vid: 'dQw4w9WgXcQ', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
      { id: 'res-web-1', type: 'web', title: 'CDC Antimicrobial Stewardship Guidelines', meta: 'Web · cdc.gov', url: 'https://www.cdc.gov/antibiotic-use/' },
      { id: 'res-doc-1', type: 'doc', title: 'Infectious Disease Ward Protocol v4.pdf', meta: 'PDF · 2.4 MB' },
      { id: 'res-img-1', type: 'image', title: 'Antibiotic Mechanism & PBP Binding.png', meta: 'Image · 1920x1080' },
    ]);

    if (onUpdateNotebook) {
      onUpdateNotebook(sampleNotebook);
    }
    setNoteTitle(sampleNotebook.title);
    if (sheetTitleRef.current) sheetTitleRef.current.textContent = sampleNotebook.title;
    setCurrentActivePageIndex(0);
    if (editorRef.current) {
      editorRef.current.innerHTML = sampleNotebook.pages[0].contentHtml;
      ensureTableDragHandles();
    }
    setIsTemplatePickerOpen(false);
    setIsToolsOpen(false);
    showToast('Loaded Sample Note in Library, added pictures & attachments!');
  };

  // Selected Attached/Inline Image toolbar state (Lock Position + Move + Width + Crop + Delete)
  const [selectedImgEl, setSelectedImgEl] = useState<HTMLImageElement | null>(null);
  const [selectedImgRect, setSelectedImgRect] = useState<{ left: number; top: number } | null>(null);
  const [selectedImgLocked, setSelectedImgLocked] = useState<boolean>(false);
  const [selectedImgCropOpen, setSelectedImgCropOpen] = useState<boolean>(false);
  const [selectedImgCrop, setSelectedImgCrop] = useState<{ t: number; r: number; b: number; l: number }>({
    t: 0,
    r: 0,
    b: 0,
    l: 0,
  });

  const syncSelectedImgOverlay = useCallback((img: HTMLImageElement | null) => {
    if (!img || !document.contains(img)) {
      setSelectedImgEl(null);
      setSelectedImgRect(null);
      setSelectedImgCropOpen(false);
      return;
    }
    const r = img.getBoundingClientRect();
    setSelectedImgRect({
      left: Math.max(12, Math.min(window.innerWidth - 360, r.left)),
      top: Math.max(54, r.top - 48),
    });
    setSelectedImgLocked(img.dataset.locked === 'true');
    setSelectedImgCrop({
      t: Number(img.dataset.cropT || 0) || 0,
      r: Number(img.dataset.cropR || 0) || 0,
      b: Number(img.dataset.cropB || 0) || 0,
      l: Number(img.dataset.cropL || 0) || 0,
    });
  }, []);

  const clearSelectedImg = useCallback(() => {
    if (editorRef.current) {
      editorRef.current.querySelectorAll('img[data-img-selected="true"]').forEach((el) => {
        el.removeAttribute('data-img-selected');
      });
    }
    setSelectedImgEl(null);
    setSelectedImgRect(null);
  }, []);

  const ribbonScrollRef = useRef<HTMLDivElement | null>(null);
  const [canRibbonScrollLeft, setCanRibbonScrollLeft] = useState<boolean>(false);
  const [canRibbonScrollRight, setCanRibbonScrollRight] = useState<boolean>(true);

  const updateRibbonScrollState = useCallback(() => {
    const el = ribbonScrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const currentScroll = el.scrollLeft;
    setCanRibbonScrollLeft(currentScroll > 2);
    setCanRibbonScrollRight(maxScroll > 2 && currentScroll < maxScroll - 2);
  }, []);

  const handleScrollRibbon = useCallback((delta: number) => {
    const el = ribbonScrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    if (maxScroll <= 0) {
      setCanRibbonScrollLeft(false);
      setCanRibbonScrollRight(false);
      return;
    }
    const currentScroll = el.scrollLeft;
    const target = Math.max(0, Math.min(maxScroll, currentScroll + delta));
    el.scrollTo({ left: target, behavior: 'smooth' });
    setTimeout(updateRibbonScrollState, 260);
  }, [updateRibbonScrollState]);

  useEffect(() => {
    const el = ribbonScrollRef.current;
    if (!el) return;
    updateRibbonScrollState();
    el.addEventListener('scroll', updateRibbonScrollState, { passive: true });
    let resizeObs: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObs = new ResizeObserver(() => {
        updateRibbonScrollState();
      });
      resizeObs.observe(el);
    }
    return () => {
      el.removeEventListener('scroll', updateRibbonScrollState);
      resizeObs?.disconnect();
    };
  }, [updateRibbonScrollState]);

  const [isAddToolsOpen, setIsAddToolsOpen] = useState(false);
  const [pinnedRibbonTools, setPinnedRibbonTools] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('medden_note_pinned_tools_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });
  const togglePinnedTool = (id: string) => {
    setPinnedRibbonTools((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('medden_note_pinned_tools_v1', JSON.stringify(next));
      } catch {}
      return next;
    });
  };
  const loadedNoteKeyRef = useRef<string | null>(null);
  const historyStackRef = useRef<string[]>([]);
  const historyIdxRef = useRef<number>(-1);
  const isApplyingHistoryRef = useRef<boolean>(false);
  const tableActionRef = useRef<
    | {
        mode: 'col';
        table: HTMLTableElement;
        colIndex: number;
        startX: number;
        startWidth: number;
        nextStartWidth: number;
      }
    | {
        mode: 'move';
        wrapper: HTMLElement;
        startX: number;
        startY: number;
        origLeft: number;
        origTop: number;
      }
    | {
        mode: 'resize';
        edge: 'left' | 'right' | 'bottom' | 'bottom-right' | 'bottom-left';
        wrapper: HTMLElement;
        table: HTMLTableElement;
        startX: number;
        startY: number;
        origW: number;
        origH: number;
        origLeft: number;
      }
    | null
  >(null);

  const draftNoteIdRef = useRef<string>(`nb-${Date.now()}`);

  const readShelfRoomBooks = useCallback((): DocumentItem[] => {
    try {
      const raw = localStorage.getItem('medden_shelf_room_v6');
      if (!raw) return [];
      const almirahs = JSON.parse(raw);
      if (!Array.isArray(almirahs)) return [];
      const collected: DocumentItem[] = [];
      const seenTitles = new Set(books.map((b) => b.title.trim().toLowerCase()));
      for (const alm of almirahs) {
        if (!alm || !Array.isArray(alm.shelves)) continue;
        for (const shelf of alm.shelves) {
          if (!shelf || !Array.isArray(shelf.books)) continue;
          for (const sb of shelf.books) {
            const title = String(sb?.title || '').trim();
            if (!title) continue;
            const key = title.toLowerCase();
            if (seenTitles.has(key)) continue;
            seenTitles.add(key);
            collected.push({
              id: `shelf-book-${sb.id || `${alm.id}-${title}`}`,
              type: 'book',
              title,
              short: title,
              tag: `${alm.name || 'Shelf'} · ${shelf.name || 'Section'}`,
              pages: [
                `<div class="run"><span>${alm.name || 'Personal Shelf'} · ${shelf.name || 'Section'}</span><span>Shelf Volume</span></div><h2>${title}</h2><p>Picked up directly from <strong>${shelf.name || 'Shelf'}</strong> inside <strong>${alm.name || 'your Almirah'}</strong>.</p><p>Use this split panel to read alongside your active note.</p>`,
              ],
            });
          }
        }
      }
      return collected;
    } catch {
      return [];
    }
  }, [books]);

  // Documents Catalog synced from user's real Shelf books + Almirah books + session uploads
  const [docsList, setDocsList] = useState<DocumentItem[]>(() =>
    [...books.map(mapBookToDocItem), ...readShelfRoomBooks()]
  );

  useEffect(() => {
    const shelfExtras = readShelfRoomBooks();
    setDocsList((prev) => {
      const sessionDocs = prev.filter(
        (d) =>
          !books.some((b) => b.id === d.id) &&
          !shelfExtras.some((s) => s.id === d.id) &&
          (d.id.startsWith('web-') || d.id.startsWith('doc-') || d.id.startsWith('libnote-'))
      );
      return [...books.map(mapBookToDocItem), ...shelfExtras, ...sessionDocs];
    });
  }, [books, readShelfRoomBooks]);

  // Subwindow Panes State (empty until user opens a book or uploads a document)
  const [docPanes, setDocPanes] = useState<OpenDocPane[]>([]);
  const [noteViewMode, setNoteViewMode] = useState<'single' | 'book'>('single');
  const [isThumbnailPaneOpen, setIsThumbnailPaneOpen] = useState<boolean>(true);
  const [isThumbnailMinimized, setIsThumbnailMinimized] = useState<boolean>(false);
  const [thumbnailWidthPx, setThumbnailWidthPx] = useState<number>(224);
  const [isDraggingThumbnailWidth, setIsDraggingThumbnailWidth] = useState<boolean>(false);

  const handleThumbnailResizePointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    setIsDraggingThumbnailWidth(true);
    const startX = e.clientX;
    const startW = thumbnailWidthPx;

    const onPointerMove = (ev: PointerEvent) => {
      const delta = ev.clientX - startX;
      setThumbnailWidthPx(Math.max(140, Math.min(420, startW + delta)));
    };

    const onPointerUp = () => {
      setIsDraggingThumbnailWidth(false);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  const [currentActivePageIndex, setCurrentActivePageIndex] = useState<number>(activePageIndex);

  useEffect(() => {
    if (docPanes.length > 0 || layout !== 'focus') {
      setNoteViewMode('single');
    }
  }, [docPanes.length, layout]);

  const [flippingPageId, setFlippingPageId] = useState<string | null>(null);

  const handleFlipPage = (pageId: string) => {
    if (flippingPageId) return;
    setFlippingPageId(pageId);
    setTimeout(() => {
      setFlippingPageId(null);
      handleAddPageBreak();
    }, 750);
  };

  const [isNoteMinimized, setIsNoteMinimized] = useState(false);
  const [isNoteClosed, setIsNoteClosed] = useState(false);
  const [maximizedWindowId, setMaximizedWindowId] = useState<string | null>(null);
  const [isBookPickerOpen, setIsBookPickerOpen] = useState(false);
  const [bookPickerSubModal, setBookPickerSubModal] = useState<'shelf' | 'library' | null>(null);
  const [bookPickerSearch, setBookPickerSearch] = useState<string>('');
  const [bookPickerLibCategory, setBookPickerLibCategory] = useState<'all' | 'docs' | 'notes'>('all');
  const bookPickerUploadInputRef = useRef<HTMLInputElement | null>(null);

  const [syncScroll, setSyncScroll] = useState(false);

  // Attached Resources
  const [resources, setResources] = useState<AttachedResource[]>(INITIAL_RESOURCES);

  useEffect(() => {
    if (notebook?.id?.startsWith('sample-nb-')) {
      setResources((prev) =>
        prev.length > 0
          ? prev
          : [
              { id: 'res-yt-1', type: 'youtube', title: 'Aminoglycoside Peak Trough Kinetics & Dosing', meta: 'YouTube · 12:45', vid: 'dQw4w9WgXcQ', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
              { id: 'res-web-1', type: 'web', title: 'CDC Antimicrobial Stewardship Guidelines', meta: 'Web · cdc.gov', url: 'https://www.cdc.gov/antibiotic-use/' },
              { id: 'res-doc-1', type: 'doc', title: 'Infectious Disease Ward Protocol v4.pdf', meta: 'PDF · 2.4 MB' },
              { id: 'res-img-1', type: 'image', title: 'Antibiotic Mechanism & PBP Binding.png', meta: 'Image · 1920x1080' },
            ]
      );
    }
  }, [notebook?.id]);

  // Floating Videos & Responsive Non-Overlap Bounds
  const [videoWindows, setVideoWindows] = useState<VideoWindowState[]>([]);
  const topZIndexRef = useRef(100);
  const [viewportSize, setViewportSize] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  useEffect(() => {
    const onResize = () => {
      setViewportSize({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Broadcast fullscreen state so outer workspace chrome hides cleanly
  useEffect(() => {
    const isFs = maximizedWindowId === 'note';
    window.dispatchEvent(new CustomEvent('achiev_note_fullscreen_change', { detail: { fullscreen: isFs } }));
    return () => {
      window.dispatchEvent(new CustomEvent('achiev_note_fullscreen_change', { detail: { fullscreen: false } }));
    };
  }, [maximizedWindowId]);

  // Tools Drawer, Direct Paper Border Drag Stretch (Width & Height) & Speech/Spelling State
  const [isToolsOpen, setIsToolsOpen] = useState(false);
  const [isHeadingsMinimized, setIsHeadingsMinimized] = useState(true);
  const [toolsSearch, setToolsSearch] = useState('');
  const [sheetWidthPx, setSheetWidthPx] = useState<number>(() =>
    typeof window !== 'undefined' && window.innerWidth < 860
      ? Math.max(320, window.innerWidth - 52)
      : 780
  );
  const [sheetMinHeightPx, setSheetMinHeightPx] = useState<number>(640);
  const [isDraggingSheetWidth, setIsDraggingSheetWidth] = useState<boolean>(false);
  const [hoverSheetEdge, setHoverSheetEdge] = useState<'right' | 'bottom' | 'bottom-right' | null>(null);
  const [isDictating, setIsDictating] = useState<boolean>(false);
  const recognitionRef = useRef<any>(null);

  // Pencil / Tablet Stylus auto-detect + Turn Off Pencil (Typing Only) + PenStudio Ink Strokes
  type InkStrokeItem = PenStudioStroke;
  interface VectorScreenshotCard {
    id: string;
    title: string;
    svgDataUrl: string;
    width: number;
    height: number;
    strokes: InkStrokeItem[];
    x?: number;
    y?: number;
    displayWidth?: number;
    cropTop?: number;
    cropRight?: number;
    cropBottom?: number;
    cropLeft?: number;
    locked?: boolean;
  }
  interface NoteVoiceClip {
    id: string;
    title: string;
    durationSec: number;
    dataUrl: string;
    createdAt: string;
  }

  const MAX_VOICE_SECONDS = 900; // 15 min max voice note
  const [isPencilDisabled, setIsPencilDisabled] = useState<boolean>(false);
  // Default mode when opening Create Note: Scroll/Text mode (Pen mode OFF by default)
  const [isPencilManualDraw, setIsPencilManualDraw] = useState<boolean>(false);
  const [penMode, setPenMode] = useState<PenModeId>('pen');
  const [penWidth, setPenWidth] = useState<number>(2.6);
  const [isEraserActive, setIsEraserActive] = useState<boolean>(false);
  const [eraserMode, setEraserMode] = useState<'object' | 'part'>('part');
  const [eraserSize, setEraserSize] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('achiev_eraser_size_v2');
      if (saved) {
        const parsed = Number(saved);
        if (!isNaN(parsed) && parsed >= 4 && parsed <= 80) return parsed;
      }
    } catch {}
    return 18;
  });
  const [isEraserMenuOpen, setIsEraserMenuOpen] = useState<boolean>(false);
  const eraserPopoverRef = useRef<HTMLDivElement | null>(null);
  const eraserModeRef = useRef<'object' | 'part'>('part');
  const eraserSizeRef = useRef<number>(18);
  useEffect(() => {
    eraserModeRef.current = eraserMode;
  }, [eraserMode]);
  useEffect(() => {
    eraserSizeRef.current = eraserSize;
    try {
      localStorage.setItem('achiev_eraser_size_v2', String(eraserSize));
    } catch {}
  }, [eraserSize]);
  useEffect(() => {
    if (!isEraserMenuOpen) return;
    const handleOutside = (ev: MouseEvent) => {
      if (eraserPopoverRef.current && !eraserPopoverRef.current.contains(ev.target as Node)) {
        setIsEraserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isEraserMenuOpen]);
  const [activeInkColor, setActiveInkColor] = useState<string>('#2563EB');
  const inkStorageKey = `achiev_note_ink_v1_${notebook?.id || 'draft'}::${activePageIndex}`;
  const pagesInkStorageKey = `achiev_note_ink_pages_v1_${notebook?.id || 'draft'}`;
  const snapsStorageKey = `achiev_note_snaps_v1_${notebook?.id || 'draft'}::${activePageIndex}`;
  const voiceStorageKey = `achiev_note_voice_v1_${notebook?.id || 'draft'}::${activePageIndex}`;

  const loadInitialPageInk = useCallback((): Record<string, InkStrokeItem[]> => {
    const firstPageId = notePagesRef.current[0]?.id || 'pg-0';
    try {
      const rawPagesInk = localStorage.getItem(pagesInkStorageKey);
      if (rawPagesInk) {
        const parsed = JSON.parse(rawPagesInk);
        if (parsed && typeof parsed === 'object') return parsed;
      }
      const rawLegacy = localStorage.getItem(inkStorageKey);
      if (rawLegacy) {
        const legacyArr = JSON.parse(rawLegacy);
        if (Array.isArray(legacyArr) && legacyArr.length > 0) {
          return { [firstPageId]: legacyArr };
        }
      }
    } catch {}
    const fromNb: Record<string, InkStrokeItem[]> = {};
    (notebook?.pages || []).forEach((p, idx) => {
      if (Array.isArray(p.inkStrokes) && p.inkStrokes.length > 0) {
        fromNb[p.id || `pg-${idx}`] = p.inkStrokes as unknown as InkStrokeItem[];
      }
    });
    return fromNb;
  }, [inkStorageKey, pagesInkStorageKey, notebook?.pages]);

  const [pageInkStrokes, setPageInkStrokes] = useState<Record<string, InkStrokeItem[]>>(() =>
    loadInitialPageInk()
  );
  const [inkUndoMap, setInkUndoMap] = useState<Record<string, InkStrokeItem[][]>>({});
  const [inkRedoMap, setInkRedoMap] = useState<Record<string, InkStrokeItem[][]>>({});
  const pageInkStrokesRef = useRef<Record<string, InkStrokeItem[]>>(pageInkStrokes);
  useEffect(() => {
    pageInkStrokesRef.current = pageInkStrokes;
  }, [pageInkStrokes]);
  const [liveSheetStroke, setLiveSheetStroke] = useState<{
    pageId: string;
    stroke: InkStrokeItem;
  } | null>(null);
  const sheetRef = useRef<HTMLElement | null>(null);

  const [paperVectorSnaps, setPaperVectorSnaps] = useState<VectorScreenshotCard[]>(() => {
    try {
      const raw = localStorage.getItem(snapsStorageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [liveSnapStroke, setLiveSnapStroke] = useState<{ snapId: string; stroke: InkStrokeItem } | null>(null);
  const [croppingSnapId, setCroppingSnapId] = useState<string | null>(null);
  const snapCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const snapStageRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [capturedVectorPreview, setCapturedVectorPreview] = useState<{
    title: string;
    svgDataUrl: string;
    svgMarkup: string;
    width: number;
    height: number;
  } | null>(null);

  const [voiceNotes, setVoiceNotes] = useState<NoteVoiceClip[]>(() => {
    try {
      const raw = localStorage.getItem(voiceStorageKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [isRecordingVoice, setIsRecordingVoice] = useState<boolean>(false);
  const [voiceRecSeconds, setVoiceRecSeconds] = useState<number>(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const voiceTimerRef = useRef<any>(null);
  const [cloudSaveTarget, setCloudSaveTarget] = useState<CloudDriveTargetFile | null>(null);

  const ytIframeRefs = useRef<Record<string, HTMLIFrameElement | null>>({});
  const lastYtDeliveryAtRef = useRef<Record<string, number>>({});

  useEffect(() => {
    try {
      localStorage.setItem('achiev_note_pencil_disabled_v1', isPencilDisabled ? '1' : '0');
    } catch {}
  }, [isPencilDisabled]);

  useEffect(() => {
    try {
      setPageInkStrokes(loadInitialPageInk());
      setInkUndoMap({});
      setInkRedoMap({});
      const rawSnaps = localStorage.getItem(snapsStorageKey);
      setPaperVectorSnaps(rawSnaps ? JSON.parse(rawSnaps) : []);
      const rawVoice = localStorage.getItem(voiceStorageKey);
      setVoiceNotes(rawVoice ? JSON.parse(rawVoice) : []);
    } catch {
      setPageInkStrokes({});
      setInkUndoMap({});
      setInkRedoMap({});
      setPaperVectorSnaps([]);
      setVoiceNotes([]);
    }
  }, [pagesInkStorageKey, snapsStorageKey, voiceStorageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(pagesInkStorageKey, JSON.stringify(pageInkStrokes));
    } catch {}
  }, [pagesInkStorageKey, pageInkStrokes]);

  useEffect(() => {
    try {
      localStorage.setItem(snapsStorageKey, JSON.stringify(paperVectorSnaps));
    } catch {}
  }, [snapsStorageKey, paperVectorSnaps]);

  useEffect(() => {
    try {
      localStorage.setItem(voiceStorageKey, JSON.stringify(voiceNotes));
    } catch {}
  }, [voiceStorageKey, voiceNotes]);
  const [isAttachOpen, setIsAttachOpen] = useState(false);
  const [isAttachmentsDrawerOpen, setIsAttachmentsDrawerOpen] = useState(false);
  const [attachType, setAttachType] = useState<'youtube' | 'web' | 'pdf' | 'image' | 'audio' | 'library-note'>('youtube');
  const [attachUrl, setAttachUrl] = useState('');
  const [attachName, setAttachName] = useState('');
  const [attachOpenRightAway, setAttachOpenRightAway] = useState(true);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedFileUrl, setUploadedFileUrl] = useState('');

  // Toast
  const [toastMessage, setToastMessage] = useState('');
  const [isToastVisible, setIsToastVisible] = useState(false);
  const toastTimeoutRef = useRef<any>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setIsToastVisible(true);
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = setTimeout(() => {
      setIsToastVisible(false);
    }, 2400);
  }, []);

  // Delete Note State & Handler
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const handleDeleteCurrentNote = () => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = null;
    }
    const targetId = notebook?.id;
    setIsDeleteModalOpen(false);
    if (targetId && onDeleteNotebook) {
      onDeleteNotebook(targetId);
      showToast('Note deleted and moved to Trash');
      if (onBack) onBack();
      return;
    }
    if (editorRef.current) {
      editorRef.current.innerHTML = '<p><br></p>';
    }
    setNoteTitle('Untitled Clinical Note');
    showToast('Note deleted successfully and moved to trash');
  };

  // Mouse Cursor Resizing Joystick State (Windows Folder Style)
  const [splitRatio, setSplitRatio] = useState<number>(45); // Left Doc(s): 45%, Note: 55%
  const [tripleRatios, setTripleRatios] = useState<[number, number]>([32, 32]); // Doc 1: 32%, Doc 2: 32%, Note: 36%
  const [stackedRatio, setStackedRatio] = useState<number>(45); // Top: 45%, Bottom: 55%
  const [bookZoom, setBookZoom] = useState<number>(1.0); // Book view zoom level (0.6 to 1.8)
  const [isDraggingWsSplitter, setIsDraggingWsSplitter] = useState<boolean>(false);
  const [dragSplitterType, setDragSplitterType] = useState<string | null>(null);
  const wsRef = useRef<HTMLElement | null>(null);

  // Resize Joystick Pointer Handlers
  const handleSplitterPointerDown = (type: 'split' | 'sub-1' | 'triple-1' | 'triple-2' | 'stacked', e: React.PointerEvent) => {
    e.preventDefault();
    setIsDraggingWsSplitter(true);
    setDragSplitterType(type);
    const ws = wsRef.current;
    if (!ws) return;
    const wsRect = ws.getBoundingClientRect();
    const isNoteFirst = noteSplitOrder === 'note-first';

    const onPointerMove = (moveEv: PointerEvent) => {
      if (type === 'stacked') {
        const offsetY = moveEv.clientY - wsRect.top;
        const pct = (offsetY / wsRect.height) * 100;
        const newPct = isNoteFirst ? 100 - pct : pct;
        setStackedRatio(Math.round(Math.max(18, Math.min(82, newPct))));
      } else if (type === 'split') {
        const offsetX = moveEv.clientX - wsRect.left;
        const pct = (offsetX / wsRect.width) * 100;
        const newPct = isNoteFirst ? 100 - pct : pct;
        setSplitRatio(Math.round(Math.max(18, Math.min(82, newPct))));
      } else if (type === 'sub-1') {
        const offsetX = isNoteFirst ? wsRect.right - moveEv.clientX : moveEv.clientX - wsRect.left;
        const newPct = Math.max(15, Math.min(70, (offsetX / wsRect.width) * 100));
        setSplitRatio(Math.round(newPct));
      } else if (type === 'triple-1') {
        if (isNoteFirst) {
          const offsetX = moveEv.clientX - wsRect.left;
          const noteW = Math.max(16, 100 - tripleRatios[0] - tripleRatios[1]);
          const doc1Pct = ((offsetX / wsRect.width) * 100) - noteW;
          setTripleRatios((prev) => [Math.round(Math.max(15, Math.min(45, doc1Pct))), prev[1]]);
        } else {
          const offsetX = moveEv.clientX - wsRect.left;
          const newPct = Math.max(15, Math.min(45, (offsetX / wsRect.width) * 100));
          setTripleRatios((prev) => [Math.round(newPct), prev[1]]);
        }
      } else if (type === 'triple-2') {
        const offsetX = moveEv.clientX - wsRect.left;
        const totalPct = (offsetX / wsRect.width) * 100;
        if (isNoteFirst) {
          const remainingForDocs = Math.max(30, Math.min(80, 100 - totalPct));
          const ratio0 = Math.round(remainingForDocs * 0.5);
          const ratio1 = Math.round(remainingForDocs - ratio0);
          setTripleRatios([Math.max(15, Math.min(45, ratio0)), Math.max(15, Math.min(45, ratio1))]);
        } else {
          const newDoc2 = Math.max(15, Math.min(50, totalPct - tripleRatios[0]));
          setTripleRatios((prev) => [prev[0], Math.round(newDoc2)]);
        }
      }
    };

    const onPointerUp = () => {
      setIsDraggingWsSplitter(false);
      setDragSplitterType(null);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    document.body.style.cursor = type === 'stacked' ? 'row-resize' : 'col-resize';
    document.body.style.userSelect = 'none';
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  };

  // Mouse Hover Edge Resize Handler for both Book pane(s) & Note pane
  const handleEdgeResizePointerDown = (
    edgeSide: 'left' | 'right',
    paneKind: 'doc' | 'note',
    paneIdx: number,
    visibleCount: number,
    e: React.PointerEvent
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const isOuterLeft =
      edgeSide === 'left' &&
      ((layout === 'focus' && paneKind === 'note') ||
        (noteSplitOrder === 'note-first' ? paneKind === 'note' : paneKind === 'doc' && paneIdx === 0));
    const isOuterRight =
      edgeSide === 'right' &&
      ((layout === 'focus' && paneKind === 'note') ||
        (noteSplitOrder === 'note-first'
          ? paneKind === 'doc' && paneIdx === visibleCount - 1
          : paneKind === 'note'));

    if (!isOuterLeft && !isOuterRight && layout !== 'focus' && layout !== 'stacked') {
      const splitType: 'split' | 'sub-1' | 'triple-1' | 'triple-2' =
        layout === 'triple'
          ? paneKind === 'doc' && paneIdx === 0 && noteSplitOrder === 'doc-first'
            ? 'triple-1'
            : paneKind === 'doc' && paneIdx === 0 && noteSplitOrder === 'note-first' && edgeSide === 'right'
            ? 'triple-1'
            : 'triple-2'
          : visibleCount === 2 &&
            ((paneKind === 'doc' && paneIdx === 0 && edgeSide === 'right') ||
              (paneKind === 'doc' && paneIdx === 1 && edgeSide === 'left'))
          ? 'sub-1'
          : 'split';
      handleSplitterPointerDown(splitType, e);
      return;
    }

    const ws = wsRef.current;
    if (!ws) return;
    const wsRect = ws.getBoundingClientRect();
    setIsDraggingWsSplitter(true);

    const onMove = (moveEv: PointerEvent) => {
      if (isOuterLeft) {
        const pct = Math.max(0, Math.min(24, ((moveEv.clientX - wsRect.left) / wsRect.width) * 100));
        setWsLeftPadPct(Math.round(pct));
      } else if (isOuterRight) {
        const pct = Math.max(0, Math.min(24, ((wsRect.right - moveEv.clientX) / wsRect.width) * 100));
        setWsRightPadPct(Math.round(pct));
      }
    };
    const onUp = () => {
      setIsDraggingWsSplitter(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    document.body.style.cursor = 'ew-resize';
    document.body.style.userSelect = 'none';
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Drag-to-Swap Handlers between Open Book Pane(s) and Create Note
  const handlePaneDragStart = (paneKey: string, e: React.DragEvent) => {
    if (layout === 'focus' || maximizedWindowId) {
      e.preventDefault();
      return;
    }
    const targetEl = e.target as HTMLElement | null;
    if (targetEl?.closest('button, select, input, textarea, [contenteditable="true"]')) {
      e.preventDefault();
      return;
    }
    setDraggedSplitPane(paneKey);
    try {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', paneKey);
    } catch {}
  };

  const handlePaneDragOver = (targetKey: string, e: React.DragEvent) => {
    if (!draggedSplitPane || draggedSplitPane === targetKey || layout === 'focus') return;
    e.preventDefault();
    try {
      e.dataTransfer.dropEffect = 'move';
    } catch {}
    if (dropTargetPane !== targetKey) {
      setDropTargetPane(targetKey);
    }
  };

  const handlePaneDrop = (targetKey: string, e: React.DragEvent) => {
    e.preventDefault();
    const srcKey = draggedSplitPane || e.dataTransfer?.getData('text/plain') || '';
    setDraggedSplitPane(null);
    setDropTargetPane(null);
    if (!srcKey || srcKey === targetKey || layout === 'focus') return;

    if (srcKey === 'note' || targetKey === 'note') {
      setNoteSplitOrder((prev) => (prev === 'doc-first' ? 'note-first' : 'doc-first'));
      showToast('Swapped Create Note & Book position');
      return;
    }

    setDocPanes((prev) => {
      const idxA = prev.findIndex((p) => p.id === srcKey);
      const idxB = prev.findIndex((p) => p.id === targetKey);
      if (idxA === -1 || idxB === -1) return prev;
      const next = [...prev];
      const temp = next[idxA]!;
      next[idxA] = next[idxB]!;
      next[idxB] = temp;
      return next;
    });
    showToast('Swapped open book positions');
  };

  const handlePaneDragEnd = () => {
    setDraggedSplitPane(null);
    setDropTargetPane(null);
  };

  // Selection Pill
  const [selectionPill, setSelectionPill] = useState<{
    visible: boolean;
    x: number;
    y: number;
    quote: { text: string; src: string; page?: number } | null;
  }>({
    visible: false,
    x: 0,
    y: 0,
    quote: null,
  });

  const sheetTitleRef = useRef<HTMLHeadingElement>(null);
  const savedSelectionRange = useRef<Range | null>(null);
  const isSyncingScrollRef = useRef(false);
  const docBodyRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Counts
  const [wordCount, setWordCount] = useState(0);
  const [readTime, setReadTime] = useState('1 min read');

  // Compute stats
  const updateCounts = useCallback(() => {
    if (!editorRef.current) return;
    const text = editorRef.current.innerText || '';
    const words = (text.trim().match(/\S+/g) || []).length;
    setWordCount(words);
    setReadTime(`${Math.max(1, Math.round(words / 200))} min read`);
  }, []);

  // Save Range for Rich Text insertion
  const saveRange = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current && editorRef.current.contains(sel.anchorNode)) {
      savedSelectionRange.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreRange = () => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    const sel = window.getSelection();
    if (!sel) return;
    sel.removeAllRanges();
    if (savedSelectionRange.current && editorRef.current.contains(savedSelectionRange.current.startContainer)) {
      sel.addRange(savedSelectionRange.current);
    } else {
      const r = document.createRange();
      r.selectNodeContents(editorRef.current);
      r.collapse(false);
      sel.addRange(r);
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem('medden_note_font_style', fontStyle);
    } catch {}
  }, [fontStyle]);

  const ensureTableDragHandles = useCallback(() => {
    const ed = editorRef.current;
    if (!ed || !ed.querySelector('table')) return;
    ed.querySelectorAll('table').forEach((tbl) => {
      const table = tbl as HTMLTableElement;
      table.setAttribute('contenteditable', 'true');
      let wrapper = table.closest('.an-table-wrapper') as HTMLElement | null;
      if (!wrapper && table.parentNode) {
        wrapper = document.createElement('div');
        wrapper.className = 'an-table-wrapper';
        wrapper.setAttribute('contenteditable', 'false');
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }
      if (wrapper) {
        wrapper.setAttribute('contenteditable', 'false');
        if (!wrapper.querySelector(':scope > [data-table-grip="move"]')) {
          const grip = document.createElement('div');
          grip.className = 'an-table-drag-grip';
          grip.setAttribute('contenteditable', 'false');
          grip.setAttribute('data-table-grip', 'move');
          grip.setAttribute('title', 'Hold & drag to move table anywhere · Double-click to reset position');
          grip.innerHTML = '<span class="an-grip-dots"><svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 9 2 12 5 15"></polyline><polyline points="9 5 12 2 15 5"></polyline><polyline points="15 19 12 22 9 19"></polyline><polyline points="19 9 22 12 19 15"></polyline><line x1="2" y1="12" x2="22" y2="12"></line><line x1="12" y1="2" x2="12" y2="22"></line></svg></span>';
          wrapper.insertBefore(grip, wrapper.firstChild);
        }
      }
    });
  }, []);

  const pushHistorySnapshot = useCallback((html?: string) => {
    if (isApplyingHistoryRef.current || !editorRef.current) return;
    const snap = html ?? editorRef.current.innerHTML;
    const stack = historyStackRef.current;
    if (historyIdxRef.current >= 0 && stack[historyIdxRef.current] === snap) return;
    const next = stack.slice(0, historyIdxRef.current + 1);
    next.push(snap);
    if (next.length > 45) next.shift();
    historyStackRef.current = next;
    historyIdxRef.current = next.length - 1;
  }, []);

  const performHistoryStep = (dir: -1 | 1) => {
    if (!editorRef.current) return;
    const nextIdx = historyIdxRef.current + dir;
    if (nextIdx >= 0 && nextIdx < historyStackRef.current.length) {
      isApplyingHistoryRef.current = true;
      historyIdxRef.current = nextIdx;
      editorRef.current.innerHTML = historyStackRef.current[nextIdx];
      ensureTableDragHandles();
      isApplyingHistoryRef.current = false;
      updateCounts();
      showToast(dir === -1 ? 'Undone' : 'Redone');
      return;
    }
    restoreRange();
    document.execCommand(dir === -1 ? 'undo' : 'redo');
    saveRange();
    ensureTableDragHandles();
    updateCounts();
  };

  const executeCommand = (cmd: string, val: string | undefined = undefined) => {
    if (cmd === 'undo') {
      performHistoryStep(-1);
      return;
    }
    if (cmd === 'redo') {
      performHistoryStep(1);
      return;
    }
    pushHistorySnapshot();
    restoreRange();
    if (cmd === 'bold' || cmd === 'italic' || cmd === 'underline' || cmd === 'strikeThrough') {
      try {
        document.execCommand('styleWithCSS', false, 'false');
      } catch {}
    } else {
      try {
        document.execCommand('styleWithCSS', false, 'true');
      } catch {}
    }
    const ok = document.execCommand(cmd, false, val);
    // Range fallback if browser execCommand failed on non-collapsed range
    if (!ok && (cmd === 'bold' || cmd === 'italic')) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
        const range = sel.getRangeAt(0);
        const wrapper = document.createElement(cmd === 'bold' ? 'strong' : 'em');
        try {
          range.surroundContents(wrapper);
        } catch {
          const frag = range.extractContents();
          wrapper.appendChild(frag);
          range.insertNode(wrapper);
        }
      }
    }
    saveRange();
    pushHistorySnapshot();
    triggerSave();
  };

  const handleStepNoteFontSize = (delta: number) => {
    const sel = window.getSelection();
    const hasTextSel =
      !!sel &&
      !sel.isCollapsed &&
      !!editorRef.current &&
      editorRef.current.contains(sel.anchorNode) &&
      (sel.toString() || '').trim().length > 0;

    if (hasTextSel && sel) {
      pushHistorySnapshot();
      const range = sel.getRangeAt(0);
      const anchorEl =
        sel.anchorNode?.nodeType === 1
          ? (sel.anchorNode as HTMLElement)
          : sel.anchorNode?.parentElement;
      const curPx = anchorEl ? parseFloat(window.getComputedStyle(anchorEl).fontSize || '') || editorFontSizePx : editorFontSizePx;
      const nextSelPx = Math.max(11, Math.min(36, Math.round((curPx + delta) * 10) / 10));
      const span = document.createElement('span');
      span.style.fontSize = `${nextSelPx}px`;
      try {
        const frag = range.extractContents();
        frag.querySelectorAll('[style*="font-size"]').forEach((child) => {
          (child as HTMLElement).style.fontSize = '';
        });
        span.appendChild(frag);
        range.insertNode(span);
        const nr = document.createRange();
        nr.selectNodeContents(span);
        sel.removeAllRanges();
        sel.addRange(nr);
        saveRange();
      } catch {}
      pushHistorySnapshot();
      triggerSave();
      showToast(`Selected text: ${Math.round(nextSelPx)}px`);
      return;
    }

    const nextSize = Math.max(11, Math.min(30, +(editorFontSizePx + delta).toFixed(1)));
    setEditorFontSizePx(nextSize);
    if (editorRef.current) {
      // Scale or clear any baked-in inline pixel sizes so every line responds to A- / A+
      editorRef.current.querySelectorAll('[style*="font-size"]').forEach((el) => {
        const htmlEl = el as HTMLElement;
        const inlineSz = parseFloat(htmlEl.style.fontSize || '');
        if (!Number.isNaN(inlineSz) && inlineSz > 0) {
          htmlEl.style.fontSize = `${Math.max(11, Math.min(36, Math.round(inlineSz + delta)))}px`;
        }
      });
    }
    triggerSave();
    showToast(`Text size: ${Math.round(nextSize)}px`);
  };

  const insertHtmlAtCursor = (html: string) => {
    pushHistorySnapshot();
    restoreRange();
    document.execCommand('insertHTML', false, html);
    ensureTableDragHandles();
    saveRange();
    pushHistorySnapshot();
    triggerSave();
  };

  const noteTitleRef = useRef(noteTitle);
  noteTitleRef.current = noteTitle;

  // Keep H1 title synced cleanly without overwriting caret when user is actively typing/backspacing inside H1
  useEffect(() => {
    const el = sheetTitleRef.current;
    if (!el) return;
    if (document.activeElement !== el && el.textContent !== noteTitle) {
      el.textContent = noteTitle;
    }
  }, [noteTitle]);

  // Debounced auto-save
  const saveTimeoutRef = useRef<any>(null);
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, []);
  const initializedEditorKeysRef = useRef<Record<string, string>>({});

  const triggerSave = useCallback(() => {
    setSaveStatus('saving');
    updateCounts();
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      setSaveStatus('saved');
      if (!onUpdateNotebook) return;
      const resolvedTitle = (noteTitleRef.current || '').trim() || 'Untitled Note';
      const nowIso = new Date().toISOString();
      const todayStr = nowIso.split('T')[0];
      const currentPages = notePagesRef.current.length > 0
        ? notePagesRef.current
        : [{ id: 'pg-0', title: resolvedTitle, contentHtml: editorRef.current?.innerHTML || '<p><br></p>' }];

      const serializedPages = currentPages.map((p, idx) => {
        const liveDom = pageEditorRefs.current[p.id];
        const html = liveDom ? liveDom.innerHTML : p.contentHtml || '<p><br></p>';
        const inkForPage = pageInkStrokesRef.current[p.id] || [];
        const existingPage = notebook?.pages?.[idx];
        return {
          id: p.id || existingPage?.id || `pg-${idx}`,
          pageNumber: idx + 1,
          title: idx === 0 ? resolvedTitle : (p.title || `Page ${idx + 1}`),
          contentHtml: html,
          date: existingPage?.date || todayStr,
          updatedAt: nowIso,
          screenshots: existingPage?.screenshots || [],
          inkStrokes: inkForPage as any,
        };
      });

      if (notebook) {
        onUpdateNotebook({
          ...notebook,
          title: resolvedTitle,
          pages: serializedPages,
          updatedAt: nowIso,
        });
      } else {
        const newId = draftNoteIdRef.current;
        loadedNoteKeyRef.current = `${newId}::0`;
        onUpdateNotebook({
          id: newId,
          title: resolvedTitle,
          subject: '' as any,
          coverTheme: 'geometric',
          coverTitle: resolvedTitle,
          coverSubtitle: 'Personal Study Notebook',
          paperType: 'ruled-thin',
          paperColor: paperColor || 'sepia',
          coverColor: '#7c4521',
          activePageIndex: 0,
          createdAt: todayStr,
          updatedAt: nowIso,
          pages: serializedPages,
        });
      }
    }, 700);
  }, [notebook, onUpdateNotebook, paperColor, updateCounts]);

  // Load/reset note content cleanly when switching notes or opening a new blank note
  useEffect(() => {
    const noteKey = `${notebook?.id || 'default'}::${activePageIndex}`;
    if (loadedNoteKeyRef.current !== noteKey) {
      if (
        editorRef.current?.contains(document.activeElement) &&
        loadedNoteKeyRef.current === 'default::0' &&
        notebook?.id
      ) {
        loadedNoteKeyRef.current = noteKey;
        updateCounts();
        return;
      }
      loadedNoteKeyRef.current = noteKey;
      initializedEditorKeysRef.current = {};
      const nextTitle = notebook?.title || 'Untitled Note';
      const nextPages =
        notebook?.pages && notebook.pages.length > 0
          ? notebook.pages.map((p, idx) => ({
              id: p.id || `pg-${idx}`,
              title: p.title || `Page ${idx + 1}`,
              contentHtml: p.contentHtml || '<p><br></p>',
            }))
          : [
              {
                id: 'pg-0',
                title: nextTitle,
                contentHtml: notebook?.pages?.[activePageIndex]?.contentHtml || '<p><br></p>',
              },
            ];
      const nextHtml = nextPages[0]?.contentHtml || '<p><br></p>';
      setNotePages(nextPages);
      setCurrentActivePageIndex(Math.min(activePageIndex || 0, Math.max(0, nextPages.length - 1)));
      if (notebook?.paperColor) {
        setPaperColor(notebook.paperColor === 'beige' ? 'sepia' : notebook.paperColor);
      }
      setNoteTitle(nextTitle);
      if (sheetTitleRef.current && document.activeElement !== sheetTitleRef.current) {
        sheetTitleRef.current.textContent = nextTitle;
      }
      const firstEd = pageEditorRefs.current[nextPages[0]?.id || 'pg-0'] || editorRef.current;
      if (firstEd) {
        editorRef.current = firstEd;
        firstEd.innerHTML = nextHtml;
        ensureTableDragHandles();
        historyStackRef.current = [firstEd.innerHTML];
        historyIdxRef.current = 0;
      }
      nextPages.forEach((np) => {
        const dom = pageEditorRefs.current[np.id];
        const expectedVal = `${notebook?.id || 'draft'}::${activePageIndex}`;
        initializedEditorKeysRef.current[`${noteViewMode}::${np.id}`] = expectedVal;
        if (dom && dom !== firstEd) {
          dom.innerHTML = np.contentHtml || '<p><br></p>';
        }
      });
      setActiveTableEl(null);
      setActiveCellEl(null);
      setSaveStatus('saved');
    }
    updateCounts();
  }, [notebook?.id, activePageIndex, ensureTableDragHandles, updateCounts]);

  // Automatic note saving every 1 second
  useEffect(() => {
    const timer = setInterval(() => {
      triggerSave();
    }, 1000);
    return () => clearInterval(timer);
  }, [triggerSave]);

  // Handle Selection in Document Panes
  useEffect(() => {
    const handlePointerUp = (e: PointerEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('.an-sel-pill')) return;

      setTimeout(() => {
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed) {
          setSelectionPill((p) => (p.visible ? { ...p, visible: false } : p));
          return;
        }

        const text = sel.toString().trim();
        const anchorParent = sel.anchorNode?.parentElement;
        const bodyEl = anchorParent?.closest('.an-doc-body');

        if (!bodyEl || text.length < 3) {
          setSelectionPill((p) => (p.visible ? { ...p, visible: false } : p));
          return;
        }

        const paneEl = bodyEl.closest('.an-pane') as HTMLElement;
        const paneId = paneEl?.dataset?.paneId;
        const pane = docPanes.find((p) => p.id === paneId);
        const currentDoc = docsList.find((d) => d.id === pane?.docId);
        const pageEl = anchorParent?.closest('.an-page') as HTMLElement;
        const pageNum = pageEl ? Number(pageEl.dataset.page) + 1 : undefined;

        const range = sel.getRangeAt(0);
        const rect = range.getBoundingClientRect();

        setSelectionPill({
          visible: true,
          x: Math.min(window.innerWidth - 140, Math.max(12, rect.left + rect.width / 2 - 60)),
          y: Math.max(12, rect.top - 46),
          quote: {
            text,
            src: currentDoc?.short || currentDoc?.title || 'DOCUMENT',
            page: pageNum,
          },
        });
      }, 20);
    };

    window.addEventListener('pointerup', handlePointerUp);
    return () => window.removeEventListener('pointerup', handlePointerUp);
  }, [docPanes, docsList]);

  // Add selection quote to note
  const handleAddQuoteToNote = () => {
    if (!selectionPill.quote) return;
    const q = selectionPill.quote;
    const cite = `${q.src.toUpperCase()}${q.page ? ` · P. ${q.page}` : ''}`;
    const blockHtml = `<blockquote>${q.text}<cite>${cite}</cite></blockquote><p><br></p>`;
    insertHtmlAtCursor(blockHtml);
    setSelectionPill((p) => ({ ...p, visible: false }));
    window.getSelection()?.removeAllRanges();
    showToast('Quote added to note with source');
    if (window.innerWidth <= 900) setMobileTab('note');
  };

  // Synchronized scrolling across document panes
  const handleDocScroll = (e: React.UIEvent<HTMLDivElement>, sourcePaneId: string) => {
    if (!syncScroll || isSyncingScrollRef.current) return;
    const target = e.currentTarget;
    isSyncingScrollRef.current = true;
    const scrollRatio = target.scrollTop / Math.max(1, target.scrollHeight - target.clientHeight);

    Object.entries(docBodyRefs.current).forEach(([id, el]) => {
      if (id !== sourcePaneId && el) {
        el.scrollTop = scrollRatio * (el.scrollHeight - el.clientHeight);
      }
    });

    requestAnimationFrame(() => {
      isSyncingScrollRef.current = false;
    });
  };

  // Subwindow Folder Operations: Minimize, Expand/Maximize, Close, Restore
  const handleMinimizePane = (paneId: string) => {
    setDocPanes((prev) => prev.map((p) => (p.id === paneId ? { ...p, isMinimized: true } : p)));
    if (maximizedWindowId === paneId) setMaximizedWindowId(null);
    const p = docPanes.find((item) => item.id === paneId);
    const doc = docsList.find((d) => d.id === p?.docId);
    showToast(`Minimised ${doc?.short || doc?.title || 'window'}`);
  };

  const handleRestorePane = (paneId: string) => {
    setDocPanes((prev) =>
      prev.map((p) => (p.id === paneId ? { ...p, isMinimized: false, isClosed: false } : p))
    );
    const p = docPanes.find((item) => item.id === paneId);
    const doc = docsList.find((d) => d.id === p?.docId);
    showToast(`Restored ${doc?.short || doc?.title || 'window'}`);
  };

  const handleClosePane = (paneId: string) => {
    setDocPanes((prev) => prev.map((p) => (p.id === paneId ? { ...p, isClosed: true } : p)));
    if (maximizedWindowId === paneId) setMaximizedWindowId(null);
    const p = docPanes.find((item) => item.id === paneId);
    const doc = docsList.find((d) => d.id === p?.docId);
    showToast(`Closed ${doc?.short || doc?.title || 'window'}`);
  };

  const handleToggleMaximizePane = (paneId: string) => {
    setMaximizedWindowId((prev) => (prev === paneId ? null : paneId));
    const p = docPanes.find((item) => item.id === paneId);
    const doc = docsList.find((d) => d.id === p?.docId);
    showToast(
      maximizedWindowId === paneId
        ? `Restored ${doc?.short || doc?.title}`
        : `Expanded ${doc?.short || doc?.title}`
    );
  };

  const handleOpenBookWindow = (docId: string) => {
    const existing = docPanes.find((p) => p.docId === docId);
    if (existing) {
      if (existing.isClosed || existing.isMinimized) {
        handleRestorePane(existing.id);
        setIsBookPickerOpen(false);
        return;
      }
    }
    const count = docPanes.length + 1;
    const tagColor = count % 3 === 1 ? '' : count % 3 === 2 ? 'brass' : 'blue';
    const newPane: OpenDocPane = {
      id: `pane-${Date.now()}`,
      docId,
      tag: `Doc ${count}`,
      tagColorClass: tagColor,
      zoom: 1,
      searchOpen: false,
      searchQuery: '',
      searchHits: '',
      isMinimized: false,
      isClosed: false,
      pageIndex: 0,
    };
    setDocPanes((prev) => [...prev, newPane]);
    setLayout((cur) => (cur === 'focus' ? 'split' : cur));
    setIsBookPickerOpen(false);
    const doc = docsList.find((d) => d.id === docId);
    showToast(`Opened ${doc?.short || doc?.title || 'document'}`);
  };

  // Video Management (Live YouTube Timestamp Sync & PostMessage Controls)
  const sendYoutubeCommand = useCallback((winId: string, func: string, args: unknown[] = []) => {
    const iframe = ytIframeRefs.current[winId];
    if (!iframe?.contentWindow) return;
    try {
      iframe.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func, args, id: winId }),
        '*'
      );
    } catch {}
  }, []);

  useEffect(() => {
    const handleYtMessage = (ev: MessageEvent) => {
      if (typeof ev.origin !== 'string' || (!ev.origin.includes('youtube.com') && !ev.origin.includes('youtube-nocookie.com'))) {
        return;
      }
      let data: any = ev.data;
      if (typeof data === 'string') {
        try {
          data = JSON.parse(data);
        } catch {
          return;
        }
      }
      if (!data || typeof data !== 'object') return;
      const winId = typeof data.id === 'string' ? data.id : undefined;
      if (data.event === 'infoDelivery' && data.info) {
        const cTime = typeof data.info.currentTime === 'number' ? data.info.currentTime : null;
        const pState = typeof data.info.playerState === 'number' ? data.info.playerState : null;
        setVideoWindows((prev) =>
          prev.map((v) => {
            const matchById = winId ? v.id === winId : false;
            const matchBySource =
              !matchById && ytIframeRefs.current[v.id]?.contentWindow === ev.source;
            if (!matchById && !matchBySource) return v;
            lastYtDeliveryAtRef.current[v.id] = Date.now();
            return {
              ...v,
              currentTime: cTime !== null ? cTime : v.currentTime,
              isPlaying: pState === 1 ? true : pState === 2 || pState === 0 ? false : v.isPlaying,
            };
          })
        );
      }
    };
    window.addEventListener('message', handleYtMessage);
    return () => window.removeEventListener('message', handleYtMessage);
  }, []);

  // Fallback 1s live clock tick when YouTube video is playing so Timestamp stays accurate
  const hasPlayingVideo = videoWindows.some((v) => v.isPlaying);
  useEffect(() => {
    if (!hasPlayingVideo) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setVideoWindows((prev) =>
        prev.map((v) => {
          if (!v.isPlaying) return v;
          const lastSync = lastYtDeliveryAtRef.current[v.id] || 0;
          if (now - lastSync < 1200) return v;
          return { ...v, currentTime: v.currentTime + (v.playbackRate || 1) };
        })
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasPlayingVideo]);

  const openVideoWindow = (resource: AttachedResource, startTime = 0) => {
    const vid = resource.vid || 'jNQXAC9IVRw';
    setVideoWindows((prev) => {
      const existing = prev.find((v) => v.id === resource.id);
      if (existing) {
        topZIndexRef.current += 1;
        const targetSec = startTime > 0 ? startTime : existing.currentTime;
        if (startTime >= 0) {
          sendYoutubeCommand(existing.id, 'seekTo', [targetSec, true]);
          sendYoutubeCommand(existing.id, 'playVideo', []);
        }
        return prev.map((v) =>
          v.id === resource.id
            ? {
                ...v,
                isMinimized: false,
                currentTime: targetSec,
                isPlaying: true,
                zIndex: topZIndexRef.current,
              }
            : v
        );
      }
      topZIndexRef.current += 1;
      const count = prev.length;
      const left = Math.max(20, Math.min(window.innerWidth - 480, window.innerWidth - 500 - count * 24));
      const top = Math.max(80, 140 + count * 24);
      return [
        ...prev,
        {
          id: resource.id,
          title: resource.title,
          vid,
          left,
          top,
          width: 440,
          height: 310,
          zIndex: topZIndexRef.current,
          isPlaying: true,
          currentTime: startTime,
          initialStartTime: startTime,
          playbackRate: 1,
          isMinimized: false,
          isMaximized: false,
        },
      ];
    });
  };

  // Helper: Open any external website link directly in the Side-Window Book View
  const openUrlInSideBookView = (rawUrl: string, displayTitle?: string) => {
    let url = (rawUrl || '').trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) {
      url = 'https://' + url;
    }
    let host = 'Website';
    try {
      host = new URL(url).hostname.replace(/^www\./, '');
    } catch {}
    const cleanTitle = (displayTitle || '').replace(/^🔗\s*/, '').trim() || host;
    const existingWeb = docsList.find((d) => d.type === 'web' && d.url === url);
    if (existingWeb) {
      handleOpenBookWindow(existingWeb.id);
      return;
    }
    const newDoc: DocumentItem = {
      id: `web-${Date.now()}`,
      type: 'web',
      title: cleanTitle,
      short: cleanTitle.slice(0, 28),
      tag: host,
      url,
    };
    setDocsList((prev) => [...prev, newDoc]);
    handleOpenBookWindow(newDoc.id);
  };

  // Helper: Retrieve all Library notebooks (user-saved notes + 6 clinical Sample Notes)
  const getAllLibraryNotebooks = useCallback((): Notebook[] => {
    const sampleNbs = createAllDefaultSampleNotebooks();
    const map = new Map<string, Notebook>();
    sampleNbs.forEach((nb) => map.set(nb.id, nb));
    try {
      const raw = localStorage.getItem('medden_notebooks');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          parsed.forEach((nb: any) => {
            if (nb && typeof nb.id === 'string') {
              const normalizedPages = Array.isArray(nb.pages) && nb.pages.length > 0
                ? nb.pages.map((p: any, idx: number) => ({
                    id: p.id || `${nb.id}-p-${idx + 1}`,
                    title: p.title || `Page ${idx + 1}`,
                    contentHtml: p.contentHtml || p.content || '<p><br></p>',
                    date: p.date || new Date().toISOString().split('T')[0],
                    updatedAt: p.updatedAt || new Date().toISOString(),
                  }))
                : [
                    {
                      id: `${nb.id}-p-1`,
                      title: nb.title || 'Page 1',
                      contentHtml: nb.content || '<p><br></p>',
                      date: new Date().toISOString().split('T')[0],
                      updatedAt: new Date().toISOString(),
                    },
                  ];
              map.set(nb.id, {
                ...nb,
                title: nb.title || 'Untitled Note',
                subject: nb.subject || 'General',
                pages: normalizedPages,
              });
            }
          });
        }
      }
    } catch {}
    return Array.from(map.values());
  }, []);

  // Helper: Open any Library Note or Linked Note Page directly inside the Side-Window Book View
  const openNoteInSideBookView = (
    targetNoteId: string,
    opts?: { initialPageIdx?: number; autoSelectPageIdx?: number }
  ) => {
    let targetNb: Notebook | undefined;
    if (targetNoteId === '__current__' || targetNoteId === (notebook?.id || draftNoteIdRef.current)) {
      targetNb = {
        id: notebook?.id || draftNoteIdRef.current,
        title: noteTitle || 'Current Note',
        subject: notebook?.subject || 'Anatomy',
        coverColor: notebook?.coverColor || '#7c3f1d',
        coverTheme: notebook?.coverTheme || 'anatomy',
        coverTitle: noteTitle || 'Current Note',
        coverSubtitle: notebook?.subject || 'Study Notes',
        paperType: 'ruled-thin',
        paperColor: 'beige',
        activePageIndex: 0,
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString(),
        pages: notePages.map((p, idx) => ({
          id: p.id || `cur-p-${idx}`,
          title: p.title || `Page ${idx + 1}`,
          contentHtml:
            idx === currentActivePageIndex && editorRef.current
              ? editorRef.current.innerHTML
              : p.contentHtml,
          inkStrokes: [],
          screenshots: [],
          date: new Date().toISOString().split('T')[0],
          updatedAt: new Date().toISOString(),
        })),
      };
    } else {
      const allNbs = getAllLibraryNotebooks();
      targetNb =
        allNbs.find((n) => n.id === targetNoteId) ||
        (targetNoteId.startsWith('sample-nb-') ? createSampleNotebookById(targetNoteId) : undefined);
    }

    if (!targetNb) {
      showToast('Linked note not found in Library');
      return;
    }

    const docId = `libnote-${targetNb.id}`;
    const pagesList: SideNotePageItem[] = (targetNb.pages || []).map((p, idx) => ({
      id: p.id || `${targetNb!.id}-pg-${idx + 1}`,
      title: p.title || `Page ${idx + 1}`,
      contentHtml: p.contentHtml || '<p><br></p>',
    }));

    const newDoc: DocumentItem = {
      id: docId,
      type: 'book',
      title: targetNb.title,
      short: targetNb.title.slice(0, 28),
      tag: targetNb.id.startsWith('sample-nb-') ? 'Sample Note' : String(targetNb.subject || 'Library Note'),
      sourceNotebookId: targetNb.id,
      notePagesList: pagesList,
      pages: pagesList.map(
        (p, idx) =>
          `<div class="run"><span>${targetNb!.title}</span><span>Page ${idx + 1}</span></div><h2>${p.title}</h2>${p.contentHtml}`
      ),
    };

    setDocsList((prev) => {
      const filtered = prev.filter((d) => d.id !== docId);
      return [...filtered, newDoc];
    });

    if (typeof opts?.autoSelectPageIdx === 'number') {
      setSelectedSidePagesMap((prev) => ({
        ...prev,
        [docId]: [opts.autoSelectPageIdx!],
      }));
    }

    // Open in Side-Window Book View
    const existingPane = docPanes.find((p) => p.docId === docId);
    if (existingPane) {
      setDocPanes((prev) =>
        prev.map((p) =>
          p.id === existingPane.id ? { ...p, isClosed: false, isMinimized: false } : p
        )
      );
      setLayout((cur) => (cur === 'focus' ? 'split' : cur));
    } else {
      const count = docPanes.length + 1;
      const tagColor = count % 3 === 1 ? '' : count % 3 === 2 ? 'brass' : 'blue';
      const newPane: OpenDocPane = {
        id: `pane-${Date.now()}`,
        docId,
        tag: `Note ${count}`,
        tagColorClass: tagColor,
        zoom: 1,
        searchOpen: false,
        searchQuery: '',
        searchHits: '',
        isMinimized: false,
        isClosed: false,
        pageIndex: opts?.initialPageIdx || 0,
      };
      setDocPanes((prev) => [...prev, newPane]);
      setLayout((cur) => (cur === 'focus' ? 'split' : cur));
    }

    setIsAttachOpen(false);
    setIsBookPickerOpen(false);

    if (typeof opts?.initialPageIdx === 'number') {
      setTimeout(() => {
        const el = document.querySelector(`[data-side-note-doc="${docId}"][data-side-page="${opts.initialPageIdx}"]`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 90);
    }

    showToast(`Opened "${targetNb.title}" in Side View — click any page to select & edit`);
  };

  const handleOpenResource = (r: AttachedResource) => {
    if (r.type === 'youtube') {
      openVideoWindow(r);
    } else if (r.type === 'audio') {
      showToast('Use the inline audio player on the resource badge');
    } else if (r.docId) {
      handleOpenBookWindow(r.docId);
    } else if (r.url) {
      openUrlInSideBookView(r.url, r.title);
    }
  };

  const handleRemoveResource = (id: string) => {
    setResources((prev) => prev.filter((r) => r.id !== id));
    setVideoWindows((prev) => prev.filter((v) => v.id !== id));
    showToast('Resource removed');
  };

  // Video Window Controls (Bottom-docked)
  const togglePlayVideo = (id: string) => {
    setVideoWindows((prev) =>
      prev.map((v) => {
        if (v.id !== id) return v;
        const nextPlaying = !v.isPlaying;
        sendYoutubeCommand(id, nextPlaying ? 'playVideo' : 'pauseVideo', []);
        return { ...v, isPlaying: nextPlaying };
      })
    );
  };

  const seekVideo = (id: string, delta: number) => {
    setVideoWindows((prev) =>
      prev.map((v) => {
        if (v.id !== id) return v;
        const nextSec = Math.max(0, v.currentTime + delta);
        sendYoutubeCommand(id, 'seekTo', [nextSec, true]);
        return { ...v, currentTime: nextSec };
      })
    );
  };

  // Floating Timestamp Options Popover (Video Name, Relocate, Lock Position, Play Jump)
  const [activeTsPopover, setActiveTsPopover] = useState<{
    targetEl: HTMLElement;
    resId?: string;
    vidId?: string;
    videoTitle: string;
    timeSec: number;
    isLocked: boolean;
    isRelocating: boolean;
    x: number;
    y: number;
  } | null>(null);
  const draggedTsElementRef = useRef<HTMLElement | null>(null);

  const stampVideoTimestamp = (vid: VideoWindowState) => {
    const formatted = formatTime(vid.currentTime);
    const videoTitle = vid.title || 'Lecture Video';
    const stampHtml = `<button class="ts" contenteditable="false" draggable="true" data-res="${vid.id}" data-vid="${vid.vid}" data-title="${encodeURIComponent(videoTitle)}" data-t="${Math.floor(
      vid.currentTime
    )}" data-locked="false" title="Click for timestamp options & relocation"><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-play"><polygon points="6 3 20 12 6 21 6 3"/></svg><span>${formatted}</span></button>&nbsp;`;
    insertHtmlAtCursor(stampHtml);
    showToast(`Timestamp ${formatted} added to note`);
  };

  const toggleMaximizeVideo = (id: string) => {
    setVideoWindows((prev) =>
      prev.map((v) => (v.id === id ? { ...v, isMaximized: !v.isMaximized } : v))
    );
  };

  // Interactive Mouse-Hover Corner/Edge Resize for Bottom-Right Video Window
  const startVideoResizeDrag = (
    winId: string,
    edge: 'top' | 'left' | 'top-left',
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const targetWin = videoWindows.find((v) => v.id === winId);
    if (!targetWin) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const origW = targetWin.isMaximized
      ? Math.min(920, window.innerWidth - 32)
      : targetWin.width || 440;
    const origH = targetWin.isMaximized
      ? Math.min(Math.round(window.innerHeight * 0.72), 620)
      : targetWin.height || 300;

    document.body.style.userSelect = 'none';
    document.body.style.cursor =
      edge === 'top' ? 'ns-resize' : edge === 'left' ? 'ew-resize' : 'nwse-resize';

    const onMove = (ev: PointerEvent) => {
      const dx = startX - ev.clientX;
      const dy = startY - ev.clientY;
      const nextW =
        edge === 'left' || edge === 'top-left'
          ? Math.max(280, Math.min(Math.min(980, window.innerWidth - 32), Math.round(origW + dx)))
          : origW;
      const nextH =
        edge === 'top' || edge === 'top-left'
          ? Math.max(200, Math.min(Math.min(760, window.innerHeight - 96), Math.round(origH + dy)))
          : origH;

      setVideoWindows((prev) =>
        prev.map((v) =>
          v.id === winId
            ? { ...v, isMaximized: false, width: nextW, height: nextH }
            : v
        )
      );
    };

    const onUp = () => {
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleBookPickerFileUpload = async (file: File) => {
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const isPdf = ext === 'pdf' || file.type === 'application/pdf';
    const isImage = file.type.startsWith('image/');
    const isText = ext === 'txt' || ext === 'md' || ext === 'csv' || ext === 'rtf';
    const cleanTitle = file.name.replace(/\.(pdf|docx?|epub|txt|md|rtf|png|jpe?g|webp)$/i, '') || file.name;
    const blobUrl = URL.createObjectURL(file);

    let newDoc: DocumentItem;
    if (isPdf) {
      newDoc = {
        id: `doc-${Date.now()}`,
        type: 'pdf',
        title: cleanTitle,
        short: cleanTitle,
        tag: 'Uploaded PDF',
        url: blobUrl,
      };
    } else if (isImage) {
      newDoc = {
        id: `doc-${Date.now()}`,
        type: 'image',
        title: cleanTitle,
        short: cleanTitle,
        tag: 'Uploaded Image',
        url: blobUrl,
      };
    } else if (isText) {
      let textBody = '';
      try {
        textBody = await file.text();
      } catch {}
      const escaped = textBody.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      newDoc = {
        id: `doc-${Date.now()}`,
        type: 'book',
        title: cleanTitle,
        short: cleanTitle,
        tag: `Uploaded ${(ext || 'TXT').toUpperCase()}`,
        pages: [
          `<div class="run"><span>${file.name}</span><span>Uploaded Document</span></div><h2>${cleanTitle}</h2><pre style="white-space:pre-wrap;font-family:inherit;line-height:1.65;">${escaped}</pre>`,
        ],
      };
    } else {
      const fmt = (ext || 'DOCUMENT').toUpperCase();
      newDoc = {
        id: `doc-${Date.now()}`,
        type: 'book',
        title: cleanTitle,
        short: cleanTitle,
        tag: `Uploaded ${fmt}`,
        pages: [
          `<div class="run"><span>${file.name}</span><span>${fmt} Document</span></div><h2>${cleanTitle}</h2><p>Uploaded <strong>${fmt}</strong> document ready for study reference.</p><p><a href="${blobUrl}" download="${file.name}">Download / Open ${file.name}</a></p>`,
        ],
      };
    }

    setDocsList((prev) => [...prev, newDoc]);
    setResources((prev) => [
      ...prev,
      {
        id: `res-${Date.now()}`,
        type: isImage ? 'image' : 'doc',
        title: cleanTitle,
        docId: newDoc.id,
        meta: newDoc.tag || 'Document',
      },
    ]);
    handleOpenBookWindow(newDoc.id);
    setIsBookPickerOpen(false);
    setBookPickerSubModal(null);
  };

  // Attach Dialog Submission
  const handleAttachSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let res: AttachedResource | null = null;

    if (attachType === 'youtube') {
      const match = attachUrl.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/);
      const ytId = match ? match[1] : /^[\w-]{11}$/.test(attachUrl) ? attachUrl : 'jNQXAC9IVRw';
      res = {
        id: `yt-${Date.now()}`,
        type: 'youtube',
        title: attachName || 'YouTube video',
        vid: ytId,
        meta: 'YouTube',
      };
    } else if (attachType === 'web') {
      let url = attachUrl.trim();
      if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
      let host = 'Website';
      try {
        host = new URL(url).hostname.replace(/^www\./, '');
      } catch {}
      const docItem: DocumentItem = {
        id: `web-${Date.now()}`,
        type: 'web',
        title: attachName || host,
        short: attachName || host,
        url,
      };
      setDocsList((prev) => [...prev, docItem]);
      res = {
        id: `res-${Date.now()}`,
        type: 'web',
        title: docItem.title,
        docId: docItem.id,
        url,
        meta: host,
      };
    } else {
      const title = attachName || uploadedFileName || 'Attached resource';
      const url = uploadedFileUrl || '#';
      if (attachType === 'audio') {
        res = {
          id: `res-${Date.now()}`,
          type: 'audio',
          title,
          url,
          meta: 'Audio',
        };
      } else {
        const docItem: DocumentItem = {
          id: `doc-${Date.now()}`,
          type: attachType === 'pdf' ? 'pdf' : 'image',
          title,
          short: title,
          url,
        };
        setDocsList((prev) => [...prev, docItem]);
        res = {
          id: `res-${Date.now()}`,
          type: attachType === 'pdf' ? 'doc' : 'image',
          title,
          docId: docItem.id,
          meta: attachType === 'pdf' ? 'Document' : 'Image',
        };
      }
    }

    if (res) {
      setResources((prev) => [...prev, res!]);
      showToast(`Attached ${res.title}`);
      if (attachType === 'image' && uploadedFileUrl && uploadedFileUrl !== '#') {
        insertHtmlAtCursor(
          `<img src="${uploadedFileUrl}" alt="${res.title.replace(/"/g, '&quot;')}" data-locked="false" style="width: 320px; max-width: 100%; border-radius: 10px; display: block; margin: 10px 0; position: relative;" /><p><br></p>`
        );
      } else if (attachOpenRightAway) {
        handleOpenResource(res);
      }
    }

    setIsAttachOpen(false);
    setAttachUrl('');
    setAttachName('');
    setUploadedFileName('');
    setUploadedFileUrl('');
  };

  // Actions execution from tools drawer or keyboard
  const executeToolAction = (toolId: string) => {
    saveRange();
    const capturedSelText = window.getSelection()?.toString() || savedSelectionRange.current?.toString() || '';
    setIsToolsOpen(false);
    setTimeout(() => {
      switch (toolId) {
        case 'h1':
          executeCommand('formatBlock', 'h1');
          break;
        case 'h2':
          executeCommand('formatBlock', 'h2');
          break;
        case 'h3':
          executeCommand('formatBlock', 'h3');
          break;
        case 'quote':
          executeCommand('formatBlock', 'blockquote');
          break;
        case 'bullets':
          executeCommand('insertUnorderedList');
          break;
        case 'numbers':
          executeCommand('insertOrderedList');
          break;
        case 'checklist':
          insertHtmlAtCursor(
            '<div class="chk"><span class="box" contenteditable="false" role="checkbox" aria-checked="false" tabindex="0"></span><span>New task</span></div>'
          );
          break;
        case 'superscript':
          executeCommand('superscript');
          break;
        case 'subscript':
          executeCommand('subscript');
          break;
        case 'attach-yt':
          setAttachType('youtube');
          setIsAttachOpen(true);
          break;
        case 'attach-image':
          setAttachType('image');
          setIsAttachOpen(true);
          break;
        case 'table':
          insertHtmlAtCursor(
            '<div class="an-table-wrapper" contenteditable="false"><div class="an-table-drag-grip" contenteditable="false" data-table-grip="move" title="Hold & drag to move table anywhere · Double-click to reset position"><span class="an-grip-dots"><svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="5 9 2 12 5 15"></polyline><polyline points="9 5 12 2 15 5"></polyline><polyline points="15 19 12 22 9 19"></polyline><polyline points="19 9 22 12 19 15"></polyline><line x1="2" y1="12" x2="22" y2="12"></line><line x1="12" y1="2" x2="12" y2="22"></line></svg></span></div><table contenteditable="true"><thead><tr><th>Parameter</th><th>Mechanism / Feature</th><th>Clinical Pearl</th></tr></thead><tbody><tr><td><br></td><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td><td><br></td></tr></tbody></table></div><p><br></p>'
          );
          break;
        case 'code':
          insertHtmlAtCursor('<pre>code or formula…</pre><p><br></p>');
          break;
        case 'divider':
          insertHtmlAtCursor('<hr><p><br></p>');
          break;
        case 'link-page':
          openLinkPagesDrawerFor(currentActivePageIndex);
          break;
        case 'toggle':
          insertHtmlAtCursor(
            '<details open><summary>Section title</summary><p>Hidden details…</p></details><p><br></p>'
          );
          break;
        case 'clear': {
          executeCommand('removeFormat');
          const ed = editorRef.current;
          const sel = window.getSelection();
          if (ed && sel && sel.rangeCount > 0) {
            const range = sel.getRangeAt(0);
            ed.querySelectorAll('.an-hand-underline, .cloze').forEach((span) => {
              if (range.intersectsNode(span)) {
                const parent = span.parentNode;
                if (!parent) return;
                while (span.firstChild) parent.insertBefore(span.firstChild, span);
                parent.removeChild(span);
              }
            });
            ed.querySelectorAll('span[style]').forEach((sp) => {
              if (range.intersectsNode(sp)) {
                (sp as HTMLElement).style.backgroundColor = '';
                (sp as HTMLElement).style.color = '';
              }
            });
            pushHistorySnapshot();
            triggerSave();
          }
          break;
        }
        case 'pearl':
          insertHtmlAtCursor(
            '<div class="callout"><span class="ci">Pearl</span><div>Key high-yield takeaway…</div><button class="callout-del-btn" contenteditable="false" title="Delete pearl">✕</button></div><p><br></p>'
          );
          break;
        case 'warn':
          insertHtmlAtCursor(
            '<div class="callout warn"><span class="ci">Caution</span><div>Contraindication or clinical pitfall…</div><button class="callout-del-btn" contenteditable="false" title="Delete pearl">✕</button></div><p><br></p>'
          );
          break;
        case 'flash':
          insertHtmlAtCursor('<div class="flash"><p><b>Q</b>Question…</p><p><b>A</b>Answer…</p></div><p><br></p>');
          break;
        case 'cloze': {
          const sel = capturedSelText.trim() || window.getSelection()?.toString() || '';
          if (!sel) {
            showToast('Select text first to hide as a cloze');
            return;
          }
          insertHtmlAtCursor(`<span class="cloze" title="Click to reveal">${sel}</span>&nbsp;`);
          break;
        }
        case 'mnemonic':
          insertHtmlAtCursor(
            '<div class="callout"><span class="ci">Mnemonic</span><div>Letters → clinical meaning…</div></div><p><br></p>'
          );
          break;
        case 'hy':
          insertHtmlAtCursor(
            '<b>High-Yield</b> <span class="ts" contenteditable="false" style="background:var(--an-brass-soft);color:var(--an-brass)">HIGH-YIELD</span>&nbsp;'
          );
          break;
        case 'date':
          insertHtmlAtCursor(new Date().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) + '&nbsp;');
          break;
        case 'equation':
          insertHtmlAtCursor('<pre>E = mc²</pre><p><br></p>');
          break;
        case 'link': {
          setLinkLabelInput(capturedSelText.trim());
          setLinkUrlInput('https://');
          setIsLinkModalOpen(true);
          break;
        }
        case 'timestamp':
          if (videoWindows.length > 0) {
            stampVideoTimestamp(videoWindows[0]);
          } else {
            showToast('Open a video first to stamp timestamp');
          }
          break;
        case 'attach-youtube':
          setAttachType('youtube');
          setIsAttachOpen(true);
          break;
        case 'attach-web':
          setAttachType('web');
          setIsAttachOpen(true);
          break;
        case 'attach-pdf':
          setAttachType('pdf');
          setIsAttachOpen(true);
          break;
        case 'attach-image':
          setAttachType('image');
          setIsAttachOpen(true);
          break;
        case 'attach-audio':
          setAttachType('audio');
          setIsAttachOpen(true);
          break;
        case 'layout-focus':
          setLayout('focus');
          break;
        case 'layout-split':
          setLayout('split');
          break;
        case 'layout-triple':
          setLayout('triple');
          break;
        case 'layout-stacked':
          setLayout('stacked');
          break;
        case 'sync':
          setSyncScroll((s) => {
            const next = !s;
            showToast(next ? 'Scroll sync on' : 'Scroll sync off');
            return next;
          });
          break;
        case 'dark':
          document.documentElement.classList.toggle('dark');
          break;
        case 'paper-ruled':
          setPaperStyle('ruled');
          break;
        case 'paper-plain':
          setPaperStyle('plain');
          break;
        case 'paper-grid':
          setPaperStyle('grid');
          break;
        case 'paper-dot':
          setPaperStyle('dot');
          break;
        case 'md': {
          const mdText = `# ${noteTitle}\n\n${editorRef.current?.innerText || ''}`;
          const blob = new Blob([mdText], { type: 'text/markdown' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `${noteTitle.toLowerCase().replace(/\s+/g, '-')}.md`;
          a.click();
          showToast('Markdown exported');
          break;
        }
        case 'print':
          window.print();
          break;
        case 'copy':
          if (editorRef.current) {
            navigator.clipboard.writeText(editorRef.current.innerText);
            showToast('Note plain text copied');
          }
          break;
        default: {
          if (toolId.startsWith('font-')) {
            const rawKey = toolId === 'font-sans' ? 'alata' : toolId === 'font-serif' ? 'merriweather' : toolId === 'font-hand' ? 'caveat' : toolId.replace(/^font-/, '');
            const matched = NOTE_FONT_OPTIONS.find((f) => f.key === rawKey || f.id === toolId);
            if (matched) {
              setFontStyle(matched.key);
              showToast(`Note font: ${matched.label}`);
              triggerSave();
            }
          }
          break;
        }
      }
    }, 20);
  };

  // Standard Mac (Cmd) & Windows (Ctrl) Rich-Text & Pen Studio Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      const inEditor =
        !!editorRef.current &&
        (document.activeElement === editorRef.current ||
          editorRef.current.contains(document.activeElement));

      if (mod && !e.shiftKey && !e.altKey && key === 'k') {
        // Ctrl+K / Cmd+K -> Insert / Edit Link
        e.preventDefault();
        saveRange();
        setLinkLabelInput(window.getSelection()?.toString().trim() || '');
        setLinkUrlInput('https://');
        setIsLinkModalOpen(true);
      } else if (mod && e.shiftKey && key === 'k') {
        e.preventDefault();
        setIsToolsOpen((prev) => !prev);
      } else if (mod && !e.shiftKey && !e.altKey && key === 'l' && inEditor) {
        e.preventDefault();
        saveRange();
        setLinkLabelInput(window.getSelection()?.toString().trim() || '');
        setLinkUrlInput('https://');
        setIsLinkModalOpen(true);
      } else if (mod && key === 's') {
        // Ctrl+S / Cmd+S -> Save Note
        e.preventDefault();
        triggerSave();
        showToast('Note saved');
      } else if (mod && !e.shiftKey && !e.altKey && key === 'b' && inEditor) {
        // Ctrl+B / Cmd+B -> Bold
        e.preventDefault();
        executeCommand('bold');
      } else if (mod && !e.shiftKey && !e.altKey && key === 'i' && inEditor) {
        // Ctrl+I / Cmd+I -> Italic
        e.preventDefault();
        executeCommand('italic');
      } else if (mod && !e.shiftKey && !e.altKey && key === 'u' && inEditor) {
        // Ctrl+U / Cmd+U -> Toggle Single Active Underline Style
        e.preventDefault();
        toggleUnderlineOnOff();
      } else if (mod && !e.shiftKey && !e.altKey && key === 'a' && inEditor && editorRef.current) {
        // Ctrl+A / Cmd+A -> Select all inside active note page editor
        e.preventDefault();
        const range = document.createRange();
        range.selectNodeContents(editorRef.current);
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(range);
        }
      } else if (mod && !e.shiftKey && !e.altKey && (key === 'v' || key === 'x') && inEditor) {
        // Ctrl+V / Cmd+V or Ctrl+X / Cmd+X -> allow native clipboard & schedule save
        setTimeout(() => triggerSave(), 30);
      } else if (mod && e.shiftKey && key === 'x' && inEditor) {
        e.preventDefault();
        executeCommand('strikeThrough');
      } else if (mod && e.shiftKey && (key === '7' || e.code === 'Digit7') && inEditor) {
        e.preventDefault();
        executeCommand('insertOrderedList');
      } else if (mod && e.shiftKey && (key === '8' || e.code === 'Digit8') && inEditor) {
        e.preventDefault();
        executeCommand('insertUnorderedList');
      } else if (mod && e.shiftKey && key === 'l' && inEditor) {
        e.preventDefault();
        executeCommand('justifyLeft');
      } else if (mod && e.shiftKey && key === 'e' && inEditor) {
        e.preventDefault();
        executeCommand('justifyCenter');
      } else if (mod && e.shiftKey && key === 'r' && inEditor) {
        e.preventDefault();
        executeCommand('justifyRight');
      } else if (mod && e.shiftKey && key === 'j' && inEditor) {
        e.preventDefault();
        executeCommand('justifyFull');
      } else if (mod && e.altKey && (key === '1' || e.code === 'Digit1') && inEditor) {
        e.preventDefault();
        executeCommand('formatBlock', 'H1');
      } else if (mod && e.altKey && (key === '2' || e.code === 'Digit2') && inEditor) {
        e.preventDefault();
        executeCommand('formatBlock', 'H2');
      } else if (mod && e.altKey && (key === '3' || e.code === 'Digit3') && inEditor) {
        e.preventDefault();
        executeCommand('formatBlock', 'H3');
      } else if (mod && e.altKey && (key === '0' || e.code === 'Digit0') && inEditor) {
        e.preventDefault();
        executeCommand('formatBlock', 'P');
      } else if (mod && key === ']' && inEditor) {
        e.preventDefault();
        executeCommand('indent');
      } else if (mod && key === '[' && inEditor) {
        e.preventDefault();
        executeCommand('outdent');
      } else if (mod && key === '\\' && inEditor) {
        e.preventDefault();
        executeCommand('removeFormat');
      } else if (mod && !e.altKey && key === 'z') {
        // Ctrl+Z / Cmd+Z (Undo) & Ctrl+Shift+Z / Cmd+Shift+Z (Redo) across Editor & Pen Studio
        if (!isPencilDisabled && isPencilManualDraw) {
          e.preventDefault();
          if (e.shiftKey) {
            handleInkRedo();
          } else {
            handleInkUndo();
          }
        } else if (inEditor) {
          e.preventDefault();
          performHistoryStep(e.shiftKey ? 1 : -1);
        }
      } else if (mod && !e.altKey && key === 'y') {
        // Ctrl+Y / Cmd+Y (Redo) across Editor & Pen Studio
        if (!isPencilDisabled && isPencilManualDraw) {
          e.preventDefault();
          handleInkRedo();
        } else if (inEditor) {
          e.preventDefault();
          performHistoryStep(1);
        }
      } else if (e.key === 'Escape') {
        setIsToolsOpen(false);
        setIsAttachOpen(false);
        setIsBookPickerOpen(false);
        setIsLinkModalOpen(false);
        setOpenColorMenu(null);
        setOpenUnderlineMenu(null);
        setIsPaperMenuOpen(false);
        setIsRulerMenuOpen(false);
        setActiveLinkedPreviewModal(null);
        setActiveTextBoxId(null);
        setBoxColorPickerTarget(null);
        setSelectionPill((p) => ({ ...p, visible: false }));
        setMaximizedWindowId((prev) => (prev === 'note' ? null : prev));
      }
    };
    const handleOutsideColorClick = (ev: PointerEvent) => {
      const target = ev.target as HTMLElement;
      if (!target.closest('.an-color-popover') && !target.closest('.an-color-split')) {
        setOpenColorMenu(null);
        setOpenUnderlineMenu(null);
      }
      if (!target.closest('.an-paper-popover') && !target.closest('[data-paper-trigger]')) {
        setIsPaperMenuOpen(false);
      }
      if (!target.closest('.an-ruler-popover') && !target.closest('[data-ruler-trigger]')) {
        setIsRulerMenuOpen(false);
      }
      if (!target.closest('.an-floating-textbox')) {
        setActiveTextBoxId(null);
        setBoxColorPickerTarget(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerdown', handleOutsideColorClick);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handleOutsideColorClick);
    };
  });

  // Click on interactive note elements (checkboxes, cloze, timestamps, pearl deletion, table focus)
  const handleEditorClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;

    // Callout Delete Button Click
    if (target.classList.contains('callout-del-btn')) {
      e.preventDefault();
      e.stopPropagation();
      const callout = target.closest('.callout');
      if (callout) {
        callout.remove();
        triggerSave();
        showToast('Key pearl callout deleted');
      }
      return;
    }

    // Image selection inside note canvas (for Lock Position, Drag & Delete Picture)
    if (target.tagName === 'IMG') {
      const img = target as HTMLImageElement;
      if (editorRef.current) {
        editorRef.current.querySelectorAll('img[data-img-selected="true"]').forEach((el) => {
          if (el !== img) el.removeAttribute('data-img-selected');
        });
      }
      img.setAttribute('data-img-selected', 'true');
      setSelectedImgEl(img);
      syncSelectedImgOverlay(img);
      return;
    } else if (selectedImgEl) {
      clearSelectedImg();
    }

    // Active Table & Cell detection
    const table = target.closest('table') as HTMLTableElement | null;
    const cell = target.closest('td, th') as HTMLTableCellElement | null;
    setActiveTableEl(table);
    setActiveCellEl(cell);
    if (table) {
      const rawPct = parseInt(table.style.width || '100', 10);
      if (table.style.width?.includes('%') && !isNaN(rawPct)) {
        setTableWidthPct(rawPct);
      } else {
        setTableWidthPct(100);
      }
    }

    // Checkbox toggle
    const box = target.closest('.box');
    if (box) {
      const row = box.closest('.chk');
      if (row) {
        row.classList.toggle('done');
        box.setAttribute('aria-checked', row.classList.contains('done') ? 'true' : 'false');
        triggerSave();
      }
      return;
    }

    // Cloze toggle
    const cloze = target.closest('.cloze');
    if (cloze) {
      cloze.classList.toggle('show');
      return;
    }

    // Internal Page Link pill click inside note body -> Open linked page in Side-Window Book View
    const pageLinkEl = target.closest('[data-page-link]') as HTMLElement | null;
    if (pageLinkEl) {
      e.preventDefault();
      e.stopPropagation();
      const targetIdx = parseInt(pageLinkEl.getAttribute('data-page-link') || '0', 10);
      if (!isNaN(targetIdx) && targetIdx >= 0 && targetIdx < notePages.length) {
        openNoteInSideBookView('__current__', {
          initialPageIdx: targetIdx,
          autoSelectPageIdx: targetIdx,
        });
      }
      return;
    }

    // Cross-Linked Note click inside note body -> Open linked note in Side-Window Book View
    const noteLinkEl = target.closest('[data-note-link]') as HTMLElement | null;
    if (noteLinkEl) {
      e.preventDefault();
      e.stopPropagation();
      const targetNoteId = noteLinkEl.getAttribute('data-note-link') || '';
      if (targetNoteId) {
        openNoteInSideBookView(targetNoteId);
      }
      return;
    }

    // Any Attached External Website Link or Hyperlink click inside note body -> Open in Side-Window Book View
    const anchorEl = target.closest('a[href]') as HTMLAnchorElement | null;
    if (anchorEl) {
      const rawHref = anchorEl.getAttribute('href') || '';
      if (rawHref) {
        e.preventDefault();
        e.stopPropagation();
        if (rawHref.startsWith('#sample-nb-') || rawHref.startsWith('#nb-')) {
          openNoteInSideBookView(rawHref.slice(1));
        } else if (rawHref.startsWith('#page-')) {
          const pNum = parseInt(rawHref.replace('#page-', ''), 10);
          const pIdx = !isNaN(pNum) && pNum >= 1 ? pNum - 1 : 0;
          openNoteInSideBookView('__current__', { initialPageIdx: pIdx, autoSelectPageIdx: pIdx });
        } else {
          openUrlInSideBookView(rawHref, anchorEl.textContent?.trim() || undefined);
        }
        return;
      }
    }

    // If currently relocating a timestamp, relocate it to the clicked position
    if (activeTsPopover?.isRelocating && activeTsPopover.targetEl) {
      const sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        const range = sel.getRangeAt(0);
        range.insertNode(activeTsPopover.targetEl);
        const space = document.createTextNode('\u00A0');
        activeTsPopover.targetEl.after(space);
        triggerSave();
        showToast('Timestamp relocated');
        setActiveTsPopover(null);
        return;
      }
    }

    // Timestamp click: Open options popover (Video Name, Relocate, Lock Position, Play)
    const tsBtn = target.closest('.ts') as HTMLElement;
    if (tsBtn) {
      const resId = tsBtn.dataset.res;
      const targetTime = Number(tsBtn.dataset.t || '0');
      const fallbackVid = tsBtn.dataset.vid;
      const isLocked = tsBtn.dataset.locked === 'true';
      const storedTitle = tsBtn.dataset.title ? decodeURIComponent(tsBtn.dataset.title) : '';
      const matchedRes = resources.find((r) => r.id === resId);
      const matchedWin = videoWindows.find((v) => v.id === resId || v.vid === fallbackVid);
      const videoTitle = storedTitle || matchedRes?.title || matchedWin?.title || 'Lecture Video';

      const rect = tsBtn.getBoundingClientRect();
      setActiveTsPopover({
        targetEl: tsBtn,
        resId,
        vidId: fallbackVid,
        videoTitle,
        timeSec: targetTime,
        isLocked,
        isRelocating: false,
        x: Math.max(16, Math.min(window.innerWidth - 280, rect.left)),
        y: Math.min(window.innerHeight - 200, rect.bottom + 8),
      });
      return;
    }
  };

  const handleEditorTsDragStart = (e: React.DragEvent) => {
    const target = e.target as HTMLElement;
    const tsBtn = target?.closest('.ts') as HTMLElement | null;
    if (tsBtn) {
      if (tsBtn.dataset.locked === 'true') {
        e.preventDefault();
        showToast('Timestamp position is locked. Unlock in options to drag.');
        return;
      }
      e.dataTransfer.setData('text/plain', tsBtn.dataset.t || '0');
      e.dataTransfer.setData('application/achiev-ts-html', tsBtn.outerHTML);
      draggedTsElementRef.current = tsBtn;
    }
  };

  const handleEditorTsDragOver = (e: React.DragEvent) => {
    if (draggedTsElementRef.current) {
      e.preventDefault();
    }
  };

  const handleEditorTsDrop = (e: React.DragEvent) => {
    const tsHtml = e.dataTransfer.getData('application/achiev-ts-html');
    if (tsHtml && draggedTsElementRef.current) {
      e.preventDefault();
      try {
        draggedTsElementRef.current.remove();
      } catch {}
      draggedTsElementRef.current = null;
      let range: Range | null = null;
      if (document.caretRangeFromPoint) {
        range = document.caretRangeFromPoint(e.clientX, e.clientY);
      } else if ((document as any).caretPositionFromPoint) {
        const pos = (document as any).caretPositionFromPoint(e.clientX, e.clientY);
        if (pos) {
          range = document.createRange();
          range.setStart(pos.offsetNode, pos.offset);
          range.collapse(true);
        }
      }
      if (range) {
        const temp = document.createElement('div');
        temp.innerHTML = tsHtml;
        const newEl = temp.firstElementChild;
        if (newEl) {
          range.insertNode(newEl);
          const space = document.createTextNode('\u00A0');
          newEl.after(space);
          triggerSave();
          showToast('Timestamp relocated');
        }
      }
    }
  };

  // Canvas Text Selection Floating Menu Handler
  const handleCanvasMouseUp = () => {
    saveRange();
    setTimeout(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !editorRef.current || !editorRef.current.contains(sel.anchorNode)) {
        setCanvasSelection((p) => (p.visible ? { ...p, visible: false } : p));
        return;
      }
      const text = sel.toString().trim();
      if (!text) {
        setCanvasSelection((p) => (p.visible ? { ...p, visible: false } : p));
        return;
      }
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (rect.width > 0) {
        setCanvasSelection({
          visible: true,
          x: Math.max(100, Math.min(window.innerWidth - 100, rect.left + rect.width / 2)),
          y: Math.max(40, rect.top - 8),
          text,
        });
      }
    }, 15);
  };

  // Table MS Word Operations
  const handleAddRow = (pos: 'above' | 'below') => {
    if (!activeTableEl || !activeCellEl) {
      showToast('Select a table cell first');
      return;
    }
    const row = activeCellEl.closest('tr');
    if (!row) return;
    const idx = row.rowIndex;
    const colCount = row.cells.length;
    const newRow = activeTableEl.insertRow(pos === 'above' ? idx : idx + 1);
    for (let i = 0; i < colCount; i++) {
      const c = newRow.insertCell();
      c.innerHTML = '<br>';
    }
    triggerSave();
    showToast(`Row added ${pos}`);
  };

  const handleAddCol = (pos: 'left' | 'right') => {
    if (!activeTableEl || !activeCellEl) {
      showToast('Select a table cell first');
      return;
    }
    const idx = activeCellEl.cellIndex;
    Array.from(activeTableEl.rows).forEach((r) => {
      const insertAt = pos === 'left' ? idx : idx + 1;
      const c = r.insertCell(insertAt);
      c.innerHTML = '<br>';
    });
    triggerSave();
    showToast(`Column added ${pos}`);
  };

  const handleDeleteRow = () => {
    if (!activeTableEl || !activeCellEl) return;
    const row = activeCellEl.closest('tr');
    if (!row) return;
    if (activeTableEl.rows.length <= 1) {
      handleDeleteTable();
    } else {
      activeTableEl.deleteRow(row.rowIndex);
      triggerSave();
      showToast('Row deleted');
    }
  };

  const handleDeleteCol = () => {
    if (!activeTableEl || !activeCellEl) return;
    const idx = activeCellEl.cellIndex;
    Array.from(activeTableEl.rows).forEach((r) => {
      if (r.cells.length > idx) {
        r.deleteCell(idx);
      }
    });
    triggerSave();
    showToast('Column deleted');
  };

  const handleDeleteTable = () => {
    if (!activeTableEl) return;
    const wrapper = activeTableEl.closest('.an-table-wrapper') || activeTableEl;
    wrapper.remove();
    setActiveTableEl(null);
    setActiveCellEl(null);
    triggerSave();
    showToast('Table deleted');
  };

  const handleCellShading = (colorHex: string) => {
    if (!activeCellEl) {
      showToast('Select a table cell to shade');
      return;
    }
    activeCellEl.style.backgroundColor = colorHex;
    triggerSave();
  };

  // Interactive Table Width Resize, Column Sizing, Padding & MS Word Table Formats
  const handleResizeTableWidth = (pct: number) => {
    if (!activeTableEl) {
      showToast('Select a table first');
      return;
    }
    const clamped = Math.max(40, Math.min(100, pct));
    setTableWidthPct(clamped);
    activeTableEl.style.width = `${clamped}%`;
    triggerSave();
  };

  const handleResizeActiveCol = (deltaPx: number) => {
    if (!activeTableEl || !activeCellEl) {
      showToast('Select a table column to resize');
      return;
    }
    const colIdx = activeCellEl.cellIndex;
    activeTableEl.style.tableLayout = 'fixed';
    const currentW = activeCellEl.getBoundingClientRect().width;
    const nextW = Math.max(54, Math.min(460, Math.round(currentW + deltaPx)));
    Array.from(activeTableEl.rows).forEach((r) => {
      const targetCell = r.cells[colIdx];
      if (targetCell) {
        targetCell.style.width = `${nextW}px`;
      }
    });
    triggerSave();
  };

  const handleTablePadding = (pad: string, label: string) => {
    if (!activeTableEl) return;
    Array.from(activeTableEl.querySelectorAll('th, td')).forEach((el) => {
      (el as HTMLElement).style.padding = pad;
    });
    triggerSave();
    showToast(`Table density: ${label}`);
  };

  const handleApplyTableStyle = (preset: TableStylePreset, borderMode: 'grid' | 'horizontal' | 'none' = tableBorderStyle) => {
    if (!activeTableEl) {
      showToast('Click inside a table to style it');
      return;
    }
    setActiveTableStyleId(preset.id);
    activeTableEl.style.borderCollapse = 'collapse';
    activeTableEl.style.border = borderMode === 'none' ? 'none' : `1px solid ${preset.borderColor}`;

    Array.from(activeTableEl.rows).forEach((row, rIdx) => {
      const isHeader = rIdx === 0 && (row.parentElement?.tagName === 'THEAD' || row.cells[0]?.tagName === 'TH');
      const isStriped = !isHeader && rIdx % 2 === 0;
      Array.from(row.cells).forEach((c) => {
        const cell = c as HTMLElement;
        cell.style.backgroundColor = isHeader ? preset.headerBg : isStriped ? preset.stripeBg : preset.cellBg;
        cell.style.color = isHeader ? preset.headerText : preset.cellText;
        if (borderMode === 'none') {
          cell.style.border = 'none';
        } else if (borderMode === 'horizontal') {
          cell.style.border = 'none';
          cell.style.borderBottom = `1px solid ${preset.borderColor}`;
        } else {
          cell.style.border = `1px solid ${preset.borderColor}`;
        }
      });
    });
    triggerSave();
    showToast(`Table style: ${preset.name}`);
  };

  const handleCycleTableBorders = () => {
    const nextOrder: Array<'grid' | 'horizontal' | 'none'> = ['grid', 'horizontal', 'none'];
    const nextMode = nextOrder[(nextOrder.indexOf(tableBorderStyle) + 1) % nextOrder.length];
    setTableBorderStyle(nextMode);
    const preset = MS_WORD_TABLE_STYLES.find((s) => s.id === activeTableStyleId) || MS_WORD_TABLE_STYLES[0];
    handleApplyTableStyle(preset, nextMode);
  };

  const detectTableHitZone = (e: { clientX: number; clientY: number }, target: HTMLElement) => {
    const ed = editorRef.current;
    if (!ed) return null;
    const gripEl = target.closest('[data-table-grip="move"]') as HTMLElement | null;
    const table = (target.closest('table') || target.closest('.an-table-wrapper')?.querySelector('table')) as HTMLTableElement | null;
    if (!table || !ed.contains(table)) return null;
    const wrapper = (table.closest('.an-table-wrapper') || table) as HTMLElement;
    const tRect = table.getBoundingClientRect();

    if (gripEl) {
      return { kind: 'move' as const, cursor: 'grab', table, wrapper, tRect };
    }

    const nearLeft = Math.abs(e.clientX - tRect.left) <= 11 && e.clientY >= tRect.top - 10 && e.clientY <= tRect.bottom + 10;
    const nearRight = Math.abs(e.clientX - tRect.right) <= 11 && e.clientY >= tRect.top - 10 && e.clientY <= tRect.bottom + 10;
    const nearTop = Math.abs(e.clientY - tRect.top) <= 14 && e.clientX >= tRect.left - 10 && e.clientX <= tRect.right + 10;
    const nearBottom = Math.abs(e.clientY - tRect.bottom) <= 11 && e.clientX >= tRect.left - 10 && e.clientX <= tRect.right + 10;

    if (nearRight && nearBottom) return { kind: 'resize' as const, edge: 'bottom-right' as const, cursor: 'nwse-resize', table, wrapper, tRect };
    if (nearLeft && nearBottom) return { kind: 'resize' as const, edge: 'bottom-left' as const, cursor: 'nesw-resize', table, wrapper, tRect };
    if (nearRight) return { kind: 'resize' as const, edge: 'right' as const, cursor: 'ew-resize', table, wrapper, tRect };
    if (nearLeft) return { kind: 'resize' as const, edge: 'left' as const, cursor: 'ew-resize', table, wrapper, tRect };
    if (nearBottom) return { kind: 'resize' as const, edge: 'bottom' as const, cursor: 'ns-resize', table, wrapper, tRect };
    if (nearTop) return { kind: 'move' as const, cursor: 'grab', table, wrapper, tRect };

    const cell = target.closest('td, th') as HTMLTableCellElement | null;
    if (cell && table.contains(cell)) {
      const cRect = cell.getBoundingClientRect();
      const nearColDivider = Math.abs(cRect.right - e.clientX) <= 7 && cell.cellIndex < (cell.parentElement?.children.length || 1) - 1;
      if (nearColDivider) {
        return { kind: 'col' as const, cursor: 'col-resize', table, wrapper, cell, cRect };
      }
    }
    return null;
  };

  // Hover Table Outer Borders to Move (Top border grab) or Expand/Shrink (Side/Bottom/Corners)
  const handleEditorMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (tableActionRef.current) return;
    const ed = editorRef.current;
    if (!ed) return;
    const target = e.target as HTMLElement;
    const hit = detectTableHitZone(e, target);

    ed.querySelectorAll('.an-table-wrapper[data-table-hover]').forEach((el) => {
      if (!hit || hit.wrapper !== el) el.removeAttribute('data-table-hover');
    });

    if (hit) {
      ed.style.cursor = hit.cursor;
      hit.wrapper.setAttribute('data-table-hover', hit.kind === 'move' ? 'move' : 'resize');
    } else {
      ed.style.cursor = '';
    }
  };

  const handleEditorDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const hit = detectTableHitZone(e, target);
    if (!hit) return;
    e.preventDefault();
    if (hit.kind === 'move') {
      hit.wrapper.style.left = '0px';
      hit.wrapper.style.top = '0px';
      showToast('Table position reset');
    } else if (hit.kind === 'resize') {
      hit.table.style.width = '100%';
      Array.from(hit.table.querySelectorAll('th, td')).forEach((c) => {
        (c as HTMLElement).style.height = '';
        (c as HTMLElement).style.minHeight = '';
      });
      showToast('Table size reset to 100%');
    }
    triggerSave();
  };

  const handleEditorPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.tagName === 'IMG') {
      const img = target as HTMLImageElement;
      if (img.dataset.locked !== 'true') {
        e.preventDefault();
        img.style.position = 'relative';
        const origX = parseFloat(img.dataset.offsetX || '0') || 0;
        const origY = parseFloat(img.dataset.offsetY || '0') || 0;
        const startX = e.clientX;
        const startY = e.clientY;
        document.body.style.cursor = 'grabbing';
        const onImgMove = (ev: PointerEvent) => {
          const nx = Math.round(origX + (ev.clientX - startX));
          const ny = Math.round(origY + (ev.clientY - startY));
          img.dataset.offsetX = String(nx);
          img.dataset.offsetY = String(ny);
          img.style.transform = `translate(${nx}px, ${ny}px)`;
          syncSelectedImgOverlay(img);
        };
        const onImgUp = () => {
          document.body.style.cursor = '';
          window.removeEventListener('pointermove', onImgMove);
          window.removeEventListener('pointerup', onImgUp);
          triggerSave();
        };
        window.addEventListener('pointermove', onImgMove);
        window.addEventListener('pointerup', onImgUp);
      }
      return;
    }
    const hit = detectTableHitZone(e, target);
    if (!hit) return;

    e.preventDefault();
    e.stopPropagation();

    if (hit.kind === 'move') {
      hit.wrapper.style.position = 'relative';
      hit.wrapper.style.zIndex = '18';
      const origLeft = parseFloat(hit.wrapper.style.left || '0') || 0;
      const origTop = parseFloat(hit.wrapper.style.top || '0') || 0;
      hit.wrapper.setAttribute('data-table-active', 'move');
      tableActionRef.current = {
        mode: 'move',
        wrapper: hit.wrapper,
        startX: e.clientX,
        startY: e.clientY,
        origLeft,
        origTop,
      };
      document.body.style.cursor = 'grabbing';
    } else if (hit.kind === 'resize') {
      hit.wrapper.style.position = 'relative';
      hit.table.style.maxWidth = 'none';
      const origLeft = parseFloat(hit.wrapper.style.left || '0') || 0;
      hit.wrapper.setAttribute('data-table-active', 'resize');
      tableActionRef.current = {
        mode: 'resize',
        edge: hit.edge,
        wrapper: hit.wrapper,
        table: hit.table,
        startX: e.clientX,
        startY: e.clientY,
        origW: hit.tRect.width,
        origH: hit.tRect.height,
        origLeft,
      };
      document.body.style.cursor = hit.cursor;
    } else if (hit.kind === 'col' && hit.cell) {
      const colIndex = hit.cell.cellIndex;
      const nextCell = hit.cell.parentElement?.children[colIndex + 1] as HTMLElement | undefined;
      hit.table.style.tableLayout = 'fixed';
      tableActionRef.current = {
        mode: 'col',
        table: hit.table,
        colIndex,
        startX: e.clientX,
        startWidth: hit.cRect.width,
        nextStartWidth: nextCell ? nextCell.getBoundingClientRect().width : 0,
      };
      document.body.style.cursor = 'col-resize';
    }

    document.body.style.userSelect = 'none';

    const onMove = (ev: PointerEvent) => {
      const state = tableActionRef.current;
      if (!state) return;
      if (state.mode === 'move') {
        const dx = ev.clientX - state.startX;
        const dy = ev.clientY - state.startY;
        state.wrapper.style.left = `${Math.round(state.origLeft + dx)}px`;
        state.wrapper.style.top = `${Math.round(state.origTop + dy)}px`;
      } else if (state.mode === 'resize') {
        const dx = ev.clientX - state.startX;
        const dy = ev.clientY - state.startY;
        if (state.edge === 'right' || state.edge === 'bottom-right') {
          const nextW = Math.max(180, Math.min(1400, Math.round(state.origW + dx)));
          state.table.style.width = `${nextW}px`;
        }
        if (state.edge === 'left' || state.edge === 'bottom-left') {
          const nextW = Math.max(180, Math.min(1400, Math.round(state.origW - dx)));
          const appliedDelta = state.origW - nextW;
          state.table.style.width = `${nextW}px`;
          state.wrapper.style.left = `${Math.round(state.origLeft + appliedDelta)}px`;
        }
        if (state.edge === 'bottom' || state.edge === 'bottom-right' || state.edge === 'bottom-left') {
          const rowCount = Math.max(1, state.table.rows.length);
          const totalH = Math.max(rowCount * 28, Math.round(state.origH + dy));
          const perRowH = Math.max(26, Math.round(totalH / rowCount));
          Array.from(state.table.querySelectorAll('th, td')).forEach((el) => {
            (el as HTMLElement).style.height = `${perRowH}px`;
          });
        }
      } else if (state.mode === 'col') {
        const dx = ev.clientX - state.startX;
        const newW = Math.max(48, Math.round(state.startWidth + dx));
        Array.from(state.table.rows).forEach((r) => {
          const c = r.cells[state.colIndex] as HTMLElement | undefined;
          if (c) c.style.width = `${newW}px`;
          if (state.nextStartWidth > 0) {
            const nc = r.cells[state.colIndex + 1] as HTMLElement | undefined;
            if (nc) nc.style.width = `${Math.max(48, Math.round(state.nextStartWidth - dx))}px`;
          }
        });
      }
    };

    const onUp = () => {
      const prev = tableActionRef.current;
      if (prev && (prev.mode === 'move' || prev.mode === 'resize')) {
        prev.wrapper.removeAttribute('data-table-active');
      }
      tableActionRef.current = null;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      triggerSave();
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const applyTextColor = (color: string) => {
    if (color === 'inherit') {
      executeCommand('removeFormat');
      setOpenColorMenu(null);
      return;
    }
    setActiveTextColor(color);
    executeCommand('foreColor', color);
    setOpenColorMenu(null);
  };

  const applyHighlightColor = (color: string) => {
    setActiveHighlightColor(color);
    pushHistorySnapshot();
    restoreRange();
    try {
      document.execCommand('styleWithCSS', false, 'true');
    } catch {}
    const targetCol = color === 'transparent' ? 'transparent' : color;
    const sel = window.getSelection();
    let appliedCustom = false;
    if (sel && sel.rangeCount > 0 && !sel.isCollapsed && editorRef.current?.contains(sel.anchorNode)) {
      const range = sel.getRangeAt(0);
      if (color === 'transparent') {
        editorRef.current.querySelectorAll('mark[data-an-hl], span[style*="background"]').forEach((el) => {
          if (range.intersectsNode(el)) {
            (el as HTMLElement).style.backgroundColor = '';
            if (el.tagName === 'MARK') {
              const p = el.parentNode;
              if (p) {
                while (el.firstChild) p.insertBefore(el.firstChild, el);
                p.removeChild(el);
              }
            }
          }
        });
        appliedCustom = true;
      } else {
        try {
          const mark = document.createElement('mark');
          mark.setAttribute('data-an-hl', 'true');
          mark.style.backgroundColor = targetCol;
          mark.style.color = '#1b130c';
          const frag = range.extractContents();
          mark.appendChild(frag);
          range.insertNode(mark);
          const nr = document.createRange();
          nr.selectNodeContents(mark);
          sel.removeAllRanges();
          sel.addRange(nr);
          appliedCustom = true;
        } catch {
          appliedCustom = false;
        }
      }
    }
    if (!appliedCustom) {
      const ok = document.execCommand('hiliteColor', false, color === 'transparent' ? 'rgba(0,0,0,0)' : color);
      if (!ok) {
        document.execCommand('backColor', false, color === 'transparent' ? 'rgba(0,0,0,0)' : color);
      }
    }
    saveRange();
    pushHistorySnapshot();
    triggerSave();
    setOpenColorMenu(null);
  };

  // Export edited note directly to Ach1ev/Documents on device (Windows, macOS, Android, iOS)
  const buildNoteHtmlExportBlob = () => {
    const safeTitle = (noteTitle || 'Untitled_Note').trim();
    const htmlBody = editorRef.current?.innerHTML || '';
    const snapsHtml = paperVectorSnaps
      .map(
        (s) =>
          `<div style="margin:18px 0;border:1px solid #d6c7b0;border-radius:10px;overflow:hidden;"><div style="padding:6px 10px;background:#f8f3ea;font-weight:700;font-size:12px;">${s.title}</div><div style="position:relative;"><img src="${s.svgDataUrl}" style="width:100%;display:block;"/><svg viewBox="0 0 ${s.width} ${s.height}" style="position:absolute;inset:0;width:100%;height:100%;">${s.strokes
            .map((st) => {
              const d = st.points.map((pt, i) => `${i === 0 ? 'M' : 'L'}${pt[0].toFixed(1)},${pt[1].toFixed(1)}`).join(' ');
              return `<path d="${d}" fill="none" stroke="${st.color}" stroke-width="${st.width}" stroke-linecap="round" stroke-linejoin="round"/>`;
            })
            .join('')}</svg></div></div>`
      )
      .join('');
    const fullDoc = `<!doctype html><html><head><meta charset="utf-8"/><title>${safeTitle}</title><style>body{font-family:Urbanist,sans-serif;max-width:820px;margin:40px auto;padding:24px;color:#23160c;background:#fffdf8;line-height:1.65;}h1{margin-bottom:8px;}</style></head><body><h1>${safeTitle}</h1>${htmlBody}${snapsHtml}</body></html>`;
    return {
      fileName: `${safeTitle.replace(/[^a-zA-Z0-9._-]+/g, '_')}_Achiev.html`,
      blob: new Blob([fullDoc], { type: 'text/html;charset=utf-8' }),
    };
  };

  const handleSaveEditedNoteToDevice = async () => {
    const { fileName, blob } = buildNoteHtmlExportBlob();
    const res = await saveFileToAch1evDeviceFolder(fileName, blob, {
      promptFolderIfMissing: true,
      mimeType: 'text/html',
    });
    showToast(`Saved "${res.fileName}" to ${res.destinationLabel}`);
  };

  // Book Pane Vector SVG Screenshot Capture + Copy to Paper
  const handleCaptureBookVectorScreenshot = () => {
    const targetPane = visiblePanes[0];
    if (!targetPane) {
      showToast('Open a book beside your note first to take a screenshot');
      return;
    }
    const doc = docsList.find((d) => d.id === targetPane.docId);
    const bodyEl = docBodyRefs.current[targetPane.id];
    const w = 720;
    const h = 450;
    const escXml = (s: string) =>
      s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const titleStr = doc?.title || targetPane.tag || 'Open Book';
    const rawText = (bodyEl?.innerText || '').trim();
    const lines = rawText
      ? rawText
          .split(/\n+/)
          .map((l) => l.trim())
          .filter(Boolean)
          .slice(0, 14)
      : [
          `Source: ${titleStr}`,
          doc?.url ? `Document URL: ${doc.url}` : 'Side-by-side textbook viewport snapshot',
          'Vector capture ready — annotate directly with stylus or pencil!',
        ];

    const wrappedLines: string[] = [];
    lines.forEach((line) => {
      let cur = line;
      while (cur.length > 82 && wrappedLines.length < 18) {
        wrappedLines.push(cur.slice(0, 82));
        cur = cur.slice(82);
      }
      if (wrappedLines.length < 18) wrappedLines.push(cur);
    });

    const textElements = wrappedLines
      .map(
        (ln, i) =>
          `<text x="28" y="${96 + i * 20}" font-family="Urbanist, sans-serif" font-size="13" fill="#2b1e14">${escXml(ln)}</text>`
      )
      .join('');

    const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect x="0" y="0" width="${w}" height="${h}" rx="14" fill="#fdfaf3" stroke="#b8975a" stroke-width="2"/>
  <rect x="0" y="0" width="${w}" height="46" rx="14" fill="#f2e6d0"/>
  <rect x="0" y="34" width="${w}" height="12" fill="#f2e6d0"/>
  <line x1="0" y1="46" x2="${w}" y2="46" stroke="#d6c096" stroke-width="1.5"/>
  <circle cx="24" cy="23" r="6" fill="#a47c43"/>
  <text x="40" y="28" font-family="Urbanist, sans-serif" font-size="14" font-weight="700" fill="#3a2414">${escXml(titleStr.slice(0, 64))}</text>
  <text x="${w - 24}" y="27" text-anchor="end" font-family="monospace" font-size="11" fill="#7c5a32">VECTOR SVG</text>
  ${textElements}
  <line x1="24" y1="${h - 28}" x2="${w - 24}" y2="${h - 28}" stroke="#e7dac2" stroke-width="1"/>
  <text x="28" y="${h - 11}" font-family="Urbanist, sans-serif" font-size="10.5" fill="#7c5a32">Captured cleanly in vector SVG — write notes or stylus annotations right on top</text>
</svg>`;

    const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
    setCapturedVectorPreview({
      title: titleStr,
      svgDataUrl,
      svgMarkup,
      width: w,
      height: h,
    });
  };

  const handleCopyVectorScreenshotToPaper = () => {
    if (!capturedVectorPreview) return;
    const newCard: VectorScreenshotCard = {
      id: `vsnap-${Date.now()}`,
      title: capturedVectorPreview.title,
      svgDataUrl: capturedVectorPreview.svgDataUrl,
      width: capturedVectorPreview.width,
      height: capturedVectorPreview.height,
      strokes: [],
    };
    setPaperVectorSnaps((prev) => [...prev, newCard]);
    setCapturedVectorPreview(null);
    triggerSave();
    showToast('Vector screenshot copied onto paper — write over it anytime with pencil!');
  };

  // Voice Note Recorder (Max 15 Minutes = 900 Seconds)
  const stopVoiceNoteRecording = useCallback((limitReached = false) => {
    if (voiceTimerRef.current) {
      clearInterval(voiceTimerRef.current);
      voiceTimerRef.current = null;
    }
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    } catch {}
    setIsRecordingVoice(false);
    if (limitReached) {
      showToast('Reached 15:00 max duration — voice note saved cleanly!');
    }
  }, [showToast]);

  const startVoiceNoteRecording = async () => {
    const liveLimits = getPlanLimits(undefined, resolvedAuthEmail);
    setActivePlanLimits(liveLimits);
    if (!liveLimits.canRecordVoiceNotes) {
      if (isRecordingVoice) {
        stopVoiceNoteRecording(false);
      }
      setShowVoiceUpgradeBanner(true);
      showToast('Upgrade to Chief Fellow Master to record voice notes');
      return;
    }
    if (isRecordingVoice) {
      stopVoiceNoteRecording(false);
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      showToast('Microphone recording is not supported in this browser');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      let mr: MediaRecorder;
      try {
        const preferredMime =
          typeof MediaRecorder.isTypeSupported === 'function' &&
          MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
            ? 'audio/webm;codecs=opus'
            : undefined;
        mr = new MediaRecorder(stream, {
          ...(preferredMime ? { mimeType: preferredMime } : {}),
          audioBitsPerSecond: 32000,
        });
      } catch {
        mr = new MediaRecorder(stream);
      }
      mediaRecorderRef.current = mr;
      const startedAt = Date.now();
      mr.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };
      mr.onstop = () => {
        const blob = new Blob(audioChunksRef.current, { type: mr.mimeType || 'audio/webm' });
        const elapsed = Math.min(MAX_VOICE_SECONDS, Math.max(1, Math.round((Date.now() - startedAt) / 1000)));
        stream.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;

        const saveClipWithUrl = (dataUrl: string) => {
          const clip: NoteVoiceClip = {
            id: `vnote-${Date.now()}`,
            title: `Voice Note ${voiceNotes.length + 1}`,
            durationSec: elapsed,
            dataUrl,
            createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
          setVoiceNotes((prev) => [...prev, clip]);
          setResources((prev) => [
            ...prev,
            {
              id: clip.id,
              type: 'audio',
              title: clip.title,
              url: dataUrl,
              meta: `Voice (${formatTime(elapsed)} / 15:00 max)`,
            },
          ]);
          triggerSave();
          showToast(`Voice note saved (${formatTime(elapsed)})`);
        };

        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            saveClipWithUrl(reader.result);
          } else {
            saveClipWithUrl(URL.createObjectURL(blob));
          }
        };
        reader.onerror = () => saveClipWithUrl(URL.createObjectURL(blob));
        reader.readAsDataURL(blob);
      };

      mr.start(500);
      setVoiceRecSeconds(0);
      setIsRecordingVoice(true);
      voiceTimerRef.current = setInterval(() => {
        setVoiceRecSeconds((prev) => {
          const next = prev + 1;
          if (next >= MAX_VOICE_SECONDS) {
            stopVoiceNoteRecording(true);
            return MAX_VOICE_SECONDS;
          }
          return next;
        });
      }, 1000);
      showToast('Recording voice note (max 15:00)...');
    } catch {
      showToast('Allow microphone permission to record voice notes');
    }
  };

  // Geometry helpers for Whole-Object vs Cursor-Touch-Only Eraser
  const distPointToSegment = (
    px: number,
    py: number,
    ax: number,
    ay: number,
    bx: number,
    by: number
  ): number => {
    const dx = bx - ax;
    const dy = by - ay;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - ax, py - ay);
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  };

  const densifyPoints = (pts: [number, number][], maxStep = 4): [number, number][] => {
    if (pts.length <= 1) return pts;
    const out: [number, number][] = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      const d = Math.hypot(bx - ax, by - ay);
      if (d > maxStep) {
        const steps = Math.ceil(d / maxStep);
        for (let s = 1; s < steps; s++) {
          const f = s / steps;
          out.push([ax + (bx - ax) * f, ay + (by - ay) * f]);
        }
      }
      out.push([bx, by]);
    }
    return out;
  };

  const eraseStrokesWithMode = (
    strokes: InkStrokeItem[],
    ex: number,
    ey: number,
    radius: number,
    mode: 'object' | 'part'
  ): InkStrokeItem[] => {
    if (mode === 'object') {
      return strokes.filter((st) => {
        if (st.points.length === 0) return false;
        if (st.points.length === 1) {
          return Math.hypot(st.points[0][0] - ex, st.points[0][1] - ey) >= radius;
        }
        for (let i = 1; i < st.points.length; i++) {
          if (
            distPointToSegment(
              ex,
              ey,
              st.points[i - 1][0],
              st.points[i - 1][1],
              st.points[i][0],
              st.points[i][1]
            ) < radius
          ) {
            return false;
          }
        }
        return true;
      });
    }

    let changed = false;
    const next: InkStrokeItem[] = [];
    for (const st of strokes) {
      let touchesStroke = false;
      if (st.points.length === 1) {
        touchesStroke = Math.hypot(st.points[0][0] - ex, st.points[0][1] - ey) < radius;
      } else {
        for (let i = 1; i < st.points.length; i++) {
          if (
            distPointToSegment(
              ex,
              ey,
              st.points[i - 1][0],
              st.points[i - 1][1],
              st.points[i][0],
              st.points[i][1]
            ) < radius
          ) {
            touchesStroke = true;
            break;
          }
        }
      }
      if (!touchesStroke) {
        next.push(st);
        continue;
      }

      changed = true;
      const dense = densifyPoints(st.points, 4);
      const segments: [number, number][][] = [];
      let currentRun: [number, number][] = [];
      for (const pt of dense) {
        if (Math.hypot(pt[0] - ex, pt[1] - ey) >= radius) {
          currentRun.push(pt);
        } else if (currentRun.length > 0) {
          if (currentRun.length >= 2) segments.push(currentRun);
          currentRun = [];
        }
      }
      if (currentRun.length >= 2) segments.push(currentRun);

      segments.forEach((segPts, idx) => {
        next.push({
          ...st,
          id:
            idx === 0 && segments.length === 1
              ? st.id
              : `${st.id}__p${idx}_${Math.random().toString(36).slice(2, 6)}`,
          points: segPts,
        });
      });
    }
    return changed ? next : strokes;
  };

  const activeInkPageId =
    notePages[currentActivePageIndex]?.id || notePages[0]?.id || 'pg-0';

  const handleInkUndo = useCallback(() => {
    const pid =
      notePagesRef.current[currentActivePageIndex]?.id ||
      notePagesRef.current[0]?.id ||
      'pg-0';
    setInkUndoMap((prevMap) => {
      const stack = prevMap[pid] || [];
      if (stack.length === 0) return prevMap;
      const previous = stack[stack.length - 1];
      const current = pageInkStrokesRef.current[pid] || [];
      setInkRedoMap((r) => ({ ...r, [pid]: [...(r[pid] || []), current] }));
      setPageInkStrokes((p) => ({ ...p, [pid]: previous }));
      return { ...prevMap, [pid]: stack.slice(0, -1) };
    });
  }, [currentActivePageIndex]);

  const handleInkRedo = useCallback(() => {
    const pid =
      notePagesRef.current[currentActivePageIndex]?.id ||
      notePagesRef.current[0]?.id ||
      'pg-0';
    setInkRedoMap((prevMap) => {
      const stack = prevMap[pid] || [];
      if (stack.length === 0) return prevMap;
      const next = stack[stack.length - 1];
      const current = pageInkStrokesRef.current[pid] || [];
      setInkUndoMap((u) => ({ ...u, [pid]: [...(u[pid] || []), current] }));
      setPageInkStrokes((p) => ({ ...p, [pid]: next }));
      return { ...prevMap, [pid]: stack.slice(0, -1) };
    });
  }, [currentActivePageIndex]);

  const handleClearSheetInk = useCallback(() => {
    const pid =
      notePagesRef.current[currentActivePageIndex]?.id ||
      notePagesRef.current[0]?.id ||
      'pg-0';
    const current = pageInkStrokesRef.current[pid] || [];
    if (current.length === 0) return;
    setInkUndoMap((prev) => ({
      ...prev,
      [pid]: [...(prev[pid] || []).slice(-49), current],
    }));
    setInkRedoMap((prev) => ({ ...prev, [pid]: [] }));
    setPageInkStrokes((prev) => ({ ...prev, [pid]: [] }));
    showToast('Ink cleared from page');
  }, [currentActivePageIndex, showToast]);

  // Sheet & Screenshot SVG Stylus / Pencil Stroke Capture & Eraser (Works across ALL pages)
  const startSheetInkDraw = (
    e: React.PointerEvent<Element>,
    pageIdParam?: string,
    pageIdxParam?: number,
    explicitSheetEl?: HTMLElement | null
  ) => {
    const pid = pageIdParam || notePagesRef.current[0]?.id || 'pg-0';
    const pIdx = typeof pageIdxParam === 'number' ? pageIdxParam : 0;
    const sheetEl =
      explicitSheetEl ||
      pageSheetRefs.current[pid] ||
      (e.currentTarget.closest('.an-sheet, [data-book-page]') as HTMLElement | null) ||
      sheetRef.current;
    if (!sheetEl) return;

    // Tablet touch handling: finger touch must ONLY scroll/move the page unless pen drawing is armed
    if (e.pointerType === 'touch' && !isPencilManualDraw) {
      return;
    }

    setCurrentActivePageIndex(pIdx);
    if (pageEditorRefs.current[pid]) {
      editorRef.current = pageEditorRefs.current[pid];
    }

    if (isEraserActive) {
      e.preventDefault();
      e.stopPropagation();
      try {
        window.getSelection()?.removeAllRanges();
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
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

      const beforeErase = pageInkStrokesRef.current[pid] || [];
      setInkUndoMap((prev) => ({
        ...prev,
        [pid]: [...(prev[pid] || []).slice(-49), beforeErase],
      }));
      setInkRedoMap((prev) => ({ ...prev, [pid]: [] }));
      const rect = sheetEl.getBoundingClientRect();
      const baseRadius = eraserSizeRef.current || 18;
      const radius = eraserModeRef.current === 'object' ? Math.max(baseRadius, 24) : baseRadius;
      const eraseAt = (ev: PointerEvent) => {
        ev.preventDefault();
        const ex = ev.clientX - rect.left;
        const ey = ev.clientY - rect.top;
        setPageInkStrokes((prev) => ({
          ...prev,
          [pid]: eraseStrokesWithMode(prev[pid] || [], ex, ey, radius, eraserModeRef.current),
        }));
      };
      eraseAt(e.nativeEvent);
      const onMove = (ev: PointerEvent) => eraseAt(ev);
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

    if (isPencilDisabled) return;
    const isStylus = e.pointerType === 'pen';
    if (!isStylus && !isPencilManualDraw) return;
    e.preventDefault();
    e.stopPropagation();
    try {
      window.getSelection()?.removeAllRanges();
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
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

    const rect = sheetEl.getBoundingClientRect();
    const toPoint = (ev: PointerEvent): [number, number] => [
      Math.max(0, Math.round((ev.clientX - rect.left) * 10) / 10),
      Math.max(0, Math.round((ev.clientY - rect.top) * 10) / 10),
    ];
    const modeDef = PEN_MODES.find((m) => m.id === penMode);
    const resolvedInkColor = penMode === 'pencil' ? PENCIL_FIXED_COLOR : activeInkColor;
    let currentStroke: InkStrokeItem = {
      id: `ink-${Date.now()}`,
      points: [toPoint(e.nativeEvent)],
      color: resolvedInkColor,
      width: penWidth,
      mode: penMode,
      opacity: modeDef?.defaultOpacity ?? 1,
    };
    setLiveSheetStroke({ pageId: pid, stroke: currentStroke });

    const onMove = (ev: PointerEvent) => {
      ev.preventDefault();
      const pt = toPoint(ev);
      currentStroke = { ...currentStroke, points: [...currentStroke.points, pt] };
      setLiveSheetStroke({ pageId: pid, stroke: currentStroke });
    };
    const onUp = () => {
      cleanupScrollLock();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (currentStroke.points.length >= 2) {
        const before = pageInkStrokesRef.current[pid] || [];
        setInkUndoMap((prev) => ({
          ...prev,
          [pid]: [...(prev[pid] || []).slice(-49), before],
        }));
        setInkRedoMap((prev) => ({ ...prev, [pid]: [] }));
        setPageInkStrokes((prev) => ({
          ...prev,
          [pid]: [...(prev[pid] || []), currentStroke],
        }));
      }
      setLiveSheetStroke(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const startSnapInkDraw = (snap: VectorScreenshotCard, e: React.PointerEvent<SVGSVGElement>) => {
    // Tablet touch handling: finger touch must ONLY scroll/move unless pen drawing is armed
    if (e.pointerType === 'touch' && !isPencilManualDraw) {
      return;
    }
    const svgEl = e.currentTarget;
    const rect = svgEl.getBoundingClientRect();
    const scaleX = snap.width / Math.max(1, rect.width);
    const scaleY = snap.height / Math.max(1, rect.height);
    const toPt = (ev: PointerEvent): [number, number] => [
      Math.max(0, Math.min(snap.width, Math.round((ev.clientX - rect.left) * scaleX * 10) / 10)),
      Math.max(0, Math.min(snap.height, Math.round((ev.clientY - rect.top) * scaleY * 10) / 10)),
    ];

    if (isEraserActive) {
      e.preventDefault();
      e.stopPropagation();
      try {
        window.getSelection()?.removeAllRanges();
        (e.currentTarget as unknown as Element).setPointerCapture?.(e.pointerId);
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

      const baseRadius = eraserSizeRef.current || 18;
      const radius = (eraserModeRef.current === 'object' ? Math.max(baseRadius, 24) : baseRadius) * Math.max(scaleX, scaleY);
      const eraseAt = (ev: PointerEvent) => {
        ev.preventDefault();
        const [ex, ey] = toPt(ev);
        setPaperVectorSnaps((prev) =>
          prev.map((s) =>
            s.id === snap.id
              ? { ...s, strokes: eraseStrokesWithMode(s.strokes, ex, ey, radius, eraserModeRef.current) }
              : s
          )
        );
      };
      eraseAt(e.nativeEvent);
      const onMove = (ev: PointerEvent) => eraseAt(ev);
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

    if (isPencilDisabled) return;
    const isStylus = e.pointerType === 'pen';
    if (!isStylus && !isPencilManualDraw) return;
    e.preventDefault();
    e.stopPropagation();
    try {
      window.getSelection()?.removeAllRanges();
      (e.currentTarget as unknown as Element).setPointerCapture?.(e.pointerId);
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

    const modeDef = PEN_MODES.find((m) => m.id === penMode);
    const resolvedInkColor = penMode === 'pencil' ? PENCIL_FIXED_COLOR : activeInkColor;
    let stroke: InkStrokeItem = {
      id: `sink-${Date.now()}`,
      points: [toPt(e.nativeEvent)],
      color: resolvedInkColor,
      width: penWidth,
      mode: penMode,
      opacity: modeDef?.defaultOpacity ?? 1,
    };
    setLiveSnapStroke({ snapId: snap.id, stroke });
    const onMove = (ev: PointerEvent) => {
      ev.preventDefault();
      stroke = { ...stroke, points: [...stroke.points, toPt(ev)] };
      setLiveSnapStroke({ snapId: snap.id, stroke });
    };
    const onUp = () => {
      cleanupScrollLock();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (stroke.points.length >= 2) {
        setPaperVectorSnaps((prev) =>
          prev.map((s) => (s.id === snap.id ? { ...s, strokes: [...s.strokes, stroke] } : s))
        );
      }
      setLiveSnapStroke(null);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const startSnapMoveDrag = (snap: VectorScreenshotCard, e: React.PointerEvent<HTMLElement>) => {
    if (snap.locked) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = snap.x || 0;
    const origY = snap.y || 0;
    const onMove = (ev: PointerEvent) => {
      const nx = Math.round(origX + (ev.clientX - startX));
      const ny = Math.round(origY + (ev.clientY - startY));
      setPaperVectorSnaps((prev) =>
        prev.map((s) => (s.id === snap.id ? { ...s, x: nx, y: ny } : s))
      );
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      triggerSave();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const startSnapResizeDrag = (
    snap: VectorScreenshotCard,
    cardEl: HTMLElement | null,
    e: React.PointerEvent<HTMLElement>
  ) => {
    if (snap.locked || !cardEl) return;
    e.preventDefault();
    e.stopPropagation();
    const sheetEl = cardEl.closest('.an-sheet') as HTMLElement | null;
    const containerW = Math.max(
      260,
      sheetEl ? sheetEl.clientWidth - 96 : cardEl.parentElement?.clientWidth || 640
    );
    const startX = e.clientX;
    const startPx = cardEl.getBoundingClientRect().width;
    const onMove = (ev: PointerEvent) => {
      const nextPx = startPx + (ev.clientX - startX);
      const pct = Math.max(28, Math.min(100, Math.round((nextPx / containerW) * 100)));
      setPaperVectorSnaps((prev) =>
        prev.map((s) => (s.id === snap.id ? { ...s, displayWidth: pct } : s))
      );
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      triggerSave();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const startSnapCropEdgeDrag = (
    snap: VectorScreenshotCard,
    edge: 'top' | 'right' | 'bottom' | 'left',
    stageEl: HTMLElement | null,
    e: React.PointerEvent<HTMLElement>
  ) => {
    if (!stageEl) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = stageEl.getBoundingClientRect();
    const curL = snap.cropLeft || 0;
    const curR = snap.cropRight || 0;
    const curT = snap.cropTop || 0;
    const curB = snap.cropBottom || 0;
    const onMove = (ev: PointerEvent) => {
      const relX = Math.max(0, Math.min(100, ((ev.clientX - rect.left) / Math.max(1, rect.width)) * 100));
      const relY = Math.max(0, Math.min(100, ((ev.clientY - rect.top) / Math.max(1, rect.height)) * 100));
      setPaperVectorSnaps((prev) =>
        prev.map((s) => {
          if (s.id !== snap.id) return s;
          if (edge === 'left') return { ...s, cropLeft: Math.round(Math.max(0, Math.min(82 - curR, relX))) };
          if (edge === 'right') return { ...s, cropRight: Math.round(Math.max(0, Math.min(82 - curL, 100 - relX))) };
          if (edge === 'top') return { ...s, cropTop: Math.round(Math.max(0, Math.min(82 - curB, relY))) };
          return { ...s, cropBottom: Math.round(Math.max(0, Math.min(82 - curT, 100 - relY))) };
        })
      );
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      triggerSave();
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Cleanup speech recognition & voice recorder on unmount
  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop?.();
      } catch {}
      try {
        if (voiceTimerRef.current) clearInterval(voiceTimerRef.current);
        mediaRecorderRef.current?.stop?.();
        mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
      } catch {}
    };
  }, []);

  // Build Hand-Made Natural Underline SVG Data URL for given stroke thickness
  const buildHandUnderlineBgImage = (thickness: number) => {
    const isDark = document.documentElement.classList.contains('dark');
    const strokeCol = isDark ? '%23e0b068' : '%238f5f2c';
    const sw = Math.max(1, Math.min(6, thickness)).toFixed(1);
    return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='10' viewBox='0 0 72 10'%3E%3Cpath d='M0 5.4 Q7 2.0 14 5.6 T28 4.0 Q36 7.0 44 3.2 T59 5.8 Q66 3.2 72 5.4' fill='none' stroke='${strokeCol}' stroke-width='${sw}' stroke-linecap='round'/%3E%3C/svg%3E")`;
  };

  // Unwrap an underline element cleanly while preserving inner contents
  const unwrapUnderlineNode = (el: HTMLElement): Range | null => {
    const parent = el.parentNode;
    if (!parent) return null;
    const frag = document.createDocumentFragment();
    let firstNode: ChildNode | null = null;
    let lastNode: ChildNode | null = null;
    while (el.firstChild) {
      const child = el.firstChild;
      if (!firstNode) firstNode = child;
      lastNode = child;
      frag.appendChild(child);
    }
    parent.replaceChild(frag, el);
    if (firstNode && lastNode) {
      const r = document.createRange();
      r.setStartBefore(firstNode);
      r.setEndAfter(lastNode);
      return r;
    }
    return null;
  };

  // Unified Single-Type Underline Applicator (Replaces any previous underline style so only ONE style is active at a time)
  const applyUnderlineByMode = (
    mode: 'straight' | 'hand' = underlineMode,
    options?: { forceToggleOff?: boolean; customThickness?: number; keepMenuOpen?: boolean }
  ) => {
    const thickness = options?.customThickness ?? underlineThickness;
    setUnderlineMode(mode);
    if (!options?.keepMenuOpen) {
      setOpenUnderlineMenu(null);
    }
    restoreRange();
    const ed = editorRef.current;
    const sel = window.getSelection();
    if (!ed || !sel || sel.rangeCount === 0) return;

    let range = sel.getRangeAt(0);
    const commonEl =
      range.commonAncestorContainer.nodeType === 1
        ? (range.commonAncestorContainer as HTMLElement)
        : range.commonAncestorContainer.parentElement;

    const existingHand = commonEl?.closest('.an-hand-underline') as HTMLElement | null;
    const existingStraight = commonEl?.closest('.an-straight-underline, u') as HTMLElement | null;

    // If user clicked the main toggle button while this exact underline style is already active, turn it OFF
    if (
      options?.forceToggleOff ||
      (mode === 'hand' && existingHand && ed.contains(existingHand) && !options?.customThickness) ||
      (mode === 'straight' && existingStraight && ed.contains(existingStraight) && !options?.customThickness)
    ) {
      if (existingHand && ed.contains(existingHand)) {
        const nextR = unwrapUnderlineNode(existingHand);
        if (nextR) {
          sel.removeAllRanges();
          sel.addRange(nextR);
        }
      }
      if (existingStraight && ed.contains(existingStraight)) {
        const nextR = unwrapUnderlineNode(existingStraight);
        if (nextR) {
          sel.removeAllRanges();
          sel.addRange(nextR);
        }
      }
      try {
        if (document.queryCommandState('underline')) {
          document.execCommand('underline', false);
        }
      } catch {}
      setIsUnderlineEnabled(false);
      saveRange();
      triggerSave();
      showToast('Underline Off');
      return;
    }

    // 1. Strip ANY previous underline style first so only ONE underline style is ever active at a time
    if (existingHand && ed.contains(existingHand)) {
      const nextR = unwrapUnderlineNode(existingHand);
      if (nextR) {
        sel.removeAllRanges();
        sel.addRange(nextR);
        range = nextR;
      }
    }
    if (existingStraight && ed.contains(existingStraight)) {
      const nextR = unwrapUnderlineNode(existingStraight);
      if (nextR) {
        sel.removeAllRanges();
        sel.addRange(nextR);
        range = nextR;
      }
    }
    // Also unwrap any inner underline elements inside a non-collapsed range selection
    if (!range.collapsed) {
      try {
        if (document.queryCommandState('underline')) {
          document.execCommand('underline', false);
        }
      } catch {}
    }

    // 2. Apply the newly selected single underline style with current thickness
    const span = document.createElement('span');
    if (mode === 'hand') {
      span.className = 'an-hand-underline';
      span.setAttribute('data-ul-type', 'hand');
      span.setAttribute('data-ul-thickness', String(thickness));
      span.style.backgroundImage = buildHandUnderlineBgImage(thickness);
      span.style.paddingBottom = `${Math.max(4, Math.round(thickness * 2.2))}px`;
      span.style.textDecoration = 'none';
    } else {
      span.className = 'an-straight-underline';
      span.setAttribute('data-ul-type', 'straight');
      span.setAttribute('data-ul-thickness', String(thickness));
      span.style.textDecoration = 'underline';
      span.style.textDecorationThickness = `${thickness}px`;
      span.style.textUnderlineOffset = '3px';
    }

    if (range.collapsed) {
      const zwsp = document.createTextNode('\u200B');
      span.appendChild(zwsp);
      range.insertNode(span);
      const nextRange = document.createRange();
      nextRange.setStart(zwsp, 1);
      nextRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(nextRange);
    } else {
      const extracted = range.extractContents();
      // Remove any nested old underline wrappers inside extracted fragment
      extracted.querySelectorAll?.('.an-hand-underline, .an-straight-underline, u').forEach((nested) => {
        const p = nested.parentNode;
        if (p) {
          while (nested.firstChild) p.insertBefore(nested.firstChild, nested);
          p.removeChild(nested);
        }
      });
      span.appendChild(extracted);
      range.insertNode(span);
      const nextRange = document.createRange();
      nextRange.selectNodeContents(span);
      sel.removeAllRanges();
      sel.addRange(nextRange);
    }

    setIsUnderlineEnabled(true);
    saveRange();
    triggerSave();
    showToast(
      mode === 'hand'
        ? `Hand-Made Underline active (${thickness.toFixed(1)}px)`
        : `Straight Underline active (${thickness.toFixed(1)}px)`
    );
  };

  // Integrated On/Off Toggle inside the main Underline button
  const toggleUnderlineOnOff = () => {
    restoreRange();
    const ed = editorRef.current;
    const sel = window.getSelection();
    if (ed && sel && sel.rangeCount > 0) {
      const r = sel.getRangeAt(0);
      const commonEl =
        r.commonAncestorContainer.nodeType === 1
          ? (r.commonAncestorContainer as HTMLElement)
          : r.commonAncestorContainer.parentElement;
      const hasExisting =
        commonEl?.closest('.an-hand-underline, .an-straight-underline, u') ||
        document.queryCommandState?.('underline');
      if (hasExisting) {
        applyUnderlineByMode(underlineMode, { forceToggleOff: true });
        return;
      }
    }
    applyUnderlineByMode(underlineMode);
  };

  // Live Underline Thickness Slider Handler
  const handleChangeUnderlineThickness = (nextThickness: number) => {
    setUnderlineThickness(nextThickness);
    const ed = editorRef.current;
    if (!ed) return;
    ed.style.setProperty('--an-ul-thickness', `${nextThickness}px`);
    restoreRange();
    const sel = window.getSelection();
    let updatedAny = false;
    if (sel && sel.rangeCount > 0) {
      const r = sel.getRangeAt(0);
      const commonEl =
        r.commonAncestorContainer.nodeType === 1
          ? (r.commonAncestorContainer as HTMLElement)
          : r.commonAncestorContainer.parentElement;
      const activeHand = commonEl?.closest('.an-hand-underline') as HTMLElement | null;
      const activeStraight = commonEl?.closest('.an-straight-underline, u') as HTMLElement | null;
      if (activeHand && ed.contains(activeHand)) {
        activeHand.setAttribute('data-ul-thickness', String(nextThickness));
        activeHand.style.backgroundImage = buildHandUnderlineBgImage(nextThickness);
        activeHand.style.paddingBottom = `${Math.max(4, Math.round(nextThickness * 2.2))}px`;
        updatedAny = true;
      } else if (activeStraight && ed.contains(activeStraight)) {
        activeStraight.setAttribute('data-ul-thickness', String(nextThickness));
        activeStraight.style.textDecorationThickness = `${nextThickness}px`;
        updatedAny = true;
      }
    }
    if (!updatedAny) {
      // Also update existing underlines in the active sheet so the slider feedback is immediate
      ed.querySelectorAll<HTMLElement>('.an-hand-underline').forEach((el) => {
        el.setAttribute('data-ul-thickness', String(nextThickness));
        el.style.backgroundImage = buildHandUnderlineBgImage(nextThickness);
        el.style.paddingBottom = `${Math.max(4, Math.round(nextThickness * 2.2))}px`;
      });
      ed.querySelectorAll<HTMLElement>('.an-straight-underline, u').forEach((el) => {
        el.setAttribute('data-ul-thickness', String(nextThickness));
        el.style.textDecorationThickness = `${nextThickness}px`;
      });
    }
    saveRange();
    triggerSave();
  };

  const openUnderlineDropdown = (ev: React.MouseEvent<HTMLButtonElement>) => {
    ev.stopPropagation();
    if (openUnderlineMenu) {
      setOpenUnderlineMenu(null);
      return;
    }
    const rect = ev.currentTarget.getBoundingClientRect();
    const clampedLeft = Math.max(12, Math.min(window.innerWidth - 260, rect.left - 32));
    const clampedTop = Math.min(window.innerHeight - 250, rect.bottom + 6);
    setOpenUnderlineMenu({ left: clampedLeft, top: clampedTop });
  };

  // Detect Mouse Hover Over Outer Border of Paper Sheet (Right, Bottom, Bottom-Right)
  const detectSheetBorderEdge = (
    e: { clientX: number; clientY: number },
    el: HTMLElement
  ): 'right' | 'bottom' | 'bottom-right' | null => {
    const r = el.getBoundingClientRect();
    const threshold = 14;
    const nearRight = Math.abs(e.clientX - r.right) <= threshold;
    const nearBottom = Math.abs(e.clientY - r.bottom) <= threshold;
    if (nearRight && nearBottom) return 'bottom-right';
    if (nearRight) return 'right';
    if (nearBottom) return 'bottom';
    return null;
  };

  // Mouse-hold & drag stretch along Right/Bottom/Bottom-Right borders of paper sheet
  const handleSheetEdgePointerDown = (
    edge: 'right' | 'bottom' | 'bottom-right',
    e: React.PointerEvent<HTMLElement>
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = sheetWidthPx;
    const startHeight = sheetMinHeightPx;
    setIsDraggingSheetWidth(true);
    setHoverSheetEdge(edge);

    const cursorMap = {
      right: 'ew-resize',
      bottom: 'ns-resize',
      'bottom-right': 'nwse-resize',
    };
    document.body.style.cursor = cursorMap[edge];
    document.body.style.userSelect = 'none';

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (edge === 'right' || edge === 'bottom-right') {
        const nextW = Math.max(340, Math.min(1600, Math.round(startWidth + dx * 2)));
        setSheetWidthPx(nextW);
      }
      if (edge === 'bottom' || edge === 'bottom-right') {
        const nextH = Math.max(360, Math.min(2400, Math.round(startHeight + dy)));
        setSheetMinHeightPx(nextH);
      }
    };

    const onUp = () => {
      setIsDraggingSheetWidth(false);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Speech-to-Text dictation directly into note editor
  const toggleSpeechToText = () => {
    if (isDictating) {
      try {
        recognitionRef.current?.stop?.();
      } catch {}
      setIsDictating(false);
      showToast('Speech dictation stopped');
      return;
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast('Speech to text is not supported in this browser');
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = 'en-US';
      rec.onresult = (ev: any) => {
        let spoken = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          if (ev.results[i].isFinal) {
            spoken += ev.results[i][0].transcript + ' ';
          }
        }
        const cleaned = spoken.trim();
        if (cleaned) {
          insertHtmlAtCursor(cleaned + ' ');
        }
      };
      rec.onerror = () => {
        setIsDictating(false);
        showToast('Microphone unavailable or permission denied');
      };
      rec.onend = () => {
        setIsDictating(false);
      };
      recognitionRef.current = rec;
      rec.start();
      setIsDictating(true);
      showToast('Listening… speak into your microphone');
    } catch {
      setIsDictating(false);
      showToast('Could not start speech recognition');
    }
  };

  // Correct Spellings & tidy capitalization across text nodes inside note editor
  const handleCorrectSpellings = () => {
    const ed = editorRef.current;
    if (!ed) return;
    const TYPO_MAP: Record<string, string> = {
      teh: 'the',
      adn: 'and',
      taht: 'that',
      waht: 'what',
      wich: 'which',
      recieve: 'receive',
      recieved: 'received',
      seperate: 'separate',
      seperated: 'separated',
      occurence: 'occurrence',
      accomodate: 'accommodate',
      definately: 'definitely',
      untill: 'until',
      becuase: 'because',
      thier: 'their',
      symtom: 'symptom',
      symtoms: 'symptoms',
      diagnois: 'diagnosis',
      prognosys: 'prognosis',
      inflamation: 'inflammation',
      hemorhage: 'hemorrhage',
      haemmorhage: 'haemorrhage',
      pnuemonia: 'pneumonia',
      diarhea: 'diarrhea',
      diarhhea: 'diarrhea',
      hypertention: 'hypertension',
      hypotention: 'hypotension',
      tachicardia: 'tachycardia',
      bradicardia: 'bradycardia',
      osteoporosys: 'osteoporosis',
      pharamcology: 'pharmacology',
      patophysiology: 'pathophysiology',
      anatmy: 'anatomy',
      medicin: 'medicine',
      treatement: 'treatment',
      dosge: 'dosage',
      patinet: 'patient',
      prescripion: 'prescription',
      antibotic: 'antibiotic',
      imediate: 'immediate',
      immediatly: 'immediately',
      recomand: 'recommend',
      recomend: 'recommend',
      neccessary: 'necessary',
      necesary: 'necessary',
      occassion: 'occasion',
    };

    let fixCount = 0;
    const walker = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    let cur = walker.nextNode();
    while (cur) {
      nodes.push(cur as Text);
      cur = walker.nextNode();
    }

    nodes.forEach((node) => {
      if (!node.nodeValue) return;
      let val = node.nodeValue;
      // Normalize accidental multi-spaces
      const spaced = val.replace(/ {2,}/g, ' ');
      if (spaced !== val) {
        val = spaced;
        fixCount += 1;
      }
      // Replace known misspellings preserving leading capital case
      val = val.replace(/\b([A-Za-z]+)\b/g, (word) => {
        const mapped = TYPO_MAP[word.toLowerCase()];
        if (!mapped || mapped === word.toLowerCase()) return word;
        fixCount += 1;
        if (word[0] === word[0].toUpperCase() && word[0] !== word[0].toLowerCase()) {
          return mapped[0].toUpperCase() + mapped.slice(1);
        }
        return mapped;
      });
      // Sentence-initial capitalization after punctuation + whitespace
      const capped = val.replace(/([.!?]\s+)([a-z])/g, (_, pre, ch) => {
        fixCount += 1;
        return pre + ch.toUpperCase();
      });
      val = capped;
      if (val !== node.nodeValue) {
        node.nodeValue = val;
      }
    });

    ed.focus();
    triggerSave();
    showToast(
      fixCount > 0
        ? `Corrected ${fixCount} spelling & formatting issue${fixCount === 1 ? '' : 's'}`
        : 'Spellcheck complete — text looks clean'
    );
  };

  const openSplitColorMenu = (type: 'text' | 'highlight', ev: React.MouseEvent<HTMLButtonElement>) => {
    ev.stopPropagation();
    if (openColorMenu?.type === type) {
      setOpenColorMenu(null);
      return;
    }
    const rect = ev.currentTarget.getBoundingClientRect();
    const popWidth = 256;
    const clampedLeft = Math.max(12, Math.min(window.innerWidth - popWidth - 12, rect.left - 24));
    const clampedTop = Math.min(window.innerHeight - 280, rect.bottom + 6);
    setOpenColorMenu({ type, left: clampedLeft, top: clampedTop });
  };

  // Ask Gemini AI for Selected Medical Term
  const handleAskGeminiForSelectedText = async (text: string) => {
    if (!text) return;
    if (!getPlanLimits().canUseGemini) {
      setCanvasSelection((p) => ({ ...p, visible: false }));
      openSubscriptionUpgradeModal({
        title: 'Unlock Gemini AI Explanations (₹300/mo)',
        message: 'Inline Gemini AI concept explanations inside Create a Note require the ₹300/mo Master Ultimate plan.',
        requiredPlanId: 'master-ultimate',
      });
      return;
    }
    setGeminiExplainTerm(text);
    setIsGeminiLoading(true);
    setCanvasSelection((p) => ({ ...p, visible: false }));

    try {
      const res = await fetch('/api/gemini/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ term: text, context: 'Medical Pharmacology & Pathology High Yield Review' }),
      });
      if (res.ok) {
        const data = await res.json();
        setGeminiExplanation(data.explanation || data.summary || `Clinical summary for "${text}": High-yield mechanism and diagnostic significance.`);
      } else {
        throw new Error('Fallback explanation');
      }
    } catch {
      setGeminiExplanation(
        `High-yield clinical summary for "${text}": Key physiological mechanism, first-line management protocol, and USMLE/NEET question points.`
      );
    } finally {
      setIsGeminiLoading(false);
    }
  };

  // Toggle page selection inside Side-Window Book View for Library Notes
  const toggleSidePageSelection = (docId: string, pageIdx: number) => {
    setSelectedSidePagesMap((prev) => {
      const cur = prev[docId] || [];
      const exists = cur.includes(pageIdx);
      const next = exists ? cur.filter((i) => i !== pageIdx) : [...cur, pageIdx].sort((a, b) => a - b);
      return { ...prev, [docId]: next };
    });
  };

  const handleInsertSelectedSidePagesIntoCurrentNote = (
    doc: DocumentItem,
    mode: 'inline' | 'new-pages'
  ) => {
    const pagesList = doc.notePagesList || [];
    const selectedIndices = selectedSidePagesMap[doc.id] || [];
    if (selectedIndices.length === 0) {
      showToast('Click on one or more pages in the Side View window to select them first');
      return;
    }
    const editedForDoc = editedSidePagesMap[doc.id] || {};
    const selectedPayloads = selectedIndices
      .map((idx) => {
        const pg = pagesList[idx];
        if (!pg) return null;
        return {
          idx,
          title: pg.title || `${doc.title} · Page ${idx + 1}`,
          html: editedForDoc[idx] !== undefined ? editedForDoc[idx] : pg.contentHtml,
        };
      })
      .filter(Boolean) as Array<{ idx: number; title: string; html: string }>;

    if (selectedPayloads.length === 0) return;

    if (mode === 'inline') {
      const combinedHtml = selectedPayloads
        .map(
          (p) =>
            `<div style="margin:14px 0;padding:12px 14px;border-radius:12px;border:1.5px solid rgba(164,124,67,0.45);background:rgba(164,124,67,0.06);"><div style="font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#8a5a24;margin-bottom:6px;">📄 Imported &amp; Editable Page from ${doc.title} (Page ${p.idx + 1}: ${p.title})</div>${p.html}</div><p><br></p>`
        )
        .join('');
      if (editorRef.current) {
        editorRef.current.innerHTML = (editorRef.current.innerHTML || '') + combinedHtml;
      }
      setNotePages((prev) =>
        prev.map((pg, i) =>
          i === currentActivePageIndex
            ? {
                ...pg,
                contentHtml: editorRef.current ? editorRef.current.innerHTML : pg.contentHtml + combinedHtml,
              }
            : pg
        )
      );
      triggerSave();
      showToast(`Inserted ${selectedPayloads.length} selected page(s) into current page — freely editable!`);
    } else {
      const createdPages = selectedPayloads.map((p, i) => ({
        id: `pg-imp-${Date.now()}-${i}`,
        title: `${p.title} (from ${doc.short || doc.title})`,
        contentHtml: p.html,
      }));
      const targetNewIdx = notePages.length;
      setNotePages((prev) => [...prev, ...createdPages]);
      setCurrentActivePageIndex(targetNewIdx);
      setTimeout(() => {
        triggerSave();
        const el = document.getElementById(`an-page-sheet-${targetNewIdx}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      showToast(`Added ${createdPages.length} selected page(s) as new editable note page(s)!`);
    }
  };

  // Helper to render Document Body
  const renderDocContent = (doc: DocumentItem | undefined, zoom: number, searchQuery: string) => {
    if (!doc) return <div className="p-8 text-center text-stone-400">Document not found</div>;

    // Interactive Library Note / Linked Note View with Click-to-Select Pages & Direct Live Editing
    if (doc.type === 'book' && doc.notePagesList && doc.notePagesList.length > 0) {
      const selectedIndices = selectedSidePagesMap[doc.id] || [];
      const editedForDoc = editedSidePagesMap[doc.id] || {};

      return (
        <div className="space-y-3">
          {/* Sticky Page Selection & Editable Import Toolbar */}
          <div className="sticky top-0 z-20 mx-2 mt-2 p-2.5 rounded-xl border border-[#A47C43]/50 bg-[#fdf8ee]/95 dark:bg-[#1a110b]/95 backdrop-blur-md shadow-md flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-[#A47C43] text-white font-mono text-[11px] font-bold">
                {selectedIndices.length} / {doc.notePagesList.length} Selected
              </span>
              <span className="text-[11px] font-medium text-stone-700 dark:text-[#efe4d4]">
                Click any page to select &amp; edit its content directly
              </span>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  const allIdx = doc.notePagesList!.map((_, i) => i);
                  setSelectedSidePagesMap((prev) => ({
                    ...prev,
                    [doc.id]: selectedIndices.length === allIdx.length ? [] : allIdx,
                  }));
                }}
                className="px-2 py-1 rounded-lg border border-stone-300 dark:border-[#3d291c] hover:border-[#A47C43] text-[11px] font-semibold cursor-pointer"
              >
                {selectedIndices.length === doc.notePagesList.length ? 'Clear Selection' : 'Select All'}
              </button>

              <button
                type="button"
                disabled={selectedIndices.length === 0}
                onClick={() => handleInsertSelectedSidePagesIntoCurrentNote(doc, 'inline')}
                className="px-2.5 py-1 rounded-lg bg-[#A47C43] hover:bg-[#8d6834] disabled:opacity-40 text-white text-[11px] font-bold cursor-pointer disabled:cursor-not-allowed transition-colors"
                title="Insert selected page(s) into your active note page so you can edit them"
              >
                + Insert into Current Page
              </button>

              <button
                type="button"
                disabled={selectedIndices.length === 0}
                onClick={() => handleInsertSelectedSidePagesIntoCurrentNote(doc, 'new-pages')}
                className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white text-[11px] font-bold cursor-pointer disabled:cursor-not-allowed transition-colors"
                title="Append selected page(s) as new editable page(s) in your current note"
              >
                + Add as New Note Page(s)
              </button>
            </div>
          </div>

          {doc.notePagesList.map((pg, idx) => {
            const isSelected = selectedIndices.includes(idx);
            const currentHtml = editedForDoc[idx] !== undefined ? editedForDoc[idx] : pg.contentHtml;
            return (
              <section
                key={pg.id || idx}
                data-side-note-doc={doc.id}
                data-side-page={idx}
                onClick={() => {
                  if (!isSelected) {
                    toggleSidePageSelection(doc.id, idx);
                  }
                }}
                className={`an-page transition-all ${
                  isSelected
                    ? 'ring-2 ring-[#A47C43] border-[#A47C43] shadow-lg'
                    : 'hover:border-[#A47C43]/60 cursor-pointer'
                }`}
                style={{ '--z': zoom } as React.CSSProperties}
              >
                {/* Page Selection Header Bar */}
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleSidePageSelection(doc.id, idx);
                  }}
                  className={`mb-3 px-3 py-1.5 rounded-lg border flex items-center justify-between gap-2 cursor-pointer select-none ${
                    isSelected
                      ? 'bg-[#A47C43]/15 border-[#A47C43] text-[#5c351c] dark:text-amber-200'
                      : 'bg-stone-100/80 dark:bg-[#1f140d] border-stone-300 dark:border-[#382518] text-stone-700 dark:text-stone-300'
                  }`}
                >
                  <div className="flex items-center gap-2 font-mono text-xs font-bold">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {}}
                      className="accent-[#A47C43] w-3.5 h-3.5 cursor-pointer"
                    />
                    <span>
                      Page {idx + 1}: {pg.title || `Page ${idx + 1}`}
                    </span>
                  </div>
                  <span className="text-[10.5px] font-mono font-semibold">
                    {isSelected ? '✓ Selected · Click text below to edit directly' : 'Click to select page'}
                  </span>
                </div>

                {/* Page Content (Directly Editable when Selected!) */}
                <div
                  contentEditable={isSelected}
                  suppressContentEditableWarning
                  onClick={(e) => {
                    if (isSelected) {
                      e.stopPropagation();
                    }
                  }}
                  onBlur={(e) => {
                    const updatedHtml = e.currentTarget.innerHTML;
                    setEditedSidePagesMap((prev) => ({
                      ...prev,
                      [doc.id]: {
                        ...(prev[doc.id] || {}),
                        [idx]: updatedHtml,
                      },
                    }));
                  }}
                  className={
                    isSelected
                      ? 'outline-none rounded-lg p-2 ring-1 ring-amber-500/40 bg-amber-500/[0.03]'
                      : ''
                  }
                  dangerouslySetInnerHTML={{ __html: currentHtml }}
                />
                <div className="an-page-pno">— Page {idx + 1} —</div>
              </section>
            );
          })}
        </div>
      );
    }

    if (doc.type === 'book' && doc.pages) {
      return (
        <>
          {doc.pages.map((pageHtml, idx) => {
            let processedHtml = pageHtml;
            if (searchQuery.trim().length >= 2) {
              const regex = new RegExp(`(${searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
              processedHtml = pageHtml.replace(regex, '<mark class="hit">$1</mark>');
            }
            return (
              <section
                key={idx}
                className="an-page"
                data-page={idx}
                style={{ '--z': zoom } as React.CSSProperties}
              >
                <div dangerouslySetInnerHTML={{ __html: processedHtml }} />
                <div className="an-page-pno">— {idx + 1} —</div>
              </section>
            );
          })}
        </>
      );
    }

    if (doc.type === 'web' && doc.url) {
      return (
        <div className="an-web">
          <div className="bar">
            <Globe className="w-3.5 h-3.5 text-stone-500" />
            <span>{doc.url}</span>
            <a href={doc.url} target="_blank" rel="noopener noreferrer">
              Open <ExternalLink className="w-3 h-3 ml-0.5" />
            </a>
          </div>
          <iframe src={doc.url} title={doc.title} />
          <small>Some websites block embedding — click Open to view them in a new browser tab.</small>
        </div>
      );
    }

    if (doc.type === 'pdf' && doc.url) {
      const handlePdfClipToPaper = (clip: PdfWorkspaceClipPayload) => {
        const card: VectorScreenshotCard = {
          id: clip.id,
          title: clip.title,
          svgDataUrl: clip.dataUrl,
          width: clip.width || 720,
          height: clip.height || 480,
          strokes: [],
        };
        setPaperVectorSnaps((prev) => [...prev, card]);
        triggerSave();
        showToast(
          clip.clipType === 'pen-boundary'
            ? 'Pen-clipped PDF area added to paper — draw notes right on top!'
            : 'PDF screenshot added to paper!'
        );
      };

      const handlePdfExtractTextToNote = (payload: PdfWorkspaceTextPayload) => {
        const esc = (s: string) =>
          s
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
        const html = `<div class="callout"><span class="ci">${esc(payload.title)} · P.${payload.pageNumber}</span><div>${esc(payload.text).replace(/\n/g, '<br/>')}</div><button class="callout-del-btn" contenteditable="false" title="Delete excerpt">✕</button></div><p><br></p>`;
        insertHtmlAtCursor(html);
        triggerSave();
        showToast(`Extracted PDF text (P.${payload.pageNumber}) inserted into note`);
      };

      return (
        <div className="an-file-view flex-col w-full h-full">
          <PdfWorkspace
            docId={doc.id}
            srcUrl={doc.url}
            title={doc.title}
            zoom={zoom}
            searchQuery={searchQuery}
            compact
            onScreenshotToNote={handlePdfClipToPaper}
            onPenClipToNote={handlePdfClipToPaper}
            onExtractTextToNote={handlePdfExtractTextToNote}
          />
        </div>
      );
    }

    if (doc.type === 'image' && doc.url) {
      return (
        <div className="an-file-view">
          <img src={doc.url} alt={doc.title} />
        </div>
      );
    }

    return null;
  };

  // Filter visible, minimized, and closed panes
  const visiblePanes = docPanes.filter((p) => !p.isClosed && !p.isMinimized);
  const minimizedPanes = docPanes.filter((p) => !p.isClosed && p.isMinimized);
  const closedPanes = docPanes.filter((p) => p.isClosed);
  const isNoteVisible = !isNoteClosed && !isNoteMinimized;

  // Dynamic Grid Style for Workspace with Windows Folder Mouse Cursor Resize Joystick & Swappable Split Order
  const getDynamicWsStyle = (): React.CSSProperties => {
    const isBookActive = visiblePanes.length > 0 && layout !== 'focus' && maximizedWindowId !== 'note';
    const basePadding: React.CSSProperties = isBookActive
      ? { padding: '10px 14px 14px' }
      : { padding: 0 };
    const padStyle: React.CSSProperties = {
      ...basePadding,
      ...(wsLeftPadPct > 0 || wsRightPadPct > 0
        ? {
            paddingLeft: wsLeftPadPct > 0 ? `${wsLeftPadPct}%` : isBookActive ? '14px' : '0px',
            paddingRight: wsRightPadPct > 0 ? `${wsRightPadPct}%` : isBookActive ? '14px' : '0px',
          }
        : {}),
    };
    const isNoteFirst = noteSplitOrder === 'note-first';

    if (maximizedWindowId) {
      return {
        gridTemplateColumns: '1fr',
        gridTemplateRows: '1fr',
        padding: 0,
        gap: 0,
      };
    }
    if (layout === 'focus' || !isBookActive) {
      return {
        gridTemplateColumns: '1fr',
        padding: 0,
        gap: 0,
        ...padStyle,
      };
    }
    if (layout === 'split') {
      if (visiblePanes.length === 1 && isNoteVisible) {
        return {
          gridTemplateColumns: isNoteFirst
            ? `${Math.max(18, Math.min(82, 100 - splitRatio))}% 14px minmax(0, 1fr)`
            : `${splitRatio}% 14px minmax(0, 1fr)`,
          gap: 0,
          ...padStyle,
        };
      }
      if (visiblePanes.length === 2 && isNoteVisible) {
        const halfDoc = Math.max(15, Math.round(splitRatio * 0.5));
        const noteColPct = Math.max(18, Math.min(70, 100 - splitRatio));
        return {
          gridTemplateColumns: isNoteFirst
            ? `${noteColPct}% 14px ${halfDoc}% 14px minmax(0, 1fr)`
            : `${halfDoc}% 14px ${halfDoc}% 14px minmax(0, 1fr)`,
          gap: 0,
          ...padStyle,
        };
      }
      if (visiblePanes.length > 0 && isNoteVisible) {
        return {
          gridTemplateColumns: isNoteFirst
            ? `minmax(0, 1.25fr) 14px repeat(${visiblePanes.length}, minmax(0, 1fr))`
            : `repeat(${visiblePanes.length}, minmax(0, 1fr)) 14px minmax(0, 1.25fr)`,
          gap: 0,
          ...padStyle,
        };
      }
      return { gridTemplateColumns: '1fr', ...padStyle };
    }
    if (layout === 'triple') {
      if (visiblePanes.length === 2 && isNoteVisible) {
        const noteColPct = Math.max(18, 100 - tripleRatios[0] - tripleRatios[1]);
        return {
          gridTemplateColumns: isNoteFirst
            ? `${noteColPct}% 14px ${tripleRatios[0]}% 14px minmax(0, 1fr)`
            : `${tripleRatios[0]}% 14px ${tripleRatios[1]}% 14px minmax(0, 1fr)`,
          gap: 0,
          ...padStyle,
        };
      }
      if (visiblePanes.length === 1 && isNoteVisible) {
        return {
          gridTemplateColumns: isNoteFirst
            ? `${Math.max(18, Math.min(82, 100 - splitRatio))}% 14px minmax(0, 1fr)`
            : `${splitRatio}% 14px minmax(0, 1fr)`,
          gap: 0,
          ...padStyle,
        };
      }
      if (visiblePanes.length > 0 && isNoteVisible) {
        return {
          gridTemplateColumns: isNoteFirst
            ? `minmax(0, 1.25fr) 14px repeat(${visiblePanes.length}, minmax(0, 1fr))`
            : `repeat(${visiblePanes.length}, minmax(0, 1fr)) 14px minmax(0, 1.25fr)`,
          gap: 0,
          ...padStyle,
        };
      }
      return { gridTemplateColumns: '1fr', ...padStyle };
    }
    if (layout === 'stacked') {
      if (visiblePanes.length > 0 && isNoteVisible) {
        return {
          gridTemplateColumns: `repeat(${visiblePanes.length}, minmax(0, 1fr))`,
          gridTemplateRows: isNoteFirst
            ? `${Math.max(18, Math.min(82, 100 - stackedRatio))}% 14px minmax(0, 1fr)`
            : `${stackedRatio}% 14px minmax(0, 1fr)`,
          gap: 0,
          ...padStyle,
        };
      }
      return {
        gridTemplateColumns: '1fr',
        gridTemplateRows: '1fr',
        ...padStyle,
      };
    }
    return padStyle;
  };

  useAutoSectionTour('create_note');

  return (
    <div
      className={`atelier-note-root ${maximizedWindowId === 'note' ? 'is-note-fullscreen' : ''}`}
      data-atelier-theme={activeDesign}
    >
      {/* 1. Shell Top Header Bar */}
      <header className="an-top">
        <div className="an-title-wrap" data-tour="create-note-save-organize">
          <input
            className="an-title-in"
            aria-label="Note title"
            value={noteTitle}
            onChange={(e) => {
              setNoteTitle(e.target.value);
              triggerSave();
            }}
          />
        </div>

        <div data-tour="create-note-pdf-workspace" className="inline-flex items-center gap-1.5 flex-wrap">
          {/* Layout Switcher Segments - Single & Notebook View */}
          <div className="an-seg layouts" role="group" aria-label="Workspace layout">
            <button
              type="button"
              className="an-layout-toggle-btn"
              aria-pressed={layout === 'focus' && noteViewMode === 'single'}
              onClick={() => {
                setLayout('focus');
                setNoteViewMode('single');
                setMaximizedWindowId(null);
              }}
              title="Single page view"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Single</span>
            </button>
            <button
              type="button"
              className="an-layout-toggle-btn"
              aria-pressed={noteViewMode === 'book'}
              onClick={() => {
                // If the note currently has only 1 page, automatically append a blank second page
                if (notePages.length <= 1) {
                  handleAddPageBreak();
                }
                setNoteViewMode('book');
                setLayout('focus');
                setMaximizedWindowId(null);
              }}
              title="Notebook View — two pages side-by-side like a physical notebook"
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>Notebook View</span>
            </button>
          </div>

          {/* Open Book Button in Header */}
          <button
            className="an-btn flex items-center gap-1"
            style={{ borderColor: 'var(--an-brass)', color: 'var(--an-brass)' }}
            onClick={() => {
              setBookPickerSubModal(null);
              setIsBookPickerOpen(true);
            }}
            title="Open book in side add-on window beside note"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="lbl">Side Book Window</span>
          </button>
        </div>

        {/* Attach Button in Header */}
        <button
          type="button"
          className="an-btn"
          style={{ borderColor: 'var(--an-brass)', color: 'var(--an-brass)' }}
          onClick={() => setIsAttachOpen(true)}
          title="Attach a resource (YouTube, Web, PDF, Image, Audio)"
        >
          <Paperclip className="w-3.5 h-3.5" />
          <span className="lbl">Attach</span>
        </button>

        {/* Attachments Drawer Toggle Icon right next to Attach button */}
        <button
          type="button"
          className="an-icon-btn"
          onClick={() => setIsAttachmentsDrawerOpen((p) => !p)}
          title="Toggle attachments panel"
          aria-pressed={isAttachmentsDrawerOpen}
        >
          <Layers className="w-3.5 h-3.5 text-[#A47C43]" />
        </button>

        {/* Interactive Tour Button */}
        <TourTriggerButton sectionId="create_note" />
      </header>

      {/* Subwindow Dock: Appears when any book or note is minimized or closed (hidden in note fullscreen) */}
      {maximizedWindowId !== 'note' &&
        (minimizedPanes.length > 0 || isNoteMinimized || isNoteClosed || closedPanes.length > 0) && (
        <div className="an-win-dock">
          <div className="an-dock-label">
            <Folders className="w-3.5 h-3.5 text-[#A47C43]" />
            <span>Subwindows:</span>
          </div>

          {/* Minimized document windows */}
          {minimizedPanes.map((pane) => {
            const doc = docsList.find((d) => d.id === pane.docId);
            return (
              <button
                key={pane.id}
                className="an-dock-pill"
                onClick={() => handleRestorePane(pane.id)}
                title="Click to restore this book window"
              >
                <span className="an-dock-dot" />
                <BookOpen className="w-3.5 h-3.5 text-[#A47C43]" />
                <span>
                  {pane.tag}: {doc?.short || doc?.title}
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-[#A47C43] transition-colors" />
              </button>
            );
          })}

          {/* Minimized Note */}
          {isNoteMinimized && (
            <button
              className="an-dock-pill note group"
              onClick={() => {
                setIsNoteMinimized(false);
                setIsNoteClosed(false);
              }}
              title="Click to restore note sheet"
            >
              <span className="an-dock-dot note" />
              <PenLine className="w-3.5 h-3.5 text-[#A47C43]" />
              <span>Note: {noteTitle}</span>
              <ChevronRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-[#A47C43] transition-colors" />
            </button>
          )}

          {/* Reopen Closed Book Windows */}
          {closedPanes.map((pane) => {
            const doc = docsList.find((d) => d.id === pane.docId);
            return (
              <button
                key={pane.id}
                className="an-dock-pill"
                style={{ opacity: 0.75, borderStyle: 'dashed' }}
                onClick={() => handleRestorePane(pane.id)}
                title="Click to reopen closed book window"
              >
                <Plus className="w-3 h-3 text-stone-400" />
                <span>Reopen {doc?.short || pane.tag}</span>
              </button>
            );
          })}

          {/* Quick Add Book Action */}
          <button
            className="an-dock-add-btn"
            onClick={() => {
              setBookPickerSubModal(null);
              setIsBookPickerOpen(true);
            }}
            title="Open another book or upload document"
          >
            <Plus className="w-3 h-3" />
            <span>Open Book</span>
          </button>
        </div>
      )}

      {/* Mobile Panels Segment */}
      <div className="an-mtabs an-seg" role="tablist">
        {visiblePanes.map((pane) => (
          <button
            key={pane.id}
            role="tab"
            aria-pressed={mobileTab === pane.id}
            onClick={() => setMobileTab(pane.id)}
          >
            {pane.tag}
          </button>
        ))}
        {isNoteVisible && (
          <button
            role="tab"
            aria-pressed={mobileTab === 'note'}
            onClick={() => setMobileTab('note')}
          >
            Note
          </button>
        )}
      </div>

      {/* 2. Main Workspace Layout */}
      <section
        ref={wsRef as any}
        className={`an-ws has-resizer ${
          visiblePanes.length > 0 && layout !== 'focus' && maximizedWindowId !== 'note'
            ? 'has-open-book'
            : 'no-book'
        } ${maximizedWindowId ? 'has-maximized' : ''} ${
          isDraggingWsSplitter ? 'is-resizing' : ''
        }`}
        data-layout={layout}
        data-m={mobileTab}
        style={getDynamicWsStyle()}
      >
        {/* Dynamic Document Subwindows (Supports 1, 2, 3 or more open books + Drag Swap & Hover Edge Resize!) */}
        {layout !== 'focus' &&
          visiblePanes.map((pane, idx) => {
            const doc = docsList.find((d) => d.id === pane.docId) || docsList[0];
            const isPaneMaximized = maximizedWindowId === pane.id;
            const isNoteFirst = noteSplitOrder === 'note-first' && isNoteVisible;
            const docGridStyle: React.CSSProperties | undefined = isPaneMaximized
              ? undefined
              : layout === 'stacked'
              ? { gridRow: isNoteFirst ? 3 : 1, gridColumn: `${idx + 1}` }
              : visiblePanes.length > 1
              ? {
                  gridRow: 1,
                  gridColumn: isNoteFirst ? 3 + idx * 2 : 1 + idx * 2,
                }
              : isNoteVisible
              ? { gridRow: 1, gridColumn: isNoteFirst ? 3 : 1 }
              : undefined;

            return (
              <React.Fragment key={pane.id}>
                <div
                  className={`an-pane an-doc ${isPaneMaximized ? 'is-maximized' : ''} ${
                    draggedSplitPane === pane.id ? 'is-dragging-pane' : ''
                  } ${dropTargetPane === pane.id ? 'is-drop-target' : ''}`}
                  data-pane-id={pane.id}
                  style={docGridStyle}
                  onDragOver={(e) => handlePaneDragOver(pane.id, e)}
                  onDragLeave={() => {
                    if (dropTargetPane === pane.id) setDropTargetPane(null);
                  }}
                  onDrop={(e) => handlePaneDrop(pane.id, e)}
                >
                {/* Hover-to-Resize Right Border */}
                {!isPaneMaximized && layout !== 'stacked' && (
                  <div
                    className="an-pane-edge-rz right"
                    title="Drag right border to resize window thickness"
                    onPointerDown={(e) =>
                      handleEdgeResizePointerDown('right', 'doc', idx, visiblePanes.length, e)
                    }
                  />
                )}

                {/* Window Folder Header Bar (Drag to Swap Book ↔ Note) */}
                <div
                  className="an-pane-h"
                  draggable={!isPaneMaximized}
                  onDragStart={(e) => handlePaneDragStart(pane.id, e)}
                  onDragEnd={handlePaneDragEnd}
                  title="Drag header or grip to swap Book and Note positions"
                >
                  <span
                    className="an-drag-handle"
                    draggable={!isPaneMaximized}
                    onDragStart={(e) => handlePaneDragStart(pane.id, e)}
                    onDragEnd={handlePaneDragEnd}
                    title="Drag to swap Book & Note position"
                  >
                    <GripVertical className="w-3.5 h-3.5" />
                  </span>
                  <span className={`an-tag ${pane.tagColorClass || ''}`}>{pane.tag}</span>

                  <label className="an-doc-pick">
                    <span className="sr-only">Choose document</span>
                    <select
                      value={pane.docId}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDocPanes((prev) =>
                          prev.map((p) => (p.id === pane.id ? { ...p, docId: val } : p))
                        );
                      }}
                    >
                      {docsList.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.title}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </label>

                  <div className="an-mini">
                    {doc?.type === 'book' && (
                      <>
                        <button
                          className="an-icon-btn"
                          title="Zoom out"
                          onClick={() => {
                            setDocPanes((prev) =>
                              prev.map((p) =>
                                p.id === pane.id
                                  ? { ...p, zoom: Math.max(0.7, +(p.zoom - 0.1).toFixed(1)) }
                                  : p
                              )
                            );
                          }}
                        >
                          <ZoomOut className="w-3.5 h-3.5" />
                        </button>
                        <button
                          className="an-icon-btn"
                          title="Zoom in"
                          onClick={() => {
                            setDocPanes((prev) =>
                              prev.map((p) =>
                                p.id === pane.id
                                  ? { ...p, zoom: Math.min(1.6, +(p.zoom + 0.1).toFixed(1)) }
                                  : p
                              )
                            );
                          }}
                        >
                          <ZoomIn className="w-3.5 h-3.5" />
                        </button>
                        <button
                          className="an-icon-btn"
                          aria-pressed={pane.searchOpen}
                          title="Search in document"
                          onClick={() => {
                            setDocPanes((prev) =>
                              prev.map((p) =>
                                p.id === pane.id ? { ...p, searchOpen: !p.searchOpen } : p
                              )
                            );
                          }}
                        >
                          <Search className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}

                    <button
                      className="an-icon-btn"
                      aria-pressed={syncScroll}
                      title="Sync scroll between documents"
                      onClick={() => {
                        setSyncScroll((s) => !s);
                        showToast(!syncScroll ? 'Scroll sync on' : 'Scroll sync off');
                      }}
                    >
                      <Link2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Window Folder Controls: Minimise, Expand/Maximise, Close */}
                  <div className="an-win-controls" role="toolbar" aria-label="Window controls">
                    <button
                      className="an-win-btn min"
                      title="Minimise window"
                      onClick={() => handleMinimizePane(pane.id)}
                      aria-label="Minimise"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      className="an-win-btn max"
                      title={isPaneMaximized ? 'Restore window size' : 'Expand / Maximise window'}
                      onClick={() => handleToggleMaximizePane(pane.id)}
                      aria-label={isPaneMaximized ? 'Restore' : 'Maximise'}
                    >
                      {isPaneMaximized ? (
                        <Minimize2 className="w-3.5 h-3.5 pointer-events-none" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 pointer-events-none" />
                      )}
                    </button>
                    <button
                      className="an-win-btn close"
                      title="Close window"
                      onClick={() => handleClosePane(pane.id)}
                      aria-label="Close"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Search Row */}
                <div className={`an-search-row ${pane.searchOpen ? 'on' : ''}`}>
                  <Search className="w-3.5 h-3.5 text-stone-400" />
                  <input
                    placeholder={`Search ${doc?.short || doc?.title}…`}
                    value={pane.searchQuery}
                    onChange={(e) => {
                      const query = e.target.value;
                      const count =
                        query.length >= 2
                          ? (doc?.pages?.join(' ').match(new RegExp(query, 'gi')) || []).length
                          : 0;
                      const hits = query.length >= 2 ? (count ? `${count} matches` : 'No matches') : '';
                      setDocPanes((prev) =>
                        prev.map((p) =>
                          p.id === pane.id ? { ...p, searchQuery: query, searchHits: hits } : p
                        )
                      );
                    }}
                  />
                  <span>{pane.searchHits}</span>
                </div>

                {/* Document Body */}
                <div
                  className="an-doc-body"
                  ref={(el) => {
                    docBodyRefs.current[pane.id] = el;
                  }}
                  onScroll={(e) => handleDocScroll(e, pane.id)}
                >
                  {renderDocContent(doc, pane.zoom, pane.searchQuery)}
                </div>
              </div>

              {/* Sub-splitter between open books in multi-book split view */}
              {layout !== 'stacked' &&
                !maximizedWindowId &&
                idx < visiblePanes.length - 1 && (
                  <div
                    className={`an-splitter-track ${
                      dragSplitterType === (layout === 'triple' ? 'triple-1' : 'sub-1')
                        ? 'is-dragging'
                        : ''
                    }`}
                    style={{
                      gridRow: 1,
                      gridColumn:
                        noteSplitOrder === 'note-first' && isNoteVisible
                          ? 4 + idx * 2
                          : 2 + idx * 2,
                    }}
                    onPointerDown={(e) =>
                      handleSplitterPointerDown(layout === 'triple' ? 'triple-1' : 'sub-1', e)
                    }
                    onDoubleClick={() =>
                      layout === 'triple' ? setTripleRatios([33, 33]) : setSplitRatio(50)
                    }
                    title="Drag mouse cursor to resize subwindows · Double-click to balance 50/50"
                  >
                    <div className="an-splitter-line" />
                    <div
                      className="an-splitter-joystick"
                      role="separator"
                      aria-orientation="vertical"
                    >
                      <div className="an-joystick-grip">
                        <span className="grip-dot" />
                        <span className="grip-dot" />
                        <span className="grip-dot" />
                      </div>
                    </div>
                  </div>
                )}
            </React.Fragment>
          );
        })}

        {/* Main Joystick Splitter between Documents and Note */}
        {layout !== 'focus' &&
          !maximizedWindowId &&
          visiblePanes.length > 0 &&
          isNoteVisible && (
            <div
              className={`an-splitter-track ${layout === 'stacked' ? 'horizontal' : ''} ${
                dragSplitterType ===
                (layout === 'stacked' ? 'stacked' : layout === 'triple' ? 'triple-2' : 'split')
                  ? 'is-dragging'
                  : ''
              }`}
              style={
                layout === 'stacked'
                  ? { gridRow: 2, gridColumn: '1 / -1' }
                  : {
                      gridRow: 1,
                      gridColumn:
                        noteSplitOrder === 'note-first'
                          ? 2
                          : visiblePanes.length * 2,
                    }
              }
              onPointerDown={(e) =>
                handleSplitterPointerDown(
                  layout === 'stacked' ? 'stacked' : layout === 'triple' ? 'triple-2' : 'split',
                  e
                )
              }
              onDoubleClick={() => {
                if (layout === 'stacked') setStackedRatio(50);
                else if (layout === 'triple') setTripleRatios([33, 33]);
                else setSplitRatio(50);
              }}
              title="Drag mouse cursor to resize split windows · Double-click to balance 50/50"
            >
              <div className="an-splitter-line" />
              <div
                className="an-splitter-joystick"
                role="separator"
                aria-orientation={layout === 'stacked' ? 'horizontal' : 'vertical'}
              >
                <div className="an-joystick-grip">
                  <span className="grip-dot" />
                  <span className="grip-dot" />
                  <span className="grip-dot" />
                </div>
                {isDraggingWsSplitter && (
                  <div className="an-joystick-tooltip">
                    {layout === 'stacked'
                      ? `Top ${stackedRatio}% | Bottom ${100 - stackedRatio}%`
                      : layout === 'triple'
                      ? `Doc 2: ${tripleRatios[1]}% | Note: ${Math.max(15, 100 - tripleRatios[0] - tripleRatios[1])}%`
                      : `${splitRatio}% | ${100 - splitRatio}%`}
                  </div>
                )}
              </div>
            </div>
          )}

        {/* Note Pane with Matching Window Folder Controls + Drag Swap & Hover Edge Resize */}
        {isNoteVisible && (
          <div
            className={`an-pane an-note ${maximizedWindowId === 'note' ? 'is-maximized' : ''} ${
              draggedSplitPane === 'note' ? 'is-dragging-pane' : ''
            } ${dropTargetPane === 'note' ? 'is-drop-target' : ''}`}
            style={
              maximizedWindowId === 'note'
                ? undefined
                : layout === 'stacked'
                ? {
                    gridRow: noteSplitOrder === 'note-first' && visiblePanes.length > 0 ? 1 : 3,
                    gridColumn: '1 / -1',
                  }
                : layout !== 'focus' && visiblePanes.length > 0
                ? {
                    gridRow: 1,
                    gridColumn:
                      noteSplitOrder === 'note-first' ? 1 : visiblePanes.length * 2 + 1,
                  }
                : undefined
            }
            onDragOver={(e) => handlePaneDragOver('note', e)}
            onDragLeave={() => {
              if (dropTargetPane === 'note') setDropTargetPane(null);
            }}
            onDrop={(e) => handlePaneDrop('note', e)}
          >
            {/* Hover-to-Resize Right Border on Note Window */}
            {maximizedWindowId !== 'note' && layout !== 'stacked' && (
              <div
                className="an-pane-edge-rz right"
                title="Drag right border to resize Note window thickness"
                onPointerDown={(e) =>
                  handleEdgeResizePointerDown('right', 'note', 0, visiblePanes.length, e)
                }
              />
            )}

            {/* Single Slideable Basic Ribbon + Add Tools + More (always visible in normal & fullscreen) */}
            <div
              className="an-note-ribbon"
              data-tour="create-note-editor"
              role="toolbar"
              aria-label="Note formatting and features"
              onMouseDown={(e) => {
                const target = e.target as HTMLElement;
                if (!target.closest('select, input, textarea')) {
                  saveRange();
                  e.preventDefault();
                } else {
                  saveRange();
                }
              }}
            >
              {layout !== 'focus' && visiblePanes.length > 0 && maximizedWindowId !== 'note' && (
                <span
                  className="an-drag-handle"
                  draggable
                  onDragStart={(e) => handlePaneDragStart('note', e)}
                  onDragEnd={handlePaneDragEnd}
                  title="Drag to swap Create Note & Book position"
                >
                  <GripVertical className="w-3.5 h-3.5" />
                </span>
              )}
              {/* Standalone Text / Scroll Mode Button */}
              <button
                type="button"
                className={`an-pencil-toggle-btn px-2.5 py-1.5 rounded-xl ${
                  !isPencilManualDraw && !isEraserActive ? 'is-drawing' : ''
                }`}
                aria-pressed={!isPencilManualDraw && !isEraserActive}
                onClick={() => {
                  setIsPencilManualDraw(false);
                  setIsPencilDisabled(false);
                  if (isEraserActive) setIsEraserActive(false);
                  showToast('Text & Scroll mode active');
                }}
                title="Text & Scroll Mode (Click to type and scroll pages)"
              >
                <Type className="w-3.5 h-3.5 shrink-0" />
                <span>Text</span>
              </button>

              {/* Integrated PenStudio Split Pen Button + Down-Arrow Supplement (Colors, Pen Types & Width) */}
              <div data-tour="create-note-pen-studio" className="inline-flex items-center gap-1 shrink-0">
              <PenStudioToolbar
                activeMode={penMode}
                onSelectMode={(nextMode) => {
                  setPenMode(nextMode);
                  showToast(`Pen Studio: ${PEN_MODES.find((m) => m.id === nextMode)?.label || nextMode}`);
                }}
                activeColor={penMode === 'pencil' ? PENCIL_FIXED_COLOR : activeInkColor}
                onSelectColor={(col) => setActiveInkColor(col)}
                strokeWidth={penWidth}
                onChangeWidth={(w) => setPenWidth(w)}
                isDrawingActive={!isPencilDisabled && isPencilManualDraw}
                onActivateDrawing={() => {
                  setIsPencilManualDraw(true);
                  setIsPencilDisabled(false);
                  setIsEraserActive(false);
                }}
                isEraserActive={isEraserActive}
                canUndo={(inkUndoMap[activeInkPageId] || []).length > 0}
                canRedo={(inkRedoMap[activeInkPageId] || []).length > 0}
                onUndo={handleInkUndo}
                onRedo={handleInkRedo}
                onClearInk={handleClearSheetInk}
                onOpenFullStudio={() => window.dispatchEvent(new CustomEvent('achiev_open_pen_studio'))}
              />

              {/* Rubber (Eraser) Feature with Size Spectrum & 2 Modes */}
              <div className="relative inline-flex items-center" ref={eraserPopoverRef}>
                <button
                  type="button"
                  className={`an-pencil-toggle-btn p-2 rounded-xl ${isEraserActive ? 'is-drawing bg-amber-500/20 text-[#A47C43]' : ''}`}
                  onClick={() => {
                    if (!isEraserActive) {
                      setIsEraserActive(true);
                      setIsEraserMenuOpen(true);
                      showToast(`Eraser active (${eraserSize}px) — choose size & mode`);
                    } else {
                      setIsEraserMenuOpen((prev) => !prev);
                    }
                  }}
                  title="Eraser (Size Spectrum & Modes)"
                >
                  <Eraser className="w-4 h-4 shrink-0 text-amber-700 dark:text-amber-400" />
                </button>

                {isEraserMenuOpen && (
                  <div
                    className="absolute left-0 top-full mt-1.5 z-50 w-64 rounded-xl border p-2.5 shadow-2xl backdrop-blur-md space-y-2.5 animate-in fade-in zoom-in-95 duration-100"
                    style={{
                      background: 'var(--an-paper)',
                      borderColor: 'var(--an-line)',
                      color: 'var(--an-ink)',
                    }}
                  >
                    <div className="flex items-center justify-between pb-1 border-b border-[var(--an-line)]">
                      <span className="text-[11px] font-bold uppercase tracking-wider opacity-80" style={{ color: 'var(--an-muted)' }}>
                        Eraser Spectrum
                      </span>
                      <span className="font-mono text-xs font-bold text-[#A47C43]">{eraserSize}px</span>
                    </div>

                    {/* Mode Selection */}
                    <div className="space-y-1">
                      <div className="text-[10px] font-semibold text-[var(--an-muted)]">Eraser Mode</div>
                      <div className="grid grid-cols-2 gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEraserMode('object');
                            setIsEraserActive(true);
                            showToast('Eraser: Whole object active');
                          }}
                          className={`px-2 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors cursor-pointer border ${
                            isEraserActive && eraserMode === 'object'
                              ? 'bg-amber-500/20 border-amber-500/50 font-bold text-[#A47C43]'
                              : 'border-[var(--an-line)] hover:bg-black/5 dark:hover:bg-white/5'
                          }`}
                        >
                          <span>Whole object</span>
                          {isEraserActive && eraserMode === 'object' && <Check className="w-3 h-3 text-[#A47C43]" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEraserMode('part');
                            setIsEraserActive(true);
                            showToast('Eraser: Pin point active');
                          }}
                          className={`px-2 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors cursor-pointer border ${
                            isEraserActive && eraserMode === 'part'
                              ? 'bg-amber-500/20 border-amber-500/50 font-bold text-[#A47C43]'
                              : 'border-[var(--an-line)] hover:bg-black/5 dark:hover:bg-white/5'
                          }`}
                        >
                          <span>Pin point</span>
                          {isEraserActive && eraserMode === 'part' && <Check className="w-3 h-3 text-[#A47C43]" />}
                        </button>
                      </div>
                    </div>



                    {/* Size Spectrum Range Slider & Visual Tip Indicator */}
                    <div className="space-y-1 pt-0.5">
                      <div className="flex items-center justify-between text-[10px] font-medium text-[var(--an-muted)]">
                        <span>Adjust Thickness</span>
                        <div className="flex items-center gap-1.5">
                          <span
                            className="inline-block rounded-full bg-amber-500/40 border border-amber-600/60 align-middle"
                            style={{
                              width: `${Math.max(6, Math.min(20, eraserSize / 2.5))}px`,
                              height: `${Math.max(6, Math.min(20, eraserSize / 2.5))}px`,
                            }}
                          />
                        </div>
                      </div>
                      <input
                        type="range"
                        min={6}
                        max={60}
                        step={2}
                        value={eraserSize}
                        onChange={(e) => {
                          setEraserSize(Number(e.target.value));
                          setIsEraserActive(true);
                        }}
                        className="w-full accent-[#A47C43] cursor-pointer"
                      />
                    </div>
                  </div>
                )}
              </div>
              </div>

              <button
                type="button"
                disabled={!canRibbonScrollLeft}
                className={`an-ribbon-slide-btn ${!canRibbonScrollLeft ? 'opacity-25 cursor-not-allowed pointer-events-none' : ''}`}
                title={canRibbonScrollLeft ? 'Scroll ribbon left' : 'Ribbon start reached'}
                aria-label="Scroll ribbon left"
                onClick={() => handleScrollRibbon(-180)}
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>

              <div className="an-ribbon-scroll" ref={ribbonScrollRef}>
                <button
                  type="button"
                  data-tour="create-note-pdf-clipping"
                  className="an-ribbon-feat"
                  title={
                    layout !== 'focus' && visiblePanes.length > 0
                      ? 'Take a Vector SVG screenshot or pen-boundary clip from the open side book into your note'
                      : 'Open a Side Book PDF to clip diagrams, pen-boundary regions, or extract text into your note'
                  }
                  onClick={() => {
                    if (layout !== 'focus' && visiblePanes.length > 0) {
                      handleCaptureBookVectorScreenshot();
                    } else {
                      setBookPickerSubModal(null);
                      setIsBookPickerOpen(true);
                      showToast('Select a textbook PDF to clip diagrams or extract text into your note');
                    }
                  }}
                >
                  <Camera className="w-4 h-4 text-[#8f5f2c] dark:text-[#c49257]" />
                  <span>Clip / Screenshot</span>
                </button>

                <button
                  type="button"
                  data-tour="create-note-voice-audio"
                  className={`an-icon-btn relative ${isRecordingVoice ? 'text-red-600 dark:text-red-400 font-bold' : ''}`}
                  title={
                    activePlanLimits.canRecordVoiceNotes
                      ? 'Record a voice note directly in this note (up to 15 minutes)'
                      : 'Upgrade to Chief Fellow Master to record voice notes'
                  }
                  aria-label={
                    activePlanLimits.canRecordVoiceNotes
                      ? 'Record voice note'
                      : 'Upgrade to Chief Fellow Master to record voice notes'
                  }
                  onClick={() => void startVoiceNoteRecording()}
                >
                  {isRecordingVoice ? (
                    <MicOff className="w-4 h-4 text-red-600 animate-pulse" />
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      {!activePlanLimits.canRecordVoiceNotes && (
                        <Lock className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400 absolute -top-0.5 -right-0.5" />
                      )}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  className="an-icon-btn"
                  title="Choose from 5 auto-created Achiev Med Notes templates"
                  onClick={() => setIsTemplatePickerOpen(true)}
                >
                  <LayoutTemplate className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  className="an-icon-btn"
                  title="Insert interactive tick box / checklist"
                  onClick={() =>
                    insertHtmlAtCursor(
                      '<div class="chk"><span class="box" contenteditable="false" role="checkbox" aria-checked="false" tabindex="0"></span><span>New item</span></div>'
                    )
                  }
                >
                  <ListChecks className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  className="an-icon-btn"
                  title="Bulleted list"
                  onClick={() => executeCommand('insertUnorderedList')}
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  className="an-icon-btn"
                  title="Numbered list"
                  onClick={() => executeCommand('insertOrderedList')}
                >
                  <ListOrdered className="w-4 h-4" />
                </button>

                <span className="an-vsep" />
                <button
                  type="button"
                  className="an-icon-btn"
                  title="Undo (Ctrl Z)"
                  onClick={() => executeCommand('undo')}
                >
                  <Undo2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  className="an-icon-btn"
                  title="Redo (Ctrl Y)"
                  onClick={() => executeCommand('redo')}
                >
                  <Redo2 className="w-4 h-4" />
                </button>

                <span className="an-vsep" />
                {/* Font Selector Button with Icon and Distinct Border Boundary */}
                <div
                  className="an-font-btn-wrap"
                  title="Choose note font family"
                >
                  <Type className="w-3.5 h-3.5 text-[var(--an-muted)] shrink-0 pointer-events-none" />
                  <select
                    className="an-font-select"
                    value={normalizeNoteFontKey(fontStyle)}
                    onChange={(e) => {
                      const nextKey = e.target.value;
                      setFontStyle(nextKey);
                      const matched = NOTE_FONT_OPTIONS.find((f) => f.key === nextKey);
                      if (matched) showToast(`Font: ${matched.short}`);
                      triggerSave();
                    }}
                    aria-label="Note font family"
                  >
                    {(['Handwriting', 'Casual', 'Official'] as const).map((cat) => (
                      <optgroup key={cat} label={cat}>
                        {NOTE_FONT_OPTIONS.filter((f) => f.category === cat).map((f) => (
                          <option key={f.key} value={f.key} style={{ fontFamily: f.family }}>
                            {f.short}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>

                {/* Base & Selected Text Size Controls */}
                <div className="inline-flex items-center overflow-hidden h-[28px] shrink-0" title="Decrease / Increase note text size">
                  <button
                    type="button"
                    className="an-ribbon-feat compact px-1.5 h-full text-[11px] font-bold"
                    onClick={() => handleStepNoteFontSize(-1.5)}
                    title="Decrease text size"
                  >
                    A-
                  </button>
                  <span className="px-1 text-[10px] font-mono text-[var(--an-muted)] leading-[26px]">
                    {Math.round(editorFontSizePx)}
                  </span>
                  <button
                    type="button"
                    className="an-ribbon-feat compact px-1.5 h-full text-[11px] font-bold"
                    onClick={() => handleStepNoteFontSize(1.5)}
                    title="Increase text size"
                  >
                    A+
                  </button>
                </div>

                <span className="an-vsep" />
                {/* Unified Single-Type Underline Control with Integrated On/Off Toggle (Moved higher up before Bold/Italic, Default: Hand-Made) */}
                <div className="an-color-split" title="Underline On/Off & Style (Ctrl+U / Cmd+U)">
                  <button
                    type="button"
                    aria-pressed={isUnderlineEnabled}
                    className={`an-color-main ${
                      isUnderlineEnabled ? 'bg-amber-500/20 text-[#A47C43] ring-1 ring-[#A47C43]/50 rounded-l-lg' : ''
                    }`}
                    onClick={toggleUnderlineOnOff}
                    title={
                      underlineMode === 'hand'
                        ? `Toggle Hand-Made Underline On/Off (${underlineThickness.toFixed(1)}px) · Ctrl+U`
                        : `Toggle Straight Underline On/Off (${underlineThickness.toFixed(1)}px) · Ctrl+U`
                    }
                  >
                    <span className="text-[13px] font-serif font-bold leading-none">U</span>
                    {underlineMode === 'hand' ? (
                      <svg width="16" height="5" viewBox="0 0 24 6" className="text-[#8f5f2c] dark:text-[#e0b068]">
                        <path
                          d="M1 3.6 Q4.5 1.2 8 3.8 T15 3.1 Q19 5.0 23 2.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={Math.max(1.4, Math.min(3.4, underlineThickness))}
                          strokeLinecap="round"
                        />
                      </svg>
                    ) : (
                      <span
                        className="block w-3.5 bg-current rounded-full mt-0.5"
                        style={{ height: `${Math.max(1.5, Math.min(4, underlineThickness))}px` }}
                      />
                    )}
                  </button>
                  <button
                    type="button"
                    className="an-color-arrow"
                    onClick={openUnderlineDropdown}
                    aria-label="Choose underline style & thickness"
                    title="Choose Hand-Made or Straight Underline & adjust thickness"
                  >
                    <ChevronDown className="w-3 h-3" />
                  </button>
                </div>

                <button
                  type="button"
                  className="an-icon-btn"
                  title="Bold (Ctrl+B / Cmd+B)"
                  onClick={() => executeCommand('bold')}
                >
                  <Bold className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  className="an-icon-btn"
                  title="Italic (Ctrl+I / Cmd+I)"
                  onClick={() => executeCommand('italic')}
                >
                  <Italic className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  className="an-icon-btn"
                  title="Strikethrough"
                  onClick={() => executeCommand('strikeThrough')}
                >
                  <Strikethrough className="w-4 h-4" />
                </button>

                <span className="an-vsep" />
                {/* Split Text Color Picker */}
                <div className="an-color-split" title="Text color">
                  <button
                    type="button"
                    className="an-color-main"
                    onClick={() => applyTextColor(activeTextColor)}
                    title="Apply selected text color"
                  >
                    <span className="an-text-a">A</span>
                    <span className="an-color-bar" style={{ backgroundColor: activeTextColor }} />
                  </button>
                  <button
                    type="button"
                    className="an-color-arrow"
                    onClick={(e) => openSplitColorMenu('text', e)}
                    aria-label="Choose text color"
                    title="Choose text color"
                  >
                    <ChevronDown className="w-3 h-3" />
                  </button>
                </div>

                {/* Split Highlighter Picker */}
                <div className="an-color-split" title="Highlighter">
                  <button
                    type="button"
                    className="an-color-main"
                    onClick={() => applyHighlightColor(activeHighlightColor)}
                    title="Apply selected highlight"
                  >
                    <Highlighter className="w-3.5 h-3.5" />
                    <span
                      className="an-color-bar"
                      style={{
                        background:
                          activeHighlightColor === 'transparent'
                            ? 'linear-gradient(135deg, #fff 40%, #ef4444 40% 60%, #fff 60%)'
                            : activeHighlightColor,
                      }}
                    />
                  </button>
                  <button
                    type="button"
                    className="an-color-arrow"
                    onClick={(e) => openSplitColorMenu('highlight', e)}
                    aria-label="Choose highlight color"
                    title="Choose highlight color"
                  >
                    <ChevronDown className="w-3 h-3" />
                  </button>
                </div>


                <span className="an-vsep" />
                <button type="button" className="an-icon-btn sm" title="Align left" onClick={() => executeCommand('justifyLeft')}>
                  <AlignLeft className="w-3.5 h-3.5" />
                </button>
                <button type="button" className="an-icon-btn sm" title="Align center" onClick={() => executeCommand('justifyCenter')}>
                  <AlignCenter className="w-3.5 h-3.5" />
                </button>
                <button type="button" className="an-icon-btn sm" title="Align right" onClick={() => executeCommand('justifyRight')}>
                  <AlignRight className="w-3.5 h-3.5" />
                </button>
                <button type="button" className="an-icon-btn sm" title="Justify text" onClick={() => executeCommand('justifyFull')}>
                  <AlignJustify className="w-3.5 h-3.5" />
                </button>

                <span className="an-vsep" />
                {/* Insert Draggable / Lockable Floating Text Box */}
                <button
                  type="button"
                  className="an-ribbon-feat compact shrink-0"
                  onClick={handleAddTextBox}
                  title="Insert customizable Text Box (Lockable, Resizable, Shape & Color)"
                >
                  <Square className="w-3.5 h-3.5 text-[#A47C43]" />
                  <span>Text Box</span>
                </button>

                {/* Lines Customization (Line Spacing, Color Picker, Line Style, No Lines Option) */}
                <div className="relative shrink-0">
                  <button
                    ref={rulerBtnRef}
                    data-ruler-trigger="true"
                    type="button"
                    className={`an-ribbon-feat compact shrink-0 ${isRulerMenuOpen ? 'text-[#A47C43] font-semibold' : ''} ${paperStyle === 'plain' ? 'border-[#A47C43]/40' : ''}`}
                    onClick={() => {
                      if (!isRulerMenuOpen && rulerBtnRef.current) {
                        const rect = rulerBtnRef.current.getBoundingClientRect();
                        setRulerMenuPos({
                          left: Math.max(12, Math.min(window.innerWidth - 280, rect.left)),
                          top: rect.bottom + 8,
                        });
                      }
                      setIsPaperMenuOpen(false);
                      setIsRulerMenuOpen((v) => !v);
                    }}
                    title={paperStyle === 'plain' ? 'Paper Lines (Currently: No Lines / Plain Paper)' : 'Customize Lines (Spacing, Color & Style)'}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#A47C43]" />
                    <span>{paperStyle === 'plain' ? 'No Lines' : 'Lines'}</span>
                  </button>
                </div>



                {/* Paper Color Customization Button (Distinct Paper Logo, Theme-Synced, Default Sepia, Color Columns) */}
                {(() => {
                  const swatchPreviewBg =
                    !paperColor || paperColor === 'sepia' || paperColor === 'beige'
                      ? sepiaLightMap[docDesignId] || '#F3E5C8'
                      : paperColor === 'white'
                        ? '#FFFFFF'
                        : paperColor === 'dark'
                          ? '#14110E'
                          : paperColor === 'mint'
                            ? isDarkThemeDoc
                              ? '#14241B'
                              : '#E6F4EA'
                            : paperColor === 'ice-blue'
                              ? isDarkThemeDoc
                                ? '#14202D'
                                : '#E8F2FC'
                              : paperColor;
                  const hexClean = swatchPreviewBg.replace('#', '');
                  const hexNum = hexClean.length === 6 ? parseInt(hexClean, 16) : NaN;
                  const lum = !Number.isNaN(hexNum)
                    ? (0.2126 * ((hexNum >> 16) & 255) + 0.7152 * ((hexNum >> 8) & 255) + 0.0722 * (hexNum & 255)) / 255
                    : isDarkThemeDoc
                      ? 0.2
                      : 0.85;
                  const lineInk = lum > 0.52 ? '#5A3A1E' : '#EED9BC';

                  return (
                    <div className="relative shrink-0">
                      <button
                        ref={paperBtnRef}
                        data-paper-trigger="true"
                        type="button"
                        className={`an-ribbon-feat compact shrink-0 ${isPaperMenuOpen ? 'font-semibold' : ''}`}
                        onClick={() => {
                          if (!isPaperMenuOpen && paperBtnRef.current) {
                            const rect = paperBtnRef.current.getBoundingClientRect();
                            setPaperMenuPos({
                              left: Math.max(12, Math.min(window.innerWidth - 280, rect.left)),
                              top: rect.bottom + 8,
                            });
                          }
                          setIsRulerMenuOpen(false);
                          setIsPaperMenuOpen((v) => !v);
                        }}
                        title="Change Paper Color (Default: Sepia)"
                      >
                        <svg
                          viewBox="0 0 20 20"
                          className="w-4 h-4 shrink-0"
                          aria-hidden="true"
                        >
                          <path
                            d="M4 2.5h8.2L16 6.3V17a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 3 17V4A1.5 1.5 0 0 1 4 2.5Z"
                            fill={swatchPreviewBg}
                            stroke="var(--th-accent, var(--an-brass))"
                            strokeWidth="1.4"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M12 2.5V6.5H16"
                            fill="none"
                            stroke="var(--th-accent, var(--an-brass))"
                            strokeWidth="1.2"
                            strokeLinejoin="round"
                          />
                          <line x1="5.8" y1="9.2" x2="13.2" y2="9.2" stroke={lineInk} strokeOpacity="0.65" strokeWidth="1.1" strokeLinecap="round" />
                          <line x1="5.8" y1="12.2" x2="13.2" y2="12.2" stroke={lineInk} strokeOpacity="0.65" strokeWidth="1.1" strokeLinecap="round" />
                          <line x1="5.8" y1="15.2" x2="10.8" y2="15.2" stroke={lineInk} strokeOpacity="0.65" strokeWidth="1.1" strokeLinecap="round" />
                        </svg>
                        <span>Paper</span>
                      </button>
                    </div>
                  );
                })()}

                {/* User-Pinned Custom Tools from "Add tools" */}
                {pinnedRibbonTools.length > 0 && <span className="an-vsep" />}
                {pinnedRibbonTools.map((tid) => {
                  if (tid === 'paper-style') {
                    return (
                      <div key="paper-style" className="an-paper-mini-pills shrink-0" role="group" aria-label="Paper style">
                        {(['ruled', 'plain', 'grid', 'dot'] as const).map((ps) => (
                          <button
                            key={ps}
                            type="button"
                            className={paperStyle === ps ? 'active' : ''}
                            onClick={() => setPaperStyle(ps)}
                            title={`Switch paper to ${ps}`}
                          >
                            {ps.charAt(0).toUpperCase() + ps.slice(1)}
                          </button>
                        ))}
                      </div>
                    );
                  }
                  if (tid === 'indent') {
                    return (
                      <React.Fragment key="indent">
                        <button type="button" className="an-icon-btn sm" title="Decrease indent" onClick={() => executeCommand('outdent')}>
                          <IndentDecrease className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" className="an-icon-btn sm" title="Increase indent" onClick={() => executeCommand('indent')}>
                          <IndentIncrease className="w-3.5 h-3.5" />
                        </button>
                      </React.Fragment>
                    );
                  }
                  const toolDef = CUSTOMIZABLE_RIBBON_TOOLS.find((t) => t.id === tid);
                  if (!toolDef) return null;
                  const TIcon = toolDef.icon;
                  return (
                    <button
                      key={tid}
                      type="button"
                      className="an-ribbon-feat compact shrink-0"
                      title={toolDef.title}
                      onClick={() => {
                        if (tid === 'youtube') {
                          setAttachType('youtube');
                          setIsAttachOpen(true);
                        } else if (tid === 'image') {
                          setAttachType('image');
                          setIsAttachOpen(true);
                        } else {
                          executeToolAction(tid);
                        }
                      }}
                    >
                      <TIcon className="w-3.5 h-3.5 text-[#A47C43]" />
                      <span>{toolDef.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={!canRibbonScrollRight}
                className={`an-ribbon-slide-btn ${!canRibbonScrollRight ? 'opacity-25 cursor-not-allowed pointer-events-none' : ''}`}
                title={canRibbonScrollRight ? 'Scroll ribbon right' : 'Ribbon end reached'}
                aria-label="Scroll ribbon right"
                onClick={() => handleScrollRibbon(180)}
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              <div className="an-ribbon-pin-right">
                <button
                  type="button"
                  data-tour="create-note-callouts"
                  className="an-btn"
                  style={{ padding: '4px 9px', fontSize: 11.5 }}
                  onClick={() => setIsToolsOpen(true)}
                >
                  <MoreHorizontal className="w-3.5 h-3.5" />
                  <span>More</span>
                </button>

                <div
                  className="an-win-controls"
                  role="toolbar"
                  aria-label="Note window controls"
                  onPointerDownCapture={(e) => e.stopPropagation()}
                  onPointerDown={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    className="an-win-btn min"
                    title="Minimise note"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => {
                      setMaximizedWindowId(null);
                      setIsNoteMinimized(true);
                      showToast('Note minimised to dock');
                    }}
                    aria-label="Minimise note"
                  >
                    <Minus className="w-3.5 h-3.5 pointer-events-none" />
                  </button>
                  <button
                    type="button"
                    className="an-win-btn max"
                    title={maximizedWindowId === 'note' ? 'Restore note pane layout' : 'Maximise note pane'}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() =>
                      setMaximizedWindowId((prev) => (prev === 'note' ? null : 'note'))
                    }
                    aria-label={maximizedWindowId === 'note' ? 'Restore note pane' : 'Maximise note pane'}
                  >
                    {maximizedWindowId === 'note' ? (
                      <Minimize2 className="w-3.5 h-3.5 pointer-events-none" />
                    ) : (
                      <Maximize2 className="w-3.5 h-3.5 pointer-events-none" />
                    )}
                  </button>
                  <button
                    type="button"
                    className="an-win-btn close"
                    title="Close note"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => {
                      setMaximizedWindowId(null);
                      setIsNoteClosed(true);
                      showToast('Note closed. Restore anytime from dock.');
                    }}
                    aria-label="Close note"
                  >
                    <X className="w-3.5 h-3.5 pointer-events-none" />
                  </button>
                </div>
              </div>
            </div>

            {/* Note Sheet + Vertical Category Attachments Ribbon */}
            {(() => {
              const activeOpenVideo = videoWindows.find((v) => !v.isMinimized) || null;
              const openVideoW = activeOpenVideo
                ? activeOpenVideo.isMaximized
                  ? Math.min(920, viewportSize.w - 32)
                  : Math.min(activeOpenVideo.width || 440, viewportSize.w - 32)
                : 0;
              const openVideoH = activeOpenVideo
                ? activeOpenVideo.isMaximized
                  ? Math.min(Math.round(viewportSize.h * 0.72), 620)
                  : Math.min(activeOpenVideo.height || 300, viewportSize.h - 96)
                : 0;
              const canSideReserve =
                !activeOpenVideo ||
                viewportSize.w - openVideoW - (isAttachmentsDrawerOpen ? 290 : 48) >= 400;
              const noteSplitStyle: React.CSSProperties | undefined =
                activeOpenVideo && !canSideReserve
                  ? { maxHeight: `calc(100% - ${openVideoH + 24}px)` }
                  : undefined;
              const surroundBgColor =
                noteSurroundMode === 'ribbon'
                  ? 'var(--th-header)'
                  : noteSurroundMode === 'light-ribbon' && !isDarkThemeDoc
                  ? LIGHT_MODE_RIBBON_BG[docDesignId] || '#f8f4eb'
                  : 'var(--th-bg, var(--an-bg2))';
              const noteBodyStyle: React.CSSProperties | undefined =
                activeOpenVideo && canSideReserve
                  ? {
                      paddingRight: `${Math.max(20, openVideoW + (isAttachmentsDrawerOpen ? 20 : 32))}px`,
                      backgroundColor: surroundBgColor,
                    }
                  : { backgroundColor: surroundBgColor };

              return (
            <div className="an-note-split-body flex flex-row items-stretch" style={noteSplitStyle}>
              {/* Re-expand Pages sidebar button when closed */}
              {!isThumbnailPaneOpen && (
                <button
                  type="button"
                  onClick={() => {
                    setIsThumbnailPaneOpen(true);
                    setIsThumbnailMinimized(false);
                  }}
                  className="absolute top-16 left-0 z-30 p-1.5 rounded-r-lg bg-[var(--an-paper)] border-y border-r border-[var(--an-line)] text-[#A47C43] hover:bg-[#A47C43]/15 cursor-pointer shadow-md flex items-center justify-center group"
                  title="Expand Pages panel"
                  aria-label="Expand Pages panel"
                >
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              )}

              {/* MS Word-Style Left Vertical Slide Bar (Page Thumbnails Pane) */}
              {isThumbnailPaneOpen && (
                <div
                  className={`bg-[var(--an-paper)] border-r border-[var(--an-line)] flex flex-col shrink-0 select-none shadow-lg overflow-y-auto relative z-20 transition-all ${
                    isThumbnailMinimized ? 'w-14 items-center' : ''
                  }`}
                  style={{ width: isThumbnailMinimized ? '56px' : `${thumbnailWidthPx}px` }}
                >
                  {/* Right border resizer */}
                  {!isThumbnailMinimized && (
                    <div
                      className="absolute top-0 right-0 w-2 h-full cursor-ew-resize z-30 group"
                      onPointerDown={handleThumbnailResizePointerDown}
                      title="Drag to resize Pages panel width"
                    >
                      <div className="w-0.5 h-full bg-[var(--an-line)] group-hover:bg-[#A47C43] transition-colors mx-auto" />
                    </div>
                  )}

                  {isThumbnailMinimized ? (
                    <div className="py-4 flex flex-col items-center gap-4">
                      <button
                        type="button"
                        onClick={() => setIsThumbnailMinimized(false)}
                        className="p-2 rounded-xl bg-[#A47C43]/15 text-[#A47C43] hover:bg-[#A47C43]/25 cursor-pointer flex items-center justify-center shadow-2xs group"
                        title="Expand Pages panel"
                        aria-label="Expand Pages panel"
                      >
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                      <span className="text-[10px] font-mono font-bold text-[var(--an-muted)] [writing-mode:vertical-rl] rotate-180">
                        Pages ({notePages.length})
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="p-3 border-b border-[var(--an-line)] flex items-center justify-between">
                        <div className="flex items-center gap-1.5 font-bold text-xs text-[var(--an-ink)]">
                          <FileText className="w-4 h-4 text-[#A47C43]" />
                          <span>Pages ({notePages.length})</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setIsThumbnailMinimized(true)}
                            className="p-1 rounded text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer"
                            title="Minimise Pages panel"
                          >
                            <Minimize2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setIsThumbnailPaneOpen(false)}
                            className="p-1 rounded text-stone-400 hover:text-stone-700 cursor-pointer"
                            title="Close thumbnail pane"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="p-2.5 space-y-2.5 overflow-y-auto flex-1">
                        {notePages.map((page, idx) => {
                          const isActive = currentActivePageIndex === idx;
                          return (
                            <div
                              key={page.id}
                              onClick={() => {
                                setCurrentActivePageIndex(idx);
                                const el = document.getElementById(`an-page-sheet-${idx}`);
                                if (el) {
                                  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                }
                              }}
                              className={`p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col gap-1.5 relative group ${
                                isActive
                                  ? 'border-[#A47C43] bg-amber-500/15 ring-2 ring-[#A47C43]/60 shadow-md'
                                  : 'border-[var(--an-line)] bg-white/70 dark:bg-black/30 hover:border-amber-500/50'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-[10.5px] font-mono font-bold text-[#A47C43]">
                                  Page {idx + 1}
                                </span>
                                <div className="flex items-center gap-1">
                                  {(pageLinks[idx] || []).filter((t) => t >= 0 && t < notePages.length && t !== idx).length > 0 && (
                                    <span
                                      className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#A47C43]/20 text-[#8f5f2c] dark:text-amber-300 text-[9px] font-mono font-bold"
                                      title={`Linked to Page ${(pageLinks[idx] || []).map((t) => t + 1).join(', ')}`}
                                    >
                                      <Link2 className="w-2.5 h-2.5 text-[#A47C43]" />
                                      <span>
                                        {(pageLinks[idx] || [])
                                          .filter((t) => t >= 0 && t < notePages.length && t !== idx)
                                          .map((t) => `P${t + 1}`)
                                          .join(',')}
                                      </span>
                                    </span>
                                  )}
                                  {notePages.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (confirm(`Delete Page ${idx + 1}?`)) {
                                          const filtered = notePages.filter((_, i) => i !== idx);
                                          setNotePages(filtered);
                                          const nextIdx = Math.max(0, idx - 1);
                                          setCurrentActivePageIndex(nextIdx);
                                          triggerSave();
                                          showToast(`Deleted Page ${idx + 1}`);
                                        }
                                      }}
                                      className="p-1 rounded text-red-500 hover:bg-red-500/20 opacity-0 group-hover:opacity-100 transition-opacity"
                                      title="Delete page"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  )}
                                </div>
                              </div>
                              {/* Miniature Page Thumbnail Preview */}
                              <div className="h-24 rounded-lg bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-2 overflow-hidden text-[9px] text-stone-700 dark:text-stone-300 font-serif leading-snug">
                                <div className="font-bold truncate text-[10px] text-slate-900 dark:text-amber-100 mb-1">
                                  {page.title || `Page ${idx + 1}`}
                                </div>
                                <div className="line-clamp-4 opacity-75 overflow-hidden" dangerouslySetInnerHTML={{ __html: page.contentHtml || 'Empty page...' }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              )}

            <div
              className="an-note-body flex-1"
              style={noteBodyStyle}
              data-surround={noteSurroundMode}
            >
              {(() => {
                const normFontKey = normalizeNoteFontKey(fontStyle);
                const activeFontObj = NOTE_FONT_OPTIONS.find((f) => f.key === normFontKey) || NOTE_FONT_OPTIONS[0];
                const sheetCursor =
                  hoverSheetEdge === 'right'
                    ? 'ew-resize'
                    : hoverSheetEdge === 'bottom'
                    ? 'ns-resize'
                    : hoverSheetEdge === 'bottom-right'
                    ? 'nwse-resize'
                    : undefined;
                const h = Math.max(20, Math.round(rulerSpacingPx));
                const sepiaLightPaper: Record<string, string> = {
                  '1': '#F3E5C8',
                  '2': '#EDE4CC',
                  '3': '#F5E7CE',
                  '4': '#EFE4CF',
                  '5': '#F0E6CB',
                };
                const sepiaDarkPaper: Record<string, string> = {
                  '1': '#251A10',
                  '2': '#1B2219',
                  '3': '#26191D',
                  '4': '#1A2029',
                  '5': '#161D17',
                };
                const resolvedSheetBg =
                  !paperColor || paperColor === 'sepia' || paperColor === 'beige'
                    ? sepiaLightPaper[docDesignId] || '#F3E5C8'
                    : paperColor === 'white'
                      ? '#FFFFFF'
                      : paperColor === 'dark'
                        ? '#14110E'
                        : paperColor === 'mint'
                          ? isDarkThemeDoc
                            ? '#14241B'
                            : '#E6F4EA'
                          : paperColor === 'ice-blue'
                            ? isDarkThemeDoc
                              ? '#14202D'
                              : '#E8F2FC'
                            : paperColor;
                const cleanBgHex = resolvedSheetBg.replace('#', '');
                const parsedBgInt = cleanBgHex.length === 6 ? parseInt(cleanBgHex, 16) : NaN;
                const sheetLum = !Number.isNaN(parsedBgInt)
                  ? (0.2126 * ((parsedBgInt >> 16) & 255) +
                      0.7152 * ((parsedBgInt >> 8) & 255) +
                      0.0722 * (parsedBgInt & 255)) /
                    255
                  : isDarkThemeDoc
                    ? 0.2
                    : 0.86;
                const isLightSheet = sheetLum > 0.52;
                const effectiveRuleColor =
                  rulerColor === '#d6c7b0'
                    ? isLightSheet
                      ? 'rgba(138, 102, 58, 0.24)'
                      : 'rgba(220, 184, 134, 0.17)'
                    : rulerColor;
                const encColor = encodeURIComponent(effectiveRuleColor);
                const ruleBg =
                  rulerStyle === 'solid'
                    ? `repeating-linear-gradient(to bottom, transparent 0px, transparent ${h - 1}px, ${effectiveRuleColor} ${h - 1}px, ${effectiveRuleColor} ${h}px)`
                    : rulerStyle === 'double'
                      ? `repeating-linear-gradient(to bottom, transparent 0px, transparent ${h - 4}px, ${effectiveRuleColor} ${h - 4}px, ${effectiveRuleColor} ${h - 3}px, transparent ${h - 3}px, transparent ${h - 1}px, ${effectiveRuleColor} ${h - 1}px, ${effectiveRuleColor} ${h}px)`
                      : `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='96' height='${h}' shape-rendering='crispEdges'>${
                          rulerStyle === 'dotted'
                            ? `<line x1='0' y1='${h - 1}' x2='96' y2='${h - 1}' stroke='${encColor}' stroke-width='1' stroke-dasharray='2 4'/>`
                            : `<line x1='0' y1='${h - 1}' x2='96' y2='${h - 1}' stroke='${encColor}' stroke-width='1' stroke-dasharray='7 5'/>`
                        }</svg>")`;
                const ruleSize = rulerStyle === 'solid' || rulerStyle === 'double' ? `100% ${h}px` : `96px ${h}px`;
                if (noteViewMode === 'book') {
                  return (
                    <div
                      className="flex flex-col gap-10 w-full max-w-5xl mx-auto py-8 px-4 select-text relative transition-transform duration-150 origin-top"
                      style={{ transform: `scale(${bookZoom})` }}
                      onWheel={(e) => {
                        if (e.ctrlKey || e.metaKey) {
                          e.preventDefault();
                          const delta = e.deltaY < 0 ? 0.1 : -0.1;
                          setBookZoom((prev) => Math.max(0.6, Math.min(1.8, Math.round((prev + delta) * 10) / 10)));
                        }
                      }}
                    >
                      {/* Top Right Layout Zoom Controls for Book View */}
                      <div className="absolute top-2 right-4 z-20 flex items-center gap-1 bg-white/90 dark:bg-[#1a120d]/90 backdrop-blur-md px-2 py-1 rounded-xl shadow-lg border border-[var(--an-line)]">
                        <span className="text-[10px] font-mono opacity-70 px-1">Zoom: {Math.round(bookZoom * 100)}%</span>
                        <button
                          type="button"
                          onClick={() => setBookZoom((prev) => Math.max(0.6, Math.round((prev - 0.1) * 10) / 10))}
                          className="w-6 h-6 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center text-xs font-bold cursor-pointer"
                          title="Zoom out (Ctrl + Mouse Wheel Down)"
                        >
                          -
                        </button>
                        <button
                          type="button"
                          onClick={() => setBookZoom(1.0)}
                          className="px-1.5 h-6 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 text-[10px] font-mono font-bold cursor-pointer"
                          title="Reset zoom to 100%"
                        >
                          1:1
                        </button>
                        <button
                          type="button"
                          onClick={() => setBookZoom((prev) => Math.min(1.8, Math.round((prev + 0.1) * 10) / 10))}
                          className="w-6 h-6 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 flex items-center justify-center text-xs font-bold cursor-pointer"
                          title="Zoom in (Ctrl + Mouse Wheel Up)"
                        >
                          +
                        </button>
                      </div>

                      {Array.from({ length: Math.ceil(notePages.length / 2) }).map((_, spreadIdx) => {
                        const leftIdx = spreadIdx * 2;
                        const rightIdx = spreadIdx * 2 + 1;
                        const leftPage = notePages[leftIdx];
                        const rightPage = notePages[rightIdx];

                        const renderBookSpreadPage = (page: { id: string; title: string; contentHtml: string }, idx: number, side: 'left' | 'right') => {
                          const pageStrokes = pageInkStrokes[page.id] || [];
                          const activeLive = liveSheetStroke?.pageId === page.id ? liveSheetStroke.stroke : null;
                          const isInkArmed = isEraserActive || (!isPencilDisabled && isPencilManualDraw);

                          return (
                            <div
                              ref={(el) => {
                                pageSheetRefs.current[page.id] = el;
                              }}
                              id={`an-page-sheet-${idx}`}
                              data-book-page="true"
                              className={`flex-1 min-h-[640px] ${
                                side === 'left' ? 'rounded-l-2xl rounded-r-sm' : 'rounded-r-2xl rounded-l-sm'
                              } shadow-xl border p-8 relative flex flex-col transition-all cursor-text ${
                                isInkArmed ? 'pencil-draw-armed' : ''
                              } ${flippingPageId === page.id ? 'an-page-turn-flip' : ''}`}
                                style={{
                                backgroundColor: resolvedSheetBg,
                                color: isLightSheet ? '#23160C' : '#F3E7D4',
                                borderColor: 'var(--an-line)',
                                ['--an-page' as string]: resolvedSheetBg,
                                ['--an-ink' as string]: isLightSheet ? '#23160C' : '#F3E7D4',
                              } as React.CSSProperties}
                              onClick={() => {
                                setCurrentActivePageIndex(idx);
                                if (pageEditorRefs.current[page.id]) {
                                  editorRef.current = pageEditorRefs.current[page.id];
                                }
                              }}
                              onPointerDownCapture={(e) => {
                                if (e.pointerType === 'pen') {
                                  // Strict Pen Scroll Lock on Paper Canvas: drawing only, zero scrolling
                                  e.preventDefault();
                                  e.stopPropagation();
                                  const targetEl = e.target as HTMLElement;
                                  if (
                                    !targetEl.closest('.an-vector-snap-card') &&
                                    !targetEl.closest('.an-vector-snap-stage') &&
                                    !targetEl.closest('.an-sheet-ink-svg') &&
                                    !targetEl.closest('.an-sheet-quick-tools') &&
                                    !targetEl.closest('.an-sheet-quick-btn') &&
                                    !targetEl.closest('button') &&
                                    !targetEl.closest('input') &&
                                    !targetEl.closest('.an-page-turn-corner')
                                  ) {
                                    startSheetInkDraw(e, page.id, idx, pageSheetRefs.current[page.id]);
                                  }
                                  return;
                                }
                                if (e.pointerType === 'touch' && !isPencilManualDraw) return;
                                if (isEraserActive || (!isPencilDisabled && isPencilManualDraw)) {
                                  const targetEl = e.target as HTMLElement;
                                  if (
                                    !targetEl.closest('.an-vector-snap-card') &&
                                    !targetEl.closest('.an-vector-snap-stage') &&
                                    !targetEl.closest('.an-sheet-ink-svg') &&
                                    !targetEl.closest('.an-sheet-quick-tools') &&
                                    !targetEl.closest('.an-sheet-quick-btn') &&
                                    !targetEl.closest('button') &&
                                    !targetEl.closest('input')
                                  ) {
                                    startSheetInkDraw(e, page.id, idx, pageSheetRefs.current[page.id]);
                                  }
                                }
                              }}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-[var(--an-line)] shrink-0 select-none relative z-30">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs font-mono font-bold text-[#A47C43]">
                                    Page {idx + 1}
                                  </span>
                                </div>
                                <div
                                  className="flex items-center gap-2 ml-auto"
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onPointerDownCapture={(e) => e.stopPropagation()}
                                  onMouseDown={(e) => e.stopPropagation()}
                                  onTouchStart={(e) => e.stopPropagation()}
                                >
                                  {renderPageLinkBadges(idx)}
                                  <span className="text-xs font-mono opacity-70">{todayDate}</span>
                                  <button
                                    type="button"
                                    data-tour="create-note-flashcards-linking"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openLinkPagesDrawerFor(idx);
                                    }}
                                    className="an-sheet-quick-btn inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-mono font-semibold border transition-colors cursor-pointer"
                                    style={{
                                      backgroundColor: resolvedSheetBg,
                                      background: resolvedSheetBg,
                                      color: isLightSheet ? '#23160C' : '#F3E7D4',
                                      borderColor: isLightSheet ? 'rgba(35, 22, 12, 0.32)' : 'rgba(243, 231, 212, 0.35)',
                                    }}
                                    title="Link Pages"
                                  >
                                    <Link2 className="w-3 h-3" style={{ color: isLightSheet ? '#23160C' : '#F3E7D4' }} />
                                    <span>Link Page</span>
                                  </button>
                                </div>
                              </div>
                              <input
                                type="text"
                                value={page.title}
                                onChange={(e) => {
                                  const nextTitle = e.target.value;
                                  setNotePages((prev) => {
                                    const copy = [...prev];
                                    if (copy[idx]) copy[idx] = { ...copy[idx], title: nextTitle };
                                    return copy;
                                  });
                                  if (idx === 0) setNoteTitle(nextTitle);
                                  triggerSave();
                                }}
                                className="text-base font-bold bg-transparent outline-none w-full mb-3 shrink-0"
                                placeholder={`Page ${idx + 1} Title...`}
                              />
                              <div
                                ref={(el) => {
                                  pageEditorRefs.current[page.id] = el;
                                  if (el) {
                                    if (currentActivePageIndex === idx || (idx === 0 && !editorRef.current)) {
                                      editorRef.current = el;
                                    }
                                    const initKey = `book::${page.id}`;
                                    const expectedVal = `${notebook?.id || 'draft'}::${activePageIndex}`;
                                    if (initializedEditorKeysRef.current[initKey] !== expectedVal) {
                                      initializedEditorKeysRef.current[initKey] = expectedVal;
                                      el.innerHTML = page.contentHtml || '<p><br></p>';
                                    }
                                  }
                                }}
                                contentEditable
                                suppressContentEditableWarning
                                spellCheck
                                onFocus={() => {
                                  setCurrentActivePageIndex(idx);
                                  if (pageEditorRefs.current[page.id]) {
                                    editorRef.current = pageEditorRefs.current[page.id];
                                  }
                                }}
                                onInput={(e) => {
                                  const nextHtml = (e.currentTarget as HTMLDivElement).innerHTML;
                                  setNotePages((prev) => {
                                    const copy = [...prev];
                                    if (copy[idx]) copy[idx] = { ...copy[idx], contentHtml: nextHtml };
                                    return copy;
                                  });
                                  ensureTableDragHandles();
                                  pushHistorySnapshot();
                                  triggerSave();
                                }}
                                onClick={handleEditorClick}
                                onDragStart={handleEditorTsDragStart}
                                onDragOver={handleEditorTsDragOver}
                                onDrop={handleEditorTsDrop}
                                onMouseMove={handleEditorMouseMove}
                                onPointerDown={handleEditorPointerDown}
                                onKeyDown={(e) => {
                                  if (e.key === 'Tab') {
                                    e.preventDefault();
                                    executeCommand(e.shiftKey ? 'outdent' : 'indent');
                                  }
                                }}
                                onKeyUp={() => {
                                  saveRange();
                                  handleCanvasMouseUp();
                                }}
                                onDoubleClick={handleEditorDoubleClick}
                                onMouseUp={handleCanvasMouseUp}
                                onBlur={saveRange}
                                className="outline-none min-h-[480px] prose prose-stone max-w-none text-sm leading-relaxed flex-1"
                                style={{
                                  fontFamily: activeFontObj.family,
                                  backgroundImage: ruleBg,
                                  backgroundSize: ruleSize,
                                  lineHeight: `${h}px`,
                                  fontSize: `${editorFontSizePx}px`,
                                }}
                              />

                              {(pageStrokes.length > 0 || activeLive || isInkArmed) && (
                                <svg
                                  className={`an-sheet-ink-svg pen-cursor-${isEraserActive ? 'eraser' : penMode}`}
                                  style={{ touchAction: isPencilManualDraw ? 'none' : 'auto' }}
                                  onPointerDown={(e) => {
                                    if (e.pointerType === 'touch' && !isPencilManualDraw) return;
                                    if (isEraserActive || (!isPencilDisabled && (e.pointerType === 'pen' || isPencilManualDraw))) {
                                      startSheetInkDraw(e, page.id, idx, pageSheetRefs.current[page.id]);
                                    }
                                  }}
                                >
                                  <PenStrokeSvgDefs prefix={`an-book-${page.id}`} />
                                  <PenStrokeSvgRenderer
                                    prefix={`an-book-${page.id}`}
                                    strokes={[...pageStrokes, ...(activeLive ? [activeLive] : [])]}
                                  />
                                </svg>
                              )}

                              {/* Dog-ear Corner Affordance on Right Page for Diagonal Page-Turn Animation */}
                              {side === 'right' && (
                                <div
                                  className="an-page-turn-corner group"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleFlipPage(page.id);
                                  }}
                                  title="Turn page (Pull diagonally upward to left)"
                                >
                                  <div className="an-page-turn-curl" />
                                  <span className="sr-only">Turn page</span>
                                </div>
                              )}

                              <div
                                className="mt-auto pt-4 flex items-center justify-end text-[11px] font-mono text-[var(--an-muted)] select-none"
                                contentEditable={false}
                              >
                                <span>Page {idx + 1} of {notePages.length}</span>
                              </div>
                            </div>
                          );
                        };

                        return (
                          <div key={`book-spread-${spreadIdx}`} className="flex flex-col md:flex-row items-stretch gap-4 md:gap-0 w-full justify-center">
                            {/* Left Notebook Page */}
                            {leftPage && renderBookSpreadPage(leftPage, leftIdx, 'left')}

                            {/* Center Notebook Realistic Spiral Binding Line */}
                            <div className="hidden md:flex flex-col items-center justify-between w-8 self-stretch py-6 relative z-20 shrink-0 select-none pointer-events-none">
                              {/* Spine crease shadow behind the coils */}
                              <div className="absolute inset-y-2 left-1/2 -translate-x-1/2 w-4 bg-gradient-to-r from-black/20 via-black/45 to-black/20 dark:from-black/60 dark:via-black/85 dark:to-black/60 rounded-sm shadow-inner" />
                              {/* Repeating Spiral Wire Coils & Punch Holes */}
                              <div className="w-full h-full flex flex-col justify-around items-center">
                                {Array.from({ length: 16 }).map((_, rIdx) => (
                                  <div key={`spiral-ring-${spreadIdx}-${rIdx}`} className="relative w-8 h-4 flex items-center justify-center my-0.5">
                                    {/* Left punch hole */}
                                    <div className="absolute left-0 w-2 h-2.5 rounded-full bg-stone-900/70 dark:bg-black/90 shadow-inner" />
                                    {/* Right punch hole */}
                                    <div className="absolute right-0 w-2 h-2.5 rounded-full bg-stone-900/70 dark:bg-black/90 shadow-inner" />
                                    {/* Metallic Wire Coil Ring */}
                                    <svg viewBox="0 0 32 14" className="w-8 h-4 drop-shadow-[0_2px_3px_rgba(0,0,0,0.6)]">
                                      <defs>
                                        <linearGradient id={`metal-ring-${spreadIdx}-${rIdx}`} x1="0%" y1="0%" x2="100%" y2="0%">
                                          <stop offset="0%" stopColor="#4a4036" />
                                          <stop offset="25%" stopColor="#d1b894" />
                                          <stop offset="50%" stopColor="#fff8ed" />
                                          <stop offset="75%" stopColor="#9c7849" />
                                          <stop offset="100%" stopColor="#3d2c1e" />
                                        </linearGradient>
                                        <linearGradient id={`metal-shadow-${spreadIdx}-${rIdx}`} x1="0%" y1="0%" x2="100%" y2="0%">
                                          <stop offset="0%" stopColor="rgba(0,0,0,0.35)" />
                                          <stop offset="50%" stopColor="rgba(0,0,0,0.05)" />
                                          <stop offset="100%" stopColor="rgba(0,0,0,0.35)" />
                                        </linearGradient>
                                      </defs>
                                      <path d="M 3,8 C 10,2 22,2 29,8" stroke={`url(#metal-shadow-${spreadIdx}-${rIdx})`} strokeWidth="3" fill="none" strokeLinecap="round" />
                                      <path d="M 3,7 C 10,1 22,1 29,7" stroke={`url(#metal-ring-${spreadIdx}-${rIdx})`} strokeWidth="2.4" fill="none" strokeLinecap="round" />
                                      <path d="M 12,3 C 14,2 18,2 20,3" stroke="#ffffff" strokeWidth="0.9" strokeOpacity="0.85" fill="none" strokeLinecap="round" />
                                    </svg>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Right Notebook Page (or Blank Page with Add Page Button in Center) */}
                            {rightPage ? (
                              renderBookSpreadPage(rightPage, rightIdx, 'right')
                            ) : (
                              <div
                                className="flex-1 min-h-[640px] rounded-r-2xl rounded-l-sm shadow-xl border-2 border-dashed border-[#A47C43]/50 p-10 relative flex flex-col items-center justify-center text-center select-none"
                                style={{
                                  backgroundColor: resolvedSheetBg,
                                  color: isLightSheet ? '#23160C' : '#F3E7D4',
                                }}
                              >
                                <div className="absolute top-4 left-4 text-xs font-mono text-[var(--an-muted)]">
                                  Page {leftIdx + 2} (Blank Page)
                                </div>
                                <div className="flex flex-col items-center gap-4 max-w-xs">
                                  <div className="w-16 h-16 rounded-full bg-[#A47C43]/15 flex items-center justify-center text-[#A47C43]">
                                    <BookOpen className="w-8 h-8 opacity-80" />
                                  </div>
                                  <div>
                                    <h4 className="text-sm font-bold text-stone-900 dark:text-[#efe4d4] mb-1">Spread Page Blank</h4>
                                    <p className="text-xs text-stone-500 dark:text-[#bca894] leading-relaxed">
                                      End of current notebook spread. Add a new page to write on the right side.
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={handleAddPageBreak}
                                    className="px-6 py-2.5 rounded-full bg-[#A47C43] hover:bg-[#8e6834] text-white text-xs font-bold shadow-lg flex items-center gap-2 cursor-pointer transition-transform hover:scale-105"
                                  >
                                    <Plus className="w-4 h-4" />
                                    <span>+ Add Page</span>
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                }

                return (
              <div className="flex flex-col items-center gap-12 w-full">
              {notePages.map((page, pageIdx) => {
                const isFirstPage = pageIdx === 0;
                const isLastPage = pageIdx === notePages.length - 1;
                const pageStrokes = pageInkStrokes[page.id] || [];
                const activeLive = liveSheetStroke?.pageId === page.id ? liveSheetStroke.stroke : null;
                const isInkArmed = isEraserActive || (!isPencilDisabled && isPencilManualDraw);
                const pageOwnsActiveTable =
                  Boolean(activeTableEl) &&
                  (pageEditorRefs.current[page.id]?.contains(activeTableEl) ||
                    (isFirstPage &&
                      !Object.values(pageEditorRefs.current).some((ed) => ed?.contains(activeTableEl))));

                return (
              <article
                key={page.id}
                ref={(el) => {
                  pageSheetRefs.current[page.id] = el;
                  if (isFirstPage) {
                    sheetRef.current = el;
                  }
                }}
                onClick={() => {
                  setCurrentActivePageIndex(pageIdx);
                  if (pageEditorRefs.current[page.id]) {
                    editorRef.current = pageEditorRefs.current[page.id];
                  }
                }}
                className={`an-sheet relative ${isDraggingSheetWidth ? 'is-sheet-resizing' : ''} ${
                  isInkArmed ? 'pencil-draw-armed' : ''
                }`}
                id={`an-page-sheet-${pageIdx}`}
                data-paper={paperStyle}
                data-font={normFontKey}
                data-hand={activeFontObj.isHandwriting ? 'true' : undefined}
                data-hover-edge={hoverSheetEdge || undefined}
                onPointerDownCapture={(e) => {
                  if (e.pointerType === 'pen') {
                    // Strict Pen Scroll Lock on Paper Canvas: drawing only, zero scrolling
                    e.preventDefault();
                    e.stopPropagation();
                    const targetEl = e.target as HTMLElement;
                    if (
                      !targetEl.closest('.an-vector-snap-card') &&
                      !targetEl.closest('.an-vector-snap-stage') &&
                      !targetEl.closest('.an-sheet-ink-svg') &&
                      !targetEl.closest('.an-sheet-rz-handle') &&
                      !targetEl.closest('.an-sheet-rz-corner') &&
                      !targetEl.closest('.an-sheet-quick-tools') &&
                      !targetEl.closest('.an-sheet-quick-btn') &&
                      !targetEl.closest('button') &&
                      !targetEl.closest('input')
                    ) {
                      startSheetInkDraw(e, page.id, pageIdx, pageSheetRefs.current[page.id]);
                    }
                    return;
                  }
                  if (e.pointerType === 'touch' && !isPencilManualDraw) return;
                  if (isEraserActive || (!isPencilDisabled && isPencilManualDraw)) {
                    const targetEl = e.target as HTMLElement;
                    if (
                      !targetEl.closest('.an-vector-snap-card') &&
                      !targetEl.closest('.an-vector-snap-stage') &&
                      !targetEl.closest('.an-sheet-ink-svg') &&
                      !targetEl.closest('.an-sheet-rz-handle') &&
                      !targetEl.closest('.an-sheet-rz-corner') &&
                      !targetEl.closest('.an-sheet-quick-tools') &&
                      !targetEl.closest('.an-sheet-quick-btn') &&
                      !targetEl.closest('button') &&
                      !targetEl.closest('input')
                    ) {
                      startSheetInkDraw(e, page.id, pageIdx, pageSheetRefs.current[page.id]);
                    }
                  }
                }}
                style={{
                  width: `${sheetWidthPx}px`,
                  maxWidth: '100%',
                  minHeight: `${sheetMinHeightPx}px`,
                  minWidth: '300px',
                  cursor: sheetCursor,
                  backgroundColor: resolvedSheetBg,
                  ['--an-page' as string]: resolvedSheetBg,
                  ['--an-ink' as string]: isLightSheet ? '#23160C' : '#F3E7D4',
                  ['--an-muted' as string]: isLightSheet ? '#6B553E' : '#B7A28B',
                  ['--an-rule' as string]: effectiveRuleColor,
                  ['--an-margin' as string]: isLightSheet ? 'rgba(180,88,74,0.34)' : 'rgba(196,92,96,0.36)',
                  ['--an-nf' as string]: activeFontObj.family,
                  ['--an-ed-size' as string]: `${editorFontSizePx}px`,
                  ['--lh' as string]: `${h}px`,
                  ['--an-rule-bg' as string]: ruleBg,
                  ['--an-rule-size' as string]: ruleSize,
                } as React.CSSProperties}
                onMouseMove={(e) => {
                  if (isDraggingSheetWidth) return;
                  const edge = detectSheetBorderEdge(e, e.currentTarget);
                  if (edge !== hoverSheetEdge) setHoverSheetEdge(edge);
                }}
                onMouseLeave={() => {
                  if (!isDraggingSheetWidth && hoverSheetEdge) setHoverSheetEdge(null);
                }}
                onPointerDown={(e) => {
                  const edge = detectSheetBorderEdge(e, e.currentTarget);
                  if (edge) {
                    handleSheetEdgePointerDown(edge, e);
                  }
                }}
                onDoubleClick={(e) => {
                  const edge = detectSheetBorderEdge(e, e.currentTarget);
                  if (edge) {
                    e.preventDefault();
                    setSheetWidthPx(780);
                    setSheetMinHeightPx(640);
                    showToast('Paper size reset (780 × 640 px)');
                  }
                }}
              >
                {/* Continuous Mouse-Hold Drag Resize Borders & Corners (Right, Bottom, BR) */}
                <div
                  className="an-sheet-rz-handle right"
                  onPointerDown={(e) => handleSheetEdgePointerDown('right', e)}
                  onDoubleClick={() => { setSheetWidthPx(780); setSheetMinHeightPx(640); }}
                  title="Hold & drag right border to stretch or narrow paper (Double-click to reset)"
                  role="separator"
                  aria-orientation="vertical"
                >
                  <span className="an-sheet-rz-bar" />
                </div>
                <div
                  className="an-sheet-rz-handle bottom"
                  onPointerDown={(e) => handleSheetEdgePointerDown('bottom', e)}
                  onDoubleClick={() => { setSheetWidthPx(780); setSheetMinHeightPx(640); }}
                  title="Hold & drag bottom border to stretch paper height (Double-click to reset)"
                  role="separator"
                  aria-orientation="horizontal"
                >
                  <span className="an-sheet-rz-bar horizontal" />
                </div>
                <div
                  className="an-sheet-rz-corner bottom-right"
                  onPointerDown={(e) => handleSheetEdgePointerDown('bottom-right', e)}
                  onDoubleClick={() => { setSheetWidthPx(780); setSheetMinHeightPx(640); }}
                  title="Hold & drag bottom-right corner to resize paper width & height"
                />

                {isDraggingSheetWidth && (
                  <div className="an-sheet-width-pill">{sheetWidthPx} × {sheetMinHeightPx} px</div>
                )}

                {/* Top-Right Paper Quick Tools: Linked Page Badges, Speech to Text & Link Page (protected from pen drawing, matching page color with contrasting text) */}
                <div
                  className="an-sheet-quick-tools"
                  data-tour="create-note-flashcards-linking"
                  contentEditable={false}
                  onPointerDown={(e) => e.stopPropagation()}
                  onPointerDownCapture={(e) => e.stopPropagation()}
                  onMouseDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                >
                  {/* Linked page badges shifted to right side */}
                  {renderPageLinkBadges(pageIdx)}

                  {(() => {
                    const contrastText = isLightSheet ? '#23160C' : '#F3E7D4';
                    const contrastBorder = isLightSheet ? 'rgba(35, 22, 12, 0.32)' : 'rgba(243, 231, 212, 0.35)';
                    const quickBtnStyle: React.CSSProperties = {
                      backgroundColor: resolvedSheetBg,
                      background: resolvedSheetBg,
                      color: contrastText,
                      borderColor: contrastBorder,
                    };

                    return (
                      <>
                        <button
                          type="button"
                          style={quickBtnStyle}
                          className={`an-speech-btn an-sheet-quick-btn ${isDictating && currentActivePageIndex === pageIdx ? 'listening' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setCurrentActivePageIndex(pageIdx);
                            if (pageEditorRefs.current[page.id]) {
                              editorRef.current = pageEditorRefs.current[page.id];
                              pageEditorRefs.current[page.id]?.focus();
                            }
                            toggleSpeechToText();
                          }}
                          title={isDictating ? 'Stop voice dictation' : 'Dictate note using Speech to Text'}
                        >
                          {isDictating && currentActivePageIndex === pageIdx ? (
                            <MicOff className="w-3.5 h-3.5" />
                          ) : (
                            <Mic className="w-3.5 h-3.5" style={{ color: contrastText }} />
                          )}
                          <span>{isDictating && currentActivePageIndex === pageIdx ? 'Stop Dictation' : 'Speech to Text'}</span>
                        </button>
                        <button
                          type="button"
                          style={quickBtnStyle}
                          className="an-spell-btn an-sheet-quick-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            openLinkPagesDrawerFor(pageIdx);
                          }}
                          title="Link Pages"
                        >
                          <Link2 className="w-3 h-3" style={{ color: contrastText }} />
                          <span>Link Page</span>
                        </button>
                      </>
                    );
                  })()}
                </div>

                {/* Meta row — Today Date (Linked page badges shifted to right side with other 3 buttons) */}
                <div className="an-meta-row flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span>{todayDate}</span>
                  </div>
                </div>

                {/* Editable Title (Page 1 syncs notebook title; Page 2+ edits page title) */}
                {isFirstPage ? (
                  <h1
                    className="an-note-title"
                    contentEditable
                    suppressContentEditableWarning
                    ref={sheetTitleRef}
                    onInput={(e) => {
                      setNoteTitle(e.currentTarget.textContent || '');
                      triggerSave();
                    }}
                  />
                ) : (
                  <input
                    type="text"
                    value={page.title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      setNotePages((prev) => {
                        const copy = [...prev];
                        if (copy[pageIdx]) copy[pageIdx] = { ...copy[pageIdx], title: nextTitle };
                        return copy;
                      });
                      triggerSave();
                    }}
                    className="text-xl font-bold bg-transparent outline-none w-full mb-3"
                    style={{ color: isLightSheet ? '#23160C' : '#F3E7D4' }}
                    placeholder={`Page ${pageIdx + 1} Title...`}
                  />
                )}

                {/* Voice Note Upgrade Callout for Free Scholar & Scholar Pro */}
                {isFirstPage && !activePlanLimits.canRecordVoiceNotes && showVoiceUpgradeBanner && (
                  <div className="my-3 rounded-xl border border-amber-500/45 bg-amber-500/12 px-4 py-3 flex flex-wrap items-center justify-between gap-3 relative z-20">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-800 dark:text-amber-300 shrink-0 mt-0.5">
                        <Crown className="w-4 h-4" />
                      </span>
                      <div className="text-xs leading-snug">
                        <div className="font-bold text-stone-900 dark:text-stone-100">
                          Upgrade to Chief Fellow Master to record voice notes
                        </div>
                        <p className="text-[11px] text-stone-700 dark:text-stone-300 mt-0.5">
                          Live microphone voice-note recording is exclusive to Chief Fellow Master. Existing audio files can still be added via Attach → Audio.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-auto">
                      <button
                        type="button"
                        onClick={openChiefFellowVoiceUpgrade}
                        className="px-3.5 py-1.5 rounded-lg bg-[#6b3810] hover:bg-[#52290a] text-white text-xs font-bold cursor-pointer shadow-xs transition-colors"
                      >
                        Upgrade to Chief Fellow Master
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowVoiceUpgradeBanner(false)}
                        aria-label="Dismiss voice note upgrade notice"
                        className="p-1 rounded-lg text-stone-600 dark:text-stone-300 hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Live Voice Note Recording Banner inside Create Note (Max 15:00) */}
                {isFirstPage && isRecordingVoice && activePlanLimits.canRecordVoiceNotes && (
                  <div className="my-3 rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 flex items-center justify-between gap-3 relative z-20">
                    <div className="flex items-center gap-2 text-xs font-bold text-red-700 dark:text-red-300">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
                      <span>Recording Voice Note · {formatTime(voiceRecSeconds)} / 15:00 max</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => stopVoiceNoteRecording(false)}
                      className="px-3 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer"
                    >
                      Stop &amp; Save
                    </button>
                  </div>
                )}

                {/* MS Word-Like Table Control Bar (Rows/Cols, Resize Controls & MS Word Table Color Formats) */}
                {pageOwnsActiveTable && activeTableEl && (
                  <div className="an-table-word-bar" role="toolbar" aria-label="Table MS Word Controls">
                    <div className="flex flex-wrap items-center gap-1 w-full">
                      <span className="an-table-handle px-1" title="Drag any column divider edge directly to resize">
                        <Move className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-[10px] font-mono font-bold text-[var(--an-muted)] mr-1">TABLE</span>

                      <button type="button" className="an-table-word-btn" onClick={() => handleAddRow('above')} title="Insert row above">+ Row ↑</button>
                      <button type="button" className="an-table-word-btn" onClick={() => handleAddRow('below')} title="Insert row below">+ Row ↓</button>
                      <button type="button" className="an-table-word-btn" onClick={() => handleAddCol('left')} title="Insert column left">+ Col ←</button>
                      <button type="button" className="an-table-word-btn" onClick={() => handleAddCol('right')} title="Insert column right">+ Col →</button>

                      <div className="w-px h-3.5 bg-stone-200 dark:bg-stone-700 mx-0.5" />

                      <button type="button" className="an-table-word-btn danger" onClick={handleDeleteRow} title="Delete current row">- Row</button>
                      <button type="button" className="an-table-word-btn danger" onClick={handleDeleteCol} title="Delete current column">- Col</button>
                      <button
                        type="button"
                        className="an-table-word-btn"
                        onClick={() => {
                          const w = activeTableEl?.closest('.an-table-wrapper') as HTMLElement | null;
                          if (w) {
                            w.style.left = '0px';
                            w.style.top = '0px';
                            triggerSave();
                            showToast('Table position reset');
                          }
                        }}
                        title="Reset moved table back to center flow"
                      >
                        Reset Pos
                      </button>
                      <button type="button" className="an-table-word-btn danger" onClick={handleDeleteTable} title="Delete entire table">
                        <Trash2 className="w-3 h-3 text-[#7f1d1d] dark:text-[#b0363b]" />
                        <span>Del</span>
                      </button>

                      <div className="w-px h-3.5 bg-stone-200 dark:bg-stone-700 mx-0.5" />

                      {/* Lock / Unlock Table Button */}
                      <button
                        type="button"
                        onClick={() => {
                          if (!activeTableEl) return;
                          const isLocked = activeTableEl.getAttribute('contenteditable') === 'false';
                          const nextLocked = !isLocked;
                          activeTableEl.setAttribute('contenteditable', String(!nextLocked));
                          const wrapper = activeTableEl.closest('.an-table-wrapper');
                          if (wrapper) wrapper.setAttribute('data-locked', String(nextLocked));
                          triggerSave();
                          showToast(nextLocked ? 'Table position & content locked' : 'Table unlocked');
                        }}
                        className={`an-table-word-btn ${activeTableEl?.getAttribute('contenteditable') === 'false' ? 'bg-red-500/20 text-red-600 font-bold' : ''}`}
                        title="Lock or Unlock Table Position and Content"
                      >
                        {activeTableEl?.getAttribute('contenteditable') === 'false' ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                        <span>{activeTableEl?.getAttribute('contenteditable') === 'false' ? 'Locked' : 'Unlocked'}</span>
                      </button>
                    </div>

                    {/* Row 2: MS Word Table Color Formats & Cell Shading */}
                    <div className="flex flex-wrap items-center gap-1.5 w-full pt-1 mt-1 border-t border-stone-200/70 dark:border-stone-700/70">
                      <span className="text-[9.5px] font-mono text-[var(--an-muted)] uppercase tracking-wider">Formats:</span>
                      {MS_WORD_TABLE_STYLES.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => handleApplyTableStyle(st)}
                          className={`flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] border transition-all cursor-pointer ${
                            activeTableStyleId === st.id
                              ? 'border-[#A47C43] bg-[#A47C43]/15 font-bold'
                              : 'border-stone-200 dark:border-stone-700 hover:border-[#A47C43]/60'
                          }`}
                          title={st.name}
                        >
                          <span className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/15" style={{ backgroundColor: st.swatch }} />
                          <span>{st.name.split(' ')[0]}</span>
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={handleCycleTableBorders}
                        className="an-table-word-btn"
                        title="Cycle table borders (Grid / Horizontal / Clean)"
                      >
                        Borders: {tableBorderStyle}
                      </button>

                      <div className="w-px h-3.5 bg-stone-200 dark:bg-stone-700 mx-0.5" />
                      <span className="text-[9.5px] font-mono text-[var(--an-muted)]">Cell:</span>
                      <div className="flex items-center gap-1" title="Cell Background Shading">
                        {[
                          { label: 'Clear', hex: 'transparent' },
                          { label: 'Lemon', hex: '#fef9c3' },
                          { label: 'Amber', hex: '#fef3c7' },
                          { label: 'Mint', hex: '#dcfce7' },
                          { label: 'Sky', hex: '#e0f2fe' },
                          { label: 'Rose', hex: '#ffe4e6' },
                          { label: 'Lavender', hex: '#f3e8ff' },
                        ].map((c) => (
                          <button
                            key={c.label}
                            type="button"
                            data-swatch
                            className="w-3.5 h-3.5 rounded-full border border-stone-300 dark:border-stone-600 cursor-pointer hover:scale-125 transition-transform"
                            style={{
                              background:
                                c.hex === 'transparent'
                                  ? 'linear-gradient(135deg, #fff 40%, #ef4444 40% 60%, #fff 60%)'
                                  : c.hex,
                            }}
                            title={`Cell shading: ${c.label}`}
                            onClick={() => handleCellShading(c.hex)}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Rich ContentEditable Note Area (Unified across Page 1, Page 2, ... & New Pages) */}
                <div
                  className="an-ed"
                  id={isFirstPage ? 'ed' : `ed-${page.id}`}
                  contentEditable
                  suppressContentEditableWarning
                  spellCheck
                  ref={(el) => {
                    pageEditorRefs.current[page.id] = el;
                    if (el) {
                      if (currentActivePageIndex === pageIdx || (isFirstPage && !editorRef.current)) {
                        editorRef.current = el;
                      }
                      const initKey = `single::${page.id}`;
                      const expectedVal = `${notebook?.id || 'draft'}::${activePageIndex}`;
                      if (initializedEditorKeysRef.current[initKey] !== expectedVal) {
                        initializedEditorKeysRef.current[initKey] = expectedVal;
                        el.innerHTML = page.contentHtml || '<p><br></p>';
                        if (isFirstPage) {
                          ensureTableDragHandles();
                          historyStackRef.current = [el.innerHTML];
                          historyIdxRef.current = 0;
                        }
                      }
                    }
                  }}
                  onFocus={(e) => {
                    setCurrentActivePageIndex(pageIdx);
                    editorRef.current = e.currentTarget;
                  }}
                  onInput={(e) => {
                    const nextHtml = (e.currentTarget as HTMLDivElement).innerHTML;
                    setNotePages((prev) => {
                      if (!prev[pageIdx]) return prev;
                      const copy = [...prev];
                      copy[pageIdx] = { ...copy[pageIdx], contentHtml: nextHtml };
                      return copy;
                    });
                    ensureTableDragHandles();
                    pushHistorySnapshot();
                    triggerSave();
                  }}
                  onClick={handleEditorClick}
                  onDragStart={handleEditorTsDragStart}
                  onDragOver={handleEditorTsDragOver}
                  onDrop={handleEditorTsDrop}
                  onMouseMove={handleEditorMouseMove}
                  onPointerDown={handleEditorPointerDown}
                  onKeyDown={(e) => {
                    if (e.key === 'Tab') {
                      e.preventDefault();
                      const sel = window.getSelection();
                      const anchor = sel?.anchorNode as HTMLElement | null;
                      const cell = anchor?.nodeType === 3 ? anchor.parentElement?.closest('td,th') : anchor?.closest?.('td,th');
                      const tbl = cell?.closest('table');
                      if (cell && tbl) {
                        const cells = Array.from(tbl.querySelectorAll('td,th')) as HTMLElement[];
                        const idx = cells.indexOf(cell as HTMLElement);
                        const nextCell = cells[e.shiftKey ? idx - 1 : idx + 1];
                        if (nextCell) {
                          nextCell.focus();
                          const r = document.createRange();
                          r.selectNodeContents(nextCell);
                          r.collapse(false);
                          sel?.removeAllRanges();
                          sel?.addRange(r);
                        }
                      } else {
                        executeCommand(e.shiftKey ? 'outdent' : 'indent');
                      }
                    }
                  }}
                  onKeyUp={() => {
                    saveRange();
                    handleCanvasMouseUp();
                  }}
                  style={{ fontSize: `${editorFontSizePx}px` }}
                  onDoubleClick={handleEditorDoubleClick}
                  onMouseUp={handleCanvasMouseUp}
                  onBlur={saveRange}
                />

                {/* Vector SVG Ink Layer over Note Paper (Identical across all pages) */}
                {(pageStrokes.length > 0 || activeLive || isInkArmed) && (
                  <svg
                    className={`an-sheet-ink-svg pen-cursor-${isEraserActive ? 'eraser' : penMode}`}
                    style={{ touchAction: isPencilManualDraw ? 'none' : 'auto' }}
                    onPointerDown={(e) => {
                      if (e.pointerType === 'touch' && !isPencilManualDraw) return;
                      if (isEraserActive || (!isPencilDisabled && (e.pointerType === 'pen' || isPencilManualDraw))) {
                        startSheetInkDraw(e, page.id, pageIdx, pageSheetRefs.current[page.id]);
                      }
                    }}
                  >
                    <PenStrokeSvgDefs prefix={`an-sheet-${page.id}`} />
                    <PenStrokeSvgRenderer
                      prefix={`an-sheet-${page.id}`}
                      strokes={[...pageStrokes, ...(activeLive ? [activeLive] : [])]}
                    />
                  </svg>
                )}

                {/* Vector Book Screenshots Copied onto Paper (Movable, Resizable, Croppable & Stylus Annotatable) */}
                {isFirstPage && paperVectorSnaps.length > 0 && (
                  <div className="an-vector-snap-section">
                    {paperVectorSnaps.map((snap) => {
                      const cropL = snap.cropLeft || 0;
                      const cropR = snap.cropRight || 0;
                      const cropT = snap.cropTop || 0;
                      const cropB = snap.cropBottom || 0;
                      const isCropped = cropL > 0 || cropR > 0 || cropT > 0 || cropB > 0;
                      const isCroppingThis = croppingSnapId === snap.id;
                      const visW = Math.max(0.15, (100 - cropL - cropR) / 100);
                      const visH = Math.max(0.15, (100 - cropT - cropB) / 100);
                      const dispW = snap.displayWidth || 100;
                      const posX = snap.x || 0;
                      const posY = snap.y || 0;

                      return (
                        <div
                          key={snap.id}
                          ref={(el) => {
                            snapCardRefs.current[snap.id] = el;
                          }}
                          className="an-vector-snap-card"
                          style={{
                            width: `${dispW}%`,
                            maxWidth: '100%',
                            transform: `translate(${posX}px, ${posY}px)`,
                          }}
                        >
                          <div
                            className={`an-vector-snap-bar ${snap.locked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'}`}
                            onPointerDown={(e) => startSnapMoveDrag(snap, e)}
                            title={snap.locked ? 'Locked' : 'Drag header to move screenshot anywhere on paper'}
                          >
                            <span className="font-bold truncate flex items-center gap-1.5 min-w-0">
                              <Move className="w-3.5 h-3.5 text-[#A47C43] shrink-0" />
                              <Camera className="w-3.5 h-3.5 text-[#A47C43] shrink-0" />
                              <span className="truncate">{snap.title}</span>
                            </span>
                            <div className="flex flex-wrap items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setPaperVectorSnaps((prev) =>
                                    prev.map((s) =>
                                      s.id === snap.id
                                        ? { ...s, displayWidth: Math.max(28, (s.displayWidth || 100) - 10) }
                                        : s
                                    )
                                  )
                                }
                                className="px-1.5 py-0.5 rounded border border-[var(--an-line)] hover:border-[#A47C43] text-[10px] font-mono font-bold cursor-pointer"
                                title="Decrease screenshot size"
                              >
                                −
                              </button>
                              <span className="text-[10px] font-mono opacity-75 px-0.5">{dispW}%</span>
                              <button
                                type="button"
                                onClick={() =>
                                  setPaperVectorSnaps((prev) =>
                                    prev.map((s) =>
                                      s.id === snap.id
                                        ? { ...s, displayWidth: Math.min(100, (s.displayWidth || 100) + 10) }
                                        : s
                                    )
                                  )
                                }
                                className="px-1.5 py-0.5 rounded border border-[var(--an-line)] hover:border-[#A47C43] text-[10px] font-mono font-bold cursor-pointer"
                                title="Increase screenshot size"
                              >
                                +
                              </button>

                              <button
                                type="button"
                                onClick={() => setCroppingSnapId(isCroppingThis ? null : snap.id)}
                                className={`px-2 py-0.5 rounded border text-[10.5px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                                  isCroppingThis
                                    ? 'bg-[#A47C43] text-white border-[#A47C43]'
                                    : 'border-[var(--an-line)] hover:border-[#A47C43]'
                                }`}
                                title={isCroppingThis ? 'Apply & close crop frame' : 'Crop book screenshot'}
                              >
                                <Crop className="w-3 h-3" />
                                <span>{isCroppingThis ? 'Done Crop' : 'Crop'}</span>
                              </button>

                              {isCropped && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPaperVectorSnaps((prev) =>
                                      prev.map((s) =>
                                        s.id === snap.id
                                          ? { ...s, cropTop: 0, cropRight: 0, cropBottom: 0, cropLeft: 0 }
                                          : s
                                      )
                                    )
                                  }
                                  className="px-1.5 py-0.5 rounded border border-[var(--an-line)] hover:border-[#A47C43] text-[10px] font-semibold cursor-pointer"
                                  title="Reset crop to full capture"
                                >
                                  Reset Crop
                                </button>
                              )}

                              {(posX !== 0 || posY !== 0) && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPaperVectorSnaps((prev) =>
                                      prev.map((s) => (s.id === snap.id ? { ...s, x: 0, y: 0 } : s))
                                    )
                                  }
                                  className="px-1.5 py-0.5 rounded border border-[var(--an-line)] hover:border-[#A47C43] text-[10px] font-semibold cursor-pointer"
                                  title="Reset screenshot position"
                                >
                                  Reset Pos
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() =>
                                  setPaperVectorSnaps((prev) =>
                                    prev.map((s) => (s.id === snap.id ? { ...s, locked: !s.locked } : s))
                                  )
                                }
                                className={`p-1 rounded border cursor-pointer ${
                                  snap.locked
                                    ? 'border-red-500/40 bg-red-500/15 text-red-600'
                                    : 'border-[var(--an-line)] hover:border-[#A47C43]'
                                }`}
                                title={snap.locked ? 'Unlock screenshot move/resize' : 'Lock screenshot move/resize'}
                              >
                                {snap.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                              </button>

                              {snap.strokes.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPaperVectorSnaps((prev) =>
                                      prev.map((s) => (s.id === snap.id ? { ...s, strokes: [] } : s))
                                    )
                                  }
                                  className="px-1.5 py-0.5 rounded border border-[var(--an-line)] hover:border-[#A47C43] text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                                  title="Clear pencil annotations on this screenshot"
                                >
                                  <Eraser className="w-3 h-3" />
                                  <span>Clear Ink</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setPaperVectorSnaps((prev) => prev.filter((s) => s.id !== snap.id))
                                }
                                className="p-1 rounded text-red-600 hover:bg-red-500/15 cursor-pointer"
                                title="Remove screenshot from paper"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {isCroppingThis ? (
                            <div
                              ref={(el) => {
                                snapStageRefs.current[snap.id] = el;
                              }}
                              className="an-vector-snap-stage select-none"
                            >
                              <img
                                src={snap.svgDataUrl}
                                alt={snap.title}
                                draggable={false}
                                className="w-full h-auto block select-none"
                              />
                              {/* Darkened outer masks & interactive 4-edge crop handles */}
                              <div
                                className="absolute left-0 right-0 top-0 bg-black/50 pointer-events-none z-10"
                                style={{ height: `${cropT}%` }}
                              />
                              <div
                                className="absolute left-0 right-0 bottom-0 bg-black/50 pointer-events-none z-10"
                                style={{ height: `${cropB}%` }}
                              />
                              <div
                                className="absolute left-0 bg-black/50 pointer-events-none z-10"
                                style={{ top: `${cropT}%`, bottom: `${cropB}%`, width: `${cropL}%` }}
                              />
                              <div
                                className="absolute right-0 bg-black/50 pointer-events-none z-10"
                                style={{ top: `${cropT}%`, bottom: `${cropB}%`, width: `${cropR}%` }}
                              />
                              <div
                                className="absolute border-2 border-[#A47C43] pointer-events-none z-20"
                                style={{
                                  top: `${cropT}%`,
                                  right: `${cropR}%`,
                                  bottom: `${cropB}%`,
                                  left: `${cropL}%`,
                                }}
                              />
                              {/* Top crop handle */}
                              <div
                                className="an-snap-crop-edge h-2.5 w-14 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-ns-resize"
                                style={{ top: `${cropT}%` }}
                                onPointerDown={(e) =>
                                  startSnapCropEdgeDrag(snap, 'top', snapStageRefs.current[snap.id], e)
                                }
                                title="Drag to crop top edge"
                              />
                              {/* Bottom crop handle */}
                              <div
                                className="an-snap-crop-edge h-2.5 w-14 left-1/2 -translate-x-1/2 translate-y-1/2 cursor-ns-resize"
                                style={{ bottom: `${cropB}%` }}
                                onPointerDown={(e) =>
                                  startSnapCropEdgeDrag(snap, 'bottom', snapStageRefs.current[snap.id], e)
                                }
                                title="Drag to crop bottom edge"
                              />
                              {/* Left crop handle */}
                              <div
                                className="an-snap-crop-edge w-2.5 h-14 top-1/2 -translate-y-1/2 -translate-x-1/2 cursor-ew-resize"
                                style={{ left: `${cropL}%` }}
                                onPointerDown={(e) =>
                                  startSnapCropEdgeDrag(snap, 'left', snapStageRefs.current[snap.id], e)
                                }
                                title="Drag to crop left edge"
                              />
                              {/* Right crop handle */}
                              <div
                                className="an-snap-crop-edge w-2.5 h-14 top-1/2 -translate-y-1/2 translate-x-1/2 cursor-ew-resize"
                                style={{ right: `${cropR}%` }}
                                onPointerDown={(e) =>
                                  startSnapCropEdgeDrag(snap, 'right', snapStageRefs.current[snap.id], e)
                                }
                                title="Drag to crop right edge"
                              />
                            </div>
                          ) : (
                            <div
                              className="an-vector-snap-stage relative"
                              style={{
                                aspectRatio: `${snap.width * visW} / ${snap.height * visH}`,
                                overflow: 'hidden',
                              }}
                            >
                              <div
                                style={{
                                  position: 'relative',
                                  width: `${(100 / visW)}%`,
                                  height: `${(100 / visH)}%`,
                                  left: `${-((cropL / 100) / visW) * 100}%`,
                                  top: `${-((cropT / 100) / visH) * 100}%`,
                                }}
                              >
                                <img
                                  src={snap.svgDataUrl}
                                  alt={snap.title}
                                  draggable={false}
                                  className="w-full h-full block select-none"
                                />
                                <svg
                                  className="an-snap-ink-overlay"
                                  viewBox={`0 0 ${snap.width} ${snap.height}`}
                                  style={{
                                    pointerEvents: !isEraserActive && isPencilDisabled ? 'none' : 'auto',
                                    cursor: isEraserActive
                                      ? 'cell'
                                      : !isPencilDisabled && isPencilManualDraw
                                        ? 'crosshair'
                                        : undefined,
                                  }}
                                  onPointerDown={(e) => {
                                    if (isEraserActive || (!isPencilDisabled && (e.pointerType === 'pen' || isPencilManualDraw))) {
                                      startSnapInkDraw(snap, e);
                                    }
                                  }}
                                >
                                  <PenStrokeSvgDefs prefix={`an-snap-${snap.id}`} />
                                  <PenStrokeSvgRenderer
                                    prefix={`an-snap-${snap.id}`}
                                    strokes={[
                                      ...snap.strokes,
                                      ...(liveSnapStroke?.snapId === snap.id ? [liveSnapStroke.stroke] : []),
                                    ]}
                                  />
                                </svg>
                              </div>
                            </div>
                          )}

                          {!snap.locked && (
                            <div
                              className="an-vector-snap-resize-corner"
                              onPointerDown={(e) =>
                                startSnapResizeDrag(snap, snapCardRefs.current[snap.id], e)
                              }
                              title="Drag corner to resize screenshot"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Saved Voice Notes right inside Note Paper (Max 15 min) */}
                {isFirstPage && voiceNotes.length > 0 && (
                  <div className="mt-4 space-y-2 relative z-20">
                    {voiceNotes.map((vn) => (
                      <div key={vn.id} className="an-voice-note-card">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold flex items-center gap-1.5">
                            <Mic className="w-3.5 h-3.5 text-[#A47C43]" />
                            <span>{vn.title}</span>
                            <span className="font-mono text-[10.5px] opacity-70">
                              ({formatTime(vn.durationSec)} / 15:00 · {vn.createdAt})
                            </span>
                          </span>
                          <button
                            type="button"
                            onClick={() => setVoiceNotes((prev) => prev.filter((x) => x.id !== vn.id))}
                            className="p-1 rounded text-red-600 hover:bg-red-500/15 cursor-pointer"
                            title="Delete voice note"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <audio src={vn.dataUrl} controls className="w-full h-8" />
                      </div>
                    ))}
                  </div>
                )}

                {/* Draggable, Resizable, Lockable Custom Text Boxes Overlay */}
                {isFirstPage && customBoxes.map((box) => {
                  const isActive = activeTextBoxId === box.id;
                  return (
                    <div
                      key={box.id}
                      className={`an-floating-textbox shape-${box.shape} ${isActive ? 'active' : ''}`}
                      style={{
                        left: box.x,
                        top: box.y,
                        width: box.width,
                        minHeight: box.height,
                        backgroundColor: box.bgColor,
                        color: box.textColor,
                        cursor: box.locked ? 'default' : 'move',
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveTextBoxId(box.id);
                      }}
                      onPointerDown={(e) => {
                        const targetEl = e.target as HTMLElement;
                        if (
                          targetEl.closest('[contenteditable="true"]') ||
                          targetEl.closest('.an-floating-textbox-controls') ||
                          targetEl.closest('.an-textbox-resize') ||
                          box.locked
                        ) {
                          return;
                        }
                        e.preventDefault();
                        setActiveTextBoxId(box.id);
                        const startX = e.clientX;
                        const startY = e.clientY;
                        const origX = box.x;
                        const origY = box.y;
                        const onMove = (ev: PointerEvent) => {
                          const nx = Math.max(8, Math.round(origX + (ev.clientX - startX)));
                          const ny = Math.max(40, Math.round(origY + (ev.clientY - startY)));
                          setCustomBoxes((prev) =>
                            prev.map((b) => (b.id === box.id ? { ...b, x: nx, y: ny } : b))
                          );
                        };
                        const onUp = () => {
                          window.removeEventListener('pointermove', onMove);
                          window.removeEventListener('pointerup', onUp);
                        };
                        window.addEventListener('pointermove', onMove);
                        window.addEventListener('pointerup', onUp);
                      }}
                    >
                      {isActive && (
                        <div
                          className="an-floating-textbox-controls"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setCustomBoxes((prev) =>
                                prev.map((b) => (b.id === box.id ? { ...b, locked: !b.locked } : b))
                              )
                            }
                            className={`w-6 h-5 p-0 rounded flex items-center justify-center cursor-pointer transition-colors ${
                              box.locked
                                ? 'bg-red-500/20 text-red-700 dark:text-red-300 border border-red-500/45 hover:bg-red-500/30'
                                : 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/45 hover:bg-emerald-500/30'
                            }`}
                            title={box.locked ? 'Locked (Subtle Red) — Click to Unlock' : 'Unlocked (Subtle Green) — Click to Lock'}
                            aria-label={box.locked ? 'Unlock Text Box' : 'Lock Text Box'}
                          >
                            {box.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                          </button>

                          {/* Shape Selector (High-contrast theme matched in light & dark mode) */}
                          <select
                            value={box.shape}
                            onChange={(e) =>
                              setCustomBoxes((prev) =>
                                prev.map((b) =>
                                  b.id === box.id ? { ...b, shape: e.target.value as NoteFloatingBox['shape'] } : b
                                )
                              )
                            }
                            className="text-[10.5px] font-semibold bg-[var(--an-page)] text-[var(--an-ink)] border border-[var(--an-line)] rounded px-1.5 py-0.5 cursor-pointer outline-none"
                            title="Box Shape"
                          >
                            <option value="rect">Rect</option>
                            <option value="rounded">Rounded</option>
                            <option value="pill">Pill</option>
                            <option value="sticky">Sticky</option>
                            <option value="banner">Banner</option>
                          </select>

                          {/* Round Color Columns Triggers for Bg & Text */}
                          <button
                            type="button"
                            onClick={() =>
                              setBoxColorPickerTarget((prev) =>
                                prev?.boxId === box.id && prev.mode === 'bg'
                                  ? null
                                  : { boxId: box.id, mode: 'bg' }
                              )
                            }
                            className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[var(--an-page)] text-[var(--an-ink)] border border-[var(--an-line)] hover:border-[var(--an-brass)] flex items-center gap-1 cursor-pointer"
                            title="Box Background Color"
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-black/20"
                              style={{ backgroundColor: box.bgColor }}
                            />
                            <span>Bg</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setBoxColorPickerTarget((prev) =>
                                prev?.boxId === box.id && prev.mode === 'text'
                                  ? null
                                  : { boxId: box.id, mode: 'text' }
                              )
                            }
                            className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[var(--an-page)] text-[var(--an-ink)] border border-[var(--an-line)] hover:border-[var(--an-brass)] flex items-center gap-1 cursor-pointer"
                            title="Box Text Color"
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-black/20"
                              style={{ backgroundColor: box.textColor }}
                            />
                            <span>Txt</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setCustomBoxes((prev) => prev.filter((b) => b.id !== box.id));
                              if (activeTextBoxId === box.id) setActiveTextBoxId(null);
                              setBoxColorPickerTarget(null);
                            }}
                            className="p-1 rounded text-red-600 hover:bg-red-500/15 cursor-pointer"
                            title="Delete Text Box"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>

                          {boxColorPickerTarget?.boxId === box.id && (
                            <div
                              className="absolute left-0 top-full mt-1.5 p-2.5 rounded-xl bg-[var(--an-paper)] border border-[var(--an-line)] shadow-2xl z-50"
                              onMouseDown={(e) => e.stopPropagation()}
                            >
                              <RoundColorColumnsPicker
                                columns={
                                  boxColorPickerTarget.mode === 'bg'
                                    ? UNIFIED_HIGHLIGHT_COLUMNS
                                    : UNIFIED_COLOR_COLUMNS
                                }
                                selectedColor={
                                  boxColorPickerTarget.mode === 'bg' ? box.bgColor : box.textColor
                                }
                                onSelectColor={(col) => {
                                  setCustomBoxes((prev) =>
                                    prev.map((b) =>
                                      b.id === box.id
                                        ? boxColorPickerTarget.mode === 'bg'
                                          ? { ...b, bgColor: col }
                                          : { ...b, textColor: col }
                                        : b
                                    )
                                  );
                                  setBoxColorPickerTarget(null);
                                }}
                                showStandardRow={boxColorPickerTarget.mode === 'text'}
                                swatchSizeClass="w-4 h-4"
                              />
                            </div>
                          )}
                        </div>
                      )}

                      <FloatingBoxEditable
                        text={box.text}
                        locked={box.locked}
                        onChangeText={(nextTxt) =>
                          setCustomBoxes((prev) =>
                            prev.map((b) => (b.id === box.id ? { ...b, text: nextTxt } : b))
                          )
                        }
                      />

                      {!box.locked && (
                        <div
                          className="an-textbox-resize"
                          title="Drag corner to resize Text Box"
                          onPointerDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const sx = e.clientX;
                            const sy = e.clientY;
                            const ow = box.width;
                            const oh = box.height;
                            const onMove = (ev: PointerEvent) => {
                              const nw = Math.max(140, Math.min(620, Math.round(ow + (ev.clientX - sx))));
                              const nh = Math.max(60, Math.min(480, Math.round(oh + (ev.clientY - sy))));
                              setCustomBoxes((prev) =>
                                prev.map((b) => (b.id === box.id ? { ...b, width: nw, height: nh } : b))
                              );
                            };
                            const onUp = () => {
                              window.removeEventListener('pointermove', onMove);
                              window.removeEventListener('pointerup', onUp);
                            };
                            window.addEventListener('pointermove', onMove);
                            window.addEventListener('pointerup', onUp);
                          }}
                        />
                      )}
                    </div>
                  );
                })}

                {/* Bottom-Right Page Corner Footer Label */}
                <div
                  className="mt-auto pt-4 -mb-6 flex items-center justify-end text-[11px] font-mono text-[var(--an-muted)] select-none"
                  contentEditable={false}
                >
                  <span>{notePages.length > 1 ? `Page ${pageIdx + 1} of ${notePages.length}` : 'Page 1'}</span>
                </div>

                {/* Add Page Button docked at lower boundary of the last page */}
                {isLastPage && (
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-0 translate-y-1/2 z-30" contentEditable={false}>
                    <button
                      type="button"
                      onClick={handleAddPageBreak}
                      className="px-4 py-1.5 rounded-full bg-[#A47C43] hover:bg-[#8e6834] text-white font-bold text-xs flex items-center gap-1.5 shadow-lg border border-[#8e6834]/40 transition-colors cursor-pointer"
                      title={`Add Page ${notePages.length + 1} below`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Page</span>
                    </button>
                  </div>
                )}
              </article>
                );
              })}
              </div>
                );
              })()}

              {/* Selected Attached/Inline Picture Action Bar (Lock Position, Size, Crop, Reset Pos, Delete) */}
              {selectedImgEl && selectedImgRect && (
                <div
                  className="an-img-float-bar flex-col items-start gap-2"
                  style={{ left: selectedImgRect.left, top: selectedImgRect.top }}
                  onMouseDown={(e) => e.preventDefault()}
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const nextLocked = !selectedImgLocked;
                        selectedImgEl.dataset.locked = String(nextLocked);
                        setSelectedImgLocked(nextLocked);
                        triggerSave();
                        showToast(nextLocked ? 'Picture position locked' : 'Picture unlocked — drag picture to move');
                      }}
                      className={`px-2 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer border ${
                        selectedImgLocked
                          ? 'bg-red-500/20 text-red-700 dark:text-red-300 border-red-500/45 hover:bg-red-500/30'
                          : 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/45 hover:bg-emerald-500/30'
                      }`}
                      title={selectedImgLocked ? 'Unlock Picture Position' : 'Lock Picture Position'}
                    >
                      {selectedImgLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                      <span>{selectedImgLocked ? 'Locked' : 'Unlocked'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const cur = selectedImgEl.getBoundingClientRect().width;
                        selectedImgEl.style.width = `${Math.max(110, Math.round(cur - 40))}px`;
                        syncSelectedImgOverlay(selectedImgEl);
                        triggerSave();
                      }}
                      className="px-2 py-1 rounded-lg bg-[var(--an-page)] text-[var(--an-ink)] border border-[var(--an-line)] hover:border-[var(--an-brass)] text-[11px] font-bold cursor-pointer"
                      title="Decrease picture width"
                    >
                      Size −
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const cur = selectedImgEl.getBoundingClientRect().width;
                        selectedImgEl.style.width = `${Math.min(720, Math.round(cur + 40))}px`;
                        syncSelectedImgOverlay(selectedImgEl);
                        triggerSave();
                      }}
                      className="px-2 py-1 rounded-lg bg-[var(--an-page)] text-[var(--an-ink)] border border-[var(--an-line)] hover:border-[var(--an-brass)] text-[11px] font-bold cursor-pointer"
                      title="Increase picture width"
                    >
                      Size +
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedImgCropOpen((v) => !v)}
                      className={`px-2 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                        selectedImgCropOpen
                          ? 'bg-[#A47C43] text-white border-[#A47C43]'
                          : 'bg-[var(--an-page)] text-[var(--an-ink)] border-[var(--an-line)] hover:border-[var(--an-brass)]'
                      }`}
                      title="Crop book screenshot / picture"
                    >
                      <Crop className="w-3.5 h-3.5" />
                      <span>Crop</span>
                    </button>
                    {(selectedImgEl.dataset.offsetX || selectedImgEl.dataset.offsetY) && (
                      <button
                        type="button"
                        onClick={() => {
                          selectedImgEl.dataset.offsetX = '0';
                          selectedImgEl.dataset.offsetY = '0';
                          selectedImgEl.style.transform = '';
                          syncSelectedImgOverlay(selectedImgEl);
                          triggerSave();
                        }}
                        className="px-2 py-1 rounded-lg bg-[var(--an-page)] text-[var(--an-ink)] border border-[var(--an-line)] hover:border-[var(--an-brass)] text-[11px] font-bold cursor-pointer"
                        title="Reset moved picture position"
                      >
                        Reset Pos
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        selectedImgEl.remove();
                        clearSelectedImg();
                        triggerSave();
                        showToast('Picture deleted from note');
                      }}
                      className="px-2 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      title="Delete Picture"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>

                  {selectedImgCropOpen && (
                    <div
                      className="grid grid-cols-2 gap-x-3 gap-y-1.5 w-full pt-2 border-t border-[var(--an-line)] text-[10.5px] font-mono"
                      onMouseDown={(e) => e.stopPropagation()}
                    >
                      {(
                        [
                          { k: 't', label: 'Top' },
                          { k: 'b', label: 'Bottom' },
                          { k: 'l', label: 'Left' },
                          { k: 'r', label: 'Right' },
                        ] as const
                      ).map(({ k, label }) => (
                        <label key={k} className="flex items-center gap-1.5">
                          <span className="w-11 shrink-0">{label}: {selectedImgCrop[k]}%</span>
                          <input
                            type="range"
                            min={0}
                            max={45}
                            value={selectedImgCrop[k]}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              const next = { ...selectedImgCrop, [k]: val };
                              setSelectedImgCrop(next);
                              selectedImgEl.dataset.cropT = String(next.t);
                              selectedImgEl.dataset.cropR = String(next.r);
                              selectedImgEl.dataset.cropB = String(next.b);
                              selectedImgEl.dataset.cropL = String(next.l);
                              selectedImgEl.style.clipPath = `inset(${next.t}% ${next.r}% ${next.b}% ${next.l}%)`;
                              triggerSave();
                            }}
                            className="w-20 accent-[#A47C43] cursor-pointer"
                          />
                        </label>
                      ))}
                      <div className="col-span-2 flex justify-end gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            const zero = { t: 0, r: 0, b: 0, l: 0 };
                            setSelectedImgCrop(zero);
                            selectedImgEl.dataset.cropT = '0';
                            selectedImgEl.dataset.cropR = '0';
                            selectedImgEl.dataset.cropB = '0';
                            selectedImgEl.dataset.cropL = '0';
                            selectedImgEl.style.clipPath = '';
                            triggerSave();
                          }}
                          className="px-2 py-0.5 rounded border border-[var(--an-line)] hover:border-[#A47C43] text-[10px] font-bold cursor-pointer"
                        >
                          Reset Crop
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Floating Canvas Context Menu for Text Selection */}
              {canvasSelection.visible && (
                <div
                  className="an-floating-sel-menu"
                  style={{
                    left: canvasSelection.x,
                    top: canvasSelection.y,
                  }}
                  onMouseDown={(e) => e.preventDefault()}
                >
                  <button
                    type="button"
                    className="an-sel-btn"
                    onClick={() => {
                      restoreRange();
                      document.execCommand('cut');
                      setCanvasSelection((p) => ({ ...p, visible: false }));
                      triggerSave();
                      showToast('Cut to clipboard');
                    }}
                    title="Cut"
                  >
                    <Scissors className="w-3.5 h-3.5" />
                    <span>Cut</span>
                  </button>

                  <button
                    type="button"
                    className="an-sel-btn"
                    onClick={() => {
                      navigator.clipboard.writeText(canvasSelection.text);
                      setCanvasSelection((p) => ({ ...p, visible: false }));
                      showToast('Copied to clipboard');
                    }}
                    title="Copy"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </button>

                  <button
                    type="button"
                    className="an-sel-btn"
                    onClick={async () => {
                      try {
                        const text = await navigator.clipboard.readText();
                        if (text) {
                          insertHtmlAtCursor(text);
                          setCanvasSelection((p) => ({ ...p, visible: false }));
                          showToast('Pasted');
                        }
                      } catch {
                        document.execCommand('paste');
                      }
                    }}
                    title="Paste"
                  >
                    <Clipboard className="w-3.5 h-3.5" />
                    <span>Paste</span>
                  </button>

                  <button
                    type="button"
                    className="an-sel-btn"
                    onClick={() => {
                      restoreRange();
                      document.execCommand('selectAll');
                      setCanvasSelection((p) => ({ ...p, visible: false }));
                    }}
                    title="Select All"
                  >
                    <span>Select All</span>
                  </button>

                  <div className="w-px h-3.5 bg-white/20 mx-0.5" />

                  <button
                    type="button"
                    className="an-sel-btn gemini"
                    onClick={() => handleAskGeminiForSelectedText(canvasSelection.text)}
                    title="Ask Gemini AI about this medical term"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>Ask Gemini AI</span>
                  </button>
                </div>
              )}

              {/* Inline Gemini AI Clinical Explanation Window */}
              {geminiExplainTerm && (
                <div
                  className="an-gemini-popover"
                  style={{
                    left: '50%',
                    top: '20%',
                    transform: 'translateX(-50%)',
                  }}
                >
                  <div className="flex items-center justify-between pb-2 border-b border-stone-200 dark:border-stone-700">
                    <div className="flex items-center gap-1.5 font-bold text-xs text-amber-700 dark:text-amber-400">
                      <Sparkles className="w-4 h-4" />
                      <span>Gemini Clinical Intelligence</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setGeminiExplainTerm(null);
                        setGeminiExplanation(null);
                      }}
                      className="p-1 rounded-full text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="my-3">
                    <h4 className="font-serif text-base font-bold text-stone-900 dark:text-stone-100">
                      {geminiExplainTerm}
                    </h4>

                    {isGeminiLoading ? (
                      <div className="flex items-center gap-2 py-6 justify-center text-xs text-stone-500 font-mono">
                        <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
                        <span>Gathering high-yield clinical insights…</span>
                      </div>
                    ) : (
                      <div className="mt-2 text-xs text-stone-700 dark:text-stone-300 leading-relaxed max-h-56 overflow-y-auto custom-scrollbar pr-1 whitespace-pre-line">
                        {geminiExplanation}
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-stone-200 dark:border-stone-700 flex items-center justify-between">
                    <button
                      type="button"
                      disabled={isGeminiLoading}
                      onClick={() => {
                        insertHtmlAtCursor(
                          `<div class="callout"><span class="ci">Gemini AI</span><div><b>${geminiExplainTerm}:</b> ${geminiExplanation || ''}</div><button class="callout-del-btn" contenteditable="false" title="Delete pearl">✕</button></div><p><br></p>`
                        );
                        setGeminiExplainTerm(null);
                        setGeminiExplanation(null);
                        showToast('Gemini pearl inserted into note!');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#A47C43] hover:bg-[#8e6834] text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Insert Pearl into Note</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setGeminiExplainTerm(null);
                        setGeminiExplanation(null);
                      }}
                      className="px-2.5 py-1 text-xs text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 font-medium cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Vertical Category-Distributed Attachments Ribbon Column */}
            {isAttachmentsDrawerOpen && (
              <aside
                className="an-attach-ribbon animate-in fade-in slide-in-from-right-2 duration-150"
                aria-label="Category-wise vertical attachments column"
              >
                <div className="an-attach-ribbon-h">
                  <div>
                    <span className="eyebrow">Attachments</span>
                    <b>{resources.length} file{resources.length === 1 ? '' : 's'}</b>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setIsAttachOpen(true)}
                      className="an-attach-add-pill"
                      title="Attach new resource"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAttachmentsDrawerOpen(false)}
                      className="an-icon-btn"
                      style={{ width: 26, height: 26 }}
                      title="Close attachments column"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="an-attach-ribbon-list custom-scrollbar">
                  {([
                    { key: 'web', label: 'Links & Web', modalType: 'web' as const, icon: Globe },
                    { key: 'doc', label: 'Docs & PDFs', modalType: 'pdf' as const, icon: FileText },
                    { key: 'image', label: 'Images', modalType: 'image' as const, icon: ImageIcon },
                    { key: 'audio', label: 'Audio', modalType: 'audio' as const, icon: Music },
                    { key: 'youtube', label: 'Video & YouTube', modalType: 'youtube' as const, icon: CirclePlay },
                  ] as const).map((cat) => {
                    const catItems = resources.filter((r) => r.type === cat.key);
                    const CatIcon = cat.icon;
                    return (
                      <div key={cat.key} className="an-attach-cat">
                        <div className="an-attach-cat-h">
                          <span className="flex items-center gap-1.5 min-w-0">
                            <CatIcon className="w-3.5 h-3.5 shrink-0 opacity-80" />
                            <span className="truncate">{cat.label}</span>
                            <span className="cnt">{catItems.length}</span>
                          </span>
                          <button
                            type="button"
                            className="cat-add"
                            onClick={() => {
                              setAttachType(cat.modalType);
                              setIsAttachOpen(true);
                            }}
                            title={`Add to ${cat.label}`}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {catItems.length > 0 ? (
                          <div className="an-attach-cat-items">
                            {catItems.map((res) => (
                              <div key={res.id} className="an-res-v" data-type={res.type}>
                                <button
                                  type="button"
                                  className="ri"
                                  onClick={() => handleOpenResource(res)}
                                  title={`Open ${res.title}`}
                                >
                                  <CatIcon className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  className="rt"
                                  onClick={() => handleOpenResource(res)}
                                >
                                  <b>{res.title}</b>
                                  <small>{res.meta}</small>
                                </button>
                                <button
                                  type="button"
                                  className="rx"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRemoveResource(res.id);
                                  }}
                                  title="Remove attachment"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                                {res.type === 'audio' && res.url && (
                                  <audio src={res.url} controls className="w-full h-7 mt-1.5 col-span-full" />
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="an-attach-empty"
                            onClick={() => {
                              setAttachType(cat.modalType);
                              setIsAttachOpen(true);
                            }}
                          >
                            + Add {cat.label.split(' ')[0]}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </aside>
            )}
            </div>
              );
            })()}
          </div>
        )}
      </section>

      {/* 3. Selection Quote Floating Pill */}
      {selectionPill.visible && (
        <button
          className="an-sel-pill on"
          style={{ left: selectionPill.x, top: selectionPill.y }}
          onClick={handleAddQuoteToNote}
        >
          <Plus className="w-3.5 h-3.5 text-[#A47C43]" />
          Add to note
        </button>
      )}

      {/* 4. Bottom-Right Hover-Resizable Video Player Windows (Never overlaps Paper) */}
      {videoWindows.map((win) => {
        if (win.isMinimized) return null;
        const winWidth = win.isMaximized
          ? Math.min(920, viewportSize.w - 32)
          : Math.min(win.width || 440, viewportSize.w - 32);
        const winHeight = win.isMaximized
          ? Math.min(Math.round(viewportSize.h * 0.72), 620)
          : Math.min(win.height || 300, viewportSize.h - 96);
        return (
          <div
            key={win.id}
            className={`an-vw ${win.isMaximized ? 'maximized' : ''}`}
            style={{
              zIndex: win.zIndex,
              width: `${winWidth}px`,
              height: `${winHeight}px`,
            }}
          >
            {/* Hover Resize Handles (Top edge, Left edge, Top-Left corner) */}
            <div
              className="an-vw-rz top"
              title="Drag top edge to resize video height (Double-click to reset)"
              onPointerDown={(e) => startVideoResizeDrag(win.id, 'top', e)}
              onDoubleClick={() =>
                setVideoWindows((prev) =>
                  prev.map((v) =>
                    v.id === win.id ? { ...v, isMaximized: false, width: 440, height: 300 } : v
                  )
                )
              }
            />
            <div
              className="an-vw-rz left"
              title="Drag left edge to resize video width (Double-click to reset)"
              onPointerDown={(e) => startVideoResizeDrag(win.id, 'left', e)}
              onDoubleClick={() =>
                setVideoWindows((prev) =>
                  prev.map((v) =>
                    v.id === win.id ? { ...v, isMaximized: false, width: 440, height: 300 } : v
                  )
                )
              }
            />
            <div
              className="an-vw-rz top-left"
              title="Drag corner to resize video width & height (Double-click to reset)"
              onPointerDown={(e) => startVideoResizeDrag(win.id, 'top-left', e)}
              onDoubleClick={() =>
                setVideoWindows((prev) =>
                  prev.map((v) =>
                    v.id === win.id ? { ...v, isMaximized: false, width: 440, height: 300 } : v
                  )
                )
              }
            />

            {/* Header Bar */}
            <div className="an-vw-h">
              <CirclePlay className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="t">{win.title}</span>
              <button
                className="vb"
                title="Minimise to dock"
                onClick={() =>
                  setVideoWindows((prev) =>
                    prev.map((v) => (v.id === win.id ? { ...v, isMinimized: true } : v))
                  )
                }
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                className="vb"
                title={win.isMaximized ? 'Compact bottom-right player' : 'Expand bottom-right player'}
                onClick={() => toggleMaximizeVideo(win.id)}
              >
                {win.isMaximized ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                className="vb"
                title="Close"
                onClick={() => setVideoWindows((prev) => prev.filter((v) => v.id !== win.id))}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Video Body / iframe (stable initialStartTime prevents iframe reload on timer ticks) */}
            <div className="an-vw-b">
              <iframe
                ref={(el) => {
                  ytIframeRefs.current[win.id] = el;
                }}
                src={`https://www.youtube-nocookie.com/embed/${win.vid}?enablejsapi=1&rel=0&modestbranding=1&playsinline=1&widgetid=1&origin=${encodeURIComponent(
                  typeof window !== 'undefined' ? window.location.origin : ''
                )}&start=${Math.floor(win.initialStartTime ?? 0)}`}
                title={win.title}
                onLoad={() => {
                  const iframe = ytIframeRefs.current[win.id];
                  if (iframe?.contentWindow) {
                    try {
                      iframe.contentWindow.postMessage(
                        JSON.stringify({ event: 'listening', id: win.id, channel: 'widget' }),
                        '*'
                      );
                      iframe.contentWindow.postMessage(
                        JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'], id: win.id }),
                        '*'
                      );
                    } catch {}
                  }
                }}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            </div>

            {/* Controls Bar */}
            <div className="an-vw-c">
              <button className="vb" title="Back 10s" onClick={() => seekVideo(win.id, -10)}>
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                className="vb"
                title={win.isPlaying ? 'Pause' : 'Play'}
                onClick={() => togglePlayVideo(win.id)}
              >
                {win.isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button className="vb" title="Forward 10s" onClick={() => seekVideo(win.id, 10)}>
                <RotateCw className="w-3.5 h-3.5" />
              </button>

              <span className="time">{formatTime(win.currentTime)}</span>

              <span className="grow" />
              <button
                className="stamp"
                title="Insert current video timestamp into note (relocatable)"
                onClick={() => stampVideoTimestamp(win)}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>+ Stamp @ {formatTime(win.currentTime)}</span>
              </button>
            </div>
          </div>
        );
      })}

      {/* 5. Minimized Video Dock */}
      {videoWindows.some((v) => v.isMinimized) && (
        <div className="an-dock" aria-label="Minimised videos">
          {videoWindows
            .filter((v) => v.isMinimized)
            .map((v) => (
              <button
                key={v.id}
                onClick={() => {
                  topZIndexRef.current += 1;
                  setVideoWindows((prev) =>
                    prev.map((win) =>
                      win.id === v.id
                        ? { ...win, isMinimized: false, zIndex: topZIndexRef.current }
                        : win
                    )
                  );
                }}
              >
                <span className="pulse" />
                <span>{v.title}</span>
                <Maximize2 className="w-3.5 h-3.5 ml-1 text-stone-400" />
              </button>
            ))}
        </div>
      )}

      {/* 6. "More" Slide-over Drawer & Scrim */}
      <div
        className={`an-scrim ${isToolsOpen ? 'on' : ''}`}
        onClick={() => setIsToolsOpen(false)}
      />
      <aside
        className={`an-drawer ${isToolsOpen ? 'on' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="More"
      >
        <div className="an-dr-h">
          <div style={{ flex: 1 }}>
            <h3>More</h3>
          </div>
          <button
            className="an-icon-btn"
            onClick={() => setIsToolsOpen(false)}
            aria-label="Close tools"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <label className="an-dr-s">
          <Search className="w-4 h-4 text-stone-400" />
          <input
            placeholder="Search tools — try “table” or “video”"
            value={toolsSearch}
            onChange={(e) => setToolsSearch(e.target.value)}
          />
        </label>

        <div className="an-dr-b">
          {/* Quick Actions & Features moved into More */}
          <div className="an-grp">
            <span className="eyebrow">Quick Actions &amp; Features</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleLoadSampleNote}
                className="an-ti justify-center bg-amber-500/10 border border-amber-500/30 text-amber-300 font-bold col-span-2"
                title="Load interactive sample pharmacology note"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Load Interactive Sample Note</span>
              </button>
              <button
                type="button"
                onClick={() => { setIsTemplatePickerOpen(true); setIsToolsOpen(false); }}
                className="an-ti justify-center"
                title="Choose from study templates"
              >
                <LayoutTemplate className="w-4 h-4 text-[#A47C43]" />
                <span>Choose Template</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const next: NoteSurroundMode = noteSurroundMode === 'dashboard' ? 'ribbon' : noteSurroundMode === 'ribbon' ? 'light-ribbon' : 'dashboard';
                  setNoteSurroundMode(next);
                  showToast(next === 'dashboard' ? 'Dashboard view' : next === 'ribbon' ? 'Theme Ribbon' : 'Light Ribbon');
                }}
                className="an-ti justify-center"
                title="Toggle Dashboard / Surround mode"
              >
                <Columns2 className="w-4 h-4 text-[#A47C43]" />
                <span>Dashboard ({noteSurroundMode})</span>
              </button>
              <button
                type="button"
                onClick={() => { setIsThumbnailPaneOpen((p) => !p); setIsToolsOpen(false); }}
                className="an-ti justify-center"
                title="Toggle page thumbnails pane"
              >
                <FileText className="w-4 h-4 text-[#A47C43]" />
                <span>Thumbnails</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleCorrectSpellings();
                  setIsToolsOpen(false);
                }}
                className="an-ti justify-center"
                title="Auto-correct spellings & punctuation across current page"
              >
                <Check className="w-4 h-4 text-[#A47C43]" />
                <span>Correct Spellings</span>
              </button>
              <button
                type="button"
                onClick={() => { setIsExportModalOpen(true); setIsToolsOpen(false); }}
                className="an-ti justify-center"
                title="Export or download as PDF / Word"
              >
                <Download className="w-4 h-4 text-[#A47C43]" />
                <span>Export / Download</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const { fileName, blob } = buildNoteHtmlExportBlob();
                  setCloudSaveTarget({
                    title: noteTitle || 'Study Note',
                    fileName,
                    mimeType: 'text/html',
                    blob,
                  });
                  setIsToolsOpen(false);
                }}
                className="an-ti justify-center"
                title="Upload edited note to Google Drive or Cloud Drive"
              >
                <UploadCloud className="w-4 h-4 text-[#A47C43]" />
                <span>Upload to Drive</span>
              </button>
              <button
                type="button"
                onClick={() => { setIsDeleteModalOpen(true); setIsToolsOpen(false); }}
                className="an-ti justify-center text-red-600 dark:text-red-400 hover:bg-red-500/10"
                title="Delete current note"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Note</span>
              </button>
            </div>
          </div>

          {/* Unified Underline Control & Thickness Slider positioned near the top of More Menu */}
          <div className="an-grp !p-2.5 !mb-2">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="eyebrow text-[10.5px] uppercase font-mono font-bold tracking-wider" style={{ marginBottom: 0 }}>
                Underline Style &amp; Thickness
              </span>
              <button
                type="button"
                onClick={toggleUnderlineOnOff}
                className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-mono font-bold border cursor-pointer transition-all ${
                  isUnderlineEnabled
                    ? 'bg-[#A47C43] text-white border-[#A47C43]'
                    : 'border-[var(--an-line)] text-[var(--an-ink)] hover:border-[#A47C43]'
                }`}
              >
                {isUnderlineEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5 mb-2">
              <button
                type="button"
                onClick={() => applyUnderlineByMode('hand')}
                className={`px-2.5 py-1.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between cursor-pointer ${
                  underlineMode === 'hand'
                    ? 'border-[#A47C43] bg-[#A47C43]/15 text-[#A47C43]'
                    : 'border-[var(--an-line)] hover:border-[#A47C43]/60'
                }`}
              >
                <span className="flex items-center gap-1">
                  <PenTool className="w-3 h-3" />
                  <span>Hand-Made</span>
                </span>
                {underlineMode === 'hand' && <Check className="w-3 h-3" />}
              </button>
              <button
                type="button"
                onClick={() => applyUnderlineByMode('straight')}
                className={`px-2.5 py-1.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between cursor-pointer ${
                  underlineMode === 'straight'
                    ? 'border-[#A47C43] bg-[#A47C43]/15 text-[#A47C43]'
                    : 'border-[var(--an-line)] hover:border-[#A47C43]/60'
                }`}
              >
                <span>Straight Line</span>
                {underlineMode === 'straight' && <Check className="w-3 h-3" />}
              </button>
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10.5px] font-mono text-[var(--an-muted)]">
                <span>Underline Thickness</span>
                <span className="font-bold text-[#A47C43]">{underlineThickness.toFixed(1)}px</span>
              </div>
              <input
                type="range"
                min={1}
                max={6}
                step={0.2}
                value={underlineThickness}
                onChange={(e) => handleChangeUnderlineThickness(parseFloat(e.target.value))}
                className="w-full accent-[#A47C43] cursor-pointer"
              />
            </div>
          </div>

          {/* Link Page inside More Drawer: 1 number in front of Link Page, opens compact 3-number vertical window */}
          <div id="an-more-link-pages-section" className="an-grp !p-2 !mb-2">
            <div className="flex items-center justify-between gap-1.5 mb-1.5">
              <span className="eyebrow text-[10.5px] uppercase font-mono font-bold tracking-wider" style={{ marginBottom: 0 }}>Link Page</span>

              {/* Single number button showing current page number */}
              <button
                type="button"
                onClick={() => {
                  setIsSinglePagePickerOpen((prev) => {
                    const nextOpen = !prev;
                    if (nextOpen) {
                      setSelectedLinkTargetIdx(currentActivePageIndex);
                    }
                    return nextOpen;
                  });
                }}
                className={`min-w-[30px] h-6 px-2 rounded-md border text-[11px] font-mono font-bold flex items-center justify-center cursor-pointer transition-all active:scale-95 ${
                  isSinglePagePickerOpen
                    ? 'bg-[#A47C43] text-white border-[#A47C43] shadow-xs'
                    : 'border-[var(--an-line)] hover:border-[#A47C43] text-[var(--an-ink)] bg-[var(--an-card)]'
                }`}
                title={`Current Page ${currentActivePageIndex + 1} — Click to open 3-number page link window`}
              >
                {currentActivePageIndex + 1}
              </button>
            </div>

            {/* 3-Number Vertical Window Pop Up (Previous, Middle with distinct color, Next) */}
            {isSinglePagePickerOpen && (() => {
              const maxReachableIdx = Math.max(notePages.length - 1, currentActivePageIndex + 1, 1);
              const centerIdx =
                selectedLinkTargetIdx !== null
                  ? Math.max(0, Math.min(maxReachableIdx, selectedLinkTargetIdx))
                  : currentActivePageIndex;
              const centerNum = centerIdx + 1;
              const prevNum = centerNum - 1;
              const nextNum = centerNum + 1;
              const canGoPrev = prevNum >= 1;
              const canGoNext = nextNum <= maxReachableIdx + 1;
              const isAlreadyLinked = (pageLinks[currentActivePageIndex] || []).includes(centerIdx);

              return (
                <div className="p-2 rounded-xl border border-[var(--an-line)] bg-[var(--an-card)] space-y-1.5 shadow-sm relative overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                  {/* 3-Number Vertical Window */}
                  <div
                    ref={verticalWheelScrollRef}
                    onWheel={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (e.deltaY > 0 && canGoNext) {
                        setSelectedLinkTargetIdx(centerIdx + 1);
                      } else if (e.deltaY < 0 && canGoPrev) {
                        setSelectedLinkTargetIdx(centerIdx - 1);
                      }
                    }}
                    className="relative py-1 px-1.5 rounded-lg border border-[var(--an-line)]/60 bg-black/[0.02] dark:bg-white/[0.02] flex flex-col items-center justify-center gap-0.5 select-none overflow-hidden"
                  >
                    {/* Top transparent fade border mask */}
                    <div
                      className="pointer-events-none absolute top-0 left-0 right-0 h-3.5 z-20"
                      style={{
                        background: 'linear-gradient(to bottom, var(--an-card) 0%, rgba(0,0,0,0) 100%)',
                      }}
                    />

                    {/* 1. Top Number (Before middle/current page) */}
                    <button
                      type="button"
                      disabled={!canGoPrev}
                      onClick={() => canGoPrev && setSelectedLinkTargetIdx(centerIdx - 1)}
                      className={`w-full h-6 rounded-md font-mono text-[11px] font-semibold flex items-center justify-center transition-all ${
                        canGoPrev
                          ? 'text-stone-400 dark:text-stone-500 hover:text-stone-700 dark:hover:text-stone-300 opacity-65 hover:opacity-95 cursor-pointer'
                          : 'text-stone-300 dark:text-stone-700 opacity-35 cursor-default'
                      }`}
                      title={canGoPrev ? `Select Page ${prevNum}` : undefined}
                    >
                      {prevNum}
                    </button>

                    {/* 2. Middle Number (Distinct Color from Top & Bottom) */}
                    <button
                      type="button"
                      onClick={() => setSelectedLinkTargetIdx(centerIdx)}
                      className="w-full h-7 rounded-lg font-mono text-xs font-extrabold flex items-center justify-center bg-[#A47C43] text-white border border-[#8f5f2c] shadow-sm scale-[1.01] z-10 cursor-pointer transition-all"
                      title={`Selected Page ${centerNum}`}
                    >
                      {centerNum}
                    </button>

                    {/* 3. Bottom Number (After middle/current page) */}
                    <button
                      type="button"
                      disabled={!canGoNext}
                      onClick={() => canGoNext && setSelectedLinkTargetIdx(centerIdx + 1)}
                      className={`w-full h-6 rounded-md font-mono text-[11px] font-semibold flex items-center justify-center transition-all ${
                        canGoNext
                          ? 'text-stone-400 dark:text-stone-500 hover:text-stone-700 dark:hover:text-stone-300 opacity-65 hover:opacity-95 cursor-pointer'
                          : 'text-stone-300 dark:text-stone-700 opacity-35 cursor-default'
                      }`}
                      title={canGoNext ? `Select Page ${nextNum}` : undefined}
                    >
                      {nextNum}
                    </button>

                    {/* Bottom transparent fade border mask */}
                    <div
                      className="pointer-events-none absolute bottom-0 left-0 right-0 h-3.5 z-20"
                      style={{
                        background: 'linear-gradient(to top, var(--an-card) 0%, rgba(0,0,0,0) 100%)',
                      }}
                    />
                  </div>

                  {/* Confirming Button Below */}
                  <div className="pt-0.5">
                    {centerIdx === currentActivePageIndex ? (
                      <div className="py-1 px-2 text-center text-[10.5px] font-mono text-[var(--an-muted)] bg-black/5 dark:bg-white/5 rounded-lg">
                        Tap {prevNum >= 1 ? `${prevNum} or ` : ''}{nextNum} to link with Page {currentActivePageIndex + 1}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (centerIdx >= notePages.length) {
                            const newPageId = `pg-${Date.now()}`;
                            const createdPage = {
                              id: newPageId,
                              title: `Page ${centerIdx + 1}`,
                              contentHtml: '<p><br></p>',
                            };
                            setNotePages((prev) => [...prev, createdPage]);
                          }
                          togglePageLink(currentActivePageIndex, centerIdx);
                        }}
                        className="w-full py-1.5 px-2.5 rounded-lg bg-[#A47C43] hover:bg-[#8e6834] text-white text-[11px] font-mono font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer active:scale-95 transition-all"
                      >
                        <Link2 className="w-3 h-3 shrink-0" />
                        <span>
                          {isAlreadyLinked
                            ? `Unlink Page ${currentActivePageIndex + 1} & ${centerNum}`
                            : `Link Page ${currentActivePageIndex + 1} with ${centerNum}`}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>

          {TOOL_GROUPS.map((group) => {
            const filtered = group.items.filter(
              (item) =>
                !toolsSearch ||
                item.label.toLowerCase().includes(toolsSearch.toLowerCase()) ||
                group.category.toLowerCase().includes(toolsSearch.toLowerCase())
            );
            if (filtered.length === 0) return null;
            const isHeadingsGroup = group.category === 'Headings & Format';
            const showMiniHeadings = isHeadingsGroup && isHeadingsMinimized && !toolsSearch;
            const miniHeadingLabels: Record<string, string> = {
              h1: 'H1',
              h2: 'H2',
              h3: 'H3',
              quote: 'Quote',
              superscript: 'x²',
              subscript: 'x₂',
              clear: 'Clear',
            };

            return (
              <div key={group.category} className="an-grp">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="eyebrow" style={{ marginBottom: 0 }}>{group.category}</span>
                  {isHeadingsGroup && !toolsSearch && (
                    <button
                      type="button"
                      onClick={() => setIsHeadingsMinimized((p) => !p)}
                      className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border border-[var(--an-line)] hover:border-[var(--an-brass)] text-[var(--an-muted)] hover:text-[var(--an-ink)] cursor-pointer transition-colors"
                    >
                      {isHeadingsMinimized ? 'Expand' : 'Minimise'}
                    </button>
                  )}
                </div>

                {showMiniHeadings ? (
                  <div className="an-headings-mini">
                    {filtered.map((item) => {
                      const IconComp = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className="an-headings-mini-chip"
                          onClick={() => executeToolAction(item.id)}
                          title={item.label}
                        >
                          <IconComp className="w-3.5 h-3.5 shrink-0" />
                          <span>{miniHeadingLabels[item.id] || item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="an-grp-items">
                    {filtered.map((item) => {
                      const IconComp = item.icon;
                      return (
                        <button
                          key={item.id}
                          className="an-ti"
                          onClick={() => executeToolAction(item.id)}
                        >
                          <IconComp className="w-4 h-4" />
                          <span>{item.label}</span>
                          {item.kbd && <span className="an-kbd">{item.kbd}</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </aside>

      {/* 7. Attach Resource Dialog Modal (Including Pick Document / Note Pages from Library) */}
      {isAttachOpen && (
        <div className="an-dialog-overlay" onClick={() => setIsAttachOpen(false)}>
          <div className="an-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 560 }}>
            <form onSubmit={handleAttachSubmit}>
              <h3>Attach a resource</h3>
              <p className="sub">
                Linked resources &amp; Library notes open in the Side-Window Book View — select any page to edit or insert.
              </p>

              {/* Prominent Pick Document from Library Button */}
              <div className="mb-3">
                <button
                  type="button"
                  onClick={() => setAttachType('library-note')}
                  className={`w-full py-2.5 px-3.5 rounded-xl border text-xs font-bold flex items-center justify-between gap-2 transition-all cursor-pointer ${
                    attachType === 'library-note'
                      ? 'bg-[#A47C43] text-white border-[#A47C43] shadow-md'
                      : 'bg-amber-500/10 hover:bg-amber-500/20 border-[#A47C43]/50 text-[#5c351c] dark:text-amber-200'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>Pick Document / Note Pages from Library</span>
                  </span>
                  <span className="text-[10.5px] font-mono opacity-85">
                    Open in Side View &rarr; Select &amp; Edit Pages
                  </span>
                </button>
              </div>

              {/* Resource Type Tabs */}
              <div className="an-atabs">
                <button
                  type="button"
                  aria-pressed={attachType === 'library-note'}
                  onClick={() => setAttachType('library-note')}
                >
                  <BookOpen className="w-4 h-4" />
                  Library Notes
                </button>
                <button
                  type="button"
                  aria-pressed={attachType === 'youtube'}
                  onClick={() => setAttachType('youtube')}
                >
                  <CirclePlay className="w-4 h-4" />
                  YouTube
                </button>
                <button
                  type="button"
                  aria-pressed={attachType === 'web'}
                  onClick={() => setAttachType('web')}
                >
                  <Globe className="w-4 h-4" />
                  Website
                </button>
                <button
                  type="button"
                  aria-pressed={attachType === 'pdf'}
                  onClick={() => setAttachType('pdf')}
                >
                  <FileText className="w-4 h-4" />
                  Document
                </button>
                <button
                  type="button"
                  aria-pressed={attachType === 'image'}
                  onClick={() => setAttachType('image')}
                >
                  <ImageIcon className="w-4 h-4" />
                  Image
                </button>
                <button
                  type="button"
                  aria-pressed={attachType === 'audio'}
                  onClick={() => setAttachType('audio')}
                >
                  <Music className="w-4 h-4" />
                  Audio
                </button>
              </div>

              {attachType === 'library-note' ? (
                <div className="space-y-2.5 my-3">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Search notes in Library (e.g. Anatomy, Pharmacology, Surgery)…"
                      value={libraryPickerSearch}
                      onChange={(e) => setLibraryPickerSearch(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-stone-300 dark:border-[#382518] bg-white/80 dark:bg-[#140d09] text-xs"
                    />
                  </div>

                  <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
                    {getAllLibraryNotebooks()
                      .filter((nb) => {
                        if (!libraryPickerSearch.trim()) return true;
                        const q = libraryPickerSearch.toLowerCase();
                        return (
                          nb.title.toLowerCase().includes(q) ||
                          String(nb.subject || '').toLowerCase().includes(q)
                        );
                      })
                      .map((nb) => {
                        const isSample = nb.id.startsWith('sample-nb-');
                        const pageCount = nb.pages?.length || 1;
                        return (
                          <button
                            key={nb.id}
                            type="button"
                            onClick={() => openNoteInSideBookView(nb.id, { autoSelectPageIdx: 0 })}
                            className="w-full p-2.5 rounded-xl border border-stone-200 dark:border-[#352317] hover:border-[#A47C43] bg-white/70 dark:bg-[#1a110b] hover:bg-amber-500/10 text-left flex items-center justify-between gap-3 transition-all cursor-pointer group"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <span
                                  className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                                  style={{ backgroundColor: nb.coverColor || '#A47C43' }}
                                />
                                <span className="text-xs font-bold truncate text-stone-900 dark:text-[#efe4d4]">
                                  {nb.title}
                                </span>
                              </div>
                              <div className="text-[10.5px] font-mono text-stone-500 dark:text-[#a69079] flex items-center gap-2">
                                <span>{isSample ? 'Sample Notes Folder' : nb.subject || 'Library Note'}</span>
                                <span>·</span>
                                <span>{pageCount} {pageCount === 1 ? 'page' : 'pages'}</span>
                              </div>
                            </div>
                            <span className="px-2.5 py-1 rounded-lg bg-[#A47C43]/15 group-hover:bg-[#A47C43] text-[#8a5a24] dark:text-amber-300 group-hover:text-white text-[11px] font-mono font-bold shrink-0 transition-colors">
                              Open in Side View &rarr;
                            </span>
                          </button>
                        );
                      })}
                  </div>

                  <div className="an-d-actions pt-2">
                    <button type="button" className="an-btn" onClick={() => setIsAttachOpen(false)}>
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* URL or File Input */}
                  {attachType === 'youtube' || attachType === 'web' ? (
                    <div className="an-field">
                      <label htmlFor="attachUrlInput">
                        {attachType === 'youtube' ? 'Video link' : 'Website address'}
                      </label>
                      <input
                        id="attachUrlInput"
                        type="url"
                        placeholder={
                          attachType === 'youtube'
                            ? 'https://youtube.com/watch?v=…'
                            : 'https://…'
                        }
                        value={attachUrl}
                        onChange={(e) => setAttachUrl(e.target.value)}
                        required
                      />
                    </div>
                  ) : (
                    <div className="an-field">
                      <label className="an-drop" htmlFor="attachFileInput">
                        <span>{uploadedFileName || 'Choose a file or drop it here'}</span>
                        <input
                          id="attachFileInput"
                          type="file"
                          accept={
                            attachType === 'pdf'
                              ? '.pdf,application/pdf'
                              : attachType === 'image'
                              ? 'image/*'
                              : 'audio/*'
                          }
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setUploadedFileName(file.name);
                              if (attachType === 'image') {
                                const reader = new FileReader();
                                reader.onload = () => {
                                  if (typeof reader.result === 'string') {
                                    setUploadedFileUrl(reader.result);
                                  }
                                };
                                reader.readAsDataURL(file);
                              } else {
                                setUploadedFileUrl(URL.createObjectURL(file));
                              }
                            }
                          }}
                        />
                      </label>
                      {attachType === 'audio' && !activePlanLimits.canRecordVoiceNotes && (
                        <div className="mt-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-medium text-stone-800 dark:text-stone-200">
                            Want live mic voice-note recording inside notes? Upgrade to <strong>Chief Fellow Master</strong>.
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setIsAttachOpen(false);
                              openChiefFellowVoiceUpgrade();
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#6b3810] hover:bg-[#52290a] text-white font-bold shrink-0 cursor-pointer"
                          >
                            Upgrade
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Display Name */}
                  <div className="an-field">
                    <label htmlFor="attachNameInput">Display name (optional)</label>
                    <input
                      id="attachNameInput"
                      type="text"
                      placeholder="e.g. Autonomic pharmacology lecture"
                      value={attachName}
                      onChange={(e) => setAttachName(e.target.value)}
                    />
                  </div>

                  {/* Open Right Away */}
                  <label className="an-check-row">
                    <input
                      type="checkbox"
                      checked={attachOpenRightAway}
                      onChange={(e) => setAttachOpenRightAway(e.target.checked)}
                    />
                    Open right away in Side-Window Book View
                  </label>

                  {/* Dialog Actions */}
                  <div className="an-d-actions">
                    <button type="button" className="an-btn" onClick={() => setIsAttachOpen(false)}>
                      Cancel
                    </button>
                    <button type="submit" className="an-btn primary">
                      <Paperclip className="w-4 h-4" />
                      Attach
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}

      {/* 8. Open Book / Subwindow Picker Modal (3 Buttons: Shelf, Library, Upload) */}
      {isBookPickerOpen && (
        <div
          className="an-dialog-overlay"
          onClick={() => {
            setIsBookPickerOpen(false);
            setBookPickerSubModal(null);
          }}
        >
          {/* Main 3-button Attachment Popup */}
          {bookPickerSubModal === null && (
            <div
              className="an-dialog"
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: 480 }}
            >
              <div className="flex items-center justify-between pb-2 border-b border-[var(--an-line)]">
                <div>
                  <h3 className="text-base font-semibold text-[var(--an-ink)]">Attach to Side View</h3>
                  <p className="text-xs text-[var(--an-muted)] mt-0.5">
                    Open a book, PDF, or study document in the side-window alongside your note.
                  </p>
                </div>
                <button
                  type="button"
                  className="p-1 rounded-md text-[var(--an-muted)] hover:text-[var(--an-ink)] hover:bg-[var(--an-hover)] transition-colors"
                  onClick={() => setIsBookPickerOpen(false)}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Exactly 3 Primary Buttons */}
              <div className="grid grid-cols-1 gap-2.5 pt-3 pb-1">
                {/* 1. Pick from Shelf */}
                <button
                  type="button"
                  className="flex items-center gap-3.5 p-3.5 rounded-xl border border-[var(--an-line)] bg-[var(--an-card)] hover:bg-[var(--an-hover)] hover:border-[#A47C43]/50 text-left transition-all group shadow-xs cursor-pointer"
                  onClick={() => {
                    setBookPickerSubModal('shelf');
                    setBookPickerSearch('');
                  }}
                >
                  <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[var(--an-ink)]">Pick from Shelf</span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 font-medium">
                        {docsList.length} volumes
                      </span>
                    </div>
                    <p className="text-xs text-[var(--an-muted)] truncate mt-0.5">
                      Choose from textbooks & volumes on your Shelf racks
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--an-muted)] group-hover:translate-x-0.5 transition-transform shrink-0" />
                </button>

                {/* 2. Pick from Library */}
                <button
                  type="button"
                  className="flex items-center gap-3.5 p-3.5 rounded-xl border border-[var(--an-line)] bg-[var(--an-card)] hover:bg-[var(--an-hover)] hover:border-blue-500/50 text-left transition-all group shadow-xs cursor-pointer"
                  onClick={() => {
                    setBookPickerSubModal('library');
                    setBookPickerSearch('');
                    setBookPickerLibCategory('all');
                  }}
                >
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Folders className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[var(--an-ink)]">Pick from Library</span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-300 font-medium">
                        Saved files & notes
                      </span>
                    </div>
                    <p className="text-xs text-[var(--an-muted)] truncate mt-0.5">
                      Select saved PDFs, clinical sample notes & documents
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--an-muted)] group-hover:translate-x-0.5 transition-transform shrink-0" />
                </button>

                {/* 3. Upload */}
                <button
                  type="button"
                  className="flex items-center gap-3.5 p-3.5 rounded-xl border border-[var(--an-line)] bg-[var(--an-card)] hover:bg-[var(--an-hover)] hover:border-emerald-500/50 text-left transition-all group shadow-xs cursor-pointer"
                  onClick={() => bookPickerUploadInputRef.current?.click()}
                >
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[var(--an-ink)]">Upload</span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-medium">
                        Direct file
                      </span>
                    </div>
                    <p className="text-xs text-[var(--an-muted)] truncate mt-0.5">
                      Upload PDF, Word (.docx), EPUB, or image directly
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[var(--an-muted)] group-hover:translate-x-0.5 transition-transform shrink-0" />
                </button>
              </div>

              <div className="an-d-actions mt-3 pt-2 border-t border-[var(--an-line)]">
                <button
                  type="button"
                  className="an-btn"
                  onClick={() => setIsBookPickerOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Sub-Modal: Pick from Shelf */}
          {bookPickerSubModal === 'shelf' && (
            <div
              className="an-dialog"
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: 580 }}
            >
              <div className="flex items-center justify-between pb-2.5 border-b border-[var(--an-line)]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="p-1 -ml-1 rounded-md text-[var(--an-muted)] hover:text-[var(--an-ink)] hover:bg-[var(--an-hover)] transition-colors flex items-center gap-1 text-xs font-medium cursor-pointer"
                    onClick={() => setBookPickerSubModal(null)}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <span className="text-xs text-[var(--an-muted)]">/</span>
                  <h3 className="text-base font-semibold text-[var(--an-ink)]">Pick from Shelf</h3>
                </div>
                <button
                  type="button"
                  className="p-1 rounded-md text-[var(--an-muted)] hover:text-[var(--an-ink)] hover:bg-[var(--an-hover)] transition-colors"
                  onClick={() => {
                    setIsBookPickerOpen(false);
                    setBookPickerSubModal(null);
                  }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Search bar */}
              <div className="relative my-3">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--an-muted)]" />
                <input
                  type="text"
                  placeholder="Search books by title, subject or tag..."
                  value={bookPickerSearch}
                  onChange={(e) => setBookPickerSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[var(--an-line)] bg-[var(--an-input-bg)] text-[var(--an-ink)] focus:outline-hidden focus:border-[#A47C43]"
                  autoFocus
                />
              </div>

              {/* Books Grid */}
              <div className="an-book-grid max-h-[380px] overflow-y-auto pr-1">
                {(() => {
                  const filtered = docsList.filter((doc) => {
                    if (!bookPickerSearch.trim()) return true;
                    const q = bookPickerSearch.toLowerCase();
                    return (
                      doc.title.toLowerCase().includes(q) ||
                      (doc.tag && doc.tag.toLowerCase().includes(q)) ||
                      (doc.short && doc.short.toLowerCase().includes(q))
                    );
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="col-span-full py-8 px-4 text-center border border-dashed border-stone-300 dark:border-[#382518] rounded-xl space-y-2.5">
                        <p className="text-sm font-semibold text-stone-700 dark:text-[#efe4d4]">
                          {bookPickerSearch ? 'No matching books found' : 'No books in Shelf yet'}
                        </p>
                        <p className="text-xs text-stone-500 dark:text-[#a69079]">
                          {bookPickerSearch
                            ? 'Try another search term or upload a new document.'
                            : 'Add volumes to any Almirah in your Shelf, or upload a document right here.'}
                        </p>
                        <button
                          type="button"
                          className="an-btn primary mx-auto mt-2"
                          onClick={() => bookPickerUploadInputRef.current?.click()}
                        >
                          <UploadCloud className="w-3.5 h-3.5" />
                          <span>Upload Document</span>
                        </button>
                      </div>
                    );
                  }

                  return filtered.map((doc) => {
                    const isCurrentlyOpen = visiblePanes.some((p) => p.docId === doc.id);
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        className="an-book-card text-left"
                        onClick={() => {
                          handleOpenBookWindow(doc.id);
                          setIsBookPickerOpen(false);
                          setBookPickerSubModal(null);
                        }}
                      >
                        <div className="b-icon">
                          <BookOpen className="w-4 h-4" />
                        </div>
                        <div className="b-info min-w-0 flex items-center">
                          <b className="truncate block" title={doc.title}>{doc.title}</b>
                        </div>
                      </button>
                    );
                  });
                })()}
              </div>

              <div className="an-d-actions mt-3 pt-2 border-t border-[var(--an-line)]">
                <button
                  type="button"
                  className="an-btn"
                  onClick={() => setBookPickerSubModal(null)}
                >
                  Back
                </button>
                <button
                  type="button"
                  className="an-btn primary"
                  onClick={() => bookPickerUploadInputRef.current?.click()}
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>Upload New Book</span>
                </button>
              </div>
            </div>
          )}

          {/* Sub-Modal: Pick from Library */}
          {bookPickerSubModal === 'library' && (
            <div
              className="an-dialog"
              onClick={(e) => e.stopPropagation()}
              style={{ maxWidth: 620 }}
            >
              <div className="flex items-center justify-between pb-2.5 border-b border-[var(--an-line)]">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="p-1 -ml-1 rounded-md text-[var(--an-muted)] hover:text-[var(--an-ink)] hover:bg-[var(--an-hover)] transition-colors flex items-center gap-1 text-xs font-medium cursor-pointer"
                    onClick={() => setBookPickerSubModal(null)}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <span className="text-xs text-[var(--an-muted)]">/</span>
                  <h3 className="text-base font-semibold text-[var(--an-ink)]">Pick from Library</h3>
                </div>
                <button
                  type="button"
                  className="p-1 rounded-md text-[var(--an-muted)] hover:text-[var(--an-ink)] hover:bg-[var(--an-hover)] transition-colors"
                  onClick={() => {
                    setIsBookPickerOpen(false);
                    setBookPickerSubModal(null);
                  }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Filter Tabs & Search */}
              <div className="flex flex-col gap-2.5 my-3">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--an-muted)]" />
                    <input
                      type="text"
                      placeholder="Search PDFs, uploaded files, or notes..."
                      value={bookPickerSearch}
                      onChange={(e) => setBookPickerSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[var(--an-line)] bg-[var(--an-input-bg)] text-[var(--an-ink)] focus:outline-hidden focus:border-[#A47C43]"
                      autoFocus
                    />
                  </div>
                  <div className="flex items-center gap-1 bg-[var(--an-hover)] p-0.5 rounded-lg border border-[var(--an-line)] text-xs">
                    <button
                      type="button"
                      className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${bookPickerLibCategory === 'all' ? 'bg-[var(--an-card)] shadow-xs font-medium text-[var(--an-ink)]' : 'text-[var(--an-muted)]'}`}
                      onClick={() => setBookPickerLibCategory('all')}
                    >
                      All
                    </button>
                    <button
                      type="button"
                      className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${bookPickerLibCategory === 'docs' ? 'bg-[var(--an-card)] shadow-xs font-medium text-[var(--an-ink)]' : 'text-[var(--an-muted)]'}`}
                      onClick={() => setBookPickerLibCategory('docs')}
                    >
                      PDFs & Files
                    </button>
                    <button
                      type="button"
                      className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${bookPickerLibCategory === 'notes' ? 'bg-[var(--an-card)] shadow-xs font-medium text-[var(--an-ink)]' : 'text-[var(--an-muted)]'}`}
                      onClick={() => setBookPickerLibCategory('notes')}
                    >
                      Notes
                    </button>
                  </div>
                </div>
              </div>

              {/* List of Library Items */}
              <div className="max-h-[380px] overflow-y-auto space-y-2 pr-1">
                {(() => {
                  const uploadedDocs = getUploadedDocuments();
                  const allNotes = getAllLibraryNotebooks();
                  const q = bookPickerSearch.trim().toLowerCase();

                  const filteredDocs = (bookPickerLibCategory === 'notes' ? [] : uploadedDocs).filter(
                    (d) =>
                      !q ||
                      (d.fileName && d.fileName.toLowerCase().includes(q)) ||
                      (d.title && d.title.toLowerCase().includes(q)) ||
                      (d.subject && d.subject.toLowerCase().includes(q))
                  );

                  const filteredNotes = (bookPickerLibCategory === 'docs' ? [] : allNotes).filter(
                    (n) =>
                      !q ||
                      (n.title && n.title.toLowerCase().includes(q)) ||
                      (n.subject && n.subject.toLowerCase().includes(q))
                  );

                  const totalCount = filteredDocs.length + filteredNotes.length;

                  if (totalCount === 0) {
                    return (
                      <div className="py-8 px-4 text-center border border-dashed border-stone-300 dark:border-[#382518] rounded-xl space-y-2.5">
                        <p className="text-sm font-semibold text-stone-700 dark:text-[#efe4d4]">
                          {bookPickerSearch ? 'No matching items in Library' : 'No library files or notes found'}
                        </p>
                        <p className="text-xs text-stone-500 dark:text-[#a69079]">
                          Upload a PDF or document directly to open it beside your note.
                        </p>
                        <button
                          type="button"
                          className="an-btn primary mx-auto mt-2"
                          onClick={() => bookPickerUploadInputRef.current?.click()}
                        >
                          <UploadCloud className="w-3.5 h-3.5" />
                          <span>Upload File</span>
                        </button>
                      </div>
                    );
                  }

                  return (
                    <>
                      {/* Documents section */}
                      {filteredDocs.length > 0 && (
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--an-muted)] mb-1.5 px-1">
                            PDFs & Documents ({filteredDocs.length})
                          </div>
                          <div className="space-y-1.5">
                            {filteredDocs.map((docRec) => {
                              const isPdf = docRec.ext === 'pdf' || docRec.mimeType === 'application/pdf';
                              return (
                                <button
                                  key={docRec.id}
                                  type="button"
                                  className="w-full flex items-center justify-between p-2.5 rounded-xl border border-[var(--an-line)] bg-[var(--an-card)] hover:bg-[var(--an-hover)] hover:border-[#A47C43]/50 text-left transition-all group cursor-pointer"
                                  onClick={() => {
                                    const cleanTitle = docRec.title || docRec.fileName;
                                    const docId = `lib-doc-${docRec.id}`;
                                    const fileUrl = docRec.dataUrl || docRec.pdfFileUrl || '';
                                    const isImg =
                                      docRec.mimeType?.startsWith('image/') ||
                                      ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(docRec.ext || '');

                                    let newDoc: DocumentItem;
                                    if (isPdf) {
                                      newDoc = {
                                        id: docId,
                                        type: 'pdf',
                                        title: cleanTitle,
                                        short: cleanTitle.slice(0, 26),
                                        tag: docRec.subject || 'Library PDF',
                                        url: fileUrl,
                                      };
                                    } else if (isImg) {
                                      newDoc = {
                                        id: docId,
                                        type: 'image',
                                        title: cleanTitle,
                                        short: cleanTitle.slice(0, 26),
                                        tag: docRec.subject || 'Library Image',
                                        url: fileUrl,
                                      };
                                    } else {
                                      newDoc = {
                                        id: docId,
                                        type: 'book',
                                        title: cleanTitle,
                                        short: cleanTitle.slice(0, 26),
                                        tag: docRec.subject || `Library ${(docRec.ext || 'doc').toUpperCase()}`,
                                        pages: [
                                          `<div class="run"><span>${cleanTitle}</span><span>Library Document</span></div><h2>${cleanTitle}</h2><p>${docRec.extractedText ? docRec.extractedText.slice(0, 2000).replace(/\n/g, '<br/>') : 'Reference document from Library.'}</p>`,
                                        ],
                                      };
                                    }

                                    setDocsList((prev) => {
                                      const filtered = prev.filter((d) => d.id !== docId);
                                      return [...filtered, newDoc];
                                    });
                                    handleOpenBookWindow(docId);
                                    setIsBookPickerOpen(false);
                                    setBookPickerSubModal(null);
                                  }}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-8 h-8 rounded-lg bg-stone-500/10 text-stone-700 dark:text-stone-300 flex items-center justify-center shrink-0">
                                      {isPdf ? (
                                        <FileText className="w-4 h-4 text-red-500" />
                                      ) : (
                                        <FileText className="w-4 h-4" />
                                      )}
                                    </div>
                                    <div className="min-w-0 flex items-center">
                                      <p className="text-xs font-semibold text-[var(--an-ink)] truncate" title={docRec.title || docRec.fileName}>
                                        {docRec.title || docRec.fileName}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="text-[11px] font-medium text-[#A47C43] group-hover:underline shrink-0 ml-2">
                                    Open Side View →
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Notes section */}
                      {filteredNotes.length > 0 && (
                        <div className={filteredDocs.length > 0 ? 'mt-3.5' : ''}>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--an-muted)] mb-1.5 px-1">
                            Notes & Notebooks ({filteredNotes.length})
                          </div>
                          <div className="space-y-1.5">
                            {filteredNotes.map((nb) => {
                              const isSample = nb.id.startsWith('sample-nb-');
                              return (
                                <button
                                  key={nb.id}
                                  type="button"
                                  className="w-full flex items-center justify-between p-2.5 rounded-xl border border-[var(--an-line)] bg-[var(--an-card)] hover:bg-[var(--an-hover)] hover:border-[#A47C43]/50 text-left transition-all group cursor-pointer"
                                  onClick={() => {
                                    openNoteInSideBookView(nb.id, { autoSelectPageIdx: 0 });
                                    setIsBookPickerOpen(false);
                                    setBookPickerSubModal(null);
                                  }}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <div
                                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-white font-bold text-xs"
                                      style={{ backgroundColor: nb.coverColor || '#7c3f1d' }}
                                    >
                                      <SquarePen className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0 flex items-center">
                                      <p className="text-xs font-semibold text-[var(--an-ink)] truncate" title={nb.title}>
                                        {nb.title}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="text-[11px] font-medium text-[#A47C43] group-hover:underline shrink-0 ml-2">
                                    Open Side View →
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>

              <div className="an-d-actions mt-3 pt-2 border-t border-[var(--an-line)]">
                <button
                  type="button"
                  className="an-btn"
                  onClick={() => setBookPickerSubModal(null)}
                >
                  Back
                </button>
                <button
                  type="button"
                  className="an-btn primary"
                  onClick={() => bookPickerUploadInputRef.current?.click()}
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>Upload Document</span>
                </button>
              </div>
            </div>
          )}

          {/* Hidden Direct File Upload Input */}
          <input
            ref={bookPickerUploadInputRef}
            type="file"
            className="hidden"
            style={{ display: 'none' }}
            accept=".pdf,.doc,.docx,.epub,.txt,.rtf,.odt,image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/epub+zip"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                void handleBookPickerFileUpload(file);
              }
              e.target.value = '';
            }}
          />
        </div>
      )}


      {/* LINKED PAGE MINI PREVIEW POPUP WINDOW */}
      {activeLinkedPreviewModal && (() => {
        const { sourcePageIdx, targetPageIdx } = activeLinkedPreviewModal;
        const targetPage = notePages[targetPageIdx];
        if (!targetPage) return null;
        const [minIdx, maxIdx] = sourcePageIdx < targetPageIdx ? [sourcePageIdx, targetPageIdx] : [targetPageIdx, sourcePageIdx];
        const lockKey = `${minIdx}-${maxIdx}`;
        const isLocked = !!pageLinkLocks[lockKey];

        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = targetPage.contentHtml || '';
        const textPreview = tempDiv.textContent || tempDiv.innerText || 'No text content written on this page yet.';
        const snippet = textPreview.trim().slice(0, 220);

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
            onClick={() => setActiveLinkedPreviewModal(null)}
          >
            <div
              className="relative w-full max-w-sm bg-[var(--an-card)] border border-[var(--an-line)] rounded-2xl shadow-2xl p-4.5 text-[var(--an-ink)] flex flex-col gap-3.5 animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[var(--an-line)] pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-[#A47C43]/15 text-[#A47C43]">
                    <Link2 className="w-4 h-4" />
                  </span>
                  <div>
                    <h4 className="text-xs font-mono font-bold text-[var(--an-ink)]">
                      Linked Page Connection
                    </h4>
                    <div className="text-[10.5px] font-mono text-[var(--an-muted)]">
                      Page {sourcePageIdx + 1} ↔ Page {targetPageIdx + 1}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveLinkedPreviewModal(null)}
                  className="p-1 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 cursor-pointer transition-colors"
                  title="Close preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Mini Thumbnail Preview of Linked Page */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--an-muted)] font-bold">
                    Page Thumbnail Preview
                  </span>
                  <span className="text-[10px] font-mono text-[var(--an-muted)]">
                    Page {targetPageIdx + 1} of {notePages.length}
                  </span>
                </div>
                <div
                  onClick={() => {
                    openNoteInSideBookView('__current__', { initialPageIdx: targetPageIdx, autoSelectPageIdx: targetPageIdx });
                    setActiveLinkedPreviewModal(null);
                  }}
                  className="group relative cursor-pointer p-3.5 rounded-xl border border-[var(--an-line)] bg-amber-500/5 hover:border-[#A47C43] hover:shadow-md transition-all select-none overflow-hidden"
                  style={{
                    minHeight: '120px',
                    backgroundImage: paperStyle === 'ruled'
                      ? 'linear-gradient(transparent 21px, rgba(164, 124, 67, 0.12) 22px)'
                      : undefined,
                    backgroundSize: paperStyle === 'ruled' ? '100% 22px' : undefined,
                  }}
                  title={`Click to open Page ${targetPageIdx + 1} in Side-Window Book View`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2 py-0.5 rounded-md bg-[#A47C43] text-white text-[10px] font-mono font-bold shadow-2xs">
                      Page {targetPageIdx + 1}
                    </span>
                    <span className="text-[10px] font-mono text-[#A47C43] group-hover:underline flex items-center gap-1 font-bold">
                      Open in Side Book View <Columns2 className="w-2.5 h-2.5" />
                    </span>
                  </div>
                  <h5 className="font-bold text-xs line-clamp-1 mb-1 text-[var(--an-ink)]">
                    {targetPage.title || `Page ${targetPageIdx + 1} (Untitled)`}
                  </h5>
                  <p className="text-[11px] text-[var(--an-muted)] line-clamp-3 leading-relaxed">
                    {snippet || 'Empty page body'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    jumpToLinkedPage(targetPageIdx);
                    setActiveLinkedPreviewModal(null);
                  }}
                  className="text-[10.5px] font-mono text-[#A47C43] hover:underline self-end cursor-pointer"
                >
                  Or scroll directly to Page {targetPageIdx + 1} &rarr;
                </button>
              </div>

              {/* Actions: Position Lock & Delete Link */}
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--an-line)]">
                {/* Position Lock toggle button */}
                <button
                  type="button"
                  onClick={() => togglePageLinkLock(sourcePageIdx, targetPageIdx)}
                  className={`flex-1 py-1.5 px-2.5 rounded-lg border text-xs font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all ${
                    isLocked
                      ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      : 'border-[var(--an-line)] hover:border-[#A47C43]/60 text-[var(--an-ink)]'
                  }`}
                  title={isLocked ? 'Click to unlock badge position' : 'Click to lock badge position'}
                >
                  {isLocked ? (
                    <>
                      <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>Position Locked</span>
                    </>
                  ) : (
                    <>
                      <Unlock className="w-3.5 h-3.5 opacity-60" />
                      <span>Lock Position</span>
                    </>
                  )}
                </button>

                {/* Delete Link button */}
                <button
                  type="button"
                  onClick={() => {
                    togglePageLink(sourcePageIdx, targetPageIdx);
                    setActiveLinkedPreviewModal(null);
                  }}
                  className="py-1.5 px-3 rounded-lg border border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 text-xs font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                  title="Delete this link connection"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Link</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* IN-APP HYPERLINK MODAL (replaces native window.prompt) */}
      {isLinkModalOpen && (
        <div className="an-dialog-overlay" onClick={() => setIsLinkModalOpen(false)}>
          <div className="an-dialog" onClick={(e) => e.stopPropagation()}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const rawUrl = linkUrlInput.trim();
                if (!rawUrl || rawUrl === 'https://') {
                  showToast('Enter a valid URL');
                  return;
                }
                const safeHref = /^https?:///i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
                const display = linkLabelInput.trim() || rawUrl;
                setIsLinkModalOpen(false);
                setTimeout(() => {
                  insertHtmlAtCursor(`<a href="${safeHref}" target="_blank" rel="noopener noreferrer">${display}</a>&nbsp;`);
                }, 10);
              }}
            >
              <h3>Insert Hyperlink</h3>
              <p className="sub">Attach a clickable reference or citation link inside your clinical note.</p>
              <label>Display Label (optional)</label>
              <input
                type="text"
                placeholder="e.g. UpToDate · Hypercalcaemia"
                value={linkLabelInput}
                onChange={(e) => setLinkLabelInput(e.target.value)}
              />
              <label>URL Address</label>
              <input
                type="text"
                autoFocus
                required
                placeholder="https://example.com"
                value={linkUrlInput}
                onChange={(e) => setLinkUrlInput(e.target.value)}
              />
              <div className="an-d-actions">
                <button type="button" className="an-btn" onClick={() => setIsLinkModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="an-btn primary">
                  Insert Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE NOTE CONFIRMATION MODAL */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-in fade-in duration-200">
          <div className="border border-[#962d32]/50 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4" style={{ background: 'var(--an-paper)', color: 'var(--an-ink)' }}>
            <div className="w-12 h-12 rounded-2xl bg-[#6e171b]/25 text-[#c94a4f] flex items-center justify-center mx-auto border border-[#962d32]/40">
              <Trash2 className="w-6 h-6" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="font-serif text-xl font-bold" style={{ color: 'var(--an-ink)' }}>Delete Current Note?</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--an-muted)' }}>
                Are you sure you want to delete <b>"{noteTitle}"</b>? This note will be removed from your active workspace and moved to Trash.
              </p>
            </div>
            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="flex-1 py-2 rounded-xl border text-xs font-semibold cursor-pointer"
                style={{ background: 'var(--an-bg)', borderColor: 'var(--an-line)', color: 'var(--an-ink)' }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteCurrentNote}
                className="flex-1 py-2 rounded-xl bg-[#7f1d1d] hover:bg-[#962d32] text-[#fdf2f2] text-xs font-bold shadow-md cursor-pointer"
              >
                Delete Note
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Unified Single-Type Underline Selector Popover (Hand-Made Default First + Integrated On/Off Toggle + Thickness Slider) */}
      {openUnderlineMenu && (
        <div
          className="an-color-popover an-underline-popover animate-in fade-in zoom-in-95 duration-100"
          style={{ left: openUnderlineMenu.left, top: openUnderlineMenu.top, width: 248 }}
          onMouseDown={(e) => {
            const target = e.target as HTMLElement;
            if (!target.closest('input')) {
              e.preventDefault();
            }
          }}
        >
          <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-stone-200 dark:border-[#382518]">
            <span className="text-[11px] font-bold tracking-wide text-stone-700 dark:text-[#efe4d4]">
              Underline (Single Style)
            </span>
            <button
              type="button"
              onClick={toggleUnderlineOnOff}
              className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border cursor-pointer transition-colors ${
                isUnderlineEnabled
                  ? 'bg-[#A47C43] text-white border-[#A47C43]'
                  : 'border-stone-300 dark:border-[#382518] text-stone-600 dark:text-stone-300 hover:border-[#A47C43]'
              }`}
              title="Toggle underline On or Off (Ctrl+U / Cmd+U)"
            >
              {isUnderlineEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            {/* 1. Hand-Made Line (Default & Positioned First) */}
            <button
              type="button"
              onClick={() => applyUnderlineByMode('hand', { keepMenuOpen: true })}
              className={`w-full flex flex-col items-start gap-1 px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                underlineMode === 'hand'
                  ? 'border-[#A47C43] bg-[#A47C43]/15'
                  : 'border-stone-200 dark:border-[#382518] hover:border-[#A47C43]/60'
              }`}
            >
              <div className="flex items-center justify-between w-full text-xs font-semibold">
                <span className="flex items-center gap-1.5">
                  <PenTool className="w-3 h-3 text-[#A47C43]" />
                  <span>Hand-Made Line (Default)</span>
                </span>
                {underlineMode === 'hand' && <Check className="w-3.5 h-3.5 text-[#A47C43]" />}
              </div>
              <svg width="100%" height="10" viewBox="0 0 180 10" preserveAspectRatio="none" className="text-[#8f5f2c] dark:text-[#e0b068]">
                <path
                  d="M2 5.4 Q14 2.1 26 5.6 T52 4.1 Q66 7.0 80 3.2 T108 5.7 Q122 2.4 138 5.2 T178 4.0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={underlineThickness}
                  strokeLinecap="round"
                />
              </svg>
            </button>

            {/* 2. Straight Line */}
            <button
              type="button"
              onClick={() => applyUnderlineByMode('straight', { keepMenuOpen: true })}
              className={`w-full flex flex-col items-start gap-1 px-3 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                underlineMode === 'straight'
                  ? 'border-[#A47C43] bg-[#A47C43]/15'
                  : 'border-stone-200 dark:border-[#382518] hover:border-[#A47C43]/60'
              }`}
            >
              <div className="flex items-center justify-between w-full text-xs font-semibold">
                <span>Straight Line</span>
                {underlineMode === 'straight' && <Check className="w-3.5 h-3.5 text-[#A47C43]" />}
              </div>
              <div
                className="w-full bg-stone-700 dark:bg-stone-200 rounded-full"
                style={{ height: `${underlineThickness}px` }}
              />
            </button>

            {/* 3. Underline Thickness Slider */}
            <div className="mt-1 pt-2 border-t border-stone-200 dark:border-[#382518] space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-medium text-stone-600 dark:text-[#cab69e]">
                <span>Line Thickness</span>
                <span className="font-mono font-bold text-[#A47C43]">{underlineThickness.toFixed(1)}px</span>
              </div>
              <input
                type="range"
                min={1}
                max={6}
                step={0.2}
                value={underlineThickness}
                onChange={(e) => handleChangeUnderlineThickness(parseFloat(e.target.value))}
                className="w-full accent-[#A47C43] cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {/* Round Color Columns Popover for Text Color & Highlighter (Zero Hex) */}
      {openColorMenu && (
        <div
          className="an-color-popover animate-in fade-in zoom-in-95 duration-100"
          style={{ left: openColorMenu.left, top: openColorMenu.top }}
          onMouseDown={(e) => e.preventDefault()}
        >
          <div className="flex items-center justify-between pb-1.5 mb-2.5 border-b border-stone-200 dark:border-[#382518]">
            <span className="text-[11px] font-bold tracking-wide text-stone-700 dark:text-[#efe4d4]">
              {openColorMenu.type === 'text' ? 'Text Color' : 'Highlighter'}
            </span>
            <button
              type="button"
              onClick={() =>
                openColorMenu.type === 'text'
                  ? applyTextColor('inherit')
                  : applyHighlightColor('transparent')
              }
              className="text-[10px] font-mono px-2 py-0.5 rounded bg-stone-100 dark:bg-[#2a1d14] hover:bg-stone-200 dark:hover:bg-[#382518] text-stone-600 dark:text-stone-300 cursor-pointer"
            >
              {openColorMenu.type === 'text' ? 'Automatic' : 'No Color'}
            </button>
          </div>

          {openColorMenu.type === 'text' ? (
            <RoundColorColumnsPicker
              columns={UNIFIED_COLOR_COLUMNS}
              selectedColor={activeTextColor}
              onSelectColor={applyTextColor}
              showStandardRow
              swatchSizeClass="w-5 h-5"
            />
          ) : (
            <RoundColorColumnsPicker
              columns={UNIFIED_HIGHLIGHT_COLUMNS}
              selectedColor={activeHighlightColor}
              onSelectColor={applyHighlightColor}
              swatchSizeClass="w-6 h-6"
            />
          )}
        </div>
      )}

      {/* Lines Settings Popover (Rendered outside ribbon scroll so swatches stay bright & unclipped) */}
      {isRulerMenuOpen && (
        <div
          className="an-color-popover an-ruler-popover w-64 space-y-3 animate-in fade-in zoom-in-95 duration-100"
          style={{ left: rulerMenuPos.left, top: rulerMenuPos.top }}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between pb-1.5 border-b border-[var(--an-line)]">
            <span className="text-xs font-bold text-[var(--an-ink)]">Lines Settings</span>
            <button
              type="button"
              onClick={() => setIsRulerMenuOpen(false)}
              className="p-0.5 rounded text-[var(--an-ink)] hover:bg-[var(--an-sage-soft)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Paper Lines Mode: No Lines (Plain) vs Ruled Lines */}
          <div className="space-y-1">
            <span className="text-[11px] font-semibold block">Paper Layout</span>
            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={() => {
                  setPaperStyle('plain');
                  showToast('Paper style set to Plain (No Lines)');
                }}
                className={`py-1.5 px-2 rounded-lg text-xs font-medium border flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  paperStyle === 'plain'
                    ? 'bg-[#A47C43] text-white border-[#A47C43] font-bold shadow-xs'
                    : 'bg-[var(--an-page)] border-[var(--an-line)] text-[var(--an-ink)] hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <span>No Lines</span>
                {paperStyle === 'plain' && <Check className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaperStyle('ruled');
                  showToast('Paper style set to Ruled Lines');
                }}
                className={`py-1.5 px-2 rounded-lg text-xs font-medium border flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  paperStyle === 'ruled'
                    ? 'bg-[#A47C43] text-white border-[#A47C43] font-bold shadow-xs'
                    : 'bg-[var(--an-page)] border-[var(--an-line)] text-[var(--an-ink)] hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <span>Ruled Lines</span>
                {paperStyle === 'ruled' && <Check className="w-3.5 h-3.5" />}
              </button>
            </div>
            {paperStyle === 'plain' && (
              <p className="text-[10px] text-amber-600 dark:text-amber-400 font-medium pt-0.5">
                Plain paper active (no ruled lines rendered).
              </p>
            )}
          </div>

          <div className={`space-y-3 transition-opacity ${paperStyle === 'plain' ? 'opacity-40 pointer-events-none' : ''}`}>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span>Line Spacing</span>
                <span className="font-mono">{rulerSpacingPx}px</span>
              </div>
              <input
                type="range"
                min={20}
                max={48}
                value={rulerSpacingPx}
                onChange={(e) => {
                  setPaperStyle('ruled');
                  setRulerSpacingPx(Number(e.target.value));
                }}
                className="w-full accent-[#A47C43] cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-semibold block">Line Style</span>
              <div className="grid grid-cols-4 gap-1">
                {(['solid', 'dotted', 'dashed', 'double'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setPaperStyle('ruled');
                      setRulerStyle(st);
                    }}
                    className={`py-1 rounded-lg text-[10px] font-bold capitalize border cursor-pointer ${
                      rulerStyle === st
                        ? 'bg-[#A47C43] text-white border-[#A47C43]'
                        : 'bg-[var(--an-page)] border-[var(--an-line)] text-[var(--an-ink)]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold block">Line Color</span>
              <RoundColorColumnsPicker
                columns={UNIFIED_COLOR_COLUMNS}
                selectedColor={rulerColor}
                onSelectColor={(c) => {
                  setPaperStyle('ruled');
                  setRulerColor(c);
                }}
                showStandardRow
                swatchSizeClass="w-4 h-4"
              />
            </div>
          </div>
        </div>
      )}

      {/* Paper Color Popover (Rendered outside ribbon scroll so all 10 color columns render visibly) */}
      {isPaperMenuOpen && (
        <div
          className="an-color-popover an-paper-popover w-[272px] space-y-2.5 animate-in fade-in zoom-in-95 duration-100"
          style={{ left: paperMenuPos.left, top: paperMenuPos.top }}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between pb-1.5 border-b border-[var(--an-line)]">
            <span className="text-xs font-bold text-[var(--an-ink)]">Paper Color</span>
            <button
              type="button"
              onClick={() => setIsPaperMenuOpen(false)}
              className="p-0.5 rounded text-[var(--an-ink)] hover:bg-[var(--an-sage-soft)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap gap-1">
            {[
              { id: 'sepia', label: 'Sepia (Default)', swatch: activeSepiaHex },
              { id: 'white', label: 'White', swatch: isDarkThemeDoc ? '#23211E' : '#FFFFFF' },
              { id: 'mint', label: 'Mint', swatch: isDarkThemeDoc ? '#14241B' : '#E6F4EA' },
              { id: 'ice-blue', label: 'Ice', swatch: isDarkThemeDoc ? '#14202D' : '#E8F2FC' },
              { id: 'dark', label: 'Night', swatch: '#14110E' },
            ].map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setPaperColor(preset.id);
                  if (notebook && onUpdateNotebook) {
                    onUpdateNotebook({
                      ...notebook,
                      paperColor: preset.id,
                      updatedAt: new Date().toISOString(),
                    });
                  }
                  triggerSave();
                }}
                className={`px-2 py-1 rounded-lg text-[10px] font-semibold flex items-center gap-1 border cursor-pointer ${
                  paperColor === preset.id
                    ? 'border-[var(--an-brass)] ring-1 ring-[var(--an-brass)]'
                    : 'border-[var(--an-line)]'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                  style={{ backgroundColor: preset.swatch }}
                />
                <span>{preset.label}</span>
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold block text-[var(--an-ink)]">
              Custom Color Columns
            </span>
            <RoundColorColumnsPicker
              columns={UNIFIED_COLOR_COLUMNS}
              selectedColor={paperColor.startsWith('#') ? paperColor : undefined}
              onSelectColor={(hex) => {
                setPaperColor(hex);
                if (notebook && onUpdateNotebook) {
                  onUpdateNotebook({
                    ...notebook,
                    paperColor: hex,
                    updatedAt: new Date().toISOString(),
                  });
                }
                triggerSave();
              }}
              showStandardRow
              swatchSizeClass="w-4 h-4"
            />
          </div>
        </div>
      )}

      {/* Choose Note Template Modal (5 Auto-Created Achiev Med Notes) */}
      {isTemplatePickerOpen && (
        <div
          className="fixed inset-0 z-[130] bg-black/55 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setIsTemplatePickerOpen(false)}
        >
          <div
            className="w-full max-w-4xl max-h-[88vh] rounded-2xl border shadow-2xl overflow-hidden flex flex-col"
            style={{
              background: 'var(--an-paper)',
              borderColor: 'var(--an-line)',
              color: 'var(--an-ink)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-5 py-4 border-b flex items-center justify-between gap-3"
              style={{ borderColor: 'var(--an-line)' }}
            >
              <div>
                <h2 className="text-lg font-extrabold flex items-center gap-2">
                  <LayoutTemplate className="w-5 h-5 text-[#A47C43]" />
                  <span>Choose Template · 5 Auto-Created Achiev Med Notes</span>
                </h2>
                <p className="text-xs opacity-75 mt-0.5">
                  Handwriting, Sans-Serif &amp; Serif notes preloaded with Ach1ev benefits, embedded diagrams, timestamped YouTube links &amp; stacked text boxes.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleLoadSampleNote}
                  className="px-3 py-1.5 rounded-lg bg-[#A47C43] text-white font-bold text-xs shadow hover:bg-[#8e6834] flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>✨ Load Sample Note</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsTemplatePickerOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                  aria-label="Close templates"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4 custom-scrollbar">
              {AUTO_NOTE_TEMPLATES.map((tpl) => (
                <div
                  key={tpl.id}
                  className="rounded-xl border p-4 flex flex-col justify-between gap-3 transition-all hover:shadow-lg"
                  style={{
                    borderColor: 'var(--an-line)',
                    background: 'var(--an-page)',
                  }}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span
                        className="text-[10.5px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md text-white"
                        style={{ backgroundColor: tpl.accentHex }}
                      >
                        {tpl.fontCategory} · {tpl.fontLabel.split(' ')[0]}
                      </span>
                      <span className="text-[10.5px] font-mono opacity-75">
                        ▶ YT @ {tpl.timestampLabel} · {tpl.floatingBoxes.length} Text Boxes
                      </span>
                    </div>

                    <h3
                      className="text-lg font-bold leading-snug"
                      style={{ fontFamily: tpl.fontFamilyPreview }}
                    >
                      {tpl.title}
                    </h3>

                    <p className="text-xs opacity-80 leading-relaxed">{tpl.subtitle}</p>

                    <div className="rounded-lg overflow-hidden border border-black/10 dark:border-white/10">
                      <img
                        src={tpl.previewImageSrc}
                        alt={tpl.title}
                        className="w-full h-28 object-cover"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] opacity-80">
                      <span className="px-2 py-0.5 rounded border border-current/20">
                        Benefit: {tpl.benefitTag}
                      </span>
                      <span className="px-2 py-0.5 rounded border border-current/20">
                        Boxes: {tpl.floatingBoxes.map((b) => b.shape).join(' + ')}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: 'var(--an-line)' }}>
                    <a
                      href={tpl.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold underline flex items-center gap-1 hover:opacity-80"
                      style={{ color: tpl.accentHex }}
                    >
                      <CirclePlay className="w-3.5 h-3.5" />
                      <span>YT Video ({tpl.timestampLabel})</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => handleApplyAutoTemplate(tpl)}
                      className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white shadow cursor-pointer hover:opacity-90"
                      style={{ backgroundColor: tpl.accentHex }}
                    >
                      Use Template
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Vector Book Screenshot Capture Modal (Copy to Paper or Save SVG) */}
      {capturedVectorPreview && (
        <div
          className="fixed inset-0 z-[135] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setCapturedVectorPreview(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden flex flex-col"
            style={{
              background: 'var(--an-paper)',
              borderColor: 'var(--an-line)',
              color: 'var(--an-ink)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b flex items-center justify-between gap-3" style={{ borderColor: 'var(--an-line)' }}>
              <div className="flex items-center gap-2 min-w-0">
                <Camera className="w-4 h-4 text-[#A47C43] shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold truncate">Vector Screenshot · {capturedVectorPreview.title}</h3>
                  <p className="text-[11px] opacity-70">Crisp Vector SVG format — copy onto paper &amp; write directly with tablet pencil</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCapturedVectorPreview(null)}
                className="p-1.5 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                aria-label="Close screenshot preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-black/5 dark:bg-black/25 max-h-[60vh] overflow-y-auto">
              <img
                src={capturedVectorPreview.svgDataUrl}
                alt={capturedVectorPreview.title}
                className="w-full h-auto rounded-xl border border-black/10 shadow-sm"
              />
            </div>
            <div className="px-5 py-3.5 border-t flex flex-wrap items-center justify-end gap-2.5" style={{ borderColor: 'var(--an-line)' }}>
              <button
                type="button"
                onClick={async () => {
                  const blob = new Blob([capturedVectorPreview.svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
                  const fileName = `${capturedVectorPreview.title.replace(/[^a-zA-Z0-9._-]+/g, '_')}.svg`;
                  const res = await saveFileToAch1evDeviceFolder(fileName, blob, {
                    promptFolderIfMissing: true,
                    mimeType: 'image/svg+xml',
                  });
                  showToast(`Vector SVG saved to ${res.destinationLabel}`);
                }}
                className="an-btn"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save Vector (.svg)</span>
              </button>
              <button
                type="button"
                onClick={handleCopyVectorScreenshotToPaper}
                className="an-btn primary font-bold"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy to Paper</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DOWNLOAD / EXPORT NOTE MODAL — ONLY PDF & WORD BUTTONS WITH BUTTON PRESS EFFECT */}
      {isExportModalOpen && (
        <div
          className="fixed inset-0 z-[140] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setIsExportModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border p-6 shadow-2xl space-y-5"
            style={{ background: 'var(--an-paper)', borderColor: 'var(--an-line)', color: 'var(--an-ink)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: 'var(--an-line)' }}>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#A47C43]/20 text-[#A47C43] flex items-center justify-center border border-[#A47C43]/40">
                  <Download className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base">Export Study Note</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsExportModalOpen(false)}
                className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
                aria-label="Close export modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setPressedExportBtn('pdf');
                  setTimeout(() => {
                    setPressedExportBtn(null);
                    handleExecuteExport('pdf');
                  }, 150);
                }}
                className={`py-3.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all duration-150 select-none active:scale-95 active:translate-y-0.5 active:shadow-inner ${
                  pressedExportBtn === 'pdf'
                    ? 'scale-95 translate-y-0.5 bg-[#A47C43] text-white border-[#A47C43] shadow-inner'
                    : 'border-[var(--an-line)] hover:border-[#A47C43] hover:bg-[#A47C43]/15 shadow-sm'
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>PDF Document (.pdf)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPressedExportBtn('doc');
                  setTimeout(() => {
                    setPressedExportBtn(null);
                    handleExecuteExport('doc');
                  }, 150);
                }}
                className={`py-3.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all duration-150 select-none active:scale-95 active:translate-y-0.5 active:shadow-inner ${
                  pressedExportBtn === 'doc'
                    ? 'scale-95 translate-y-0.5 bg-[#A47C43] text-white border-[#A47C43] shadow-inner'
                    : 'border-[var(--an-line)] hover:border-[#A47C43] hover:bg-[#A47C43]/15 shadow-sm'
                }`}
              >
                <FileText className="w-4 h-4 shrink-0" />
                <span>Word Document (.doc)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <CloudDriveSaveModal
        file={cloudSaveTarget}
        onClose={() => setCloudSaveTarget(null)}
        onUploaded={({ webViewLink }) => showToast(`Uploaded to Drive (${webViewLink})`)}
      />

      {/* Interactive Timestamp Options Popover (Video Name at Top, Relocate, Lock Position, Play) */}
      {activeTsPopover && (
        <div
          className="fixed z-50 rounded-2xl p-3 shadow-2xl border text-xs animate-in fade-in duration-150"
          style={{
            left: `${activeTsPopover.x}px`,
            top: `${activeTsPopover.y}px`,
            minWidth: '240px',
            maxWidth: '300px',
            backgroundColor: 'var(--an-paper)',
            borderColor: 'var(--an-line)',
            color: 'var(--an-ink)',
            boxShadow: '0 12px 32px -4px rgba(0,0,0,0.28)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Header: Video Name */}
          <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[var(--an-line)]">
            <div className="flex items-center gap-1.5 min-w-0">
              <CirclePlay className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span className="font-semibold truncate text-[11.5px]" title={activeTsPopover.videoTitle}>
                {activeTsPopover.videoTitle}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTsPopover(null)}
              className="p-1 rounded-md text-[var(--an-muted)] hover:text-[var(--an-ink)] hover:bg-[var(--an-line)]/30 cursor-pointer"
              title="Close options"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-1.5">
            {/* Play Button */}
            <button
              type="button"
              onClick={() => {
                const { resId, vidId, timeSec } = activeTsPopover;
                setActiveTsPopover(null);
                const targetRes = resources.find((r) => r.id === resId);
                if (targetRes) {
                  openVideoWindow(targetRes, timeSec);
                } else if (vidId) {
                  const synthesized: AttachedResource = {
                    id: resId || `yt-${vidId}`,
                    type: 'youtube',
                    title: activeTsPopover.videoTitle,
                    vid: vidId,
                    meta: 'YouTube',
                  };
                  setResources((prev) => (prev.some((r) => r.id === synthesized.id) ? prev : [...prev, synthesized]));
                  openVideoWindow(synthesized, timeSec);
                } else {
                  showToast('That video is no longer attached');
                }
              }}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl font-medium bg-[#A47C43]/15 text-[#A47C43] dark:text-[#f3d9a8] hover:bg-[#A47C43]/25 cursor-pointer transition-colors"
            >
              <Play className="w-3.5 h-3.5 shrink-0" />
              <span>Play Video @ {formatTime(activeTsPopover.timeSec)}</span>
            </button>

            {/* Relocate Option */}
            <button
              type="button"
              onClick={() => {
                setActiveTsPopover({ ...activeTsPopover, isRelocating: true });
                showToast('Click anywhere in note to relocate timestamp, or drag the badge directly');
              }}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl font-medium hover:bg-[var(--an-line)]/30 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2">
                <Move className="w-3.5 h-3.5 text-[var(--an-muted)] shrink-0" />
                <span>Relocate It</span>
              </div>
              <span className="text-[10px] text-[var(--an-muted)]">
                {activeTsPopover.isRelocating ? 'Click Note' : 'Drag or Click'}
              </span>
            </button>

            {/* Lock Position Button */}
            <button
              type="button"
              onClick={() => {
                const nextLocked = !activeTsPopover.isLocked;
                activeTsPopover.targetEl.dataset.locked = nextLocked ? 'true' : 'false';
                activeTsPopover.targetEl.setAttribute('draggable', nextLocked ? 'false' : 'true');
                if (nextLocked) {
                  activeTsPopover.targetEl.classList.add('is-locked');
                } else {
                  activeTsPopover.targetEl.classList.remove('is-locked');
                }
                setActiveTsPopover({ ...activeTsPopover, isLocked: nextLocked });
                triggerSave();
                showToast(nextLocked ? 'Timestamp position locked' : 'Timestamp position unlocked (draggable)');
              }}
              className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl font-medium cursor-pointer transition-colors ${
                activeTsPopover.isLocked
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  : 'hover:bg-[var(--an-line)]/30 text-[var(--an-ink)]'
              }`}
            >
              <div className="flex items-center gap-2">
                {activeTsPopover.isLocked ? (
                  <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                ) : (
                  <Unlock className="w-3.5 h-3.5 text-[var(--an-muted)] shrink-0" />
                )}
                <span>{activeTsPopover.isLocked ? 'Position Locked' : 'Lock Position'}</span>
              </div>
              <span className="text-[10px] opacity-75">
                {activeTsPopover.isLocked ? 'Locked' : 'Unlocked'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* 9. Toast Feedback Popup */}
      <div className={`an-toast ${isToastVisible ? 'on' : ''}`} role="status">
        {toastMessage}
      </div>
    </div>
  );
};

export default AtelierCreateNote;
