import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Sparkles,
} from 'lucide-react';
import { DEMO_SCENES } from './productDemoData';
import { LaptopFrame, TabletFrame } from './ProductDemoDevices';
import { ACHIEV_PLAN_COMPARISON_ROWS, SUBSCRIPTION_TIERS } from '../../../data/subscriptionData';
import studentsStudyPhoto from '../../../assets/images/students_study_discussion_1794823058129.webp';
import studentNotesReaderPhoto from '../../../assets/images/student_notes_reader_1794933139826.webp';
import studentShelfFlowchartsPhoto from '../../../assets/images/student_shelf_flowcharts_1794933139670.webp';
import studentTablesLibraryPhoto from '../../../assets/images/student_tables_library_1794933140110.webp';
import studentFocusTimersPhoto from '../../../assets/images/student_focus_timers_1794933140912.webp';

const SCENE_MS = 6500;
const PHOTO_MS = 4500;

interface StudyEnvironmentPhoto {
  id: string;
  src: string;
  alt: string;
  eyebrow: string;
  featureLabel: string;
  environment: string;
  headline: string;
  description: string;
}

const STUDY_GALLERY_PHOTOS: StudyEnvironmentPhoto[] = [
  {
    id: 'notes-reader',
    src: studentNotesReaderPhoto,
    alt: 'Single medical student at an oak desk beside a rainy arched library window reading a textbook PDF side-by-side with lined clinical notes and a pinned lecture video',
    eyebrow: '01 · Rainy Library Window · Split Textbook & Notes',
    featureLabel: 'Dual PDF + Lined Notes',
    environment: 'Oak Library Alcove',
    headline: 'Read Harrison beside lined handwriting or serif notes with your lecture pinned in the corner.',
    description: '',
  },
  {
    id: 'shelf-flowcharts',
    src: studentShelfFlowchartsPhoto,
    alt: 'Single scholar studying at night by a warm amber banker lamp in a mahogany wood study nook surrounded by indoor plants while viewing a 3D bookshelf almirah and branching flowchart on tablet',
    eyebrow: '02 · Amber Lamp Timber Nook · 3D Almirah & Flowcharts',
    featureLabel: '3D Shelf & Flowcharts',
    environment: 'Evening Mahogany Study',
    headline: 'Carry up to 5 backlit 3D bookshelf almirahs paired with interactive multi-level clinical flowcharts.',
    description: '',
  },
  {
    id: 'tables-library',
    src: studentTablesLibraryPhoto,
    alt: 'Single university student at a sunlit Scandinavian pine loft desk typing on an ultrabook showing extracted classification tables beside an organized file explorer folder list',
    eyebrow: '03 · Sunlit Pine Loft · Picture-to-Table & File Explorer',
    featureLabel: 'Tables & Recent Files',
    environment: 'Morning Nordic Loft',
    headline: 'Turn textbook photographs into editable tables and browse every PDF or note in one scrollable vault.',
    description: '',
  },
  {
    id: 'focus-timers',
    src: studentFocusTimersPhoto,
    alt: 'Single young scholar relaxing in a cognac leather armchair beside a twilight bookshop window holding a tablet displaying habit trackers, a 20-20-20 eye rest countdown, and calm leisure soundscapes',
    eyebrow: '04 · Twilight Bookshop Corner · Habit Trackers & Eye Rest Timer',
    featureLabel: 'Trackers & Eye Wellness',
    environment: 'Café Reading Armchair',
    headline: 'Track study hours, MCQs, 20-20-20 eye rest breaks, and peaceful rain soundscapes without leaving focus.',
    description: '',
  },
  {
    id: 'group-study',
    src: studentsStudyPhoto,
    alt: 'Students seated around a cozy espresso-toned lounge table collaborating across laptops and tablets on clinical tables and revision flowcharts',
    eyebrow: '05 · Shared Study Lounge · Study Circle & Mnemonics',
    featureLabel: 'Collaborative Revision',
    environment: 'Espresso Study Table',
    headline: 'When notes, flowcharts, and reference books open together—every group discussion moves twice as fast.',
    description: '',
  },
];

const PRODUCT_FAQS = [
  {
    q: 'Can I read medical textbooks beside my notes while keeping lectures docked?',
    a: 'Yes. Open any PDF, Word (.docx), or EPUB file right next to your ruled clinical note sheet, snip diagrams directly in, and keep your study lecture pinned cleanly.',
  },
  {
    q: 'How does Picture-to-Table speed up pharmacology and pathology revision?',
    a: 'Upload or snap a photo of a classification table from a textbook or slide, and Achiev structures the rows into an editable grid directly on your note page.',
  },
  {
    q: 'Can I save directly from Google Drive or sync across my laptop and iPad?',
    a: 'Yes. Connect your personal Google Drive vault for heavy medical PDFs and textbooks while keeping all ruled notebooks, tasks, flowcharts, and themes synced across devices.',
  },
  {
    q: 'Can I customize fonts, line spacing, paper color, and themes across the whole app?',
    a: 'Yes. Choose from a curated bag of Handwriting, Casual, and Official fonts across every view, customize sepia or custom paper shades and ruled line spacing, and switch between 5 curated themes and 10 abstract wallpapers.',
  },
  {
    q: 'Can I try Create Note immediately before signing up?',
    a: 'Yes. Click "Skip and create note" right below the login form to open a ruled sheet immediately, then sign in anytime to save and sync your notebooks.',
  },
  {
    q: 'Looking for Achiev Med Notes or Achieve Notes? What is Ach1ev?',
    a: 'Ach1ev (also searched as Achiev Med Notes or Achieve Notes) is our official study notes workspace at ach1ev.com, offering side-by-side textbooks, picture-to-table AI, and focus tools.',
  },
];

const SHOWCASE_CSS = `
  @keyframes pdsFade {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: none; }
  }
  @keyframes pdsPopUp {
    0% { opacity: 0; transform: translateY(14px); }
    100% { opacity: 1; transform: translateY(0); }
  }
  @keyframes pdsFeatureFocusZoom {
    0% {
      transform: scale(1.0) translate(0%, 0%);
    }
    35% {
      transform: scale(1.08) translate(-1.6%, -1.4%);
    }
    70% {
      transform: scale(1.11) translate(1.4%, -1.0%);
    }
    100% {
      transform: scale(1.0) translate(0%, 0%);
    }
  }
  .pds-feature-focus-zoom {
    animation: pdsFeatureFocusZoom 12s ease-in-out infinite alternate;
    transform-origin: center center;
    will-change: transform;
  }
  .pds-feature-item {
    opacity: 0;
    transform: translateY(14px);
    transition: opacity 500ms cubic-bezier(0.22, 1, 0.36, 1), transform 500ms cubic-bezier(0.22, 1, 0.36, 1);
    will-change: opacity, transform;
  }
  .pds-feature-item.is-visible {
    opacity: 1;
    transform: translateY(0);
  }
  @media (prefers-reduced-motion: reduce) {
    .pds-feature-item {
      opacity: 1 !important;
      transform: none !important;
      transition: none !important;
      transition-delay: 0ms !important;
    }
  }
  .pds-arrow-col,
  .pds-arrow-col:hover,
  .pds-arrow-col:active,
  .pds-arrow-col:focus,
  .pds-arrow-col:focus-visible {
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    border: none !important;
    box-shadow: none !important;
    outline: none !important;
    transform: none !important;
    filter: none !important;
    -webkit-tap-highlight-color: transparent !important;
  }
  .pds-faq-btn,
  .pds-faq-btn:hover,
  .pds-faq-btn:focus,
  .pds-faq-btn:active {
    background: transparent !important;
    background-color: transparent !important;
    background-image: none !important;
    color: #2c1206 !important;
    border: none !important;
    box-shadow: none !important;
    outline: none !important;
  }
`;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const ProductDemoShowcase: React.FC = () => {
  const total = DEMO_SCENES.length;
  const [laptopIdx, setLaptopIdx] = useState(0);
  const [userInteractedLaptop, setUserInteractedLaptop] = useState(false);
  const [tabletIdx, setTabletIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [failedPhotoIds, setFailedPhotoIds] = useState<Record<string, boolean>>({});
  const [bulletsVisible, setBulletsVisible] = useState(() => prefersReducedMotion());
  const [showContactEmail, setShowContactEmail] = useState(false);
  const [showAboutInfo, setShowAboutInfo] = useState(false);
  const bulletsSectionRef = useRef<HTMLDivElement | null>(null);

  const laptopScene = DEMO_SCENES[laptopIdx] || DEMO_SCENES[0]!;
  const tabletScene = DEMO_SCENES[tabletIdx]!;
  const activePhoto = STUDY_GALLERY_PHOTOS[activePhotoIdx] || STUDY_GALLERY_PHOTOS[0]!;

  useEffect(() => {
    if (bulletsVisible || typeof IntersectionObserver === 'undefined') {
      setBulletsVisible(true);
      return;
    }
    const el = bulletsSectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setBulletsVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [bulletsVisible]);

  useEffect(() => {
    if (prefersReducedMotion() || userInteractedLaptop) return;
    const id = window.setInterval(() => {
      setLaptopIdx((i) => (i + 1) % 6);
    }, SCENE_MS + 500);
    return () => window.clearInterval(id);
  }, [userInteractedLaptop]);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = window.setInterval(() => {
      setTabletIdx((i) => (i + 1) % 6);
    }, SCENE_MS);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const id = window.setTimeout(() => {
      setActivePhotoIdx((i) => (i + 1) % STUDY_GALLERY_PHOTOS.length);
    }, PHOTO_MS);
    return () => window.clearTimeout(id);
  }, [activePhotoIdx]);

  const prevTablet = () => setTabletIdx((i) => (i - 1 + 6) % 6);
  const nextTablet = () => setTabletIdx((i) => (i + 1) % 6);

  return (
    <section
      aria-labelledby="product-demo-heading"
      className="w-full pb-16 sm:pb-24"
      style={{
        fontFamily: "'Urbanist', -apple-system, BlinkMacSystemFont, sans-serif",
        background:
          'linear-gradient(180deg, #0b0402 0%, #110602 5%, #180904 10%, #210c05 15%, #2b1207 20%, #37180a 25%, #46200e 30%, #572a14 35%, #6a361b 40%, #7f4424 45%, #955530 50%, #ab693f 55%, #c17e51 59%, #d49668 63%, #e3af81 67%, #eec699 71%, #f4d8b3 74%, #f6e6cb 77%, #f2dfc0 88%, #ecd3ab 100%)',
      }}
    >
      <style>{SHOWCASE_CSS}</style>

      {/* Main Content Container Stretching Smoothly Through the 6× Merge Band */}
      <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-16 sm:pt-24 space-y-16 sm:space-y-24">

      {/* ═══════════════ 1. MACBOOK PRO SHOWCASE (INTERACTIVE FEATURE TABS + STATIC SCREENSHOTS) ═══════════════ */}
      <div>
        <div className="max-w-3xl mx-auto text-center px-3 mb-6 sm:mb-8 space-y-3">
          <h2
            id="product-demo-heading"
            className="text-2xl sm:text-4xl font-bold text-[#fffaf0] leading-tight text-balance drop-shadow-[0_2px_12px_rgba(6,2,0,0.85)]"
          >
            High-End Note Maker &amp; Focus Workspace for Global Students
          </h2>
          <p className="text-sm sm:text-base text-[#f7e5ca] max-w-2xl mx-auto leading-relaxed drop-shadow-[0_1px_6px_rgba(6,2,0,0.8)]">
            One calm desk compiling your notes, textbooks, and lecture videos without heavy bags or distraction.
          </p>
        </div>

        {/* Feature Tabs Bar for Laptop Mockup */}
        <div className="flex flex-wrap items-center justify-center gap-2 max-w-4xl mx-auto px-2 mb-4">
          {DEMO_SCENES.slice(0, 6).map((sc, idx) => {
            const active = idx === laptopIdx;
            const Icon = sc.section.icon;
            return (
              <button
                key={sc.section.key}
                type="button"
                onClick={() => {
                  setUserInteractedLaptop(true);
                  setLaptopIdx(idx);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#d4af37]/25 border-[#d4af37] text-[#fff8ea] ring-1 ring-[#d4af37]/50 shadow-md scale-[1.02]'
                    : 'bg-[#1a0c06]/70 border-[#5a2f15]/50 text-[#e6d0b5] hover:bg-[#2b1409] hover:border-[#8f5223]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#ffd899]' : 'text-[#a67c52]'}`} />
                <span>{sc.tag || sc.section.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Feature Headline & Caption */}
        <div className="text-center max-w-2xl mx-auto px-3 mb-6 space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#f5d093] drop-shadow-[0_1px_4px_rgba(8,2,0,0.8)]">
            {laptopScene.title}
          </p>
          <p className="text-xs sm:text-sm text-[#f5e3c6] leading-relaxed drop-shadow-[0_1px_6px_rgba(8,2,0,0.8)]">
            {laptopScene.caption}
          </p>
        </div>

        <div className="min-w-0 py-2">
          <LaptopFrame scene={laptopScene} />
        </div>
      </div>

      {/* ═══════════════ 2. CLEAN SCANNABLE HIGHLIGHTS BELOW LAPTOP ═══════════════ */}
      <div id="achiev-features-section" ref={bulletsSectionRef} className="max-w-5xl mx-auto py-4 px-2 sm:px-4">
        <div className="text-center space-y-2.5 max-w-2xl mx-auto px-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#f5d093] drop-shadow-[0_1px_6px_rgba(8,2,0,0.85)]">
            Why Scholars Choose Achiev
          </p>
          <h3 className="text-xl sm:text-3xl font-bold text-[#fffaf0] leading-snug text-balance drop-shadow-[0_2px_12px_rgba(8,2,0,0.85)]">
            A luxury, cozy &amp; customisable study room designed for deep focus.
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-5 mt-8 pt-7 border-t border-[#f5d093]/25 text-left px-2">
          {[
            {
              num: '01',
              title: '1st Ever Luxury, Cozy & Customisable Study Vibe',
              body: 'Tailor every theme, sepia paper shade, font, and layout so your desk feels calm and personal.',
            },
            {
              num: '02',
              title: 'Notes, Books & Lecture Videos in One Place',
              body: 'Read textbooks beside lined notes while pinning lecture videos—no heavy books required.',
            },
            {
              num: '03',
              title: 'Homely 3D Almirah Bookshelf Setup',
              body: 'Organize books inside wooden & glass almirahs with custom designs of your choice.',
            },
            {
              num: '04',
              title: 'Gemini Flowcharts to Organise Theory',
              body: 'Convert sprawling chapters into structured multi-level flowcharts for rapid recall.',
            },
            {
              num: '05',
              title: 'Eye Rest Timer for Healthy Study Hours',
              body: 'Built-in 20-20-20 ocular rest alerts protect your eyes so you stay fresh and excel.',
            },
            {
              num: '06',
              title: 'Study Groups Without Social Media',
              body: 'Connect with classmates in focused study circles with zero social media distraction.',
            },
            {
              num: '07',
              title: 'Leisure Mode & Smart Break Reminders',
              body: 'Explore scenic relaxation breaks when bored while keeping track of your break timer.',
            },
            {
              num: '08',
              title: 'Talk to Developer & Earn Idea Credits',
              body: 'Suggest improvements directly; implemented ideas receive public credit with full privacy.',
            },
            {
              num: '09',
              title: 'Handwriting, Casual & Official Font Bag',
              body: 'Switch freely across curated Handwriting, Casual, and Official typography styles.',
            },
            {
              num: '10',
              title: 'Customised Goal & Habit Trackers',
              body: 'Monitor daily focus hours, MCQs, and habits on one clear dashboard.',
            },
          ].map((item, idx) => (
            <div
              key={item.num}
              className={`pds-feature-item pt-3.5 border-t border-[#f5d093]/15 flex items-start gap-3${bulletsVisible ? ' is-visible' : ''}`}
              style={
                bulletsVisible
                  ? { transitionDelay: `${idx * 80}ms` }
                  : undefined
              }
            >
              <span className="text-xs font-mono font-bold text-[#f5d093] pt-0.5 shrink-0 tabular-nums drop-shadow-[0_1px_4px_rgba(8,2,0,0.8)]">
                {item.num}
              </span>
              <div className="space-y-0.5">
                <h4 className="text-sm sm:text-[15px] font-bold text-[#fff8ea] leading-snug drop-shadow-[0_1px_6px_rgba(8,2,0,0.8)]">
                  {item.title}
                </h4>
                <p className="text-xs sm:text-[13px] text-[#f3dfc1] leading-relaxed drop-shadow-[0_1px_4px_rgba(8,2,0,0.75)]">
                  {item.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ═══════════════ 3. INTERACTIVE WORKSPACE CAROUSEL (DYNAMICALLY SYNCED TITLE & SUBTITLE) ═══════════════ */}
      <div>
        <div
          key={tabletScene.section.key}
          className="space-y-2 text-center mb-4 sm:mb-6 max-w-2xl mx-auto px-3 animate-[pdsFade_320ms_ease-out] motion-reduce:animate-none"
        >
          <h3 className="text-lg sm:text-2xl font-bold text-[#fffaf0] leading-[1.25] text-balance drop-shadow-[0_2px_10px_rgba(10,3,0,0.85)]">
            {tabletScene.title}
          </h3>
          <p className="text-sm font-medium text-[#f5e3c6] leading-relaxed max-w-xl mx-auto drop-shadow-[0_1px_8px_rgba(10,3,0,0.8)]">
            {tabletScene.caption}
          </p>
        </div>

        {/* Feature Tabs Bar for Tablet Mockup */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-3xl mx-auto px-2 mb-6">
          {DEMO_SCENES.slice(0, 6).map((sc, idx) => {
            const active = idx === tabletIdx;
            const Icon = sc.section.icon;
            return (
              <button
                key={sc.section.key}
                type="button"
                onClick={() => setTabletIdx(idx)}
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#d4af37]/25 border-[#d4af37] text-[#fff8ea] ring-1 ring-[#d4af37]/50 shadow-sm scale-[1.02]'
                    : 'bg-[#180904]/70 border-[#5a2f15]/45 text-[#dfc3a4] hover:bg-[#2a1106]'
                }`}
              >
                <Icon className={`w-3 h-3 ${active ? 'text-[#ffd899]' : 'text-[#9c7148]'}`} />
                <span>{sc.tag || sc.section.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-[44px_minmax(0,1fr)_44px] sm:grid-cols-[76px_minmax(0,1fr)_76px] items-stretch">
          <button
            type="button"
            onClick={prevTablet}
            aria-label="Previous tablet section preview"
            className="pds-arrow-col flex items-center justify-center cursor-pointer select-none text-[#190802]/85 hover:text-[#0d0401] drop-shadow-[0_1px_8px_rgba(255,248,236,0.92)]"
          >
            <ChevronLeft className="w-9 h-24 sm:w-12 sm:h-32 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          </button>

          <div className="min-w-0 py-2">
            <TabletFrame scene={tabletScene} onSelectSection={setTabletIdx} />
          </div>

          <button
            type="button"
            onClick={nextTablet}
            aria-label="Next tablet section preview"
            className="pds-arrow-col flex items-center justify-center cursor-pointer select-none text-[#190802]/85 hover:text-[#0d0401] drop-shadow-[0_1px_8px_rgba(255,248,236,0.92)]"
          >
            <ChevronRight className="w-9 h-24 sm:w-12 sm:h-32 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* ═══════════════ 4. 5 DSLR COZY STUDY ROOMS & SINGLE-STUDENT FEATURE SHOWCASE ═══════════════ */}
      <div className="max-w-5xl mx-auto space-y-5">
        <div className="text-center space-y-1.5 max-w-2xl mx-auto px-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5c2c09]">
            Inside Everyday Study Environments · 5 Real Desk Stories
          </p>
          <h3 className="text-xl sm:text-3xl font-bold text-[#190802] leading-snug">
            Every study corner—paired with a dedicated Achiev tool.
          </h3>
        </div>

        {/* Main Active DSLR 16:9 Scene */}
        <div className="relative rounded-3xl overflow-hidden border border-[#6E411A]/35 shadow-[0_24px_60px_rgba(32,16,6,0.22)] bg-[#1f1008]">
          {!failedPhotoIds[activePhoto.id] ? (
            <img
              key={activePhoto.id}
              src={activePhoto.src}
              alt={activePhoto.alt}
              width={1100}
              height={614}
              loading="lazy"
              decoding="async"
              fetchPriority="low"
              referrerPolicy="no-referrer"
              onError={() =>
                setFailedPhotoIds((prev) => ({ ...prev, [activePhoto.id]: true }))
              }
              className="w-full aspect-[16/9] object-cover object-center block transition-opacity duration-300"
            />
          ) : (
            <div className="w-full aspect-[16/9] flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#2a1409] via-[#1c0c05] to-[#0f0603] text-[#efe4d4]">
              <p className="font-serif text-xl font-semibold">{activePhoto.featureLabel}</p>
              <p className="text-xs text-[#d6ba8e] mt-1 max-w-md">{activePhoto.description}</p>
            </div>
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140803]/90 via-[#140803]/22 to-transparent"
          />

          {/* Photo index indicators + Prev / Next arrows on photo */}
          <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 mr-1 px-2.5 py-1.5 rounded-full bg-[#140803]/70 border border-[#f5d093]/25">
              {STUDY_GALLERY_PHOTOS.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setActivePhotoIdx(idx)}
                  aria-label={`View study environment ${idx + 1}: ${photo.featureLabel}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === activePhotoIdx
                      ? 'w-5 bg-[#f5d093]'
                      : 'w-1.5 bg-[#f5d093]/40 hover:bg-[#f5d093]/75'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                setActivePhotoIdx((i) => (i - 1 + STUDY_GALLERY_PHOTOS.length) % STUDY_GALLERY_PHOTOS.length)
              }
              aria-label="Previous study room photo"
              className="w-9 h-9 rounded-full bg-[#140803]/75 hover:bg-[#140803] text-[#fff6e8] border border-[#f5d093]/35 flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActivePhotoIdx((i) => (i + 1) % STUDY_GALLERY_PHOTOS.length)}
              aria-label="Next study room photo"
              className="w-9 h-9 rounded-full bg-[#140803]/75 hover:bg-[#140803] text-[#fff6e8] border border-[#f5d093]/35 flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-[#f8efe2]">
            <div className="max-w-2xl">
              <h3 className="font-serif text-lg sm:text-2xl font-bold leading-snug">
                {activePhoto.headline}
              </h3>
            </div>
          </div>
        </div>

        {/* All 5 Cozy Study Spaces & Distinct App Features Selector Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {STUDY_GALLERY_PHOTOS.map((photo, idx) => {
            const isSelected = idx === activePhotoIdx;
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => setActivePhotoIdx(idx)}
                className={`group rounded-2xl overflow-hidden border text-left transition-all cursor-pointer flex flex-col ${
                  isSelected
                    ? 'border-[#6b3810] ring-2 ring-[#a66c24]/45 shadow-md bg-[#fff9ee]'
                    : 'border-[#6b3810]/25 hover:border-[#6b3810]/60 bg-[#fffaf2]/80'
                }`}
              >
                <div className="relative w-full aspect-[16/10] bg-[#1f1008] overflow-hidden">
                  {!failedPhotoIds[photo.id] ? (
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      width={1100}
                      height={614}
                      loading="lazy"
                      decoding="async"
                      fetchPriority="low"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedPhotoIds((prev) => ({ ...prev, [photo.id]: true }))
                      }
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#2a1409] to-[#120703]" />
                  )}
                </div>
                <div className="p-2.5 space-y-0.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#85532d] truncate">
                    {photo.environment}
                  </p>
                  <p className="text-xs font-bold text-[#1e0b03] leading-tight line-clamp-1">
                    {photo.featureLabel}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ═══════════════ 5. ACHIEV ACADEMIC PRICING PLANS (CENTERED HEADINGS & LEFT-ALIGNED INNER CONTENT) ═══════════════ */}
      <div aria-labelledby="achiev-pricing-heading" className="space-y-8 max-w-5xl mx-auto">
        <div className="text-center space-y-2">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#6b3810]">
            Simple Student Pricing
          </p>
          <h3 id="achiev-pricing-heading" className="text-xl sm:text-3xl font-bold text-[#190802]">
            Achiev Academic Plans
          </h3>
          <p className="text-xs sm:text-sm font-medium text-[#2c1206] max-w-xl mx-auto leading-relaxed">
            Start free forever or unlock clinical extraction, all 5 3D almirahs, and Drive sync via UPI QR, Card, or Net Banking.
          </p>
        </div>

        {/* 3 Tier Cards - Centered Slabs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch justify-center">
          {SUBSCRIPTION_TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`rounded-2xl p-6 border flex flex-col justify-between transition-all ${
                tier.highlight
                  ? 'bg-[#FFF8E8]/96 border-[#A66C24] ring-1 ring-[#C98A32]/45 shadow-[0_18px_38px_rgba(92,50,12,0.16)]'
                  : 'bg-[#FFFBF4]/92 border-[#C7A474]/70 shadow-[0_8px_22px_rgba(78,50,15,0.08)]'
              }`}
            >
              {/* Heading: Centered format */}
              <div className="text-center space-y-2">
                <h4 className="text-xl font-bold text-[#190802] font-serif">{tier.name}</h4>
                <div className="flex items-baseline justify-center gap-2 tabular-nums">
                  <span className="text-3xl font-extrabold text-[#190802]">
                    {tier.priceAnnual === 0 ? '₹0' : `₹${tier.priceMonthly}`}
                  </span>
                  <span className="text-xs font-semibold text-[#3b1b0a]">
                    {tier.priceAnnual === 0
                      ? 'Free Forever'
                      : `/ mo · ₹${tier.priceAnnual.toLocaleString('en-IN')}/yr`}
                  </span>
                </div>
                {tier.id === 'scholar-pro' && (
                  <p className="text-xs font-bold text-[#6b3810]">@ Price of 1 coffee</p>
                )}
                {tier.id === 'master-ultimate' && (
                  <p className="text-xs font-bold text-[#6b3810]">@Price of 1 tea cake</p>
                )}
                <p className="text-xs font-medium text-[#2c1206] leading-relaxed px-1">{tier.description}</p>
              </div>

              {/* Content / Features: Left side format */}
              <div className="mt-6 pt-5 border-t border-[#DEC79E]/75 space-y-4 text-left flex flex-col items-start">
                <ul className="space-y-2.5 w-full">
                  {(tier.id === 'free'
                    ? [
                        'Create up to 10 Notes',
                        'Upload up to 5 PDFs / Documents',
                        '1 Classic 3D Bookshelf Almirah on Shelf',
                        '1 Peaceful Ambience Sound unlocked',
                        'Cockpit Trackers, Sticky Tasks & Reminders',
                        '5 Interactive Clinical Flowcharts & Mind Maps',
                        'Default Theme & Wallpaper',
                      ]
                    : tier.id === 'scholar-pro'
                    ? [
                        'Unlimited Notes + Upload up to 100 Documents',
                        'First 3 3D Almirahs Unlocked',
                        'All 10 Peaceful Ambience Focus Sounds Unlocked',
                        'Full Access to Achievers Club Community & Study Circles',
                        '10 Interactive Clinical Flowcharts & Mind Maps',
                        'Default Theme & Wallpaper',
                      ]
                    : [
                        'Voice Note Recording (Mic) inside Create Note',
                        'Create Mnemonics with Gemini AI & Live News',
                        'Unlimited PDF / Document Uploads & Unlimited Notes',
                        'All 5 Showpiece 3D Almirahs',
                        'AI Picture-to-Table Extractor & Schedule Scanner',
                        '5 Curated Light/Dark Themes + 10 Abstract Wallpapers',
                        'Unlimited Interactive Clinical Flowcharts & Mind Maps',
                        'Personal Drive Vault for books & files',
                        'Unlimited Leisure Favourites & Priority Research Lounge',
                      ]
                  ).map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs font-medium text-[#1e0b03] leading-snug">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#6b3810] shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('achiev_skip_create_note'))}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    tier.highlight
                      ? 'bg-[#6b3810] hover:bg-[#52290a] text-white shadow-sm'
                      : 'bg-[#2c1206] hover:bg-[#190802] text-[#fff6e5]'
                  }`}
                >
                  <span>{tier.priceAnnual === 0 ? 'Start Free Note' : 'Explore Studio Free'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Achiev Academic Plans Comparison Table */}
        <div className="rounded-2xl border border-[#C7A474]/70 bg-[#FFFBF4]/92 shadow-[0_8px_22px_rgba(78,50,15,0.08)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[560px]">
              <thead>
                <tr className="border-b border-[#DEC79E]/80 bg-[#F7ECDA]/75 text-[11px] font-bold uppercase tracking-wider text-[#5c2c09]">
                  <th className="py-3.5 px-4 sm:px-5">Plan Feature</th>
                  <th className="py-3.5 px-4 text-center">Basic</th>
                  <th className="py-3.5 px-4 text-center">Pro</th>
                  <th className="py-3.5 px-4 text-center">Ultimate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DEC79E]/60 text-xs text-[#1e0b03]">
                {ACHIEV_PLAN_COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="hover:bg-[#FFF6E6]/70 transition-colors">
                    <td className="py-3 px-4 sm:px-5 font-semibold text-[#190802]">{row.feature}</td>
                    <td className="py-3 px-4 text-center font-medium text-[#3b1b0a]">{row.free}</td>
                    <td className="py-3 px-4 text-center font-medium text-[#3b1b0a]">{row.pro}</td>
                    <td className="py-3 px-4 text-center font-bold text-[#6b3810]">{row.master}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ═══════════════ 6. FREQUENTLY ASKED QUESTIONS — PLAIN CHOCOLATE BROWN TEXT WITHOUT BUTTON CHROME ═══════════════ */}
      <div className="max-w-4xl mx-auto">
        <h3 className="text-xl sm:text-2xl font-bold text-center text-[#190802] font-serif mb-6">
          Frequently Asked Questions
        </h3>
        <div className="divide-y divide-[#6b3810]/25 border-t border-b border-[#6b3810]/25">
          {PRODUCT_FAQS.map((item, i) => {
            const isOpen = openFaqIdx === i;
            return (
              <div key={item.q} className="py-1">
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : i)}
                  className="pds-faq-btn raw-icon-btn w-full px-1 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer"
                >
                  <span className="text-xs sm:text-sm font-bold text-[#3b1e0d] hover:text-[#1f0b03]">
                    {item.q}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#3b1e0d] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#3b1e0d] shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-1 pb-4 text-xs sm:text-[13px] font-medium text-[#3b1e0d] leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ═══════════════ 7. QUIET LEGAL & PRIVACY FOOTER ═══════════════ */}
      <footer className="max-w-4xl mx-auto pt-6 pb-4 border-t border-[#6b3810]/30 space-y-3 text-xs text-[#2c1206]">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <span className="font-bold">© {new Date().getFullYear()} Ach1ev (Achiev Med Notes) — Settle Ideas</span>
            <span className="opacity-75 ml-2">· Official Achiev Med Notes workspace at ach1ev.com</span>
          </div>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-4 font-bold text-[#190802]">
            <button
              type="button"
              onClick={() => setShowAboutInfo((prev) => !prev)}
              className="hover:underline underline-offset-4 cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() =>
                document.getElementById('achiev-features-section')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="hover:underline underline-offset-4 cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="hover:underline underline-offset-4 cursor-pointer"
            >
              Sign In
            </button>
            <a
              href="/privacy-policy"
              onClick={(e) => {
                e.preventDefault();
                window.dispatchEvent(new CustomEvent('achiev_open_privacy_policy', { detail: 'privacy' }));
              }}
              className="hover:underline underline-offset-4 cursor-pointer"
            >
              Privacy Policy
            </a>
            <a
              href="/privacy-policy#terms-and-conditions"
              onClick={(e) => {
                e.preventDefault();
                window.dispatchEvent(new CustomEvent('achiev_open_privacy_policy', { detail: 'terms' }));
              }}
              className="hover:underline underline-offset-4 cursor-pointer"
            >
              Terms &amp; Conditions
            </a>
            <button
              type="button"
              onClick={() => setShowContactEmail((prev) => !prev)}
              className="hover:underline underline-offset-4 cursor-pointer text-[#6b3810]"
            >
              Contact Us
            </button>
          </div>
        </div>

        {showContactEmail && (
          <div className="flex items-center justify-center sm:justify-end">
            <a
              href="mailto:achievtechnologies@gmail.com"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#190802] hover:text-[#6b3810] underline underline-offset-4 bg-[#FFF8E8]/85 border border-[#C7A474]/70 px-3 py-1.5 rounded-lg shadow-2xs transition-colors"
            >
              <span>achievtechnologies@gmail.com</span>
            </a>
          </div>
        )}

        {showAboutInfo && (
          <div className="rounded-xl border border-[#C7A474]/70 bg-[#FFFBF4]/90 px-4 py-3 text-xs text-[#2c1206] leading-relaxed flex items-start justify-between gap-3">
            <p>
              <strong className="text-[#190802]">Ach1ev (Achiev Med Notes)</strong> is an academic note-making and focus workspace built for global students and medical scholars to settle ideas, read textbooks side-by-side with ruled notes, organize 3D bookshelf almirahs, and track daily study goals without distraction.
            </p>
            <button
              type="button"
              onClick={() => setShowAboutInfo(false)}
              className="text-[#6b3810] font-bold hover:underline shrink-0 cursor-pointer"
            >
              Close
            </button>
          </div>
        )}
      </footer>
      </div>
    </section>
  );
};

export default ProductDemoShowcase;

