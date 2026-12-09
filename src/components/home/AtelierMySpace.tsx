import './atelier.css';
import React, { useState, useEffect } from 'react';
import { SubjectCourse, StudyTask, UserProfile, RosterEvent, DesignId, MedicalBook, Notebook, DeveloperSuggestion } from '../../types';
import { getThemeMeta } from '../../data/themeMeta';
import {
  Search,
  Settings,
  Plus,
  Trash2,
  AlarmClock,
  X,
  Calendar,
  Check,
  BookOpenText,
  Paperclip,
  HardDrive,
  Star,
  Sparkles,
  BookOpen,
  ExternalLink,
  Smartphone,
  Monitor,
  ChevronRight,
  FileCode,
  Tag,
  MoveVertical,
  MessageSquareCode,
  Bot,
  Activity,
  Pencil,
  Minus,
  Maximize2,
  ArrowLeft,
  Folder,
  FileText,
  Newspaper,
  RefreshCw,
} from 'lucide-react';
import { WebViewDocumentModal, WebViewDocPayload } from '../common/WebViewDocumentModal';
import {
  ACHIEV_GUIDE_DOC_ID,
  ACHIEV_FEATURES_GUIDE_PAGES,
  buildAchievGuideDataUrl,
} from '../../data/achievSampleDocs';
import { getPlanLimits, openSubscriptionUpgradeModal, isCurrentUserOwner } from '../../utils/subscriptionLimits';
import {
  getFocusTimerState,
  getPracticeLogs,
  getLocalDateKey,
  GOALS_UPDATED_EVENT,
} from '../../utils/studyGoalsStore';
import { useAutoSectionTour, TourTriggerButton } from '../common/ProductTour';

export interface TrackerItem {
  id: string;
  n: string;
  type: 'arch' | 'ring' | 'bars' | 'dots' | 'line';
  v: number;
  g: number;
  u: string;
  step: number;
  xAxisLabel?: string;
  yAxisLabel?: string;
}

export interface TrackerPreset {
  name: string;
  category: 'Academics' | 'Clinical' | 'Cognitive' | 'Wellness';
  type: 'arch' | 'ring' | 'bars' | 'dots' | 'line';
  goal: number;
  val: number;
  unit: string;
  step: number;
  icon: string;
  desc: string;
}

export const MEDICAL_TRACKER_PRESETS: TrackerPreset[] = [
  // Academics & Exams
  { name: 'Study Hours', category: 'Academics', type: 'arch', val: 0, goal: 8, unit: 'hrs', step: 0.5, icon: '⏱️', desc: 'Active textbook & notes reading' },
  { name: 'QBank MCQs', category: 'Academics', type: 'ring', val: 0, goal: 100, unit: 'mcqs', step: 5, icon: '❓', desc: 'Daily MCQ question solving' },
  { name: 'Flashcard Reviews', category: 'Academics', type: 'bars', val: 0, goal: 150, unit: 'cards', step: 10, icon: '🗂️', desc: 'Spaced repetition recall deck' },
  { name: 'Textbook Pages', category: 'Academics', type: 'bars', val: 0, goal: 40, unit: 'pages', step: 2, icon: '📖', desc: 'Core textbook syllabus coverage' },
  { name: 'Pharmacology Drug Cards', category: 'Academics', type: 'dots', val: 0, goal: 30, unit: 'drugs', step: 2, icon: '💊', desc: 'Drug mechanism and adverse effects' },
  { name: 'First Aid Pearls', category: 'Academics', type: 'bars', val: 0, goal: 20, unit: 'pearls', step: 1, icon: '⭐', desc: 'High-yield exam review pearls' },
  { name: 'Test Score Trend', category: 'Academics', type: 'line', val: 0, goal: 100, unit: 'pts', step: 10, icon: '📈', desc: 'X/Y line graph progression' },

  // Clinical Wards & Hospital
  { name: 'Ward Posting Hours', category: 'Clinical', type: 'arch', val: 0, goal: 4, unit: 'hrs', step: 0.5, icon: '🏥', desc: 'Hospital ward & OPD clinical hours' },
  { name: 'Clinical Cases Logged', category: 'Clinical', type: 'dots', val: 0, goal: 6, unit: 'cases', step: 1, icon: '🩺', desc: 'Patient histories taken & presented' },
  { name: 'Surgical Scrub-Ins', category: 'Clinical', type: 'dots', val: 0, goal: 3, unit: 'surgeries', step: 1, icon: '✂️', desc: 'OT scrub-in and observation' },
  { name: 'IV Cannulations & Draws', category: 'Clinical', type: 'bars', val: 0, goal: 10, unit: 'procedures', step: 1, icon: '💉', desc: 'Clinical bedside skills logged' },
  { name: 'Pathology Slides', category: 'Clinical', type: 'bars', val: 0, goal: 25, unit: 'slides', step: 1, icon: '🔬', desc: 'Microscopic slide analysis' },
  { name: 'Arterial Blood Gases', category: 'Clinical', type: 'ring', val: 0, goal: 8, unit: 'ABGs', step: 1, icon: '🩸', desc: 'Acid-base clinical analysis' },

  // Cognitive & Atelier Slabs
  { name: 'Flowchart Lineages Built', category: 'Cognitive', type: 'arch', val: 0, goal: 5, unit: 'charts', step: 1, icon: '🌳', desc: 'Pedigree & diagnosis classification trees' },
  { name: 'Mnemonics Mastered', category: 'Cognitive', type: 'ring', val: 0, goal: 10, unit: 'mnemonics', step: 1, icon: '💡', desc: 'Memory pegs & visual recall anchors' },
  { name: 'Anatomy Dissections', category: 'Cognitive', type: 'dots', val: 0, goal: 5, unit: 'regions', step: 1, icon: '🧠', desc: 'Cadaveric dissection & 3D atlas' },
  { name: 'Peace Sounds Meditation', category: 'Cognitive', type: 'ring', val: 0, goal: 30, unit: 'mins', step: 5, icon: '🎵', desc: 'Ocular reset & pink noise recharge' },

  // Wellness & Daily Habits
  { name: 'Daily Water Intake', category: 'Wellness', type: 'ring', val: 0, goal: 3.5, unit: 'L', step: 0.25, icon: '💧', desc: 'Hydration during long study shifts' },
  { name: 'Sleep & Recovery', category: 'Wellness', type: 'arch', val: 0, goal: 8, unit: 'hrs', step: 0.5, icon: '🌙', desc: 'Optimal brain consolidation sleep' },
  { name: '20-20-20 Eye Breaks', category: 'Wellness', type: 'dots', val: 0, goal: 15, unit: 'breaks', step: 1, icon: '👁️', desc: 'Ocular relaxation cycles taken' },
  { name: 'Pomodoro Focus Blocks', category: 'Wellness', type: 'dots', val: 0, goal: 8, unit: 'blocks', step: 1, icon: '🍅', desc: '25-minute deep focus sprints' },
];

const DEFAULT_TRACKERS: TrackerItem[] = [
  { id: 'tr-default-1', n: 'Study Hours', type: 'arch', v: 0, g: 8, u: 'hrs', step: 0.5 },
  { id: 'tr-default-2', n: 'QBank MCQs', type: 'ring', v: 0, g: 100, u: 'mcqs', step: 5 },
  { id: 'tr-default-3', n: 'Flashcard Reviews', type: 'bars', v: 0, g: 150, u: 'cards', step: 10 },
  { id: 'tr-default-4', n: 'Pomodoro Focus Blocks', type: 'dots', v: 0, g: 8, u: 'blocks', step: 1 },
  { id: 'tr-default-5', n: 'Performance Trend', type: 'line', v: 0, g: 100, u: 'pts', step: 10, xAxisLabel: 'Days', yAxisLabel: 'Score' },
];

const ACCENTS_BY_THEME: Record<string, string[]> = {
  '1': ['#A47C43', '#8f5f2c', '#3F4E6B', '#8A5A3B', '#6B4A5E', '#b47b44'],
  '2': ['#f1916d', '#bd83b8', '#473e66', '#d97a98', '#9b638f', '#e07a5f'],
  '3': ['#6e4253', '#d49aa6', '#9d6376', '#3d212b', '#78525f', '#b87b89'],
  '4': ['#2563eb', '#475569', '#3b82f6', '#1e3a8a', '#64748b', '#1d4ed8'],
  '5': ['#040d07', '#9cc832', '#0a2414', '#86b428', '#154428', '#020403'],
};

interface AtelierMySpaceProps {
  userProfile?: UserProfile;
  currentSubject?: SubjectCourse;
  onSelectSubject?: (subject: SubjectCourse) => void;
  tasks?: StudyTask[];
  onToggleTask?: (taskId: string) => void;
  onAddTask?: (task: StudyTask) => void;
  onOpenRosterModal?: () => void;
  onOpenSettings?: () => void;
  onNavigate?: (view: string) => void;
  rosterEvents?: RosterEvent[];
  books?: MedicalBook[];
  notebooks?: Notebook[];
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  activeDesign?: DesignId;
}

export const AtelierMySpace: React.FC<AtelierMySpaceProps> = ({
  userProfile,
  currentSubject = 'Pharmacology',
  onOpenRosterModal,
  onOpenSettings,
  onNavigate,
  rosterEvents = [],
  books = [],
  notebooks = [],
  isDarkMode,
  activeDesign = '1',
}) => {
  const [observedDark, setObservedDark] = useState<boolean>(() => {
    try {
      if (typeof document !== 'undefined') {
        return (
          document.documentElement.classList.contains('dark') ||
          localStorage.getItem('medden_theme') === 'dark'
        );
      }
    } catch {}
    return false;
  });

  const [observedDesign, setObservedDesign] = useState<string>(() => {
    try {
      if (typeof document !== 'undefined') {
        return (
          activeDesign ||
          document.documentElement.getAttribute('data-design') ||
          localStorage.getItem('medden_active_design') ||
          '1'
        );
      }
    } catch {}
    return '1';
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const syncRootAttrs = () => {
      try {
        setObservedDark(
          document.documentElement.classList.contains('dark') ||
            localStorage.getItem('medden_theme') === 'dark'
        );
        const d =
          activeDesign ||
          document.documentElement.getAttribute('data-design') ||
          localStorage.getItem('medden_active_design') ||
          '1';
        setObservedDesign(d);
      } catch {}
    };
    syncRootAttrs();
    const obs = new MutationObserver(syncRootAttrs);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-design'],
    });
    return () => obs.disconnect();
  }, [activeDesign]);

  const isNightMode = isDarkMode !== undefined ? isDarkMode : observedDark;
  const resolvedDesign = activeDesign || observedDesign || '1';
  const themeMeta = getThemeMeta(resolvedDesign);
  const sb = isNightMode ? themeMeta.sidebar.dark : themeMeta.sidebar.light;
  const sidebarFontColor = sb.railText;

  // Dynamic Panel Resizing (Generous 320px default height with Mouse-Drag Joystick)
  const [calHeight, setCalHeight] = useState<number>(() => {
    return parseInt(localStorage.getItem('medden_panel_cal_h_v2') || '320', 10);
  });
  const [remHeight, setRemHeight] = useState<number>(() => {
    return parseInt(localStorage.getItem('medden_panel_rem_h_v2') || '320', 10);
  });
  const [noteHeight, setNoteHeight] = useState<number>(() => {
    return parseInt(localStorage.getItem('medden_panel_note_h_v2') || '320', 10);
  });

  const startResize = (e: React.MouseEvent, type: 'cal' | 'rem' | 'note') => {
    e.preventDefault();
    const startY = e.clientY;
    const initialH = type === 'cal' ? calHeight : type === 'rem' ? remHeight : noteHeight;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const deltaY = moveEvent.clientY - startY;
      const newH = Math.max(220, Math.min(640, Math.round(initialH + deltaY)));
      if (type === 'cal') {
        setCalHeight(newH);
        localStorage.setItem('medden_panel_cal_h_v2', String(newH));
      } else if (type === 'rem') {
        setRemHeight(newH);
        localStorage.setItem('medden_panel_rem_h_v2', String(newH));
      } else {
        setNoteHeight(newH);
        localStorage.setItem('medden_panel_note_h_v2', String(newH));
      }
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  // Persistent per-user Minimize & Close state for Today widgets (Calendar, Tasks, Reminders)
  type TodayPanelKey = 'cal' | 'tasks' | 'reminders';
  interface TodayPanelsPrefs {
    minimized: Record<TodayPanelKey, boolean>;
    closed: Record<TodayPanelKey, boolean>;
  }
  const DEFAULT_TODAY_PANELS: TodayPanelsPrefs = {
    minimized: { cal: false, tasks: false, reminders: false },
    closed: { cal: false, tasks: false, reminders: false },
  };
  const getTodayPanelsKey = (profile?: UserProfile) => {
    const id = (profile?.email || profile?.name || 'default')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9@._-]/g, '_');
    return `medden_today_panels_v1_${id || 'default'}`;
  };
  const loadTodayPanels = (profile?: UserProfile): TodayPanelsPrefs => {
    try {
      const key = getTodayPanelsKey(profile);
      const raw = localStorage.getItem(key) || localStorage.getItem('medden_today_panels_v1_default');
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          minimized: { ...DEFAULT_TODAY_PANELS.minimized, ...(parsed?.minimized || {}) },
          closed: { ...DEFAULT_TODAY_PANELS.closed, ...(parsed?.closed || {}) },
        };
      }
    } catch {}
    return DEFAULT_TODAY_PANELS;
  };
  const [todayPanels, setTodayPanels] = useState<TodayPanelsPrefs>(() => loadTodayPanels(userProfile));
  useEffect(() => {
    setTodayPanels(loadTodayPanels(userProfile));
  }, [userProfile?.email, userProfile?.name]);

  const updateTodayPanels = (updater: (prev: TodayPanelsPrefs) => TodayPanelsPrefs) => {
    setTodayPanels((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(getTodayPanelsKey(userProfile), JSON.stringify(next));
      } catch {}
      return next;
    });
  };
  const toggleMinimizePanel = (panel: TodayPanelKey) => {
    updateTodayPanels((prev) => ({
      ...prev,
      minimized: { ...prev.minimized, [panel]: !prev.minimized[panel] },
    }));
  };
  const closePanel = (panel: TodayPanelKey) => {
    updateTodayPanels((prev) => ({
      ...prev,
      closed: { ...prev.closed, [panel]: true },
    }));
  };
  const reopenPanel = (panel: TodayPanelKey) => {
    updateTodayPanels((prev) => ({
      ...prev,
      closed: { ...prev.closed, [panel]: false },
    }));
  };

  interface CockpitFavouriteItem {
    id: string;
    type: 'book' | 'note' | 'custom' | 'folder';
    kind?: 'pdf' | 'folder';
    sourceId?: string;
    title: string;
    subject: string;
    badge: string;
    coverColor?: string;
    pdfFileUrl?: string;
    driveFileId?: string;
    contentHtml?: string;
    isStarred?: boolean;
    children?: CockpitFavouriteItem[];
  }

  const buildDefaultFavourites = (): CockpitFavouriteItem[] => {
    const guidePdfItem: CockpitFavouriteItem = {
      id: 'fav-achiev-features-pdf',
      type: 'book',
      kind: 'pdf',
      sourceId: ACHIEV_GUIDE_DOC_ID,
      title: 'Achiev Features & Subscription Guide',
      subject: 'App Guide & Plans · 3 Pages',
      badge: 'PDF ★',
      coverColor: '#7c4521',
      pdfFileUrl: buildAchievGuideDataUrl(),
      isStarred: true,
    };
    const nestedGuidePdf: CockpitFavouriteItem = {
      ...guidePdfItem,
      id: 'fav-achiev-features-pdf-nested',
    };
    return [
      guidePdfItem,
      {
        id: 'fav-folder-achiev-library',
        type: 'folder',
        kind: 'folder',
        title: 'Achiev Study Pack',
        subject: '1 Subfolder · Guided Tour',
        badge: 'Folder',
        coverColor: '#A47C43',
        children: [
          {
            id: 'fav-subfolder-core-guides',
            type: 'folder',
            kind: 'folder',
            title: 'Core Guides & Plans',
            subject: '1 PDF inside',
            badge: 'Subfolder',
            coverColor: '#8f5f2c',
            children: [nestedGuidePdf],
          },
        ],
      },
    ];
  };

  // User-managed Favourites (seeded once with Achiev Guide PDF ★ + Folder -> Subfolder -> Guide PDF)
  const [favourites, setFavourites] = useState<CockpitFavouriteItem[]>(() => {
    try {
      const saved = localStorage.getItem('medden_cockpit_favourites_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && (parsed.length > 0 || localStorage.getItem('achiev_cockpit_v2_seeded') === '1')) {
          return parsed;
        }
      }
      const defaults = buildDefaultFavourites();
      localStorage.setItem('medden_cockpit_favourites_v1', JSON.stringify(defaults));
      return defaults;
    } catch {}
    return [];
  });

  const [favFolderStack, setFavFolderStack] = useState<CockpitFavouriteItem[]>([]);
  const [webViewFavDoc, setWebViewFavDoc] = useState<WebViewDocPayload | null>(null);

  useEffect(() => {
    const syncFavs = () => {
      try {
        const raw = localStorage.getItem('medden_cockpit_favourites_v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setFavourites(parsed);
        }
      } catch {}
    };
    window.addEventListener('achiev_favourites_updated', syncFavs);
    window.addEventListener('storage', syncFavs);
    return () => {
      window.removeEventListener('achiev_favourites_updated', syncFavs);
      window.removeEventListener('storage', syncFavs);
    };
  }, []);

  const saveFavourites = (next: CockpitFavouriteItem[]) => {
    setFavourites(next);
    try {
      localStorage.setItem('medden_cockpit_favourites_v1', JSON.stringify(next));
      window.dispatchEvent(new Event('achiev_favourites_updated'));
    } catch {}
  };

  const [isFavModalOpen, setIsFavModalOpen] = useState(false);
  const [editingFavId, setEditingFavId] = useState<string | null>(null);
  const [favTitleInput, setFavTitleInput] = useState('');
  const [favSubjectInput, setFavSubjectInput] = useState('');
  const [favBadgeInput, setFavBadgeInput] = useState('Favourite');

  // Editable Cockpit Section Headings
  type SectionKey = 'trackers' | 'today' | 'favourites';
  const [sectionNames, setSectionNames] = useState<Record<SectionKey, string>>(() => {
    const defaults: Record<SectionKey, string> = {
      trackers: 'Trackers',
      today: 'Today',
      favourites: 'Favourites',
    };
    try {
      const saved = localStorage.getItem('medden_cockpit_section_names_v1');
      if (saved) return { ...defaults, ...JSON.parse(saved) };
    } catch {}
    return defaults;
  });
  const [editingSectionKey, setEditingSectionKey] = useState<SectionKey | null>(null);
  const [editingSectionDraft, setEditingSectionDraft] = useState('');

  const commitSectionRename = (key: SectionKey) => {
    const clean = editingSectionDraft.trim();
    if (clean) {
      const next = { ...sectionNames, [key]: clean };
      setSectionNames(next);
      try {
        localStorage.setItem('medden_cockpit_section_names_v1', JSON.stringify(next));
      } catch {}
    }
    setEditingSectionKey(null);
  };

  const renderEditableHeading = (key: SectionKey) => {
    if (editingSectionKey === key) {
      return (
        <input
          type="text"
          autoFocus
          value={editingSectionDraft}
          onChange={(e) => setEditingSectionDraft(e.target.value)}
          onBlur={() => commitSectionRename(key)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitSectionRename(key);
            if (e.key === 'Escape') setEditingSectionKey(null);
          }}
          className="bg-transparent border-b border-[var(--at-brass)] outline-none font-serif text-[17px] font-medium px-0.5 text-[var(--at-ink)] min-w-[100px]"
        />
      );
    }
    return (
      <div className="inline-flex items-center gap-1.5 group">
        <h2
          onClick={() => {
            setEditingSectionKey(key);
            setEditingSectionDraft(sectionNames[key]);
          }}
          title="Click to rename section"
          className="cursor-pointer hover:opacity-80 transition-opacity"
        >
          {sectionNames[key]}
        </h2>
        <button
          type="button"
          onClick={() => {
            setEditingSectionKey(key);
            setEditingSectionDraft(sectionNames[key]);
          }}
          title="Rename section"
          aria-label={`Rename ${sectionNames[key]} section`}
          className="opacity-0 group-hover:opacity-65 hover:!opacity-100 p-1 rounded transition-opacity cursor-pointer"
          style={{ color: 'var(--at-muted)' }}
        >
          <Pencil className="w-3 h-3" />
        </button>
      </div>
    );
  };

  // Medical News state & lazy fetching (collapsible section directly below Favourites)
  interface DashboardMedicalNewsItem {
    id: string;
    title: string;
    sourceName: string;
    publishedAt: string;
    category: 'Counselling' | 'Country' | 'Global' | 'Colleges & Practice' | string;
    articleUrl: string;
    thumbnailUrl?: string;
    summary?: string;
  }

  const [isMedicalNewsOn, setIsMedicalNewsOn] = useState<boolean>(() => {
    try {
      return localStorage.getItem('achiev_medical_news_enabled') === 'true';
    } catch {
      return false;
    }
  });
  const [medicalNewsCategory, setMedicalNewsCategory] = useState<string>('All');
  const [medicalNewsItems, setMedicalNewsItems] = useState<DashboardMedicalNewsItem[]>([]);
  const [isMedicalNewsLoading, setIsMedicalNewsLoading] = useState<boolean>(false);
  const [medicalNewsError, setMedicalNewsError] = useState<string | null>(null);

  const fetchMedicalNews = React.useCallback(async (cat: string) => {
    setIsMedicalNewsLoading(true);
    setMedicalNewsError(null);
    try {
      const res = await fetch(`/api/medical-news?country=IN&category=${encodeURIComponent(cat)}`);
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const data = await res.json();
      if (Array.isArray(data.items)) {
        setMedicalNewsItems(data.items);
      } else {
        setMedicalNewsItems([]);
      }
    } catch (err) {
      console.warn('Medical news fetch error:', err);
      setMedicalNewsError('Unable to refresh medical news. Check internet connection.');
    } finally {
      setIsMedicalNewsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isMedicalNewsOn) {
      fetchMedicalNews(medicalNewsCategory);
    }
  }, [isMedicalNewsOn, medicalNewsCategory, fetchMedicalNews]);

  const toggleMedicalNews = () => {
    const next = !isMedicalNewsOn;
    setIsMedicalNewsOn(next);
    try {
      localStorage.setItem('achiev_medical_news_enabled', String(next));
    } catch {}
  };

  const openPayloadInReader = (payload: {
    id?: string;
    title: string;
    subject?: string;
    author?: string;
    edition?: string;
    coverColor?: string;
    pdfFileUrl?: string;
    driveFileId?: string;
    pages?: Array<{ pageNumber: number; title: string; keyTopic?: string; summaryPearl?: string; contentHtml: string }>;
    contentHtml?: string;
  }) => {
    try {
      localStorage.setItem('medden_pending_read_book_v1', JSON.stringify(payload));
      window.dispatchEvent(new Event('medden_open_book_in_reader'));
    } catch {}
    onNavigate?.('read');
  };

  const handleOpenFavouriteInRead = (fav: CockpitFavouriteItem) => {
    if (fav.type === 'folder' || fav.kind === 'folder' || Array.isArray(fav.children)) {
      setFavFolderStack((prev) => [...prev, fav]);
      return;
    }

    if (
      fav.sourceId === ACHIEV_GUIDE_DOC_ID ||
      fav.title.includes('Achiev Features & Subscription Guide')
    ) {
      setWebViewFavDoc({
        id: fav.sourceId || fav.id,
        title: fav.title,
        fileName: 'Achiev Features & Subscription Guide.pdf',
        ext: 'pdf',
        mimeType: 'text/html',
        subject: fav.subject || 'App Guide & Plans',
        badge: 'PDF ★',
        dataUrl: buildAchievGuideDataUrl(),
        pages: ACHIEV_FEATURES_GUIDE_PAGES.map((p) => ({
          pageNumber: p.pageNumber,
          title: p.heading,
          keyTopic: p.subtitle,
          summaryPearl: p.highlight,
          contentHtml: p.sections.map((s) => `<h4>${s.title}</h4><p>${s.body}</p>`).join(''),
        })),
      });
      return;
    }

    if (fav.type === 'book' || fav.kind === 'pdf') {
      const matchedBook = books.find((b) => b.id === fav.sourceId || b.title === fav.title);
      if (matchedBook) {
        setWebViewFavDoc({
          id: matchedBook.id,
          title: matchedBook.title,
          fileName: `${matchedBook.title}.pdf`,
          ext: 'pdf',
          mimeType: matchedBook.mimeType || 'application/pdf',
          subject: matchedBook.subject,
          badge: fav.badge,
          pdfFileUrl: matchedBook.pdfFileUrl,
          pages: matchedBook.pages,
        });
        return;
      }
      setWebViewFavDoc({
        id: fav.sourceId || fav.id,
        title: fav.title,
        fileName: `${fav.title}.pdf`,
        ext: 'pdf',
        subject: fav.subject,
        badge: fav.badge,
        dataUrl: fav.pdfFileUrl,
        pdfFileUrl: fav.pdfFileUrl,
        contentHtml: fav.contentHtml,
      });
      return;
    }

    if (fav.type === 'note') {
      const matchedNote = notebooks.find((n) => n.id === fav.sourceId || n.title === fav.title);
      if (matchedNote) {
        const notePages = (matchedNote.pages || []).map((p: any, idx: number) => ({
          pageNumber: idx + 1,
          title: idx === 0 ? matchedNote.title : `${matchedNote.title} · Page ${idx + 1}`,
          keyTopic: matchedNote.subject || 'Personal Note',
          summaryPearl: '',
          contentHtml: p.content || p.html || `<p>${String(matchedNote.title)}</p>`,
        }));
        openPayloadInReader({
          id: matchedNote.id,
          title: matchedNote.title,
          subject: matchedNote.subject,
          author: 'My Notebook',
          edition: `${notePages.length} ${notePages.length === 1 ? 'Page' : 'Pages'}`,
          coverColor: matchedNote.coverColor,
          pages: notePages,
        });
        return;
      }
    }
    openPayloadInReader({
      id: fav.sourceId || fav.id,
      title: fav.title,
      subject: fav.subject || currentSubject,
      author: 'Favourites',
      edition: fav.badge || 'Saved Item',
      coverColor: fav.coverColor || '#7c4521',
      pdfFileUrl: fav.pdfFileUrl,
      driveFileId: fav.driveFileId,
      contentHtml: fav.contentHtml,
    });
  };





  // Search input state
  const [searchQuery, setSearchQuery] = useState('');

  // Trackers State (Seeded with 5 zeroed starter trackers of all 5 types)
  const [trackers, setTrackers] = useState<TrackerItem[]>(() => {
    try {
      const saved = localStorage.getItem('medden_atelier_trackers_v3');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
      localStorage.setItem('medden_atelier_trackers_v3', JSON.stringify(DEFAULT_TRACKERS));
      return DEFAULT_TRACKERS;
    } catch {}
    return DEFAULT_TRACKERS;
  });

  const saveTrackers = (updated: TrackerItem[]) => {
    setTrackers(updated);
    try {
      localStorage.setItem('medden_atelier_trackers_v3', JSON.stringify(updated));
    } catch {}
  };

  useEffect(() => {
    const handleGoalsSync = () => {
      try {
        const timerState = getFocusTimerState();
        const mcqLogs = getPracticeLogs('mcq');
        const todayKey = getLocalDateKey();
        const todayMcqs = mcqLogs[todayKey]?.completed || 0;
        const studyHours = Math.round((timerState.elapsedTodaySec / 3600) * 10) / 10;

        setTrackers((prev) =>
          prev.map((t) => {
            const nameLower = t.n.toLowerCase();
            if (nameLower.includes('study hour') || nameLower.includes('study time')) {
              return { ...t, v: Math.min(t.g, studyHours) };
            }
            if (nameLower.includes('qbank') || nameLower.includes('mcq')) {
              return { ...t, v: Math.min(t.g, todayMcqs) };
            }
            return t;
          })
        );
      } catch {}
    };
    window.addEventListener(GOALS_UPDATED_EVENT, handleGoalsSync);
    handleGoalsSync();
    return () => window.removeEventListener(GOALS_UPDATED_EVENT, handleGoalsSync);
  }, []);

  const handleLogProgress = (index: number) => {
    const updated = [...trackers];
    const t = updated[index];
    t.v = Math.round(Math.min(t.g, t.v + t.step) * 10) / 10;
    saveTrackers(updated);
  };

  const handleDeleteTracker = (index: number) => {
    const updated = trackers.filter((_, i) => i !== index);
    saveTrackers(updated);
  };

  // Auto-trigger Cockpit tour on first visit
  useAutoSectionTour('cockpit');

  // Add / Customize Tracker Modal Dialog
  const [isAddTrackerOpen, setIsAddTrackerOpen] = useState(false);
  const [editingTrackerIndex, setEditingTrackerIndex] = useState<number | null>(null);
  const [selectedPresetCat, setSelectedPresetCat] = useState<'All' | 'Academics' | 'Clinical' | 'Cognitive' | 'Wellness'>('All');
  const [aiPrompt, setAiPrompt] = useState('');
  const [newTrName, setNewTrName] = useState('');
  const [newTrVal, setNewTrVal] = useState('0');
  const [newTrGoal, setNewTrGoal] = useState('10');
  const [newTrUnit, setNewTrUnit] = useState('pages');
  const [newTrType, setNewTrType] = useState<'arch' | 'ring' | 'bars' | 'dots' | 'line'>('arch');
  const [newTrXAxis, setNewTrXAxis] = useState('Days');
  const [newTrYAxis, setNewTrYAxis] = useState('Score');

  const handleOpenNewTrackerModal = () => {
    setEditingTrackerIndex(null);
    setNewTrName('');
    setNewTrVal('0');
    setNewTrGoal('10');
    setNewTrUnit('pages');
    setNewTrType('arch');
    setNewTrXAxis('Days');
    setNewTrYAxis('Score');
    setIsAddTrackerOpen(true);
  };

  const handleOpenEditTracker = (index: number) => {
    const tr = trackers[index];
    if (!tr) return;
    setEditingTrackerIndex(index);
    setNewTrName(tr.n);
    setNewTrVal(String(tr.v));
    setNewTrGoal(String(tr.g));
    setNewTrUnit(tr.u);
    setNewTrType(tr.type);
    setNewTrXAxis(tr.xAxisLabel || 'Days');
    setNewTrYAxis(tr.yAxisLabel || 'Score');
    setIsAddTrackerOpen(true);
  };

  const handleSelectPreset = (p: TrackerPreset) => {
    setNewTrName(p.name);
    setNewTrGoal(String(p.goal));
    setNewTrVal(String(p.val));
    setNewTrUnit(p.unit);
    setNewTrType(p.type);
  };

  const handleGenerateWithAI = () => {
    if (!aiPrompt.trim()) return;
    const txt = aiPrompt.toLowerCase();
    const numMatch = txt.match(/(\d+(\.\d+)?)/);
    const detectedGoal = numMatch ? parseFloat(numMatch[1]) : 10;
    
    let name = aiPrompt.trim();
    let unit = 'units';
    let type: 'arch' | 'ring' | 'bars' | 'dots' | 'line' = 'ring';
    
    if (txt.includes('line') || txt.includes('graph') || txt.includes('trend') || txt.includes('score')) {
      name = 'Performance Trend';
      unit = 'pts';
      type = 'line';
    } else if (txt.includes('mcq') || txt.includes('question') || txt.includes('qbank')) {
      name = 'MCQ Practice';
      unit = 'mcqs';
      type = 'bars';
    } else if (txt.includes('ward') || txt.includes('round') || txt.includes('hospital') || txt.includes('opd')) {
      name = 'Ward Rounds';
      unit = 'rounds';
      type = 'arch';
    } else if (txt.includes('water') || txt.includes('pani') || txt.includes('liter') || txt.includes('hydrate')) {
      name = 'Water Intake';
      unit = 'L';
      type = 'ring';
    } else if (txt.includes('hour') || txt.includes('ghante') || txt.includes('hr') || txt.includes('study')) {
      name = 'Study Time';
      unit = 'hrs';
      type = 'arch';
    } else if (txt.includes('page') || txt.includes('kitab') || txt.includes('book') || txt.includes('chapter')) {
      name = 'Pages Read';
      unit = 'pages';
      type = 'bars';
    } else if (txt.includes('mnemonic')) {
      name = 'Mnemonics';
      unit = 'mnemonics';
      type = 'dots';
    } else {
      name = aiPrompt.replace(/track karna hai|tracker|track|daily|banao|chahiye/gi, '').trim() || 'Custom Goal';
    }
    
    setNewTrName(name);
    setNewTrGoal(String(detectedGoal));
    setNewTrVal('0');
    setNewTrUnit(unit);
    setNewTrType(type);
    setAiPrompt('');
  };

  const handleCreateTracker = (e: React.FormEvent) => {
    e.preventDefault();
    const g = Math.max(1, parseFloat(newTrGoal) || 10);
    const v = Math.min(g, Math.max(0, parseFloat(newTrVal) || 0));
    const step = g >= 50 ? 5 : g < 10 ? 0.5 : 1;

    if (editingTrackerIndex !== null && trackers[editingTrackerIndex]) {
      const existing = trackers[editingTrackerIndex]!;
      const updatedItem: TrackerItem = {
        ...existing,
        n: newTrName.trim() || existing.n,
        type: newTrType,
        v,
        g,
        u: newTrUnit.trim() || 'units',
        step,
        xAxisLabel: newTrType === 'line' ? (newTrXAxis.trim() || 'X-Axis') : existing.xAxisLabel,
        yAxisLabel: newTrType === 'line' ? (newTrYAxis.trim() || 'Y-Axis') : existing.yAxisLabel,
      };
      const next = [...trackers];
      next[editingTrackerIndex] = updatedItem;
      saveTrackers(next);
    } else {
      const newTr: TrackerItem = {
        id: `tr-${Date.now()}`,
        n: newTrName.trim() || 'Untitled Tracker',
        type: newTrType,
        v,
        g,
        u: newTrUnit.trim() || 'units',
        step,
        ...(newTrType === 'line'
          ? {
              xAxisLabel: newTrXAxis.trim() || 'X-Axis',
              yAxisLabel: newTrYAxis.trim() || 'Y-Axis',
            }
          : {}),
      };
      saveTrackers([...trackers, newTr]);
    }

    setIsAddTrackerOpen(false);
    setEditingTrackerIndex(null);
    setNewTrName('');
    setNewTrVal('0');
    setNewTrGoal('10');
    setNewTrUnit('pages');
    setNewTrType('arch');
  };

  // Days row in Calendar (real current week Mon–Sun)
  const [selectedDay, setSelectedDay] = useState(() => (new Date().getDay() + 6) % 7);
  const daysList = React.useMemo(() => {
    const today = new Date();
    const dayIdxFromMon = (today.getDay() + 6) % 7;
    const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - dayIdxFromMon);
    const shortNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const fullNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const dayNumStr = String(d.getDate()).padStart(2, '0');
      return {
        name: shortNames[i],
        dayName: fullNames[i],
        num: d.getDate(),
        isoDate: `${y}-${m}-${dayNumStr}`,
      };
    });
  }, []);
  const selectedDayObj = daysList[selectedDay] || daysList[0];
  const currentMonthLabel = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const dayEvents = React.useMemo(() => {
    if (!selectedDayObj) return [];
    return rosterEvents.filter(
      (ev) =>
        ev.date === selectedDayObj.isoDate ||
        ev.dayOfWeek?.toLowerCase() === selectedDayObj.dayName.toLowerCase()
    );
  }, [rosterEvents, selectedDayObj]);

  // Tasks State (Sticky note: Pending, Due, Completed)
  interface AtelierTask {
    id: string;
    t: string;
    done: boolean;
    due?: boolean;
  }

  const DEFAULT_STICKY_TASKS: AtelierTask[] = [
    { id: 'task-sample-pending-1', t: 'Review Pharmacology Cholinergics & Muscarinic Agonists note', done: false, due: false },
    { id: 'task-sample-due-1', t: 'Complete Lecture schedule practice worksheet (Due Today)', done: false, due: true },
    { id: 'task-sample-done-1', t: 'Set up Ach1ev workspace folders & Shelf guide', done: true, due: false },
  ];

  const [stickyTasks, setStickyTasks] = useState<AtelierTask[]>(() => {
    try {
      const saved = localStorage.getItem('medden_atelier_tasks');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter((t: any) => {
            const isSeed =
              (t?.id === 't1' && t?.t === 'Review Osteoporosis: Bisphosphonate & Denosumab') ||
              (t?.id === 't2' && t?.t === 'Complete CAL Practical Report: Rabbit Eye Autonomic') ||
              (t?.id === 't3' && t?.t === 'Annotate Goodman & Gilman Chapter 48') ||
              (t?.id === 't4' && t?.t === 'Take 20-20-20 screen rest after reading');
            return !isSeed;
          });
          if (cleaned.length > 0 || localStorage.getItem('achiev_cockpit_v2_seeded') === '1') {
            return cleaned;
          }
        }
      }
      localStorage.setItem('medden_atelier_tasks', JSON.stringify(DEFAULT_STICKY_TASKS));
      return DEFAULT_STICKY_TASKS;
    } catch {}
    return DEFAULT_STICKY_TASKS;
  });

  const saveStickyTasks = (tasks: AtelierTask[]) => {
    setStickyTasks(tasks);
    try {
      localStorage.setItem('medden_atelier_tasks', JSON.stringify(tasks));
    } catch {}
  };

  const [taskFilter, setTaskFilter] = useState<'all' | 'pending' | 'done'>('all');
  const [newTaskInput, setNewTaskInput] = useState('');

  const handleToggleTaskDone = (id: string) => {
    const updated = stickyTasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    saveStickyTasks(updated);
  };

  const handleDeleteTask = (id: string) => {
    saveStickyTasks(stickyTasks.filter((t) => t.id !== id));
  };

  const handleAddNewTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskInput.trim()) return;
    const newTask: AtelierTask = {
      id: `task-${Date.now()}`,
      t: newTaskInput.trim(),
      done: false,
      due: false,
    };
    saveStickyTasks([...stickyTasks, newTask]);
    setNewTaskInput('');
  };

  const filteredTasks = stickyTasks.filter((t) => {
    if (taskFilter === 'pending') return !t.done;
    if (taskFilter === 'done') return t.done;
    return true;
  });

  const completedCount = stickyTasks.filter((t) => t.done).length;

  // Reminders State (seeded with 2 helpful study reminders once)
  interface AtelierReminder {
    id: string;
    time: string;
    ampm: string;
    category: string;
    title: string;
    active: boolean;
  }

  const DEFAULT_REMINDERS: AtelierReminder[] = [
    { id: 'rem-sample-1', time: '08:00', ampm: 'AM', category: 'Study Plan', title: 'Review Lecture schedule & daily QBank targets', active: true },
    { id: 'rem-sample-2', time: '04:30', ampm: 'PM', category: 'Eye Rest', title: '20-20-20 Eye Break & 15-min Leisure reset', active: true },
  ];

  const [reminders, setReminders] = useState<AtelierReminder[]>(() => {
    try {
      const saved = localStorage.getItem('medden_atelier_reminders');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter((r: any) => {
            const isSeed =
              (r?.id === 'r1' && r?.title === 'Pediatric Ward Rounds & Case Presentation') ||
              (r?.id === 'r2' && r?.title === 'Check Vancomycin Trough & Serum Creatinine') ||
              (r?.id === 'r3' && r?.title === 'USMLE QBank Block — 40 Renal / Cardio');
            return !isSeed;
          });
          if (cleaned.length > 0 || localStorage.getItem('achiev_cockpit_v2_seeded') === '1') {
            localStorage.setItem('achiev_cockpit_v2_seeded', '1');
            return cleaned;
          }
        }
      }
      localStorage.setItem('medden_atelier_reminders', JSON.stringify(DEFAULT_REMINDERS));
      localStorage.setItem('achiev_cockpit_v2_seeded', '1');
      return DEFAULT_REMINDERS;
    } catch {}
    return DEFAULT_REMINDERS;
  });

  const saveReminders = (updated: AtelierReminder[]) => {
    setReminders(updated);
    try {
      localStorage.setItem('medden_atelier_reminders', JSON.stringify(updated));
    } catch {}
  };

  const [isAddingReminder, setIsAddingReminder] = useState(false);
  const [newRemTitle, setNewRemTitle] = useState('');
  const [newRemTime, setNewRemTime] = useState('09:00');
  const [newRemAmpm, setNewRemAmpm] = useState<'AM' | 'PM'>('AM');
  const [newRemCat, setNewRemCat] = useState('Reminder');

  const handleCreateReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRemTitle.trim()) return;
    const newRem: AtelierReminder = {
      id: `rem-${Date.now()}`,
      time: newRemTime.trim() || '09:00',
      ampm: newRemAmpm,
      category: newRemCat.trim() || 'Reminder',
      title: newRemTitle.trim(),
      active: true,
    };
    saveReminders([...reminders, newRem]);
    setNewRemTitle('');
    setIsAddingReminder(false);
  };

  const handleDeleteReminder = (id: string) => {
    saveReminders(reminders.filter((r) => r.id !== id));
  };

  const toggleReminderActive = (id: string) => {
    saveReminders(
      reminders.map((r) => (r.id === id ? { ...r, active: !r.active } : r))
    );
  };

  // Helper: Render tracker visual instrument
  const renderVisual = (t: TrackerItem, pct: number) => {
    if (t.type === 'arch') {
      return (
        <div className="atelier-v-arch">
          <svg viewBox="0 0 200 104">
            <path
              d="M14 100 A86 86 0 0 1 186 100"
              fill="none"
              stroke="var(--at-line)"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <path
              d="M14 100 A86 86 0 0 1 186 100"
              fill="none"
              stroke="var(--acc)"
              strokeWidth="7"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={`${pct} 100`}
            />
            <text
              x="100"
              y="92"
              textAnchor="middle"
              fontFamily="Geist Mono, monospace"
              fontSize="15"
              fill="currentColor"
            >
              {Math.round(pct)}%
            </text>
          </svg>
        </div>
      );
    }

    if (t.type === 'ring') {
      return (
        <div className="atelier-v-ring">
          <svg viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="var(--at-line)"
              strokeWidth="6"
            />
            <circle
              cx="50"
              cy="50"
              r="42"
              fill="none"
              stroke="var(--acc)"
              strokeWidth="6"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={`${pct} 100`}
            />
            <circle
              cx="50"
              cy="50"
              r="32"
              fill="none"
              stroke="var(--at-line)"
              strokeWidth="1"
              strokeDasharray="1 3"
            />
          </svg>
          <b>{Math.round(pct)}%</b>
        </div>
      );
    }

    if (t.type === 'bars') {
      const onBars = Math.round((pct / 100) * 14);
      return (
        <div className="atelier-v-bars">
          {Array.from({ length: 14 }, (_, k) => (
            <i
              key={k}
              className={k < onBars ? 'on' : ''}
              style={{
                height: `${30 + k * 5}%`,
                background: k < onBars ? 'var(--acc)' : undefined,
              }}
            />
          ))}
        </div>
      );
    }

    if (t.type === 'line') {
      const xLabel = t.xAxisLabel || 'Days';
      const yLabel = t.yAxisLabel || 'Score';
      const norm = Math.max(0, Math.min(1, pct / 100));
      const pts = [0.15, 0.35, 0.5, 0.72, 0.88, 1].map((factor, idx) => {
        const x = 28 + idx * 30;
        const y = 76 - Math.round(norm * factor * 58);
        return { x, y };
      });
      const polyPoints = pts.map((p) => `${p.x},${p.y}`).join(' ');
      const areaPoints = `28,76 ${polyPoints} 178,76`;

      return (
        <div className="w-full h-full flex items-center justify-center">
          <svg viewBox="0 0 200 100" className="w-full h-24 overflow-visible">
            {/* Y-Axis & X-Axis lines */}
            <line x1="26" y1="12" x2="26" y2="76" stroke="var(--at-line)" strokeWidth="1.5" />
            <line x1="26" y1="76" x2="184" y2="76" stroke="var(--at-line)" strokeWidth="1.5" />
            {/* Horizontal grid guidelines */}
            <line x1="26" y1="44" x2="184" y2="44" stroke="var(--at-line)" strokeWidth="1" strokeDasharray="2 3" />
            <line x1="26" y1="16" x2="184" y2="16" stroke="var(--at-line)" strokeWidth="1" strokeDasharray="2 3" />

            {/* Shaded area under curve when value > 0 */}
            {norm > 0 && (
              <polygon points={areaPoints} fill="var(--acc)" fillOpacity="0.16" />
            )}

            {/* Line graph path */}
            <polyline
              fill="none"
              stroke="var(--acc)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={polyPoints}
            />

            {/* Data nodes */}
            {pts.map((p, idx) => (
              <circle
                key={idx}
                cx={p.x}
                cy={p.y}
                r="3"
                fill={norm > 0 ? 'var(--acc)' : 'var(--at-bg)'}
                stroke="var(--acc)"
                strokeWidth="1.8"
              />
            ))}

            {/* Y-Axis label */}
            <text
              x="12"
              y="45"
              textAnchor="middle"
              fontSize="8.5"
              fontFamily="Geist Mono, monospace"
              fill="var(--at-muted)"
              transform="rotate(-90 12 45)"
            >
              {yLabel}
            </text>

            {/* X-Axis label */}
            <text
              x="105"
              y="93"
              textAnchor="middle"
              fontSize="8.5"
              fontFamily="Geist Mono, monospace"
              fill="var(--at-muted)"
            >
              {xLabel}
            </text>
          </svg>
        </div>
      );
    }

    // Dots style
    const totalDots = Math.min(Math.ceil(t.g), 28);
    const onDots = Math.min(Math.floor(t.v), totalDots);
    return (
      <div className="atelier-v-dots">
        {Array.from({ length: totalDots }, (_, k) => (
          <i
            key={k}
            className={k < onDots ? 'on' : ''}
            style={{
              background: k < onDots ? 'var(--acc)' : undefined,
              borderColor: k < onDots ? 'var(--acc)' : undefined,
            }}
          />
        ))}
      </div>
    );
  };

  return (
    <div
      className="atelier-root"
      data-atelier-theme={activeDesign}
      style={{ ['--at-sec-heading-color' as string]: sidebarFontColor }}
    >
      <main className="atelier-main">
        {/* Top Search Bar (Eye rest timer & theme mode live in the top utility ribbon) */}
        <header className="atelier-top flex items-center justify-between gap-2">
          <label className="atelier-search flex-1">
            <Search className="w-3.5 h-3.5" style={{ color: 'var(--at-muted)' }} />
            <input
              placeholder="Search notes, slabs…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </label>
          <TourTriggerButton sectionId="cockpit" />
        </header>

        {/* Section: Trackers */}
        <div className="atelier-sec" style={{ marginTop: '4px' }}>
          {renderEditableHeading('trackers')}
          <span className="atelier-chip">{trackers.length} trackers</span>
          <span className="atelier-rule" />
          <button
            type="button"
            className="atelier-btn"
            style={{ padding: '6px 14px', fontSize: '12px' }}
            onClick={handleOpenNewTrackerModal}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>

        {/* Trackers Grid */}
        <div className="atelier-trackers" data-tour="cockpit-trackers">
          {trackers.map((t, i) => {
            const pct = Math.min(100, (t.v / t.g) * 100);
            const palette = ACCENTS_BY_THEME[activeDesign] || ACCENTS_BY_THEME['1'];
            const acc = palette[i % palette.length];

            return (
              <article
                key={t.id || i}
                onClick={() => handleOpenEditTracker(i)}
                title="Click to customize tracker"
                className="atelier-card atelier-tracker cursor-pointer"
                style={{ ['--acc' as string]: acc }}
                aria-label={`${t.n}: ${t.v} of ${t.g} ${t.u}`}
              >
                <div className="atelier-tr-h">
                  <p className="atelier-eyebrow">{t.n}</p>
                  <button
                    type="button"
                    className="atelier-tr-del"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteTracker(i);
                    }}
                    aria-label={`Remove ${t.n} tracker`}
                    title="Remove tracker"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="atelier-tr-vis" aria-hidden="true">
                  {renderVisual(t, pct)}
                </div>

                <div className="atelier-tr-f">
                  <div>
                    <p className="atelier-tr-val">
                      {t.v}
                      <small>
                        {' '}
                        / {t.g} {t.u}
                      </small>
                    </p>
                    <p className="atelier-tr-sub">{Math.round(pct)}% of goal</p>
                  </div>
                  <button
                    type="button"
                    className="atelier-log"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLogProgress(i);
                    }}
                    aria-label={`Log progress for ${t.n}`}
                    title={`Log +${t.step} ${t.u}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Section: Today */}
        <div className="atelier-sec">
          {renderEditableHeading('today')}
          <span className="atelier-rule" />
          {(todayPanels.closed.cal || todayPanels.closed.tasks || todayPanels.closed.reminders) && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {todayPanels.closed.cal && (
                <button
                  type="button"
                  onClick={() => reopenPanel('cal')}
                  className="atelier-chip cursor-pointer hover:brightness-105"
                  title={`Restore ${currentMonthLabel}`}
                >
                  + {currentMonthLabel.split(' ')[0]}
                </button>
              )}
              {todayPanels.closed.tasks && (
                <button
                  type="button"
                  onClick={() => reopenPanel('tasks')}
                  className="atelier-chip brass cursor-pointer hover:brightness-105"
                  title="Restore Tasks"
                >
                  + Tasks
                </button>
              )}
              {todayPanels.closed.reminders && (
                <button
                  type="button"
                  onClick={() => reopenPanel('reminders')}
                  className="atelier-chip cursor-pointer hover:brightness-105"
                  title="Restore Reminders"
                >
                  + Reminders
                </button>
              )}
            </div>
          )}
        </div>

        {/* Trio Columns */}
        <div className="atelier-trio">
          {/* Card 1: Academic Calendar */}
          {!todayPanels.closed.cal && (
            <section
              className={`atelier-card atelier-panel ${todayPanels.minimized.cal ? 'is-minimized' : ''}`}
              aria-labelledby="cal-h"
              style={todayPanels.minimized.cal ? undefined : { height: `${calHeight}px`, overflowY: 'auto' }}
            >
              <div className="atelier-panel-h">
                <div>
                  <h3 id="cal-h">{currentMonthLabel}</h3>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={onOpenRosterModal}
                    className="atelier-chip"
                    title="Open full calendar"
                  >
                    {dayEvents.length} {dayEvents.length === 1 ? 'session' : 'sessions'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleMinimizePanel('cal')}
                    className="raw-icon-btn atelier-panel-ctrl"
                    aria-label={todayPanels.minimized.cal ? `Expand ${currentMonthLabel}` : `Minimise ${currentMonthLabel}`}
                    title={todayPanels.minimized.cal ? 'Expand' : 'Minimise'}
                  >
                    {todayPanels.minimized.cal ? <ChevronRight className="w-3.5 h-3.5" /> : <Minus className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => closePanel('cal')}
                    className="raw-icon-btn atelier-panel-ctrl close"
                    aria-label={`Close ${currentMonthLabel}`}
                    title="Close"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {!todayPanels.minimized.cal && (
                <>
                  <div className="atelier-days">
                    {daysList.map((d, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className="atelier-day"
                        aria-pressed={selectedDay === idx}
                        onClick={() => setSelectedDay(idx)}
                      >
                        {d.name}
                        <b>{d.num}</b>
                      </button>
                    ))}
                  </div>

                  <div className="atelier-timeline">
                    {dayEvents.length === 0 ? (
                      <div className="py-3 text-center space-y-1.5">
                        <p className="text-xs opacity-70" style={{ color: 'var(--at-muted)' }}>
                          No sessions scheduled
                        </p>
                        {onOpenRosterModal && (
                          <button
                            type="button"
                            onClick={onOpenRosterModal}
                            className="atelier-chip cursor-pointer"
                          >
                            Open Calendar
                          </button>
                        )}
                      </div>
                    ) : (
                      dayEvents.map((ev) => (
                        <div key={ev.id} className="atelier-ev">
                          <time>
                            {ev.startTime || 'All day'}
                            {ev.venue ? ` — ${ev.venue}` : ''}
                          </time>
                          <p className="t">
                            {ev.title}{' '}
                            {ev.type && (
                              <span className="atelier-chip">
                                {ev.type}
                              </span>
                            )}
                          </p>
                          {(ev.instructor || ev.notes) && (
                            <p className="m">{[ev.instructor, ev.notes].filter(Boolean).join(' · ')}</p>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  {/* Drag Resize Handle */}
                  <div className="panel-resize-joystick-widget">
                    <div
                      className="panel-resize-joystick"
                      onMouseDown={(e) => startResize(e, 'cal')}
                      title="Drag up/down to resize"
                    >
                      <MoveVertical className="w-3 h-3" />
                    </div>
                  </div>
                </>
              )}
            </section>
          )}

          {/* Card 2: 3D Yellow Sticky Note Tasks (Actual Paper Edges) */}
          {!todayPanels.closed.tasks && (
            <section
              data-tour="cockpit-tasks-reminders"
              className={`atelier-sticky atelier-panel ${todayPanels.minimized.tasks ? 'is-minimized' : ''}`}
              aria-labelledby="task-h"
              style={todayPanels.minimized.tasks ? undefined : { height: `${noteHeight}px`, overflow: 'visible' }}
            >
              <div className="atelier-panel-h">
                <div>
                  <h3 id="task-h">Tasks</h3>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="atelier-chip brass" id="task-count">
                    {completedCount} / {stickyTasks.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleMinimizePanel('tasks')}
                    className="raw-icon-btn atelier-panel-ctrl"
                    aria-label={todayPanels.minimized.tasks ? 'Expand Tasks' : 'Minimise Tasks'}
                    title={todayPanels.minimized.tasks ? 'Expand' : 'Minimise'}
                  >
                    {todayPanels.minimized.tasks ? <ChevronRight className="w-3.5 h-3.5" /> : <Minus className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => closePanel('tasks')}
                    className="raw-icon-btn atelier-panel-ctrl close"
                    aria-label="Close Tasks"
                    title="Close"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {!todayPanels.minimized.tasks && (
                <>
                  <div className="atelier-seg" role="group" aria-label="Filter tasks">
                    <button
                      type="button"
                      aria-pressed={taskFilter === 'all'}
                      onClick={() => setTaskFilter('all')}
                    >
                      All
                    </button>
                    <button
                      type="button"
                      aria-pressed={taskFilter === 'pending'}
                      onClick={() => setTaskFilter('pending')}
                    >
                      Pending
                    </button>
                    <button
                      type="button"
                      aria-pressed={taskFilter === 'done'}
                      onClick={() => setTaskFilter('done')}
                    >
                      Completed
                    </button>
                  </div>

                  <ul className="atelier-tasks">
                    {filteredTasks.length === 0 ? (
                      <li
                        className="atelier-task"
                        style={{ color: 'color-mix(in srgb, var(--note-ink) 65%, transparent)', fontFamily: 'Caveat, cursive', fontSize: '15.5px', lineHeight: '28px', fontStyle: 'normal' }}
                      >
                        Nothing here.
                      </li>
                    ) : (
                      filteredTasks.map((t) => (
                        <li key={t.id} className={`atelier-task ${t.done ? 'done' : ''} group flex items-start justify-between gap-2`}>
                          <div className="flex items-start gap-2 min-w-0 flex-1">
                            <input
                              type="checkbox"
                              id={`chk-${t.id}`}
                              checked={t.done}
                              onChange={() => handleToggleTaskDone(t.id)}
                            />
                            <label htmlFor={`chk-${t.id}`}>{t.t}</label>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteTask(t.id)}
                            className="opacity-50 hover:opacity-100 p-0.5 cursor-pointer shrink-0"
                            aria-label={`Delete task ${t.t}`}
                            title="Delete task"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </li>
                      ))
                    )}
                  </ul>

                  <form className="atelier-add" onSubmit={handleAddNewTask}>
                    <input
                      id="new-task"
                      aria-label="New task"
                      autoComplete="off"
                      value={newTaskInput}
                      onChange={(e) => setNewTaskInput(e.target.value)}
                    />
                    <button type="submit" aria-label="Add task">
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Task</span>
                    </button>
                  </form>

                  {/* Drag Resize Handle */}
                  <div className="panel-resize-joystick-widget" style={{ right: '14px' }}>
                    <div
                      className="panel-resize-joystick"
                      onMouseDown={(e) => startResize(e, 'note')}
                      title="Drag up/down to resize"
                    >
                      <MoveVertical className="w-3 h-3" />
                    </div>
                  </div>
                </>
              )}
            </section>
          )}

          {/* Card 3: Reminders */}
          {!todayPanels.closed.reminders && (
            <section
              className={`atelier-card atelier-panel ${todayPanels.minimized.reminders ? 'is-minimized' : ''}`}
              aria-labelledby="rem-h"
              style={todayPanels.minimized.reminders ? undefined : { height: `${remHeight}px`, overflowY: 'auto' }}
            >
              <div className="atelier-panel-h">
                <div>
                  <h3 id="rem-h">Reminders</h3>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {!todayPanels.minimized.reminders && (
                    <button
                      type="button"
                      className="atelier-chip"
                      style={{ cursor: 'pointer' }}
                      onClick={() => setIsAddingReminder((prev) => !prev)}
                    >
                      {isAddingReminder ? 'Cancel' : '+ New'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleMinimizePanel('reminders')}
                    className="raw-icon-btn atelier-panel-ctrl"
                    aria-label={todayPanels.minimized.reminders ? 'Expand Reminders' : 'Minimise Reminders'}
                    title={todayPanels.minimized.reminders ? 'Expand' : 'Minimise'}
                  >
                    {todayPanels.minimized.reminders ? <ChevronRight className="w-3.5 h-3.5" /> : <Minus className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => closePanel('reminders')}
                    className="raw-icon-btn atelier-panel-ctrl close"
                    aria-label="Close Reminders"
                    title="Close"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {!todayPanels.minimized.reminders && (
                <>
                  {isAddingReminder && (
                    <form onSubmit={handleCreateReminder} className="mb-2.5 p-2 rounded-xl border border-stone-300/60 dark:border-[#3d291b] space-y-1.5 text-xs">
                      <input
                        type="text"
                        value={newRemTitle}
                        onChange={(e) => setNewRemTitle(e.target.value)}
                        placeholder="Reminder title..."
                        required
                        autoFocus
                        className="w-full px-2 py-1 rounded-lg bg-white/80 dark:bg-[#1a120d] border border-stone-300/60 dark:border-[#3d291b] text-xs outline-none"
                      />
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={newRemTime}
                          onChange={(e) => setNewRemTime(e.target.value)}
                          placeholder="09:00"
                          className="w-16 px-2 py-1 rounded-lg bg-white/80 dark:bg-[#1a120d] border border-stone-300/60 dark:border-[#3d291b] text-xs font-mono outline-none"
                        />
                        <select
                          value={newRemAmpm}
                          onChange={(e) => setNewRemAmpm(e.target.value as 'AM' | 'PM')}
                          className="px-1.5 py-1 rounded-lg bg-white/80 dark:bg-[#1a120d] border border-stone-300/60 dark:border-[#3d291b] text-xs outline-none"
                        >
                          <option value="AM">AM</option>
                          <option value="PM">PM</option>
                        </select>
                        <input
                          type="text"
                          value={newRemCat}
                          onChange={(e) => setNewRemCat(e.target.value)}
                          placeholder="Category"
                          className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-white/80 dark:bg-[#1a120d] border border-stone-300/60 dark:border-[#3d291b] text-xs outline-none"
                        />
                        <button
                          type="submit"
                          className="px-2.5 py-1 rounded-lg bg-[#A47C43] text-white font-semibold text-xs cursor-pointer shrink-0"
                        >
                          Add
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="atelier-rems">
                    {reminders.length === 0 ? (
                      <p className="py-3 text-center text-xs opacity-70" style={{ color: 'var(--at-muted)' }}>
                        No reminders set.
                      </p>
                    ) : (
                      reminders.map((r) => (
                        <div key={r.id} className="atelier-rem">
                          <p className="atelier-rem-time">
                            {r.time}
                            <small>{r.ampm}</small>
                          </p>
                          <div>
                            <span
                              className="atelier-eyebrow"
                              style={{ color: 'var(--at-brass)', fontWeight: 600 }}
                            >
                              {r.category}
                            </span>
                            <p className="ti">{r.title}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              className="atelier-bell"
                              aria-pressed={r.active}
                              onClick={() => toggleReminderActive(r.id)}
                              aria-label={`Toggle alarm for ${r.title}`}
                              title={r.active ? 'Alarm set' : 'Muted'}
                            >
                              <AlarmClock className={`w-3.5 h-3.5 ${r.active ? '' : 'opacity-40'}`} />
                            </button>
                            <button
                              type="button"
                              className="atelier-bell opacity-65 hover:opacity-100"
                              onClick={() => handleDeleteReminder(r.id)}
                              aria-label={`Delete reminder ${r.title}`}
                              title="Delete reminder"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Drag Resize Handle */}
                  <div className="panel-resize-joystick-widget">
                    <div
                      className="panel-resize-joystick"
                      onMouseDown={(e) => startResize(e, 'rem')}
                      title="Drag up/down to resize"
                    >
                      <MoveVertical className="w-3 h-3" />
                    </div>
                  </div>
                </>
              )}
            </section>
          )}
        </div>

        {/* Section: Favourites */}
        <div className="atelier-sec" style={{ marginTop: '18px' }}>
          {renderEditableHeading('favourites')}
          <span className="atelier-rule" />
          <button
            type="button"
            className="atelier-btn"
            style={{ padding: '6px 14px', fontSize: '12px' }}
            onClick={() => {
              const limits = getPlanLimits();
              if (
                favourites.length >= limits.maxLeisureFavourites &&
                limits.planId !== 'master-ultimate'
              ) {
                openSubscriptionUpgradeModal({
                  title: 'Favourites Limit Reached (5 Items)',
                  message:
                    'Your plan allows up to 5 pinned Favourites. Upgrade to ₹300/mo Master Ultimate for unlimited favourites.',
                  requiredPlanId: 'master-ultimate',
                });
                return;
              }
              setEditingFavId(null);
              setFavTitleInput('');
              setFavSubjectInput(String(currentSubject));
              setFavBadgeInput('Favourite');
              setIsFavModalOpen(true);
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </div>

        {/* Inline Favourites Folder Top Ribbon (Left Back Arrow + Current Folder Title) */}
        {favFolderStack.length > 0 && (
          <div
            className="mb-3 px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3"
            style={{
              background: 'var(--at-paper)',
              borderColor: 'var(--at-line)',
              color: 'var(--at-ink)',
            }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setFavFolderStack((prev) => prev.slice(0, -1))}
                className="p-1.5 rounded-lg border hover:brightness-95 transition-all cursor-pointer shrink-0 flex items-center gap-1"
                style={{
                  borderColor: 'var(--at-line)',
                  background: 'var(--at-brass-soft)',
                  color: 'var(--at-ink)',
                }}
                aria-label="Back to previous favourites folder"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <Folder className="w-4 h-4 shrink-0" style={{ color: 'var(--at-brass)' }} />
              <span className="font-serif font-bold text-sm truncate">
                {favFolderStack[favFolderStack.length - 1].title}
              </span>
              <span className="text-[10px] font-mono opacity-65 shrink-0">
                {favFolderStack.map((f) => f.title).join(' / ')}
              </span>
            </div>
          </div>
        )}

        {(() => {
          const displayedFavs =
            favFolderStack.length > 0
              ? favFolderStack[favFolderStack.length - 1].children || []
              : favourites;

          if (displayedFavs.length === 0) {
            return (
              <div
                className="p-4 rounded-xl border text-xs text-center opacity-75"
                style={{
                  background: 'var(--at-paper)',
                  borderColor: 'var(--at-line)',
                  color: 'var(--at-muted)',
                }}
              >
                This favourites folder is empty.
              </div>
            );
          }

          return (
            <div className="atelier-fav-bar">
              {displayedFavs.map((fav) => {
                const isFolder =
                  fav.type === 'folder' || fav.kind === 'folder' || Array.isArray(fav.children);
                const isStarredPdf = !isFolder && (fav.isStarred || fav.kind === 'pdf' || fav.type === 'book');

                return (
                  <div
                    key={fav.id}
                    onClick={() => handleOpenFavouriteInRead(fav)}
                    className="atelier-fav-card p-3.5 rounded-xl border shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group relative overflow-hidden"
                    style={{
                      background: 'var(--at-paper)',
                      borderColor: 'var(--at-line)',
                      color: 'var(--at-ink)',
                      backdropFilter: 'blur(10px)',
                    }}
                  >
                    <div>
                      {/* Thumbnail / Preview Banner */}
                      <div
                        className="relative h-20 rounded-lg mb-2.5 px-3 py-2 flex items-center gap-2.5 border overflow-hidden"
                        style={{
                          background: isFolder
                            ? 'linear-gradient(135deg, rgba(164,124,67,0.18), rgba(124,69,33,0.12))'
                            : 'linear-gradient(135deg, rgba(124,69,33,0.22), rgba(74,37,17,0.12))',
                          borderColor: 'var(--at-line)',
                        }}
                      >
                        <div
                          className="w-9 h-11 rounded-md shadow-xs flex items-center justify-center text-white shrink-0"
                          style={{ backgroundColor: fav.coverColor || '#7c4521' }}
                        >
                          {isFolder ? (
                            <Folder className="w-5 h-5" />
                          ) : (
                            <FileText className="w-5 h-5" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <span
                            className="px-1.5 py-0.5 rounded text-[9.5px] font-mono font-bold inline-block"
                            style={{ background: 'var(--at-brass-soft)', color: 'var(--at-brass)' }}
                          >
                            {fav.badge || (isFolder ? 'Folder' : 'PDF')}
                          </span>
                          <p className="text-[10px] font-mono mt-1 truncate opacity-75">
                            {isFolder
                              ? `${fav.children?.length || 0} item(s) · Open inside`
                              : 'Web View Document'}
                          </p>
                        </div>

                        {/* Bottom-right corner Star badge on PDF thumbnail */}
                        {isStarredPdf && (
                          <div
                            className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-full bg-amber-500 text-white shadow flex items-center justify-center"
                            title="Starred Favourite"
                          >
                            <Star className="w-3.5 h-3.5 fill-white" />
                          </div>
                        )}
                      </div>

                      <div className="flex items-start justify-between gap-1.5">
                        <h4
                          className="text-[13px] font-bold line-clamp-2 leading-snug"
                          style={{ color: 'var(--at-ink)' }}
                        >
                          {fav.title}
                        </h4>
                        {favFolderStack.length === 0 && (
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              title="Edit favourite"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingFavId(fav.id);
                                setFavTitleInput(fav.title);
                                setFavSubjectInput(fav.subject);
                                setFavBadgeInput(fav.badge);
                                setIsFavModalOpen(true);
                              }}
                              className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                              style={{ color: 'var(--at-muted)' }}
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              title="Remove from favourites"
                              onClick={(e) => {
                                e.stopPropagation();
                                saveFavourites(favourites.filter((item) => item.id !== fav.id));
                              }}
                              className="p-1 rounded hover:bg-red-500/10 hover:text-red-500 transition-colors cursor-pointer"
                              style={{ color: 'var(--at-muted)' }}
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                      {fav.subject && (
                        <p className="text-[10px] mt-1 truncate" style={{ color: 'var(--at-muted)' }}>
                          {fav.subject}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}

        {/* Section: Medical News (Collapsible directly below Favourites) */}
        <section className="atelier-sec" data-tour="cockpit-medical-news" style={{ marginTop: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '6px',
                  background: 'var(--at-card-bg)',
                  border: '1px solid var(--at-line)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--at-brass)',
                }}
              >
                <Newspaper className="w-3.5 h-3.5" />
              </div>
              <h2 className="atelier-sec-title" style={{ margin: 0 }}>
                Medical News
              </h2>
              <span
                className="hidden sm:inline"
                style={{ fontSize: '11px', color: 'var(--at-muted)', letterSpacing: '0.02em' }}
              >
                · NMC, MCC & Global Clinical Wire
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {isMedicalNewsOn && (
                <button
                  type="button"
                  onClick={() => fetchMedicalNews(medicalNewsCategory)}
                  disabled={isMedicalNewsLoading}
                  title="Refresh medical news"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    padding: '4px',
                    color: 'var(--at-muted)',
                    cursor: isMedicalNewsLoading ? 'wait' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    opacity: 0.8,
                  }}
                  className="hover:!opacity-100 transition-opacity"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isMedicalNewsLoading ? 'animate-spin' : ''}`} />
                </button>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    letterSpacing: '0.04em',
                    color: isMedicalNewsOn ? 'var(--at-brass)' : 'var(--at-muted)',
                  }}
                >
                  {isMedicalNewsOn ? 'ON' : 'OFF'}
                </span>
                <button
                  type="button"
                  onClick={toggleMedicalNews}
                  role="switch"
                  aria-checked={isMedicalNewsOn}
                  aria-label="Toggle Medical News section"
                  style={{
                    width: '36px',
                    height: '20px',
                    borderRadius: '9999px',
                    border: '1px solid var(--at-line)',
                    background: isMedicalNewsOn ? 'var(--at-brass)' : 'var(--at-card-bg)',
                    position: 'relative',
                    cursor: 'pointer',
                    padding: 0,
                    transition: 'background-color 0.2s ease',
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      top: '2px',
                      left: isMedicalNewsOn ? '18px' : '2px',
                      width: '14px',
                      height: '14px',
                      borderRadius: '50%',
                      background: '#ffffff',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.2)',
                      transition: 'left 0.2s ease',
                    }}
                  />
                </button>
              </div>
            </div>
          </div>
          <span className="atelier-rule" />

          {/* Smoothly expanded content when ON */}
          {isMedicalNewsOn && (
            <div className="w-full mt-3 animate-fadeIn" style={{ animationDuration: '0.2s' }}>
              {/* Filter Tabs */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  overflowX: 'auto',
                  paddingBottom: '6px',
                  marginBottom: '10px',
                }}
                className="custom-scrollbar"
              >
                {(['All', 'Counselling', 'Country', 'Global', 'Colleges & Practice'] as const).map((cat) => {
                  const isActive = medicalNewsCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setMedicalNewsCategory(cat)}
                      style={{
                        padding: '4px 11px',
                        fontSize: '11px',
                        fontWeight: isActive ? 600 : 400,
                        whiteSpace: 'nowrap',
                        borderRadius: '6px',
                        border: isActive ? '1px solid var(--at-brass)' : '1px solid var(--at-line)',
                        background: isActive ? 'rgba(164, 124, 67, 0.12)' : 'var(--at-card-bg)',
                        color: isActive ? 'var(--at-brass)' : 'var(--at-ink)',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                      className="hover:border-[var(--at-brass)]"
                    >
                      {cat === 'Country' ? 'Country (India)' : cat}
                    </button>
                  );
                })}
              </div>

              {/* Feed Content */}
              {isMedicalNewsLoading && medicalNewsItems.length === 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 py-2">
                  {[1, 2, 3, 4, 5, 6].map((idx) => (
                    <div
                      key={idx}
                      style={{
                        background: 'var(--at-card-bg)',
                        border: '1px solid var(--at-line)',
                        borderRadius: '8px',
                        padding: '10px',
                        display: 'flex',
                        gap: '10px',
                      }}
                      className="animate-pulse"
                    >
                      <div
                        style={{
                          width: '64px',
                          height: '64px',
                          borderRadius: '6px',
                          background: 'var(--at-line)',
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <div style={{ height: '12px', background: 'var(--at-line)', borderRadius: '4px', width: '90%' }} />
                        <div style={{ height: '10px', background: 'var(--at-line)', borderRadius: '4px', width: '60%' }} />
                        <div style={{ height: '9px', background: 'var(--at-line)', borderRadius: '4px', width: '40%', marginTop: 'auto' }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : medicalNewsError && medicalNewsItems.length === 0 ? (
                <div
                  style={{
                    background: 'var(--at-card-bg)',
                    border: '1px dashed var(--at-line)',
                    borderRadius: '8px',
                    padding: '24px',
                    textAlign: 'center',
                    color: 'var(--at-muted)',
                    fontSize: '12px',
                  }}
                >
                  <p style={{ margin: '0 0 10px 0' }}>{medicalNewsError}</p>
                  <button
                    type="button"
                    onClick={() => fetchMedicalNews(medicalNewsCategory)}
                    className="atelier-btn"
                    style={{ padding: '6px 14px', fontSize: '11px' }}
                  >
                    Retry Loading News
                  </button>
                </div>
              ) : medicalNewsItems.length === 0 ? (
                <div
                  style={{
                    background: 'var(--at-card-bg)',
                    border: '1px dashed var(--at-line)',
                    borderRadius: '8px',
                    padding: '20px',
                    textAlign: 'center',
                    color: 'var(--at-muted)',
                    fontSize: '12px',
                  }}
                >
                  No medical news items found for category "{medicalNewsCategory}".
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {medicalNewsItems.map((item) => (
                    <a
                      key={item.id}
                      href={item.articleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        background: 'var(--at-card-bg)',
                        border: '1px solid var(--at-line)',
                        borderRadius: '8px',
                        padding: '10px 12px',
                        display: 'flex',
                        gap: '12px',
                        alignItems: 'center',
                        textDecoration: 'none',
                        transition: 'border-color 0.15s ease, transform 0.15s ease',
                      }}
                      className="group hover:border-[var(--at-brass)] hover:-translate-y-0.5"
                    >
                      {/* Left Thumbnail */}
                      <div
                        style={{
                          width: '64px',
                          height: '64px',
                          borderRadius: '6px',
                          overflow: 'hidden',
                          flexShrink: 0,
                          position: 'relative',
                          background: 'rgba(0,0,0,0.06)',
                          border: '1px solid var(--at-line)',
                        }}
                      >
                        {item.thumbnailUrl ? (
                          <img
                            src={item.thumbnailUrl}
                            alt=""
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                            }}
                            onError={(e) => {
                              const target = e.currentTarget;
                              target.style.display = 'none';
                              const fallback = target.nextElementSibling as HTMLElement;
                              if (fallback) fallback.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <div
                          style={{
                            display: item.thumbnailUrl ? 'none' : 'flex',
                            width: '100%',
                            height: '100%',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: 'var(--at-card-bg)',
                            color: 'var(--at-brass)',
                          }}
                        >
                          <Newspaper className="w-5 h-5 opacity-70" />
                        </div>
                      </div>

                      {/* Right Details */}
                      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
                        <h4
                          style={{
                            margin: 0,
                            fontSize: '12px',
                            fontWeight: 600,
                            lineHeight: '1.35',
                            color: 'var(--at-ink)',
                          }}
                          className="line-clamp-2 group-hover:text-[var(--at-brass)] transition-colors"
                        >
                          {item.title}
                        </h4>

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            marginTop: '6px',
                            fontSize: '10.5px',
                            color: 'var(--at-muted)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          <span style={{ fontWeight: 500, color: 'var(--at-ink)', opacity: 0.85 }}>
                            {item.sourceName}
                          </span>
                          <span>·</span>
                          <span style={{ fontVariantNumeric: 'tabular-nums' }}>
                            {item.publishedAt}
                          </span>
                          <ExternalLink className="w-2.5 h-2.5 ml-auto opacity-0 group-hover:opacity-80 transition-opacity flex-shrink-0" />
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

      </main>

      {/* ========================================================================= */}
      {/* ENHANCED ADD TRACKER MODAL WITH MEDICAL CATALOG, AI GENERATOR & DEVELOPER */}
      {/* ========================================================================= */}
      {isAddTrackerOpen && (
        <div
          className="atelier-dialog-overlay"
          onClick={() => setIsAddTrackerOpen(false)}
        >
          <div
            className="atelier-dialog max-w-2xl w-full max-h-[90vh] overflow-y-auto custom-scrollbar"
            style={{ width: '650px', maxWidth: '95vw', padding: '24px' }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-labelledby="tr-d-h"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b mb-4" style={{ borderColor: 'var(--at-line)' }}>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold" style={{ background: 'var(--at-brass-soft)', color: 'var(--at-brass)' }}>
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h3 id="tr-d-h" className="atelier-serif text-[26px] font-bold m-0" style={{ color: 'var(--at-ink)' }}>
                    Trackers
                  </h3>
                  <p className="text-xs m-0" style={{ color: 'var(--at-muted)' }}>
                    Choose from presets, generate via AI, or customize your own
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddTrackerOpen(false)}
                className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 p-1 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* AI Natural Language Prompt Generator */}
            <div className="p-3.5 rounded-xl border mb-4" style={{ background: 'var(--at-brass-soft)', borderColor: 'var(--at-line)' }}>
              <div className="flex items-center gap-2 mb-1.5">
                <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--at-brass)' }} />
                <span className="text-xs font-bold" style={{ color: 'var(--at-ink)' }}>
                  AI Tracker Generator
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="e.g. 'Daily 3 ward rounds', '50 mcq target', 'Daily 4 liter water'..."
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleGenerateWithAI();
                    }
                  }}
                  className="flex-1 text-xs px-3 py-2 rounded-lg border outline-none"
                  style={{ background: 'var(--at-bg)', borderColor: 'var(--at-line)', color: 'var(--at-ink)' }}
                />
                <button
                  type="button"
                  onClick={handleGenerateWithAI}
                  disabled={!aiPrompt.trim()}
                  className="px-3 py-2 rounded-lg disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer shrink-0 flex items-center gap-1.5"
                  style={{ backgroundColor: 'var(--at-brass)' }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Generate</span>
                </button>
              </div>
            </div>

            {/* Catalog of Tracker Presets */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-stone-500 dark:text-stone-400">
                  Quick-Pick Presets
                </span>
                {/* Category Filter Tabs */}
                <div className="flex items-center gap-1">
                  {(['All', 'Academics', 'Clinical', 'Cognitive', 'Wellness'] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedPresetCat(cat)}
                      className={`text-[10px] px-2 py-0.5 rounded-md font-medium transition-colors cursor-pointer ${
                        selectedPresetCat === cat
                          ? 'text-white font-bold bg-[var(--at-brass)]'
                          : 'bg-[var(--at-bg)] text-[var(--at-muted)] hover:text-[var(--at-ink)]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Presets Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-36 overflow-y-auto p-1 custom-scrollbar">
                {MEDICAL_TRACKER_PRESETS.filter(
                  (p) => selectedPresetCat === 'All' || p.category === selectedPresetCat
                ).map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className="p-2 rounded-lg border border-[var(--at-line)] bg-[var(--at-bg)] text-left transition-all hover:shadow-xs cursor-pointer group flex flex-col justify-between"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm">{preset.icon}</span>
                      <span className="text-xs font-bold truncate" style={{ color: 'var(--at-ink)' }}>
                        {preset.name}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] mt-1" style={{ color: 'var(--at-muted)' }}>
                      <span>Goal: {preset.goal} {preset.unit}</span>
                      <span className="font-mono uppercase text-[9px]" style={{ color: 'var(--at-brass)' }}>{preset.type}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Customization Form */}
            <form onSubmit={handleCreateTracker} className="space-y-3 pt-3 border-t border-stone-200 dark:border-stone-800">
              <div className="atelier-field">
                <label className="atelier-eyebrow" htmlFor="tr-name">
                  Tracker Name
                </label>
                <input
                  id="tr-name"
                  required
                  placeholder="e.g. Ward Rounds, Pages Read, QBank MCQs"
                  autoComplete="off"
                  value={newTrName}
                  onChange={(e) => setNewTrName(e.target.value)}
                />
              </div>

              {/* 3-Column Values - Styled with min-width: 0 so it never overflows */}
              <div className="grid grid-cols-3 gap-2.5 w-full box-border overflow-hidden">
                <div className="atelier-field min-w-0">
                  <label className="atelier-eyebrow" htmlFor="tr-v">
                    Current
                  </label>
                  <input
                    id="tr-v"
                    type="number"
                    min="0"
                    step="any"
                    value={newTrVal}
                    onChange={(e) => setNewTrVal(e.target.value)}
                    className="w-full min-w-0 box-border"
                    style={{ boxSizing: 'border-box' }}
                  />
                </div>
                <div className="atelier-field min-w-0">
                  <label className="atelier-eyebrow" htmlFor="tr-g">
                    Goal Target
                  </label>
                  <input
                    id="tr-g"
                    type="number"
                    min="1"
                    step="any"
                    required
                    value={newTrGoal}
                    onChange={(e) => setNewTrGoal(e.target.value)}
                    className="w-full min-w-0 box-border"
                    style={{ boxSizing: 'border-box' }}
                  />
                </div>
                <div className="atelier-field min-w-0">
                  <label className="atelier-eyebrow" htmlFor="tr-u">
                    Unit
                  </label>
                  <input
                    id="tr-u"
                    placeholder="e.g. hrs, mcqs, pages"
                    autoComplete="off"
                    value={newTrUnit}
                    onChange={(e) => setNewTrUnit(e.target.value)}
                    className="w-full min-w-0 box-border"
                    style={{ boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* Visual Style Selection */}
              <fieldset className="atelier-field" style={{ border: 0, padding: 0 }}>
                <legend className="atelier-eyebrow" style={{ marginBottom: '6px' }}>
                  Visualization Style
                </legend>
                <div className="atelier-types grid grid-cols-5 gap-2">
                  <label
                    className={`cursor-pointer text-center py-1.5 rounded-lg border text-xs font-semibold ${
                      newTrType === 'arch' ? 'active bg-amber-700 text-white border-amber-700' : 'border-stone-200 dark:border-stone-800'
                    }`}
                    onClick={() => setNewTrType('arch')}
                  >
                    <input
                      type="radio"
                      name="trType"
                      checked={newTrType === 'arch'}
                      onChange={() => setNewTrType('arch')}
                      className="sr-only"
                    />
                    ⏱️ Arch
                  </label>
                  <label
                    className={`cursor-pointer text-center py-1.5 rounded-lg border text-xs font-semibold ${
                      newTrType === 'ring' ? 'active bg-amber-700 text-white border-amber-700' : 'border-stone-200 dark:border-stone-800'
                    }`}
                    onClick={() => setNewTrType('ring')}
                  >
                    <input
                      type="radio"
                      name="trType"
                      checked={newTrType === 'ring'}
                      onChange={() => setNewTrType('ring')}
                      className="sr-only"
                    />
                    ⭕ Ring
                  </label>
                  <label
                    className={`cursor-pointer text-center py-1.5 rounded-lg border text-xs font-semibold ${
                      newTrType === 'bars' ? 'active bg-amber-700 text-white border-amber-700' : 'border-stone-200 dark:border-stone-800'
                    }`}
                    onClick={() => setNewTrType('bars')}
                  >
                    <input
                      type="radio"
                      name="trType"
                      checked={newTrType === 'bars'}
                      onChange={() => setNewTrType('bars')}
                      className="sr-only"
                    />
                    📊 Columns
                  </label>
                  <label
                    className={`cursor-pointer text-center py-1.5 rounded-lg border text-xs font-semibold ${
                      newTrType === 'dots' ? 'active bg-amber-700 text-white border-amber-700' : 'border-stone-200 dark:border-stone-800'
                    }`}
                    onClick={() => setNewTrType('dots')}
                  >
                    <input
                      type="radio"
                      name="trType"
                      checked={newTrType === 'dots'}
                      onChange={() => setNewTrType('dots')}
                      className="sr-only"
                    />
                    🔥 Streak
                  </label>
                  <label
                    className={`cursor-pointer text-center py-1.5 rounded-lg border text-xs font-semibold ${
                      newTrType === 'line' ? 'active bg-amber-700 text-white border-amber-700' : 'border-stone-200 dark:border-stone-800'
                    }`}
                    onClick={() => setNewTrType('line')}
                  >
                    <input
                      type="radio"
                      name="trType"
                      checked={newTrType === 'line'}
                      onChange={() => setNewTrType('line')}
                      className="sr-only"
                    />
                    📈 Line Graph
                  </label>
                </div>
              </fieldset>

              {/* Editable X-Axis and Y-Axis Labels when Line Graph is selected */}
              {newTrType === 'line' && (
                <div className="grid grid-cols-2 gap-2.5 w-full box-border overflow-hidden">
                  <div className="atelier-field min-w-0">
                    <label className="atelier-eyebrow" htmlFor="tr-xaxis">
                      X-Axis Label
                    </label>
                    <input
                      id="tr-xaxis"
                      placeholder="e.g. Days, Weeks, Tests"
                      value={newTrXAxis}
                      onChange={(e) => setNewTrXAxis(e.target.value)}
                      className="w-full min-w-0 box-border"
                    />
                  </div>
                  <div className="atelier-field min-w-0">
                    <label className="atelier-eyebrow" htmlFor="tr-yaxis">
                      Y-Axis Label
                    </label>
                    <input
                      id="tr-yaxis"
                      placeholder="e.g. Score, Hours, Accuracy"
                      value={newTrYAxis}
                      onChange={(e) => setNewTrYAxis(e.target.value)}
                      className="w-full min-w-0 box-border"
                    />
                  </div>
                </div>
              )}

              {/* Talk to Developer Banner per User Request */}
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-stone-100 dark:bg-[#140e0a] border border-stone-200 dark:border-[#352317] mt-2">
                <div className="flex items-center gap-2">
                  <MessageSquareCode className="w-4 h-4" style={{ color: 'var(--at-brass)' }} />
                  <span className="text-[11px] text-stone-600 dark:text-stone-300">
                    Need a bespoke formula or complex tracker not working?
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddTrackerOpen(false);
                    if (onNavigate) onNavigate('talk-to-dev');
                    else onOpenSettings?.();
                  }}
                  className="px-2.5 py-1 rounded-md bg-stone-200 hover:bg-stone-300 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-semibold cursor-pointer transition-colors"
                >
                  Talk to Developer 💬
                </button>
              </div>

              {/* Action Buttons */}
              <div className="atelier-d-acts flex items-center justify-between gap-2 pt-2">
                <div>
                  {editingTrackerIndex !== null && (
                    <button
                      type="button"
                      onClick={() => setNewTrVal('0')}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/20 cursor-pointer transition-colors"
                    >
                      Reset Progress (0)
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="atelier-btn"
                    onClick={() => setIsAddTrackerOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="atelier-btn atelier-btn-ink">
                    Save Tracker
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ADD / EDIT FAVOURITE MODAL                                                */}
      {/* ========================================================================= */}
      {isFavModalOpen && (
        <div
          className="atelier-dialog-overlay"
          onClick={() => setIsFavModalOpen(false)}
        >
          <div
            className="atelier-dialog max-w-lg w-full max-h-[85vh] overflow-y-auto custom-scrollbar"
            style={{ width: '520px', maxWidth: '94vw', padding: '22px' }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label={editingFavId ? 'Edit Favourite' : 'Add Favourite'}
          >
            <div className="flex items-center justify-between pb-3 border-b mb-4" style={{ borderColor: 'var(--at-line)' }}>
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4" style={{ color: 'var(--at-brass)' }} />
                <h3 className="text-base font-bold" style={{ color: 'var(--at-ink)' }}>
                  {editingFavId ? 'Edit Favourite' : 'Add to Favourites'}
                </h3>
              </div>
              <button
                type="button"
                className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                onClick={() => setIsFavModalOpen(false)}
                style={{ color: 'var(--at-muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!editingFavId && (books.length > 0 || notebooks.length > 0) && (
              <div className="mb-4">
                <p className="text-[11px] font-mono uppercase tracking-wider mb-2" style={{ color: 'var(--at-muted)' }}>
                  Quick Pick from Your Files
                </p>
                <div className="max-h-44 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
                  {books.map((bk) => (
                    <button
                      key={`pick-b-${bk.id}`}
                      type="button"
                      onClick={() => {
                        const item: CockpitFavouriteItem = {
                          id: `fav-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                          type: 'book',
                          sourceId: bk.id,
                          title: bk.title,
                          subject: bk.subject || 'Library Volume',
                          badge: bk.edition || (bk.storageProvider === 'google_drive' ? 'Drive PDF' : 'Book'),
                          coverColor: bk.coverColor,
                          pdfFileUrl: bk.pdfFileUrl,
                          driveFileId: bk.driveFileId,
                        };
                        saveFavourites([...favourites, item]);
                        setIsFavModalOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg border flex items-center justify-between gap-2 hover:brightness-105 cursor-pointer transition-all"
                      style={{ background: 'var(--at-paper)', borderColor: 'var(--at-line)', color: 'var(--at-ink)' }}
                    >
                      <span className="text-xs font-semibold truncate">{bk.title}</span>
                      <span className="text-[10px] font-mono shrink-0" style={{ color: 'var(--at-brass)' }}>
                        Book
                      </span>
                    </button>
                  ))}
                  {notebooks.map((nb) => (
                    <button
                      key={`pick-n-${nb.id}`}
                      type="button"
                      onClick={() => {
                        const item: CockpitFavouriteItem = {
                          id: `fav-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                          type: 'note',
                          sourceId: nb.id,
                          title: nb.title,
                          subject: nb.subject || 'Notebook',
                          badge: `${nb.pages?.length || 1} ${(nb.pages?.length || 1) === 1 ? 'Page' : 'Pages'}`,
                          coverColor: nb.coverColor,
                        };
                        saveFavourites([...favourites, item]);
                        setIsFavModalOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg border flex items-center justify-between gap-2 hover:brightness-105 cursor-pointer transition-all"
                      style={{ background: 'var(--at-paper)', borderColor: 'var(--at-line)', color: 'var(--at-ink)' }}
                    >
                      <span className="text-xs font-semibold truncate">{nb.title}</span>
                      <span className="text-[10px] font-mono shrink-0" style={{ color: 'var(--at-sage)' }}>
                        Note
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!favTitleInput.trim()) return;
                if (editingFavId) {
                  saveFavourites(
                    favourites.map((item) =>
                      item.id === editingFavId
                        ? {
                            ...item,
                            title: favTitleInput.trim(),
                            subject: favSubjectInput.trim(),
                            badge: favBadgeInput.trim() || 'Favourite',
                          }
                        : item
                    )
                  );
                } else {
                  saveFavourites([
                    ...favourites,
                    {
                      id: `fav-${Date.now()}`,
                      type: 'custom',
                      title: favTitleInput.trim(),
                      subject: favSubjectInput.trim() || String(currentSubject),
                      badge: favBadgeInput.trim() || 'Favourite',
                    },
                  ]);
                }
                setIsFavModalOpen(false);
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-[11px] font-semibold mb-1" style={{ color: 'var(--at-muted)' }}>
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={favTitleInput}
                  onChange={(e) => setFavTitleInput(e.target.value)}
                  placeholder="Enter file or book title..."
                  className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                  style={{ background: 'var(--at-paper)', borderColor: 'var(--at-line)', color: 'var(--at-ink)' }}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold mb-1" style={{ color: 'var(--at-muted)' }}>
                    Subject / Subtitle
                  </label>
                  <input
                    type="text"
                    value={favSubjectInput}
                    onChange={(e) => setFavSubjectInput(e.target.value)}
                    placeholder="Subject or folder..."
                    className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                    style={{ background: 'var(--at-paper)', borderColor: 'var(--at-line)', color: 'var(--at-ink)' }}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1" style={{ color: 'var(--at-muted)' }}>
                    Tag
                  </label>
                  <input
                    type="text"
                    value={favBadgeInput}
                    onChange={(e) => setFavBadgeInput(e.target.value)}
                    placeholder="Favourite / PDF"
                    className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                    style={{ background: 'var(--at-paper)', borderColor: 'var(--at-line)', color: 'var(--at-ink)' }}
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  className="atelier-btn"
                  onClick={() => setIsFavModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="atelier-btn atelier-btn-ink">
                  {editingFavId ? 'Save Changes' : 'Add Favourite'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* Unified Web View Window Modal for Cockpit Favourites */}
      <WebViewDocumentModal
        doc={webViewFavDoc}
        onClose={() => setWebViewFavDoc(null)}
        onOpenInRead={(doc) => {
          openPayloadInReader({
            id: doc.id,
            title: doc.title,
            subject: doc.subject,
            author: 'Favourites',
            edition: doc.badge || 'Saved PDF',
            coverColor: '#7c4521',
            pdfFileUrl: doc.pdfFileUrl || doc.dataUrl,
            pages: doc.pages,
            contentHtml: doc.contentHtml,
          });
          setWebViewFavDoc(null);
        }}
      />
    </div>
  );
};
