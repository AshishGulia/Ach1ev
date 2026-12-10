import React, { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react';
import {
  SubjectCourse,
  OptionSlab,
  MedicalBook,
  Notebook,
  StudyTask,
  RosterEvent,
  UserProfile,
  BreakTimerConfig,
  SnippetScreenshot,
  DesignId,
  NotePage,
} from '../../types';
import {
  INITIAL_USER_PROFILE,
  INITIAL_OPTION_SLABS,
  INITIAL_BOOKS,
  DEFAULT_ROSTER_EVENTS,
} from '../../data/mockData';
import {
  createAllDefaultSampleNotebooks,
  createDefaultSampleNotebook,
  DEFAULT_SAMPLE_NOTEBOOK_ID,
  SIX_SAMPLE_NOTEBOOK_IDS,
} from '../../data/defaultSampleNote';
import { Sidebar } from '../common/Sidebar';
import { WindowsHeader } from '../common/WindowsHeader';
import { AuthPortal } from '../auth/AuthPortal';
import { TalkToDeveloperModal } from '../developer/TalkToDeveloperModal';
import { GoalsView } from '../home/GoalsView';
import { ProductTourOverlay } from '../common/ProductTour';
import type { SettingsTabId } from '../settings/SettingsModal';
import type { DeletedItem } from '../recycle/RecycleBinView';
import {
  getFriendSubscriptionRecord,
  getOwnerSubscriptionRecord,
  getPlanLimits,
  getStoredSubscription,
  isCurrentUserOwner,
  isFriendAccessEmail,
  openSubscriptionUpgradeModal,
  refreshFriendAccessStatus,
  saveUserSubscription,
  syncActiveUserEmail,
  type UpgradeBannerDetail,
} from '../../utils/subscriptionLimits';
import { ensureWorkspaceFontsLoaded } from '../../utils/fontLoader';
import { getThemeMeta } from '../../data/themeMeta';
import {
  generateCoolUsername,
  isDefaultOrEmptyUsername,
  resolveInitialDisplayName,
} from '../../utils/usernameGenerator';
import { useAuth } from '../../contexts/AuthContext';
import {
  deleteNotebookPermanentlyInCloud,
  emptyTrashedNotebooksInCloud,
  fetchUserSubscriptionFromCloud,
  fetchWorkspaceSnapshot,
  markNotebookTrashedInCloud,
  pushBooksToCloud,
  pushNotebooksToCloud,
  pushProfileToCloud,
  pushRosterToCloud,
  pushSlabsToCloud,
  pushTasksToCloud,
  subscribeToRealtimeWorkspace,
} from '../../services/supabaseSyncService';
import {
  LayoutDashboard,
  BookOpenText,
  Settings,
  Library,
  PenTool,
} from 'lucide-react';

const MyDenHome = lazy(() => import('../home/MyDenHome').then((m) => ({ default: m.MyDenHome })));
const NotebookShelfView = lazy(() => import('../notebook/NotebookShelfView').then((m) => ({ default: m.NotebookShelfView })));
const RosterCalendarModal = lazy(() => import('../roster/RosterCalendarModal').then((m) => ({ default: m.RosterCalendarModal })));
const EyeBreakModal = lazy(() => import('../common/EyeBreakModal').then((m) => ({ default: m.EyeBreakModal })));
const SettingsModal = lazy(() => import('../settings/SettingsModal').then((m) => ({ default: m.SettingsModal })));
const RichNoteEditor = lazy(() => import('../notebook/RichNoteEditor').then((m) => ({ default: m.RichNoteEditor })));
const RecycleBinView = lazy(() => import('../recycle/RecycleBinView').then((m) => ({ default: m.RecycleBinView })));
const LibraryView = lazy(() => import('../library/LibraryView').then((m) => ({ default: m.LibraryView })));
const LibraryWorkspaceView = lazy(() => import('../library/LibraryWorkspaceView').then((m) => ({ default: m.LibraryWorkspaceView })));
const CommunityView = lazy(() => import('../community/CommunityView').then((m) => ({ default: m.CommunityView })));
const MnemonicDashboard = lazy(() => import('../mnemonics/MnemonicDashboard').then((m) => ({ default: m.MnemonicDashboard })));
const LeisureDashboard = lazy(() => import('../leisure/LeisureDashboard').then((m) => ({ default: m.LeisureDashboard })));
const AskGeminiModal = lazy(() => import('../common/AskGeminiModal').then((m) => ({ default: m.AskGeminiModal })));
const ReadStudioView = lazy(() => import('../reader/ReadStudioView').then((m) => ({ default: m.ReadStudioView })));
const SubscriptionModal = lazy(() => import('../subscription/SubscriptionModal').then((m) => ({ default: m.SubscriptionModal })));
const PenStudio = lazy(() => import('../PenStudio').then((m) => ({ default: m.PenStudio })));
const PdfWorkspace = lazy(() => import('../PdfWorkspace').then((m) => ({ default: m.PdfWorkspace })));

export const AuthenticatedWorkspace: React.FC = () => {
  const {
    user,
    googleUser,
    phoneUser,
    isGuestMode,
    exitGuestToLogin,
    isAuthModalOpen,
    closeAuthModal,
    signOut,
    setSyncStatus,
    setLastSyncedAt,
    driveAccount,
  } = useAuth();

  const isGuestOnly = Boolean(isGuestMode && !user && !googleUser && !phoneUser);

  // Lazy-load the full 23-family workspace Google Font sheet once user enters dashboard/guest studio
  useEffect(() => {
    ensureWorkspaceFontsLoaded();
  }, []);

  const [activeView, setActiveView] = useState<
    'home' | 'read' | 'notebooks' | 'library' | 'my-library' | 'roster' | 'recycle-bin' | 'mnemonics' | 'goals' | 'leisure' | 'community' | 'make-note' | 'talk-to-dev' | 'settings' | 'pen-studio' | 'pdf-workspace'
  >('home');
  const previousViewRef = useRef<{
    view: 'home' | 'read' | 'notebooks' | 'library' | 'my-library' | 'roster' | 'recycle-bin' | 'mnemonics' | 'goals' | 'leisure' | 'community' | 'make-note' | 'talk-to-dev' | 'settings';
    editing: boolean;
  }>({ view: 'home', editing: false });
  const [settingsInitialTab, setSettingsInitialTab] = useState<SettingsTabId>('profile');
  const [isEditingNote, setIsEditingNote] = useState<boolean>(false);

  useEffect(() => {
    if (isGuestOnly && (activeView === 'settings' || activeView === 'recycle-bin')) {
      setActiveView('make-note');
      setIsEditingNote(true);
    }
  }, [isGuestOnly, activeView]);

  useEffect(() => {
    const openPenStudio = () => {
      if (activeView !== 'pen-studio' && activeView !== 'pdf-workspace') {
        previousViewRef.current = { view: activeView, editing: isEditingNote };
      }
      setActiveView('pen-studio');
    };
    const openPdfWorkspace = () => {
      if (activeView !== 'pen-studio' && activeView !== 'pdf-workspace') {
        previousViewRef.current = { view: activeView, editing: isEditingNote };
      }
      setActiveView('pdf-workspace');
    };
    window.addEventListener('achiev_open_pen_studio', openPenStudio);
    window.addEventListener('achiev_open_pdf_workspace', openPdfWorkspace);
    return () => {
      window.removeEventListener('achiev_open_pen_studio', openPenStudio);
      window.removeEventListener('achiev_open_pdf_workspace', openPdfWorkspace);
    };
  }, [activeView, isEditingNote]);

  const readNormalizedWallpaper = () => {
    try {
      const saved = localStorage.getItem('achiev_custom_wallpaper_v1') || '';
      if (saved.includes('wallpaper_1_beas.webp')) {
        const migrated = 'url("/assets/aistudio/wallpaper_1_fuji.webp")';
        localStorage.setItem('achiev_custom_wallpaper_v1', migrated);
        return migrated;
      }
      return saved;
    } catch {
      return '';
    }
  };

  const [customWallpaperUri, setCustomWallpaperUri] = useState<string>(() => readNormalizedWallpaper());
  const [customWallpaperOpacity, setCustomWallpaperOpacity] = useState<number>(() => {
    try {
      const n = Number(localStorage.getItem('achiev_custom_wallpaper_opacity_v1'));
      return Number.isFinite(n) && n >= 0.1 && n <= 1 ? n : 0.85;
    } catch {
      return 0.85;
    }
  });

  useEffect(() => {
    const syncWallpaper = () => {
      try {
        setCustomWallpaperUri(readNormalizedWallpaper());
        const n = Number(localStorage.getItem('achiev_custom_wallpaper_opacity_v1'));
        setCustomWallpaperOpacity(Number.isFinite(n) && n >= 0.1 && n <= 1 ? n : 0.85);
      } catch {}
    };
    window.addEventListener('achiev_wallpaper_changed', syncWallpaper);
    window.addEventListener('storage', syncWallpaper);
    return () => {
      window.removeEventListener('achiev_wallpaper_changed', syncWallpaper);
      window.removeEventListener('storage', syncWallpaper);
    };
  }, []);

  const [currentSubject, setCurrentSubject] = useState<SubjectCourse>('Pharmacology');
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const storedSub = getStoredSubscription();
    try {
      const raw = localStorage.getItem('medden_user_profile');
      if (raw) {
        const parsed = JSON.parse(raw);
        const sanitizedPhone =
          parsed?.phone === '+91 9876543210' || parsed?.phone === '9876543210'
            ? ''
            : parsed?.phone;
        const resolvedName = parsed?.name || INITIAL_USER_PROFILE.name;
        const resolvedUsername = isDefaultOrEmptyUsername(parsed?.username)
          ? generateCoolUsername(resolvedName, parsed?.email)
          : parsed.username;
        return {
          ...INITIAL_USER_PROFILE,
          ...parsed,
          name: resolvedName,
          username: resolvedUsername,
          phone: sanitizedPhone,
          subscription: parsed?.subscription || storedSub || undefined,
        };
      }
    } catch {}
    return {
      ...INITIAL_USER_PROFILE,
      username: generateCoolUsername(INITIAL_USER_PROFILE.name),
      ...(storedSub ? { subscription: storedSub } : {}),
    };
  });
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState<boolean>(false);
  const [subscriptionBanner, setSubscriptionBanner] = useState<UpgradeBannerDetail | null>(null);

  const handleUpdateProfile = useCallback((nextProfile: UserProfile) => {
    const resolvedUsername = isDefaultOrEmptyUsername(nextProfile.username)
      ? generateCoolUsername(nextProfile.name, nextProfile.email || user?.email || googleUser?.email)
      : nextProfile.username;
    const finalized: UserProfile = {
      ...nextProfile,
      username: resolvedUsername,
    };
    setUserProfile(finalized);
    try {
      localStorage.setItem('medden_user_profile', JSON.stringify(finalized));
    } catch {}
  }, [user?.email, googleUser?.email]);

  useEffect(() => {
    const authEmail = user?.email || googleUser?.email || userProfile.email || null;
    syncActiveUserEmail(authEmail);
    const owner = isCurrentUserOwner(authEmail);
    const friendEntry = !owner ? isFriendAccessEmail(authEmail) : null;
    if (authEmail && !owner) {
      void refreshFriendAccessStatus(authEmail);
    }
    setUserProfile((prev) => {
      const nextEmail = authEmail || prev.email;
      const fallbackStored = getStoredSubscription(nextEmail);
      const nextSub = owner
        ? getOwnerSubscriptionRecord(nextEmail || undefined)
        : friendEntry
        ? getFriendSubscriptionRecord(nextEmail, friendEntry)
        : prev.subscription?.transactionId?.startsWith('FRIEND-')
        ? fallbackStored || undefined
        : prev.subscription || fallbackStored || undefined;
      const nextName = resolveInitialDisplayName({
        profileName: prev.name,
        googleName: googleUser?.name,
        supaMeta: user?.user_metadata,
        phoneDisplayName: phoneUser?.displayName,
        email: nextEmail,
      });
      const nextUsername = isDefaultOrEmptyUsername(prev.username)
        ? generateCoolUsername(nextName, nextEmail)
        : prev.username;
      const nextAvatar =
        prev.avatarUrl ||
        googleUser?.picture ||
        (typeof user?.user_metadata?.avatar_url === 'string' ? user.user_metadata.avatar_url : undefined) ||
        (typeof user?.user_metadata?.picture === 'string' ? user.user_metadata.picture : undefined);

      if (
        prev.email === nextEmail &&
        prev.name === nextName &&
        prev.username === nextUsername &&
        prev.avatarUrl === nextAvatar &&
        prev.subscription?.transactionId === nextSub?.transactionId &&
        prev.subscription?.status === nextSub?.status
      ) {
        return prev;
      }
      const updated: UserProfile = {
        ...prev,
        ...(nextEmail ? { email: nextEmail } : {}),
        name: nextName,
        username: nextUsername,
        ...(nextAvatar ? { avatarUrl: nextAvatar } : {}),
        subscription: nextSub,
      };
      try {
        localStorage.setItem('medden_user_profile', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  }, [
    user?.email,
    user?.user_metadata,
    googleUser?.email,
    googleUser?.name,
    googleUser?.picture,
    phoneUser?.displayName,
    userProfile.email,
  ]);

  useEffect(() => {
    const handleTierUpdated = (ev: Event) => {
      const detail = (ev as CustomEvent<{ tierId?: string; subscription?: any }>)?.detail;
      const activeEmail = user?.email || googleUser?.email || userProfile.email || null;
      const nextSub = detail?.subscription || getStoredSubscription(activeEmail);
      setUserProfile((prev) => {
        if (!nextSub && !prev.subscription?.transactionId?.startsWith('FRIEND-')) {
          return prev;
        }
        const updated: UserProfile = { ...prev, subscription: nextSub || undefined };
        try {
          localStorage.setItem('medden_user_profile', JSON.stringify(updated));
        } catch {}
        return updated;
      });
    };
    window.addEventListener('achiev_tier_updated', handleTierUpdated);
    return () => window.removeEventListener('achiev_tier_updated', handleTierUpdated);
  }, [user?.email, googleUser?.email, userProfile.email]);

  const currentSubjectRef = useRef<SubjectCourse>(currentSubject);
  currentSubjectRef.current = currentSubject;

  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [isNoteFullscreen, setIsNoteFullscreen] = useState<boolean>(false);

  useEffect(() => {
    const onFsChange = (ev: Event) => {
      const detail = (ev as CustomEvent<{ fullscreen?: boolean }>).detail;
      setIsNoteFullscreen(Boolean(detail?.fullscreen));
    };
    window.addEventListener('achiev_note_fullscreen_change', onFsChange);
    return () => window.removeEventListener('achiev_note_fullscreen_change', onFsChange);
  }, []);

  useEffect(() => {
    const inNoteEditor = activeView === 'make-note' || (activeView === 'notebooks' && isEditingNote);
    if (!inNoteEditor && isNoteFullscreen) {
      setIsNoteFullscreen(false);
    }
  }, [activeView, isEditingNote, isNoteFullscreen]);

  const [optionSlabs, setOptionSlabs] = useState<OptionSlab[]>(() => {
    const saved = localStorage.getItem('medden_option_slabs');
    if (saved) {
      try {
        const parsed: OptionSlab[] = JSON.parse(saved);
        const existingIds = new Set(parsed.map((s) => s.id));
        const missing = INITIAL_OPTION_SLABS.filter((s) => !existingIds.has(s.id));
        if (missing.length > 0) {
          const merged = [...missing, ...parsed];
          localStorage.setItem('medden_option_slabs', JSON.stringify(merged));
          return merged;
        }
        return parsed;
      } catch {
        return INITIAL_OPTION_SLABS;
      }
    }
    return INITIAL_OPTION_SLABS;
  });

  const PURGED_NOTEBOOKS_KEY = 'achiev_purged_notebook_ids_v1';
  const getPurgedNotebookIds = (): Set<string> => {
    try {
      const raw = localStorage.getItem(PURGED_NOTEBOOKS_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return new Set(arr.filter((x) => typeof x === 'string'));
      }
    } catch {}
    return new Set();
  };
  const savePurgedNotebookIds = (setIds: Set<string>) => {
    try {
      localStorage.setItem(PURGED_NOTEBOOKS_KEY, JSON.stringify(Array.from(setIds)));
    } catch {}
  };

  const DEFAULT_SAMPLE_SEEDED_KEY = 'achiev_six_sample_notes_seeded_v1';

  const seedSamplePageLinksOnce = () => {
    try {
      for (const sampleId of SIX_SAMPLE_NOTEBOOK_IDS) {
        const linksKey = `achiev_note_page_links_v1_${sampleId}`;
        if (!localStorage.getItem(linksKey)) {
          localStorage.setItem(linksKey, JSON.stringify({ 0: [1], 1: [0] }));
        }
      }
    } catch {}
  };

  const [notebooks, setNotebooks] = useState<Notebook[]>(() => {
    try {
      const purgedIds = getPurgedNotebookIds();
      const trashRaw = localStorage.getItem('medden_recycle_bin');
      const trashedOrigIds = new Set<string>();
      if (trashRaw) {
        const trashParsed = JSON.parse(trashRaw);
        if (Array.isArray(trashParsed)) {
          trashParsed.forEach((t: any) => {
            if (t?.originalNotebookId) trashedOrigIds.add(t.originalNotebookId);
          });
        }
      }

      const saved = localStorage.getItem('medden_notebooks');
      let cleaned: Notebook[] = [];
      let shouldWrite = false;

      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const seedNotebookIds = new Set(['nb-pharma-1', 'nb-pharma-2', 'nb-pharma-3', 'nb-pharma-4']);
          cleaned = parsed
            .filter(
              (nb: any) =>
                nb?.id &&
                !seedNotebookIds.has(nb.id) &&
                !purgedIds.has(nb.id)
            )
            .map((nb: any, i: number) => ({
              ...nb,
              id: nb.id || `nb-${Date.now()}-${i}`,
              title: nb.title || 'Notes',
              pages: Array.isArray(nb.pages) && nb.pages.length > 0 ? nb.pages : [
                {
                  id: `p-${Date.now()}`,
                  title: nb.title || 'Study Note',
                  contentHtml: '<p><br></p>',
                  date: new Date().toISOString().split('T')[0],
                  updatedAt: new Date().toISOString(),
                  screenshots: [],
                  inkStrokes: [],
                },
              ],
              paperType: nb.paperType || 'ruled-thin',
              paperColor: nb.paperColor || 'beige',
              activePageIndex: typeof nb.activePageIndex === 'number' ? nb.activePageIndex : 0,
            }));
          if (cleaned.length !== parsed.length) {
            shouldWrite = true;
          }
        }
      }

      const alreadySeeded = localStorage.getItem(DEFAULT_SAMPLE_SEEDED_KEY) === '1';
      if (!alreadySeeded) {
        const sixSamples = createAllDefaultSampleNotebooks().filter(
          (s) => !purgedIds.has(s.id) && !trashedOrigIds.has(s.id)
        );
        const sixSampleMap = new Map(sixSamples.map((s) => [s.id, s]));
        // Replace any outdated v0 sample note with upgraded handwritten sample note, and prepend any missing ones
        const nonSampleCleaned = cleaned.filter((nb) => !sixSampleMap.has(nb.id));
        cleaned = [...sixSamples, ...nonSampleCleaned];
        shouldWrite = true;
        localStorage.setItem(DEFAULT_SAMPLE_SEEDED_KEY, '1');
      }
      seedSamplePageLinksOnce();
      if (shouldWrite) {
        localStorage.setItem('medden_notebooks', JSON.stringify(cleaned));
      }
      return cleaned;
    } catch {}
    seedSamplePageLinksOnce();
    return createAllDefaultSampleNotebooks();
  });
  const [activeNotebookId, setActiveNotebookId] = useState<string>(notebooks[0]?.id || '');
  const notebooksRef = useRef<Notebook[]>(notebooks);
  notebooksRef.current = notebooks;
  const recentlyTrashedIdsRef = useRef<Set<string>>(new Set());

  const [books, setBooks] = useState<MedicalBook[]>(() => {
    try {
      const saved = localStorage.getItem('medden_books');
      if (saved) {
        const parsed: MedicalBook[] = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const sampleIds = new Set(['book-osteoporosis', 'book-cal-practical', 'book-goodman-gilman']);
          const cleaned = parsed.filter(
            (b) => !sampleIds.has(b.id) || b.isUserUploaded || Boolean(b.driveFileId) || b.storageProvider === 'google_drive'
          );
          if (cleaned.length !== parsed.length) {
            localStorage.setItem('medden_books', JSON.stringify(cleaned));
          }
          return cleaned;
        }
      }
    } catch {}
    return INITIAL_BOOKS;
  });

  const [tasks, setTasks] = useState<StudyTask[]>(() => {
    try {
      const saved = localStorage.getItem('medden_tasks');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const seedTaskIds = new Set(['task-1', 'task-2', 'task-3', 'task-4']);
          const cleaned = parsed.filter((t: any) => !seedTaskIds.has(t?.id));
          if (cleaned.length !== parsed.length) {
            localStorage.setItem('medden_tasks', JSON.stringify(cleaned));
          }
          return cleaned;
        }
      }
    } catch {}
    return [];
  });

  const [rosterEvents, setRosterEvents] = useState<RosterEvent[]>(() => {
    try {
      const saved = localStorage.getItem('medden_roster');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const seedRosterIds = new Set(['roster-1', 'roster-2', 'roster-3', 'roster-4', 'roster-5']);
          const cleaned = parsed.filter((r: any) => !seedRosterIds.has(r?.id));
          if (cleaned.length !== parsed.length) {
            localStorage.setItem('medden_roster', JSON.stringify(cleaned));
          }
          if (cleaned.length > 0 || localStorage.getItem('achiev_roster_seeded_v1') === '1') {
            return cleaned;
          }
        }
      }
      if (localStorage.getItem('achiev_roster_seeded_v1') !== '1') {
        const today = new Date();
        const sampleEvent: RosterEvent = {
          id: 'roster-sample-achiev-1',
          title: 'Pharmacology Case Seminar & Study Sprint',
          date: today.toISOString().split('T')[0],
          dayOfWeek: today.toLocaleDateString('en-US', { weekday: 'long' }),
          startTime: '09:00',
          endTime: '10:30',
          subject: 'Pharmacology',
          type: 'seminar',
          venue: 'Lecture Hall A · Ach1ev Sample',
        };
        localStorage.setItem('achiev_roster_seeded_v1', '1');
        localStorage.setItem('medden_roster', JSON.stringify([sampleEvent]));
        return [sampleEvent];
      }
    } catch {}
    return DEFAULT_ROSTER_EVENTS.length === 0 ? [] : [];
  });

  const [recycleBinItems, setRecycleBinItems] = useState<DeletedItem[]>(() => {
    try {
      const saved = localStorage.getItem('medden_recycle_bin');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const seedDelIds = new Set(['del-1', 'del-2', 'del-3']);
          const purgedIds = getPurgedNotebookIds();
          const cleaned = parsed.filter(
            (d: any) =>
              !seedDelIds.has(d?.id) &&
              !purgedIds.has(d?.id) &&
              !(d?.originalNotebookId && purgedIds.has(d.originalNotebookId))
          );
          if (cleaned.length !== parsed.length) {
            localStorage.setItem('medden_recycle_bin', JSON.stringify(cleaned));
          }
          return cleaned;
        }
      }
    } catch {}
    return [];
  });
  const recycleBinItemsRef = useRef<DeletedItem[]>(recycleBinItems);
  recycleBinItemsRef.current = recycleBinItems;

  const [isRosterModalOpen, setIsRosterModalOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isEyeBreakModalOpen, setIsEyeBreakModalOpen] = useState<boolean>(false);
  const [isGlobalGeminiOpen, setIsGlobalGeminiOpen] = useState<boolean>(false);

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const migrated =
        localStorage.getItem('achiev_defaults_v2') ?? localStorage.getItem('ach1ev_defaults_v2');
      if (!migrated) {
        localStorage.setItem('achiev_defaults_v2', '1');
        localStorage.setItem('medden_theme', 'light');
        localStorage.setItem('medden_active_design', '1');
        return false;
      }
      const saved = localStorage.getItem('medden_theme');
      return saved === 'dark';
    } catch {
      return false;
    }
  });

  const [breakConfig, setBreakConfig] = useState<BreakTimerConfig>(() => {
    try {
      const saved = localStorage.getItem('medden_break_config');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      intervalMinutes: 20,
      breakDurationSeconds: 20,
      soundEnabled: true,
      autoStartNext: true,
    };
  });
  const [secondsUntilBreak, setSecondsUntilBreak] = useState<number>(breakConfig.intervalMinutes * 60);

  const [activeDesign, setActiveDesign] = useState<DesignId>(() => {
    try {
      const saved = localStorage.getItem('medden_active_design');
      if (saved === '8') return '5';
      if (saved && ['1', '2', '3', '4', '5'].includes(saved)) {
        return saved as DesignId;
      }
    } catch {}
    return '1';
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const createAndOpenBlankNote = useCallback(() => {
    const limits = getPlanLimits();
    try {
      const raw = localStorage.getItem('medden_notebooks');
      const currentList = raw ? JSON.parse(raw) : [];
      if (Array.isArray(currentList) && currentList.length >= limits.maxNotes) {
        openSubscriptionUpgradeModal({
          title: `Note Limit Reached (${limits.maxNotes} Free Notes)`,
          message: 'Free tier includes up to 10 notes. Upgrade to ₹100/mo Scholar Pro for unlimited notes.',
          requiredPlanId: 'scholar-pro',
        });
        return;
      }
    } catch {}
    const today = new Date().toISOString().split('T')[0];
    const nowIso = new Date().toISOString();
    const ts = Date.now();
    const newNb: Notebook = {
      id: `nb-${ts}`,
      title: 'Untitled Clinical Note',
      subject: currentSubjectRef.current,
      coverTheme: 'botany',
      coverTitle: 'CLINICAL NOTE',
      coverSubtitle: 'Blank Note Sheet',
      coverColor: '#A47C43',
      paperType: 'ruled-thin',
      paperColor: 'beige',
      activePageIndex: 0,
      createdAt: today,
      updatedAt: nowIso,
      pages: [
        {
          id: `p-${ts}`,
          title: 'Untitled Clinical Note',
          contentHtml: '<p><br></p>',
          inkStrokes: [],
          screenshots: [],
          date: today,
          updatedAt: nowIso,
        },
      ],
    };
    setNotebooks((prev) => {
      const next = [newNb, ...prev];
      try {
        localStorage.setItem('medden_notebooks', JSON.stringify(next));
      } catch {}
      return next;
    });
    setActiveNotebookId(newNb.id);
    setActiveView('notebooks');
    setIsEditingNote(true);
  }, []);

  // Fulfill pending guest "Skip and create note" navigation triggered from login screen
  useEffect(() => {
    try {
      if (localStorage.getItem('achiev_pending_guest_new_note_v1') === '1') {
        localStorage.removeItem('achiev_pending_guest_new_note_v1');
        createAndOpenBlankNote();
      }
    } catch {}
  }, [createAndOpenBlankNote]);

  useEffect(() => {
    const handleOpenSub = (ev: Event) => {
      const detail = (ev as CustomEvent<UpgradeBannerDetail>)?.detail;
      setSubscriptionBanner(detail && detail.title ? detail : null);
      setIsSubscriptionModalOpen(true);
    };
    const handleSkipCreateNote = () => {
      createAndOpenBlankNote();
    };

    window.addEventListener('achiev_open_subscription', handleOpenSub);
    window.addEventListener('achiev_skip_create_note', handleSkipCreateNote);
    return () => {
      window.removeEventListener('achiev_open_subscription', handleOpenSub);
      window.removeEventListener('achiev_skip_create_note', handleSkipCreateNote);
    };
  }, [createAndOpenBlankNote]);

  const handleSelectDesign = (design: DesignId) => {
    setActiveDesign(design);
    localStorage.setItem('medden_active_design', design);
  };

  const handleRevertChanges = () => {
    setActiveDesign('1');
    localStorage.setItem('medden_active_design', '1');
    setOptionSlabs(INITIAL_OPTION_SLABS);
    localStorage.setItem('medden_option_slabs', JSON.stringify(INITIAL_OPTION_SLABS));
    setActiveView('home');
    setIsEditingNote(false);
    setToastMessage('Changes successfully reverted to Design 1 (Default)');
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
    }
    localStorage.setItem('medden_theme', isDarkMode ? 'dark' : 'light');
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    root.setAttribute('data-design', activeDesign);
    root.setAttribute('data-edition', '1');
    if (isDarkMode && activeDesign === '1') {
      root.classList.add('theme-1-dark');
    } else {
      root.classList.remove('theme-1-dark');
    }
  }, [isDarkMode, activeDesign]);

  useEffect(() => {
    const handleGlobalDarkToggle = () => setIsDarkMode((prev) => !prev);
    window.addEventListener('medden_toggle_dark', handleGlobalDarkToggle);
    return () => window.removeEventListener('medden_toggle_dark', handleGlobalDarkToggle);
  }, []);

  useEffect(() => {
    localStorage.setItem('medden_option_slabs', JSON.stringify(optionSlabs));
  }, [optionSlabs]);

  useEffect(() => {
    localStorage.setItem('medden_notebooks', JSON.stringify(notebooks));
  }, [notebooks]);

  useEffect(() => {
    localStorage.setItem('medden_books', JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    localStorage.setItem('medden_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('medden_roster', JSON.stringify(rosterEvents));
  }, [rosterEvents]);

  useEffect(() => {
    localStorage.setItem('medden_break_config', JSON.stringify(breakConfig));
  }, [breakConfig]);

  const hasHydratedCloudRef = useRef<string | null>(null);
  const isApplyingRemoteRef = useRef<boolean>(false);

  const hydrateWorkspaceFromCloud = useCallback(
    async (userId: string, seedIfEmpty: boolean) => {
      try {
        setSyncStatus('connecting');
        const snap = await fetchWorkspaceSnapshot(userId);
        if (!snap) {
          setSyncStatus('local-only');
          return;
        }

        isApplyingRemoteRef.current = true;

        const resolvedCloudEmail = user?.email || googleUser?.email || snap.profile?.email;
        const cloudSub = await fetchUserSubscriptionFromCloud(
          userId,
          resolvedCloudEmail
        );
        const owner = isCurrentUserOwner(resolvedCloudEmail);
        const friendEntry = !owner ? await refreshFriendAccessStatus(resolvedCloudEmail) : null;
        const resolvedSub = owner
          ? getOwnerSubscriptionRecord(user?.email || googleUser?.email || undefined)
          : friendEntry
          ? getFriendSubscriptionRecord(resolvedCloudEmail, friendEntry)
          : cloudSub || getStoredSubscription(resolvedCloudEmail) || undefined;
        if (cloudSub && !owner && !friendEntry) {
          saveUserSubscription(cloudSub, { dispatchEvent: false });
        }

        if (snap.profile) {
          const cloudEmail = snap.profile.email || user?.email || googleUser?.email;
          const cloudName = resolveInitialDisplayName({
            profileName: snap.profile.name,
            googleName: googleUser?.name,
            supaMeta: user?.user_metadata,
            phoneDisplayName: phoneUser?.displayName,
            email: cloudEmail,
          });
          const cloudUsername = isDefaultOrEmptyUsername(snap.profile.username)
            ? generateCoolUsername(cloudName, cloudEmail)
            : snap.profile.username;
          const mergedProfile: UserProfile = {
            ...snap.profile,
            name: cloudName,
            username: cloudUsername,
            phone:
              snap.profile.phone === '+91 9876543210' || snap.profile.phone === '9876543210'
                ? ''
                : snap.profile.phone,
            ...(cloudEmail ? { email: cloudEmail } : {}),
            ...(resolvedSub ? { subscription: resolvedSub } : {}),
          };
          setUserProfile(mergedProfile);
          try {
            localStorage.setItem('medden_user_profile', JSON.stringify(mergedProfile));
          } catch {}
          if (snap.profile.activeSubject) {
            setCurrentSubject(snap.profile.activeSubject);
          }
        } else if (seedIfEmpty) {
          if (resolvedSub) {
            setUserProfile((prev) => ({ ...prev, subscription: resolvedSub }));
          }
          await pushProfileToCloud(
            userId,
            { ...userProfile, email: user?.email || userProfile.email },
            {
              connected: driveAccount.connected,
              email: driveAccount.email,
              folderId: driveAccount.folderId,
            }
          );
        }

        const purgedIds = getPurgedNotebookIds();
        const seedNotebookIds = new Set(['nb-pharma-1', 'nb-pharma-2', 'nb-pharma-3', 'nb-pharma-4']);
        let filteredCloudNotebooks = snap.notebooks.filter(
          (n) =>
            !seedNotebookIds.has(n.id) &&
            !purgedIds.has(n.id) &&
            !recentlyTrashedIdsRef.current.has(n.id)
        );

        const cloudTrashIds = new Set(snap.trashedNotebooks.map((tr) => tr.id));
        const hasCloudSample = filteredCloudNotebooks.some(
          (n) =>
            n.id === DEFAULT_SAMPLE_NOTEBOOK_ID ||
            n.id.startsWith('sample-nb-') ||
            n.title?.includes('Antimicrobial Stewardship')
        );
        const isSampleBlocked =
          purgedIds.has(DEFAULT_SAMPLE_NOTEBOOK_ID) ||
          cloudTrashIds.has(DEFAULT_SAMPLE_NOTEBOOK_ID) ||
          recentlyTrashedIdsRef.current.has(DEFAULT_SAMPLE_NOTEBOOK_ID);

        if (
          seedIfEmpty &&
          !hasCloudSample &&
          !isSampleBlocked &&
          localStorage.getItem(DEFAULT_SAMPLE_SEEDED_KEY) !== '1'
        ) {
          filteredCloudNotebooks = [createDefaultSampleNotebook(), ...filteredCloudNotebooks];
          localStorage.setItem(DEFAULT_SAMPLE_SEEDED_KEY, '1');
        }

        if (filteredCloudNotebooks.length > 0) {
          notebooksRef.current = filteredCloudNotebooks;
          setNotebooks(filteredCloudNotebooks);
          localStorage.setItem('medden_notebooks', JSON.stringify(filteredCloudNotebooks));
          setActiveNotebookId((prevId) =>
            filteredCloudNotebooks.some((n) => n.id === prevId) ? prevId : filteredCloudNotebooks[0].id
          );
          if (seedIfEmpty && snap.notebooks.length === 0) {
            await pushNotebooksToCloud(userId, filteredCloudNotebooks);
          }
        } else if (!seedIfEmpty) {
          notebooksRef.current = [];
          setNotebooks([]);
          localStorage.setItem('medden_notebooks', JSON.stringify([]));
          setActiveNotebookId('');
        } else if (seedIfEmpty && notebooksRef.current.length > 0) {
          await pushNotebooksToCloud(userId, notebooksRef.current);
        }

        const filteredCloudTrashed = snap.trashedNotebooks.filter(
          (tr) => !purgedIds.has(tr.id) && !purgedIds.has(`del-${tr.id}`)
        );
        if (filteredCloudTrashed.length > 0) {
          const mappedTrash: DeletedItem[] = filteredCloudTrashed.map((tr) => ({
            id: `del-${tr.id}`,
            originalNotebookId: tr.id,
            title: tr.title,
            type: 'notebook',
            subject: tr.subject,
            deletedAt: tr.deletedAt,
          }));
          recycleBinItemsRef.current = mappedTrash;
          setRecycleBinItems(mappedTrash);
          localStorage.setItem('medden_recycle_bin', JSON.stringify(mappedTrash));
        } else if (!seedIfEmpty) {
          recycleBinItemsRef.current = [];
          setRecycleBinItems([]);
          localStorage.removeItem('medden_recycle_bin');
        }

        // Ensure any locally purged notebooks that still linger in cloud get cleaned up
        for (const tr of snap.trashedNotebooks) {
          if (purgedIds.has(tr.id)) {
            deleteNotebookPermanentlyInCloud(userId, tr.id).catch(() => {});
          }
        }
        for (const nb of snap.notebooks) {
          if (purgedIds.has(nb.id)) {
            deleteNotebookPermanentlyInCloud(userId, nb.id).catch(() => {});
          }
        }

        if (snap.books.length > 0) {
          setBooks(snap.books);
        } else if (seedIfEmpty && books.length > 0) {
          await pushBooksToCloud(userId, books);
        }

        if (snap.tasks.length > 0) {
          setTasks(snap.tasks);
        } else if (seedIfEmpty && tasks.length > 0) {
          await pushTasksToCloud(userId, tasks);
        }

        if (snap.rosterEvents.length > 0) {
          setRosterEvents(snap.rosterEvents);
        } else if (seedIfEmpty && rosterEvents.length > 0) {
          await pushRosterToCloud(userId, rosterEvents);
        }

        if (snap.optionSlabs.length > 0) {
          setOptionSlabs(snap.optionSlabs);
        } else if (seedIfEmpty && optionSlabs.length > 0) {
          await pushSlabsToCloud(userId, optionSlabs);
        }

        hasHydratedCloudRef.current = userId;
        setSyncStatus('synced');
        setLastSyncedAt(new Date().toISOString());
      } catch {
        setSyncStatus('error');
      } finally {
        setTimeout(() => {
          isApplyingRemoteRef.current = false;
        }, 300);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user?.email]
  );

  useEffect(() => {
    const uid = user?.id;
    if (!uid) {
      hasHydratedCloudRef.current = null;
      return;
    }

    hydrateWorkspaceFromCloud(uid, true);

    let refreshTimer: number | null = null;
    const unsubscribe = subscribeToRealtimeWorkspace(uid, () => {
      if (refreshTimer) window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        hydrateWorkspaceFromCloud(uid, false);
      }, 450);
    });

    return () => {
      if (refreshTimer) window.clearTimeout(refreshTimer);
      unsubscribe();
    };
  }, [user?.id, hydrateWorkspaceFromCloud]);

  useEffect(() => {
    const uid = user?.id;
    if (!uid || hasHydratedCloudRef.current !== uid || isApplyingRemoteRef.current) return;
    const t = window.setTimeout(async () => {
      try {
        setSyncStatus('syncing');
        const purgedIds = getPurgedNotebookIds();
        const safeToPush = notebooks.filter(
          (nb) => !purgedIds.has(nb.id) && !recentlyTrashedIdsRef.current.has(nb.id)
        );
        await pushNotebooksToCloud(uid, safeToPush);
        setSyncStatus('synced');
        setLastSyncedAt(new Date().toISOString());
      } catch {
        setSyncStatus('error');
      }
    }, 900);
    return () => window.clearTimeout(t);
  }, [notebooks, user?.id, setSyncStatus, setLastSyncedAt]);

  useEffect(() => {
    const uid = user?.id;
    if (!uid || hasHydratedCloudRef.current !== uid || isApplyingRemoteRef.current) return;
    const t = window.setTimeout(async () => {
      try {
        setSyncStatus('syncing');
        await pushBooksToCloud(uid, books);
        setSyncStatus('synced');
        setLastSyncedAt(new Date().toISOString());
      } catch {
        setSyncStatus('error');
      }
    }, 800);
    return () => window.clearTimeout(t);
  }, [books, user?.id, setSyncStatus, setLastSyncedAt]);

  useEffect(() => {
    const uid = user?.id;
    if (!uid || hasHydratedCloudRef.current !== uid || isApplyingRemoteRef.current) return;
    const t = window.setTimeout(async () => {
      try {
        setSyncStatus('syncing');
        await pushTasksToCloud(uid, tasks);
        setSyncStatus('synced');
        setLastSyncedAt(new Date().toISOString());
      } catch {
        setSyncStatus('error');
      }
    }, 800);
    return () => window.clearTimeout(t);
  }, [tasks, user?.id, setSyncStatus, setLastSyncedAt]);

  useEffect(() => {
    const uid = user?.id;
    if (!uid || hasHydratedCloudRef.current !== uid || isApplyingRemoteRef.current) return;
    const t = window.setTimeout(async () => {
      try {
        setSyncStatus('syncing');
        await pushRosterToCloud(uid, rosterEvents);
        setSyncStatus('synced');
        setLastSyncedAt(new Date().toISOString());
      } catch {
        setSyncStatus('error');
      }
    }, 800);
    return () => window.clearTimeout(t);
  }, [rosterEvents, user?.id, setSyncStatus, setLastSyncedAt]);

  useEffect(() => {
    const uid = user?.id;
    if (!uid || hasHydratedCloudRef.current !== uid || isApplyingRemoteRef.current) return;
    const t = window.setTimeout(async () => {
      try {
        setSyncStatus('syncing');
        await pushSlabsToCloud(uid, optionSlabs);
        setSyncStatus('synced');
        setLastSyncedAt(new Date().toISOString());
      } catch {
        setSyncStatus('error');
      }
    }, 900);
    return () => window.clearTimeout(t);
  }, [optionSlabs, user?.id, setSyncStatus, setLastSyncedAt]);

  useEffect(() => {
    const uid = user?.id;
    if (!uid || hasHydratedCloudRef.current !== uid || isApplyingRemoteRef.current) return;
    const t = window.setTimeout(async () => {
      try {
        await pushProfileToCloud(
          uid,
          { ...userProfile, activeSubject: currentSubject, email: user?.email || userProfile.email },
          {
            connected: driveAccount.connected,
            email: driveAccount.email,
            folderId: driveAccount.folderId,
          }
        );
      } catch {
        setSyncStatus('error');
      }
    }, 900);
    return () => window.clearTimeout(t);
  }, [
    userProfile,
    currentSubject,
    driveAccount.connected,
    driveAccount.email,
    driveAccount.folderId,
    user?.id,
    user?.email,
    setSyncStatus,
  ]);

  const handleSyncAllNow = async () => {
    if (!user?.id) return;
    setSyncStatus('syncing');
    try {
      await Promise.all([
        pushProfileToCloud(
          user.id,
          { ...userProfile, activeSubject: currentSubject, email: user.email || userProfile.email },
          {
            connected: driveAccount.connected,
            email: driveAccount.email,
            folderId: driveAccount.folderId,
          }
        ),
        pushNotebooksToCloud(user.id, notebooks),
        pushBooksToCloud(user.id, books),
        pushTasksToCloud(user.id, tasks),
        pushRosterToCloud(user.id, rosterEvents),
        pushSlabsToCloud(user.id, optionSlabs),
      ]);
      setSyncStatus('synced');
      setLastSyncedAt(new Date().toISOString());
      setToastMessage('Workspace synced with Supabase Cloud');
      setTimeout(() => setToastMessage(null), 3000);
    } catch (err) {
      setSyncStatus('error');
      throw err;
    }
  };

  const handleAddBook = (newBook: MedicalBook) => {
    setBooks((prev) => {
      const updated = [newBook, ...prev.filter((b) => b.id !== newBook.id)];
      localStorage.setItem('medden_books', JSON.stringify(updated));
      return updated;
    });
  };

  const handleUpdateBook = (updatedBook: MedicalBook) => {
    setBooks((prev) => {
      const exists = prev.some((b) => b.id === updatedBook.id);
      const updated = exists
        ? prev.map((b) => (b.id === updatedBook.id ? updatedBook : b))
        : [updatedBook, ...prev];
      localStorage.setItem('medden_books', JSON.stringify(updated));
      return updated;
    });
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsUntilBreak((prev) => {
        if (prev <= 1) {
          setIsEyeBreakModalOpen(true);
          return breakConfig.intervalMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [breakConfig.intervalMinutes]);

  // Prevent window, document, or fixed layout shells from ever scrolling sidebars/headers off-screen
  useEffect(() => {
    const clampShellScroll = (e: Event) => {
      if (window.scrollY !== 0 || window.scrollX !== 0) {
        window.scrollTo(0, 0);
      }
      if (document.documentElement.scrollTop !== 0) {
        document.documentElement.scrollTop = 0;
      }
      if (document.body.scrollTop !== 0) {
        document.body.scrollTop = 0;
      }
      const rootEl = document.getElementById('root');
      if (rootEl && rootEl.scrollTop !== 0) {
        rootEl.scrollTop = 0;
      }
      const target = e.target as HTMLElement | null;
      if (target && target instanceof HTMLElement && target.scrollTop !== 0) {
        const computed = window.getComputedStyle(target);
        if (computed.overflowY === 'hidden' || computed.overflow === 'hidden') {
          target.scrollTop = 0;
        }
      }
    };
    window.addEventListener('scroll', clampShellScroll, { capture: true, passive: true });
    return () => window.removeEventListener('scroll', clampShellScroll, { capture: true });
  }, []);

  const formatCountdown = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleSnoozeBreak = (minutes: number) => {
    setSecondsUntilBreak(minutes * 60);
    setIsEyeBreakModalOpen(false);
  };

  const activeNotebook: Notebook | undefined =
    notebooks.find((nb) => nb.id === activeNotebookId) || notebooks[0];

  const handleUpdateNotebook = (updatedNb: Notebook) => {
    setNotebooks((prev) => {
      const exists = prev.some((nb) => nb.id === updatedNb.id);
      return exists ? prev.map((nb) => (nb.id === updatedNb.id ? updatedNb : nb)) : [updatedNb, ...prev];
    });
    setActiveNotebookId((curr) => curr || updatedNb.id);
  };

  const handleCreateNotebook = (newNb: Notebook) => {
    setNotebooks([newNb, ...notebooks]);
    setActiveNotebookId(newNb.id);
    setIsEditingNote(true);
  };

  const handleDeleteNotebooks = (ids: string[]) => {
    if (!ids || ids.length === 0) return;
    const idSet = new Set(ids);
    const current = notebooksRef.current;
    const toDelete = current.filter((nb) => idSet.has(nb.id));
    const filtered = current.filter((nb) => !idSet.has(nb.id));

    ids.forEach((id) => recentlyTrashedIdsRef.current.add(id));

    notebooksRef.current = filtered;
    setNotebooks(filtered);
    try {
      localStorage.setItem('medden_notebooks', JSON.stringify(filtered));
      const folderMapRaw = localStorage.getItem('achiev_notebook_folder_map_v1');
      if (folderMapRaw) {
        const folderMap = JSON.parse(folderMapRaw);
        ids.forEach((id) => delete folderMap[id]);
        localStorage.setItem('achiev_notebook_folder_map_v1', JSON.stringify(folderMap));
      }
    } catch {}

    if (idSet.has(activeNotebookId)) {
      setActiveNotebookId(filtered[0]?.id || '');
    }

    if (toDelete.length > 0) {
      const nowDate = new Date().toISOString().split('T')[0];
      const nowMs = Date.now();
      setRecycleBinItems((prev) => {
        const existingOrigIds = new Set(prev.map((i) => i.originalNotebookId).filter(Boolean));
        const newEntries: DeletedItem[] = toDelete
          .filter((nb) => !existingOrigIds.has(nb.id))
          .map((nb, idx) => ({
            id: `del-${nb.id}-${nowMs}-${idx}`,
            originalNotebookId: nb.id,
            title: nb.title,
            type: 'notebook' as const,
            subject: nb.subject,
            deletedAt: nowDate,
          }));
        const updated = [...newEntries, ...prev];
        recycleBinItemsRef.current = updated;
        localStorage.setItem('medden_recycle_bin', JSON.stringify(updated));
        return updated;
      });
    }

    if (user?.id) {
      ids.forEach((id) => {
        markNotebookTrashedInCloud(user.id, id, true).catch(() => {});
      });
    }
  };

  const handleDeleteNotebook = (id: string) => {
    handleDeleteNotebooks([id]);
  };

  const handleRestoreRecycleItem = (item: DeletedItem) => {
    if (item.originalNotebookId) {
      recentlyTrashedIdsRef.current.delete(item.originalNotebookId);
      const purgedIds = getPurgedNotebookIds();
      if (purgedIds.delete(item.originalNotebookId)) {
        savePurgedNotebookIds(purgedIds);
      }
    }
    setRecycleBinItems((prev) => {
      const updated = prev.filter((i) => i.id !== item.id);
      recycleBinItemsRef.current = updated;
      localStorage.setItem('medden_recycle_bin', JSON.stringify(updated));
      return updated;
    });

    if (item.type === 'notebook') {
      const restoredId = item.originalNotebookId || `restored-${item.id}`;
      const restoredNb: Notebook = {
        id: restoredId,
        title: item.title,
        subject: (item.subject as SubjectCourse) || currentSubject,
        coverTheme: 'astronomy',
        coverTitle: item.title,
        coverSubtitle: 'Restored from Recycle Bin',
        coverColor: '#1e3a8a',
        paperType: 'ruled-thin',
        paperColor: 'beige',
        activePageIndex: 0,
        createdAt: item.deletedAt,
        updatedAt: new Date().toISOString().split('T')[0],
        pages: [
          {
            id: `p-${Date.now()}`,
            title: item.title,
            contentHtml: `<h2>${item.title}</h2><p>Restored from Recycle Bin on ${new Date().toLocaleDateString()}.</p>`,
            inkStrokes: [],
            screenshots: [],
            date: new Date().toISOString().split('T')[0],
            updatedAt: new Date().toISOString().split('T')[0],
          },
        ],
      };
      const updatedNbs = [restoredNb, ...notebooksRef.current.filter((n) => n.id !== restoredId)];
      notebooksRef.current = updatedNbs;
      setNotebooks(updatedNbs);
      localStorage.setItem('medden_notebooks', JSON.stringify(updatedNbs));
      if (user?.id && item.originalNotebookId) {
        markNotebookTrashedInCloud(user.id, item.originalNotebookId, false).catch(() => {});
      }
    }
  };

  const handlePermanentDeleteRecycleItem = (id: string) => {
    const target = recycleBinItemsRef.current.find((i) => i.id === id);
    const purgedIds = getPurgedNotebookIds();
    purgedIds.add(id);
    if (target?.originalNotebookId) {
      purgedIds.add(target.originalNotebookId);
      recentlyTrashedIdsRef.current.add(target.originalNotebookId);
      const remainingNbs = notebooksRef.current.filter((n) => n.id !== target.originalNotebookId);
      if (remainingNbs.length !== notebooksRef.current.length) {
        notebooksRef.current = remainingNbs;
        setNotebooks(remainingNbs);
        localStorage.setItem('medden_notebooks', JSON.stringify(remainingNbs));
      }
    }
    savePurgedNotebookIds(purgedIds);

    if (user?.id && target?.originalNotebookId) {
      deleteNotebookPermanentlyInCloud(user.id, target.originalNotebookId).catch(() => {});
    }
    setRecycleBinItems((prev) => {
      const updated = prev.filter((i) => i.id !== id);
      recycleBinItemsRef.current = updated;
      localStorage.setItem('medden_recycle_bin', JSON.stringify(updated));
      return updated;
    });
  };

  const handleEmptyRecycleBin = () => {
    const currentTrash = recycleBinItemsRef.current;
    const purgedIds = getPurgedNotebookIds();
    const origIds: string[] = [];
    for (const item of currentTrash) {
      purgedIds.add(item.id);
      if (item.originalNotebookId) {
        purgedIds.add(item.originalNotebookId);
        recentlyTrashedIdsRef.current.add(item.originalNotebookId);
        origIds.push(item.originalNotebookId);
      }
    }
    savePurgedNotebookIds(purgedIds);

    if (origIds.length > 0) {
      const origSet = new Set(origIds);
      const remainingNbs = notebooksRef.current.filter((n) => !origSet.has(n.id));
      if (remainingNbs.length !== notebooksRef.current.length) {
        notebooksRef.current = remainingNbs;
        setNotebooks(remainingNbs);
        localStorage.setItem('medden_notebooks', JSON.stringify(remainingNbs));
      }
    }

    if (user?.id) {
      emptyTrashedNotebooksInCloud(user.id).catch(() => {});
      origIds.forEach((origId) => {
        deleteNotebookPermanentlyInCloud(user.id, origId).catch(() => {});
      });
    }
    recycleBinItemsRef.current = [];
    setRecycleBinItems([]);
    localStorage.removeItem('medden_recycle_bin');
  };

  const handleSnipToActiveNote = (snippet: SnippetScreenshot) => {
    const safeTitle = (snippet.sourceBookTitle || 'Snipped Excerpt')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    const safeCaption = (snippet.caption || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br/>');

    const snippetHtml = `
      <div style="margin: 12px 0; border: 1px solid #1e222d; border-radius: 6px; overflow: hidden; background: #0f1118;">
        <div style="background: #171b26; padding: 4px 8px; font-size: 11px; font-weight: bold; color: #94a3b8;">
          📸 ${safeTitle}
        </div>
        ${snippet.dataUrl ? `<img src="${snippet.dataUrl}" style="width: 100%; max-height: 280px; object-fit: contain; display: block;" alt="Snippet" />` : ''}
        ${safeCaption ? `<div style="padding: 8px 10px; font-size: 12px; color: #e2e8f0; line-height: 1.45;">${safeCaption}</div>` : ''}
      </div>
      <p><br/></p>
    `;

    if (!activeNotebook) {
      const today = new Date().toISOString().split('T')[0];
      const nowIso = new Date().toISOString();
      const newNb: Notebook = {
        id: `nb-${Date.now()}`,
        title: 'Snipped Notes',
        subject: currentSubject,
        coverTheme: 'botany',
        coverTitle: 'SNIPPED NOTES',
        coverSubtitle: 'Personal Study Notes',
        coverColor: '#A47C43',
        paperType: 'ruled-thin',
        paperColor: 'beige',
        activePageIndex: 0,
        createdAt: today,
        updatedAt: nowIso,
        pages: [
          {
            id: `p-${Date.now()}`,
            title: 'Page 1',
            contentHtml: snippetHtml,
            date: today,
            updatedAt: nowIso,
            screenshots: [snippet],
            inkStrokes: [],
          },
        ],
      };
      setNotebooks((prev) => [newNb, ...prev]);
      setActiveNotebookId(newNb.id);
      return;
    }

    const pages: NotePage[] = (activeNotebook.pages && activeNotebook.pages.length > 0)
      ? activeNotebook.pages
      : [{
          id: 'p-default',
          title: 'Page 1',
          contentHtml: '',
          date: new Date().toISOString().split('T')[0],
          updatedAt: new Date().toISOString(),
          screenshots: [],
          inkStrokes: [],
        }];
    const currentPageIndex = Math.min(activeNotebook.activePageIndex || 0, pages.length - 1);
    const currentPage = pages[currentPageIndex] || pages[0];
    const updatedScreenshots = [...(currentPage.screenshots || []), snippet];

    const updatedPages = [...pages];
    updatedPages[currentPageIndex] = {
      ...currentPage,
      screenshots: updatedScreenshots,
      contentHtml: (currentPage.contentHtml || '') + snippetHtml,
    };

    handleUpdateNotebook({
      ...activeNotebook,
      pages: updatedPages,
    });
  };

  const handleOpenNotebook = (id: string) => {
    const targetNb = notebooks.find((nb) => nb.id === id);
    if (targetNb) {
      const updatedNb = {
        ...targetNb,
        updatedAt: new Date().toISOString(),
      };
      const rest = notebooks.filter((nb) => nb.id !== id);
      const reordered = [updatedNb, ...rest];
      setNotebooks(reordered);
      localStorage.setItem('medden_notebooks', JSON.stringify(reordered));
    }
    setActiveNotebookId(id);
    setActiveView('notebooks');
    setIsEditingNote(true);
  };

  const handleCreateBlankNote = () => {
    const limits = getPlanLimits();
    const userCreatedNotesCount = notebooks.filter((n) => !n.id.startsWith('sample-nb-')).length;
    if (userCreatedNotesCount >= limits.maxNotes) {
      openSubscriptionUpgradeModal({
        title: `Basic Plan Limit Reached (${limits.maxNotes} Notes)`,
        message: 'You have created 10 notes on the Basic plan. Upgrade to ₹100/mo Pro for unlimited notebooks.',
        requiredPlanId: 'scholar-pro',
      });
      return;
    }
    const today = new Date().toISOString().split('T')[0];
    const nowIso = new Date().toISOString();
    const newNb: Notebook = {
      id: `nb-${Date.now()}`,
      title: 'Untitled Clinical Note',
      subject: currentSubject,
      coverTheme: 'botany',
      coverTitle: 'CLINICAL NOTE',
      coverSubtitle: 'Blank Note Sheet',
      coverColor: '#A47C43',
      paperType: 'ruled-thin',
      paperColor: 'beige',
      activePageIndex: 0,
      createdAt: today,
      updatedAt: nowIso,
      pages: [
        {
          id: `p-${Date.now()}`,
          title: 'Untitled Clinical Note',
          contentHtml: '<p><br></p>',
          inkStrokes: [],
          screenshots: [],
          date: today,
          updatedAt: nowIso,
        },
      ],
    };
    const updated = [newNb, ...notebooks];
    setNotebooks(updated);
    localStorage.setItem('medden_notebooks', JSON.stringify(updated));
    setActiveNotebookId(newNb.id);
    setActiveView('notebooks');
    setIsEditingNote(true);
  };

  const handleCreateQuickNote = () => {
    handleCreateBlankNote();
  };

  const handleToggleTask = (taskId: string) => {
    setTasks(tasks.map((t) => (t.id === taskId ? { ...t, completed: !t.completed } : t)));
  };

  const handleAddTask = (task: StudyTask) => {
    setTasks([task, ...tasks]);
  };

  const handleExportNotes = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(notebooks, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `Achiev_Clinical_Notes_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleResetSession = () => {
    if (confirm('Reset Achiev workspace and clear all local data?')) {
      localStorage.clear();
      setOptionSlabs(INITIAL_OPTION_SLABS);
      setNotebooks([]);
      setBooks([]);
      setTasks([]);
      setRosterEvents([]);
      setRecycleBinItems([]);
      setActiveNotebookId('');
      setIsSettingsOpen(false);
    }
  };

  const activeThemeMeta = getThemeMeta(activeDesign);
  const themeWallpaperUri = isDarkMode ? activeThemeMeta.darkWallpaperUri : activeThemeMeta.lightWallpaperUri;
  const appWallpaperUri = customWallpaperUri || themeWallpaperUri;
  // Exact Theme 1 parity: 0.96 in light mode, 0.92 in dark mode across all Themes 1–5
  const appWallpaperOpacity = customWallpaperUri
    ? customWallpaperOpacity
    : isDarkMode
      ? 0.92
      : 0.96;

  return (
    <div
      className="flex h-[100dvh] w-full overflow-hidden bg-[var(--th-bg)] text-[var(--th-ink)] relative transition-colors"
      data-active-design={activeDesign}
      data-active-view={activeView}
    >
      <div className="dark-ambient-backdrop opacity-0 dark:opacity-100 transition-opacity duration-700">
        <div className="dark-ambient-mesh-1" />
        <div className="dark-ambient-mesh-2" />
      </div>
      {appWallpaperUri && activeView !== 'leisure' && (
        <div
          className="app-theme-wallpaper"
          aria-hidden="true"
          style={{
            zIndex: 1,
            backgroundImage: appWallpaperUri,
            backgroundSize: 'cover',
            backgroundPosition: 'center center',
            backgroundRepeat: 'no-repeat',
            opacity: appWallpaperOpacity,
            filter: undefined,
          }}
        />
      )}

      {!isNoteFullscreen && (
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
          isDarkMode={isDarkMode}
          isGuestOnly={isGuestOnly}
          activeDesign={activeDesign}
          activeView={
            isEditingNote || activeView === 'make-note' || activeView === 'pen-studio'
              ? 'make-note'
              : activeView === 'pdf-workspace'
                ? 'read'
                : activeView
          }
          isSettingsActive={activeView === 'settings' || isSettingsOpen}
          onNavigate={(view) => {
            if (isGuestOnly && (view === 'settings' || view === 'recycle-bin')) {
              exitGuestToLogin();
              return;
            }
            if (view === 'community' && !getPlanLimits().canAccessClub) {
              openSubscriptionUpgradeModal({
                title: "Achiever's Club Requires Pro (₹100/mo)",
                message: "Basic accounts can read, take up to 10 notes, and upload 5 files. Upgrade to ₹100/mo Pro to join Achiever's Club study circles.",
                requiredPlanId: 'scholar-pro',
              });
              return;
            }
            setIsSettingsOpen(false);
            if (view === 'make-note') {
              handleCreateBlankNote();
            } else {
              setIsEditingNote(false);
              setActiveView(view as any);
            }
          }}
          currentSubject={currentSubject}
          onSelectSubject={setCurrentSubject}
          userProfile={userProfile}
          onOpenSettings={() => {
            if (isGuestOnly) {
              exitGuestToLogin();
              return;
            }
            setIsEditingNote(false);
            setIsSettingsOpen(false);
            setSettingsInitialTab('profile');
            setActiveView('settings');
          }}
        />
      )}

      <div className={`flex-1 min-w-0 flex flex-col h-[100dvh] overflow-hidden relative ${isNoteFullscreen ? '' : 'z-10'}`}>
        {!isNoteFullscreen && (
          <WindowsHeader
            isSidebarOpen={isSidebarOpen}
            onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            activeView={
              activeView === 'pen-studio'
                ? 'make-note'
                : activeView === 'pdf-workspace'
                  ? 'read'
                  : activeView
            }
            currentSubject={currentSubject}
            isDarkMode={isDarkMode}
            onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
            breakTimerCountdown={formatCountdown(secondsUntilBreak)}
            onTriggerEyeBreak={() => setIsEyeBreakModalOpen(true)}
            onOpenSettings={() => {
              if (isGuestOnly) {
                exitGuestToLogin();
                return;
              }
              setIsEditingNote(false);
              setIsSettingsOpen(false);
              setSettingsInitialTab('profile');
              setActiveView('settings');
            }}
            onOpenCloudSettings={() => {
              if (isGuestOnly) {
                exitGuestToLogin();
                return;
              }
              setIsEditingNote(false);
              setIsSettingsOpen(false);
              setSettingsInitialTab('cloud-sync');
              setActiveView('settings');
            }}
            onLogout={signOut}
            activeDesign={activeDesign}
            onSelectDesign={handleSelectDesign}
            onRevertChanges={handleRevertChanges}
            onOpenAskGemini={() => setIsGlobalGeminiOpen(true)}
          />
        )}

        <main className={`flex-1 min-h-0 overflow-hidden flex flex-col ${isNoteFullscreen ? '' : 'pb-14 md:pb-0'}`}>
          {(() => {
            const isGuestPreviewingLayout =
              !isNoteFullscreen &&
              isGuestOnly && !(activeView === 'make-note' || (activeView === 'notebooks' && isEditingNote));

            return (
              <>
                {isGuestPreviewingLayout && (
                  <div className="shrink-0 z-30 flex items-center justify-between gap-2 px-3 sm:px-4 py-1.5 border-b border-amber-500/35 bg-[#1e120a]/92 text-[#f6e8d0] text-[11px]">
                    <span className="truncate font-medium">
                      <strong className="text-amber-300">Layout Preview Mode</strong> — Sign in to use this section, or switch to{' '}
                      <span className="underline decoration-amber-400/70">Create Note</span> to write freely.
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={handleCreateBlankNote}
                        className="px-2.5 py-1 rounded-lg bg-[#f3d9a8]/15 hover:bg-[#f3d9a8]/25 border border-amber-300/35 text-[#fbe8c3] font-semibold transition-colors cursor-pointer"
                      >
                        Create Note
                      </button>
                      <button
                        type="button"
                        onClick={exitGuestToLogin}
                        className="px-2.5 py-1 rounded-lg bg-[#d99b3d] hover:bg-[#c5882b] text-[#1a0d05] font-bold transition-colors cursor-pointer"
                      >
                        Sign In
                      </button>
                    </div>
                  </div>
                )}

                <div
                  className="flex-1 min-h-0 w-full flex overflow-hidden relative backdrop-blur-md bg-stone-50/70 dark:bg-[#120a06]/80 border-t border-stone-200/40 dark:border-[#382518]/50"
                  data-guest-preview={isGuestPreviewingLayout ? 'true' : undefined}
                  onClickCapture={(e) => {
                    if (!isGuestPreviewingLayout) return;
                    e.preventDefault();
                    e.stopPropagation();
                    exitGuestToLogin();
                  }}
                  onMouseDownCapture={(e) => {
                    if (!isGuestPreviewingLayout) return;
                    const target = e.target as HTMLElement | null;
                    if (target?.closest('input, textarea, select, [contenteditable="true"]')) {
                      e.preventDefault();
                      e.stopPropagation();
                      exitGuestToLogin();
                    }
                  }}
                  onSubmitCapture={(e) => {
                    if (!isGuestPreviewingLayout) return;
                    e.preventDefault();
                    e.stopPropagation();
                    exitGuestToLogin();
                  }}
                  onKeyDownCapture={(e) => {
                    if (!isGuestPreviewingLayout) return;
                    const scrollKeys = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']);
                    if (!scrollKeys.has(e.key)) {
                      e.preventDefault();
                      e.stopPropagation();
                      if (e.key === 'Enter' || e.key === ' ') exitGuestToLogin();
                    }
                  }}
                >
                  <Suspense fallback={<div className="flex-1 flex items-center justify-center text-xs font-mono opacity-60">Loading workspace...</div>}>
                    {activeView === 'home' && (
                      <MyDenHome
                        userProfile={userProfile}
                        currentSubject={currentSubject}
                        onSelectSubject={setCurrentSubject}
                        optionSlabs={optionSlabs}
                        onUpdateOptionSlabs={setOptionSlabs}
                        tasks={tasks}
                        onToggleTask={handleToggleTask}
                        onAddTask={handleAddTask}
                        notebooks={notebooks}
                        books={books}
                        onOpenNotebook={handleOpenNotebook}
                        onOpenStudio={(actionType) => {
                          if (actionType === 'new-note') {
                            handleCreateQuickNote();
                          } else {
                            setActiveView('notebooks');
                            setIsEditingNote(true);
                          }
                        }}
                        onOpenRosterModal={() => {
                          setIsEditingNote(false);
                          setActiveView('roster');
                        }}
                        onOpenSettings={() => {
                          if (isGuestOnly) {
                            exitGuestToLogin();
                            return;
                          }
                          setIsEditingNote(false);
                          setIsSettingsOpen(false);
                          setSettingsInitialTab('profile');
                          setActiveView('settings');
                        }}
                        onNavigate={(view) => {
                          if (view === 'community' && !getPlanLimits().canAccessClub) {
                            openSubscriptionUpgradeModal({
                              title: "Achiever's Club Requires Pro (₹100/mo)",
                              message: "Upgrade to ₹100/mo Pro to join Achiever's Club study circles and peer feeds.",
                              requiredPlanId: 'scholar-pro',
                            });
                            return;
                          }
                          setIsEditingNote(false);
                          setIsSettingsOpen(false);
                          setActiveView(view as any);
                        }}
                        rosterEvents={rosterEvents}
                        breakTimerCountdown={formatCountdown(secondsUntilBreak)}
                        onTriggerEyeBreak={() => setIsEyeBreakModalOpen(true)}
                        activeDesign={activeDesign}
                        onSelectDesign={handleSelectDesign}
                        onRevertChanges={handleRevertChanges}
                        isDarkMode={isDarkMode}
                        onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
                      />
                    )}

                    {activeView === 'read' && (
                      <ReadStudioView
                        currentSubject={currentSubject}
                        books={books}
                        onAddBook={handleAddBook}
                        onSnipToNote={handleSnipToActiveNote}
                        onOpenStudio={() => {
                          setActiveView('notebooks');
                          setIsEditingNote(true);
                        }}
                        onNavigateToShelf={() => setActiveView('library')}
                        isDarkMode={isDarkMode}
                      />
                    )}

                    {(activeView === 'notebooks' || activeView === 'make-note') && (
                      (isEditingNote || activeView === 'make-note') ? (
                        <div className="flex-1 flex flex-col h-full w-full overflow-hidden bg-transparent transition-colors">
                          <RichNoteEditor
                            notebook={activeNotebook}
                            onUpdateNotebook={handleUpdateNotebook}
                            onDeleteNotebook={handleDeleteNotebook}
                            activePageIndex={activeNotebook?.activePageIndex || 0}
                            onSelectPage={(idx) => activeNotebook && handleUpdateNotebook({ ...activeNotebook, activePageIndex: idx })}
                            books={books}
                            onBack={() => {
                              setIsEditingNote(false);
                              setActiveView('home');
                            }}
                            activeDesign={activeDesign}
                            onSelectDesign={handleSelectDesign}
                          />
                        </div>
                      ) : (
                        <NotebookShelfView
                          notebooks={notebooks}
                          activeNotebookId={activeNotebookId}
                          onSelectNotebook={handleOpenNotebook}
                          onUpdateNotebook={handleUpdateNotebook}
                          onCreateNotebook={handleCreateNotebook}
                          onDeleteNotebook={handleDeleteNotebook}
                          currentSubject={currentSubject}
                          activeDesign={activeDesign}
                          onSelectDesign={handleSelectDesign}
                          isDarkMode={isDarkMode}
                        />
                      )
                    )}

                    {activeView === 'library' && (
                      <LibraryView
                        isDarkMode={isDarkMode}
                        activeDesign={activeDesign}
                        currentSubject={currentSubject}
                        onSelectSubject={setCurrentSubject}
                        books={books}
                        onAddBook={handleAddBook}
                        onUpdateBook={handleUpdateBook}
                        notebooks={notebooks}
                        onUpdateNotebook={handleUpdateNotebook}
                        onNavigate={(view) => setActiveView(view)}
                        onOpenNotebook={(id) => {
                          setActiveNotebookId(id);
                          setActiveView('notebooks');
                          setIsEditingNote(true);
                        }}
                        onOpenStudio={(action) => {
                          if (action === 'new-note') {
                            handleCreateQuickNote();
                          } else {
                            setActiveView('notebooks');
                            setIsEditingNote(true);
                          }
                        }}
                        onSnipToNote={handleSnipToActiveNote}
                      />
                    )}

                    {activeView === 'my-library' && (
                      <LibraryWorkspaceView
                        notebooks={notebooks}
                        books={books}
                        currentSubject={currentSubject}
                        onOpenNotebook={(nb) => handleOpenNotebook(nb.id)}
                        onCreateBlankNote={handleCreateBlankNote}
                        onAddNotebook={(newNb) => {
                          const updated = [newNb, ...notebooks];
                          setNotebooks(updated);
                          localStorage.setItem('medden_notebooks', JSON.stringify(updated));
                        }}
                        onDeleteNotebook={handleDeleteNotebook}
                        onDeleteNotebooks={handleDeleteNotebooks}
                        onAddBook={handleAddBook}
                        onOpenInRead={(doc) => {
                          try {
                            localStorage.setItem('achiev_pending_uploaded_doc_id_v1', doc.id);
                            window.dispatchEvent(new CustomEvent('achiev_open_uploaded_doc_in_read'));
                          } catch {}
                          setIsEditingNote(false);
                          setActiveView('read');
                        }}
                      />
                    )}

                    {activeView === 'community' && (
                      <CommunityView
                        currentSubject={currentSubject}
                        userProfile={userProfile}
                        onSnipToNote={handleSnipToActiveNote}
                      />
                    )}

                    {activeView === 'mnemonics' && (
                      <MnemonicDashboard
                        currentSubject={currentSubject}
                        onSnipToNote={handleSnipToActiveNote}
                      />
                    )}

                    {activeView === 'goals' && (
                      <GoalsView onBackToHome={() => setActiveView('home')} />
                    )}

                    {activeView === 'leisure' && (
                      <LeisureDashboard
                        onBackToStudy={() => setActiveView('home')}
                        onReturnToLastReadBook={() => {
                          try {
                            const lastBookRaw = localStorage.getItem('achiev_last_read_book_v1');
                            if (lastBookRaw) {
                              localStorage.setItem('medden_pending_read_book_v1', lastBookRaw);
                            } else if (books.length > 0) {
                              localStorage.setItem(
                                'medden_pending_read_book_v1',
                                JSON.stringify({ id: books[0].id, title: books[0].title })
                              );
                            }
                          } catch {}
                          setIsEditingNote(false);
                          setIsSettingsOpen(false);
                          setActiveView('read');
                        }}
                      />
                    )}

                    {activeView === 'roster' && (
                      <div className="flex-1 h-full w-full overflow-hidden p-1 sm:p-1.5 md:p-2 bg-transparent">
                        <RosterCalendarModal
                          isOpen={true}
                          isFullView={true}
                          onClose={() => setActiveView('home')}
                          events={rosterEvents}
                          onAddEvents={(newEvents) => setRosterEvents([...newEvents, ...rosterEvents])}
                          onAddTasks={(newTasks) => setTasks([...newTasks, ...tasks])}
                          currentSubject={currentSubject}
                        />
                      </div>
                    )}

                    {activeView === 'recycle-bin' && !isGuestOnly && (
                      <RecycleBinView
                        items={recycleBinItems}
                        onRestore={handleRestoreRecycleItem}
                        onPermanentDelete={handlePermanentDeleteRecycleItem}
                        onEmptyBin={handleEmptyRecycleBin}
                        onBackToHome={() => setActiveView('home')}
                      />
                    )}

                    {activeView === 'talk-to-dev' && (
                      <div className="flex-1 h-full w-full overflow-hidden flex flex-col">
                        <TalkToDeveloperModal
                          isOpen={true}
                          isWorkspaceView={true}
                          onClose={() => setActiveView('home')}
                          studentName={userProfile.name}
                        />
                      </div>
                    )}

                    {activeView === 'settings' && !isGuestOnly && (
                      <div className="flex-1 h-full w-full overflow-hidden flex flex-col">
                        <SettingsModal
                          isOpen={true}
                          isWorkspaceView={true}
                          initialTab={settingsInitialTab}
                          onSyncNow={handleSyncAllNow}
                          onClose={() => setActiveView('home')}
                          userProfile={userProfile}
                          onUpdateProfile={handleUpdateProfile}
                          breakTimerConfig={breakConfig}
                          onUpdateBreakConfig={setBreakConfig}
                          onExportNotes={handleExportNotes}
                          onResetSession={handleResetSession}
                          activeDesign={activeDesign}
                          onSelectDesign={handleSelectDesign}
                        />
                      </div>
                    )}

                    {activeView === 'pen-studio' && (
                      <div className="flex-1 h-full w-full overflow-hidden flex flex-col">
                        <PenStudio
                          onExportToNote={(dataUrl) => {
                            handleSnipToActiveNote({
                              id: `pen-sketch-${Date.now()}`,
                              dataUrl,
                              sourceBookTitle: 'Pen Studio Sketch',
                              pageNumber: 1,
                              timestamp: new Date().toLocaleTimeString(),
                            });
                            setActiveView('notebooks');
                            setIsEditingNote(true);
                            setToastMessage('Pen Studio sketch added to your active note');
                            setTimeout(() => setToastMessage(null), 2600);
                          }}
                          onBack={() => {
                            const prev = previousViewRef.current;
                            setIsEditingNote(prev.editing);
                            setActiveView(prev.view);
                          }}
                        />
                      </div>
                    )}

                    {activeView === 'pdf-workspace' && (
                      <div className="flex-1 h-full w-full overflow-hidden flex flex-col">
                        <PdfWorkspace
                          className="w-full h-full"
                          onScreenshotToNote={(payload) => {
                            handleSnipToActiveNote({
                              id: payload.id,
                              dataUrl: payload.dataUrl,
                              sourceBookTitle: `${payload.title} · Page ${payload.pageNumber} (Screenshot)`,
                              pageNumber: payload.pageNumber,
                              timestamp: new Date().toLocaleTimeString(),
                              caption: payload.extractedText,
                            });
                            setToastMessage('PDF screenshot added to active note');
                            setTimeout(() => setToastMessage(null), 2500);
                          }}
                          onPenClipToNote={(payload) => {
                            handleSnipToActiveNote({
                              id: payload.id,
                              dataUrl: payload.dataUrl,
                              sourceBookTitle: `${payload.title} · Page ${payload.pageNumber} (Pen Clip)`,
                              pageNumber: payload.pageNumber,
                              timestamp: new Date().toLocaleTimeString(),
                              caption: payload.extractedText,
                            });
                            setToastMessage('PDF pen-boundary clip added to active note');
                            setTimeout(() => setToastMessage(null), 2500);
                          }}
                          onExtractTextToNote={(payload) => {
                            handleSnipToActiveNote({
                              id: `pdf-text-${Date.now()}`,
                              dataUrl: '',
                              sourceBookTitle: `${payload.title} · Page ${payload.pageNumber}`,
                              pageNumber: payload.pageNumber,
                              timestamp: new Date().toLocaleTimeString(),
                              caption: payload.text,
                            });
                            setToastMessage('Extracted PDF text added to active note');
                            setTimeout(() => setToastMessage(null), 2500);
                          }}
                          onBack={() => {
                            const prev = previousViewRef.current;
                            setIsEditingNote(prev.editing);
                            setActiveView(prev.view);
                          }}
                        />
                      </div>
                    )}
                  </Suspense>
                </div>
              </>
            );
          })()}
        </main>

        {!isNoteFullscreen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 backdrop-blur-md flex items-center justify-around px-2 py-1.5 safe-area-inset-bottom shadow-lg select-none border-t"
          style={{ backgroundColor: 'var(--th-header)', borderColor: 'var(--th-border)' }}
        >
          <button
            type="button"
            onClick={() => {
              setIsEditingNote(false);
              setActiveView('home');
            }}
            className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
              activeView === 'home' && !isEditingNote
                ? 'text-[var(--th-accent)] font-bold'
                : 'text-[var(--th-muted)] hover:text-[var(--th-ink)]'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span className="text-[9px] font-medium leading-none">Cockpit</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsEditingNote(false);
              setActiveView('read');
            }}
            className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
              activeView === 'read'
                ? 'text-[var(--th-accent)] font-bold'
                : 'text-[var(--th-muted)] hover:text-[var(--th-ink)]'
            }`}
          >
            <BookOpenText className="w-4 h-4" />
            <span className="text-[9px] font-medium leading-none">Read</span>
          </button>

          <button
            type="button"
            onClick={handleCreateBlankNote}
            className="relative -top-2 flex flex-col items-center gap-0.5 px-3.5 py-1.5 rounded-2xl text-white shadow-md active:scale-95 transition-all cursor-pointer"
            style={{ backgroundColor: 'var(--th-accent)' }}
          >
            <PenTool className="w-4 h-4 stroke-[2.2]" />
            <span className="text-[8px] font-bold tracking-tight">Note</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsEditingNote(false);
              setActiveView('library');
            }}
            className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
              activeView === 'library'
                ? 'text-[var(--th-accent)] font-bold'
                : 'text-[var(--th-muted)] hover:text-[var(--th-ink)]'
            }`}
          >
            <Library className="w-4 h-4" />
            <span className="text-[9px] font-medium leading-none">Shelf</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (isGuestOnly) {
                exitGuestToLogin();
                return;
              }
              setIsEditingNote(false);
              setIsSettingsOpen(false);
              setActiveView('settings');
            }}
            className={`flex flex-col items-center gap-0.5 py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
              activeView === 'settings'
                ? 'text-[var(--th-accent)] font-bold'
                : 'text-[var(--th-muted)] hover:text-[var(--th-ink)]'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span className="text-[9px] font-medium leading-none">Settings</span>
          </button>
        </nav>
        )}
      </div>

      <Suspense fallback={null}>
        {isSubscriptionModalOpen && (
          <SubscriptionModal
            isOpen={isSubscriptionModalOpen}
            upgradeBanner={subscriptionBanner}
            userProfile={userProfile}
            onClose={() => {
              setIsSubscriptionModalOpen(false);
              setSubscriptionBanner(null);
            }}
          />
        )}

        {isRosterModalOpen && (
          <RosterCalendarModal
            isOpen={isRosterModalOpen}
            onClose={() => setIsRosterModalOpen(false)}
            events={rosterEvents}
            onAddEvents={(newEvents) => setRosterEvents([...newEvents, ...rosterEvents])}
            onAddTasks={(newTasks) => setTasks([...newTasks, ...tasks])}
            currentSubject={currentSubject}
          />
        )}

        {isEyeBreakModalOpen && (
          <EyeBreakModal
            isOpen={isEyeBreakModalOpen}
            onClose={() => {
              setIsEyeBreakModalOpen(false);
              setSecondsUntilBreak(breakConfig.intervalMinutes * 60);
            }}
            config={breakConfig}
            onUpdateConfig={setBreakConfig}
            onSnooze={handleSnoozeBreak}
          />
        )}

        {isSettingsOpen && (
          <SettingsModal
            isOpen={isSettingsOpen}
            initialTab={settingsInitialTab}
            onSyncNow={handleSyncAllNow}
            onClose={() => setIsSettingsOpen(false)}
            userProfile={userProfile}
            onUpdateProfile={handleUpdateProfile}
            breakTimerConfig={breakConfig}
            onUpdateBreakConfig={setBreakConfig}
            onExportNotes={handleExportNotes}
            onResetSession={handleResetSession}
            activeDesign={activeDesign}
            onSelectDesign={handleSelectDesign}
          />
        )}

        {isAuthModalOpen && (
          <AuthPortal
            isModal={true}
            isDarkMode={isDarkMode}
            onToggleDarkMode={() => setIsDarkMode((prev) => !prev)}
            onClose={closeAuthModal}
          />
        )}

        {isGlobalGeminiOpen && (
          <AskGeminiModal
            isOpen={isGlobalGeminiOpen}
            onClose={() => setIsGlobalGeminiOpen(false)}
            currentSubject={currentSubject}
            onInsertToNote={(contentHtml) => {
              if (activeNotebook) {
                const pages: NotePage[] = (activeNotebook.pages && activeNotebook.pages.length > 0)
                  ? activeNotebook.pages
                  : [{
                      id: 'p-default',
                      title: 'Page 1',
                      contentHtml: '',
                      date: new Date().toISOString().split('T')[0],
                      updatedAt: new Date().toISOString(),
                      screenshots: [],
                      inkStrokes: [],
                    }];
                const currentPageIdx = Math.min(activeNotebook.activePageIndex || 0, pages.length - 1);
                const currentPage = pages[currentPageIdx] || pages[0];
                const updatedPages = [...pages];
                updatedPages[currentPageIdx] = {
                  ...currentPage,
                  contentHtml: (currentPage.contentHtml || '') + contentHtml,
                };
                handleUpdateNotebook({
                  ...activeNotebook,
                  pages: updatedPages,
                });
                setActiveView('notebooks');
                setIsEditingNote(true);
              } else {
                const today = new Date().toISOString().split('T')[0];
                const nowIso = new Date().toISOString();
                const newNb: Notebook = {
                  id: `nb-${Date.now()}`,
                  title: 'Study Note',
                  subject: currentSubject,
                  coverTheme: 'botany',
                  coverTitle: 'STUDY NOTE',
                  coverSubtitle: 'Personal Study Notes',
                  coverColor: '#A47C43',
                  paperType: 'ruled-thin',
                  paperColor: 'beige',
                  activePageIndex: 0,
                  createdAt: today,
                  updatedAt: nowIso,
                  pages: [
                    {
                      id: `p-${Date.now()}`,
                      title: 'Page 1',
                      contentHtml,
                      date: today,
                      updatedAt: nowIso,
                      screenshots: [],
                      inkStrokes: [],
                    },
                  ],
                };
                handleCreateNotebook(newNb);
                setActiveView('notebooks');
              }
            }}
          />
        )}
      </Suspense>

      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 animate-in fade-in slide-in-from-bottom-3 duration-300 pointer-events-none">
          <div className="app-contrast-notification flex items-center gap-2.5 px-4 py-2.5 rounded-xl backdrop-blur-md">
            <div className="app-contrast-notif-badge w-6 h-6 rounded-full flex items-center justify-center shrink-0">
              <svg className="w-3.5 h-3.5 stroke-current stroke-2 fill-none" viewBox="0 0 24 24">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <p className="text-xs font-mono font-semibold">{toastMessage}</p>
          </div>
        </div>
      )}

      <ProductTourOverlay />
    </div>
  );
};

export default AuthenticatedWorkspace;
