import { DesignId } from '../types';

export type ThemeId = DesignId;

const svgUri = (svg: string): string => `url("data:image/svg+xml,${encodeURIComponent(svg.trim())}")`;

const resolvePublicAsset = (relativePath: string): string => {
  const base =
    typeof import.meta !== 'undefined' && (import.meta as any).env?.BASE_URL
      ? (import.meta as any).env.BASE_URL
      : '/';
  const normalizedBase = base === './' ? './' : base.endsWith('/') ? base : `${base}/`;
  return `url("${normalizedBase}${relativePath.replace(/^\/+/, '')}")`;
};

export const THEME_ONE_MARBLE_URI = resolvePublicAsset('assets/themes/marble-gold-light.jpg?v=1');

/** Whitish-cream Calacatta marble with subtle warm gold veins — SVG fallback */
export const CALACATTA_MARBLE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="520" height="520" viewBox="0 0 520 520">
  <defs>
    <radialGradient id="cmSoft" cx="35%" cy="30%" r="75%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.55"/>
      <stop offset="60%" stop-color="#f7efe2" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#ebd9bd" stop-opacity="0.2"/>
    </radialGradient>
  </defs>
  <rect width="520" height="520" fill="url(#cmSoft)"/>
  <path d="M-25 82 C90 118 190 42 308 82 C402 114 460 56 545 92" stroke="#c89e4b" stroke-width="1.45" fill="none" opacity="0.26"/>
  <path d="M35 -18 C126 104 232 184 330 286 C398 358 446 420 530 525" stroke="#d5b166" stroke-width="1.2" fill="none" opacity="0.22"/>
  <path d="M-18 342 C96 296 196 355 304 312 C406 272 460 320 538 282" stroke="#b98a35" stroke-width="1.05" fill="none" opacity="0.21"/>
  <path d="M188 532 C226 422 290 374 378 220 C425 136 472 82 516 -14" stroke="#dac084" stroke-width="0.9" fill="none" opacity="0.22"/>
  <path d="M16 198 C108 226 164 176 248 202 C310 222 365 186 438 198" stroke="#c49d52" stroke-width="0.75" fill="none" opacity="0.18"/>
  <path d="M72 436 C168 416 250 452 340 422 C412 398 464 426 518 408" stroke="#ceb072" stroke-width="0.8" fill="none" opacity="0.18"/>
</svg>`;

export const CALACATTA_MARBLE_DATA_URI = svgUri(CALACATTA_MARBLE_SVG);

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  tagline: string;
  lightBg: string;
  lightSurface: string;
  lightRaised: string;
  lightHeader: string;
  lightBorder: string;
  lightInk: string;
  lightMuted: string;
  lightAccent: string;
  lightAccentSoft: string;
  darkBg: string;
  darkSurface: string;
  darkRaised: string;
  darkHeader: string;
  darkBorder: string;
  darkInk: string;
  darkMuted: string;
  darkAccent: string;
  darkAccentSoft: string;
  // Sober button shape descriptor
  shapeName: string;
  buttonRadius: string;
  // Light & Dark non-repetitive organic abstract SVGs (Theme 1 = none so Theme 1 stays pure study)
  lightWallpaperUri?: string;
  darkWallpaperUri?: string;
  // Sidebar theming (light & dark)
  sidebar: {
    light: {
      railBg: string;
      railBorder: string;
      railText: string;
      brandSectionBg: string;
      navSectionBg: string;
      thoughtSectionBg: string;
      footerSectionBg: string;
      sectionBorder: string;
      activeBtnBg: string;
      activeBtnBorder: string;
      activeBtnText: string;
      idleBtnBg: string;
      idleBtnText: string;
      activeIconColor: string;
      idleIconColor: string;
      toggleBtnBg: string;
      toggleBtnText: string;
      toggleBtnBorder: string;
      mutedLabelColor: string;
      thoughtColor: string;
      authorColor: string;
      trashTextColor: string;
      trashIconColor: string;
    };
    dark: {
      railBg: string;
      railBorder: string;
      railText: string;
      brandSectionBg: string;
      navSectionBg: string;
      thoughtSectionBg: string;
      footerSectionBg: string;
      sectionBorder: string;
      activeBtnBg: string;
      activeBtnBorder: string;
      activeBtnText: string;
      idleBtnBg: string;
      idleBtnText: string;
      activeIconColor: string;
      idleIconColor: string;
      toggleBtnBg: string;
      toggleBtnText: string;
      toggleBtnBorder: string;
      mutedLabelColor: string;
      thoughtColor: string;
      authorColor: string;
      trashTextColor: string;
      trashIconColor: string;
    };
  };
}

/* Sober, crisp, architectural non-repetitive abstract compositions for Themes 1–5 (Light & Dark) */
const espressoDarkWall = svgUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="edBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#070301"/>
      <stop offset="50%" stop-color="#110703"/>
      <stop offset="100%" stop-color="#050201"/>
    </linearGradient>
    <radialGradient id="edGlow1" cx="18%" cy="18%" r="54%">
      <stop offset="0%" stop-color="#6b3b1a" stop-opacity="0.44"/>
      <stop offset="55%" stop-color="#2b1307" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#070301" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="edGlow2" cx="84%" cy="78%" r="50%">
      <stop offset="0%" stop-color="#8c5527" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="#070301" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="edArc" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#2b1408" stop-opacity="0.72"/>
      <stop offset="50%" stop-color="#4e2611" stop-opacity="0.36"/>
      <stop offset="100%" stop-color="#b88446" stop-opacity="0.16"/>
    </linearGradient>
    <filter id="edBlur" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="24"/></filter>
  </defs>
  <rect width="1600" height="1000" fill="url(#edBg)"/>
  <rect width="1600" height="1000" fill="url(#edGlow1)"/>
  <rect width="1600" height="1000" fill="url(#edGlow2)"/>
  <path d="M-80 820 C260 560 620 740 980 460 C1280 225 1470 350 1690 160 L1690 1060 L-80 1060 Z" fill="url(#edArc)"/>
  <path d="M-60 320 C340 160 680 390 1080 180 C1340 45 1510 150 1690 30" fill="none" stroke="#c89454" stroke-width="2" opacity="0.24"/>
  <path d="M120 960 C460 720 820 830 1240 530 C1420 400 1560 440 1690 360" fill="none" stroke="#9e6d36" stroke-width="1.4" opacity="0.20"/>
  <ellipse cx="1220" cy="240" rx="340" ry="180" transform="rotate(-14 1220 240)" fill="#3b1b0b" opacity="0.45" filter="url(#edBlur)"/>
</svg>`);

const twilightLightWall = svgUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="twlBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fdf4f6"/>
      <stop offset="48%" stop-color="#f5d7db"/>
      <stop offset="100%" stop-color="#edd0df"/>
    </linearGradient>
    <radialGradient id="twlSun" cx="80%" cy="18%" r="50%">
      <stop offset="0%" stop-color="#f1916d" stop-opacity="0.45"/>
      <stop offset="55%" stop-color="#bd83b8" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#f5d7db" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="twlRib" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#473e66" stop-opacity="0.22"/>
      <stop offset="55%" stop-color="#bd83b8" stop-opacity="0.30"/>
      <stop offset="100%" stop-color="#f1916d" stop-opacity="0.26"/>
    </linearGradient>
    <filter id="twlBlur" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="24"/></filter>
  </defs>
  <rect width="1600" height="1000" fill="url(#twlBg)"/>
  <rect width="1600" height="1000" fill="url(#twlSun)"/>
  <path d="M-80 740 C260 510 600 800 980 540 C1280 335 1470 500 1690 360 L1690 1060 L-80 1060 Z" fill="url(#twlRib)"/>
  <path d="M-60 440 C340 290 700 490 1120 310 C1380 198 1520 290 1690 210" fill="none" stroke="#ffffff" stroke-width="2.2" opacity="0.52"/>
  <ellipse cx="280" cy="240" rx="320" ry="170" transform="rotate(-14 280 240)" fill="#bd83b8" opacity="0.24" filter="url(#twlBlur)"/>
</svg>`);

const twilightDarkWall = svgUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="twdBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b1326"/>
      <stop offset="52%" stop-color="#171630"/>
      <stop offset="100%" stop-color="#0d0b1a"/>
    </linearGradient>
    <radialGradient id="twdGlow" cx="76%" cy="22%" r="52%">
      <stop offset="0%" stop-color="#f1916d" stop-opacity="0.34"/>
      <stop offset="48%" stop-color="#bd83b8" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#171630" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="twdArc" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#473e66" stop-opacity="0.56"/>
      <stop offset="60%" stop-color="#bd83b8" stop-opacity="0.24"/>
      <stop offset="100%" stop-color="#f1916d" stop-opacity="0.18"/>
    </linearGradient>
    <filter id="twdBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="28"/></filter>
  </defs>
  <rect width="1600" height="1000" fill="url(#twdBg)"/>
  <rect width="1600" height="1000" fill="url(#twdGlow)"/>
  <path d="M-80 820 C280 560 620 770 1000 495 C1280 290 1460 420 1690 235 L1690 1060 L-80 1060 Z" fill="url(#twdArc)"/>
  <path d="M-40 540 C360 390 740 570 1160 365 C1400 248 1540 320 1690 250" fill="none" stroke="#f5d7db" stroke-width="1.6" opacity="0.22"/>
  <ellipse cx="320" cy="240" rx="340" ry="180" transform="rotate(-14 320 240)" fill="#473e66" opacity="0.46" filter="url(#twdBlur)"/>
</svg>`);

const oceanicLightWall = svgUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="oclBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#eaffff"/>
      <stop offset="50%" stop-color="#d7f3ff"/>
      <stop offset="100%" stop-color="#c2e8ff"/>
    </linearGradient>
    <radialGradient id="oclSun" cx="82%" cy="18%" r="48%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
      <stop offset="55%" stop-color="#c2e8ff" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#eaffff" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="oclSurf" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#7298af" stop-opacity="0.34"/>
      <stop offset="55%" stop-color="#365c73" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#004671" stop-opacity="0.16"/>
    </linearGradient>
    <filter id="oclBlur" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="22"/></filter>
  </defs>
  <rect width="1600" height="1000" fill="url(#oclBg)"/>
  <rect width="1600" height="1000" fill="url(#oclSun)"/>
  <path d="M-100 580 C260 410 580 680 990 465 C1270 320 1450 475 1700 335 L1700 1060 L-100 1060 Z" fill="url(#oclSurf)"/>
  <path d="M-80 790 C340 635 700 870 1140 695 C1390 595 1530 680 1700 610 L1700 1060 L-80 1060 Z" fill="#7298af" opacity="0.28" filter="url(#oclBlur)"/>
  <path d="M-40 435 C380 315 760 515 1190 365 C1420 285 1560 345 1700 290" fill="none" stroke="#ffffff" stroke-width="2.6" opacity="0.65"/>
  <ellipse cx="320" cy="220" rx="340" ry="170" transform="rotate(-14 320 220)" fill="#c2e8ff" opacity="0.58" filter="url(#oclBlur)"/>
</svg>`);

const oceanicDarkWall = svgUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="ocdBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#021826"/>
      <stop offset="52%" stop-color="#042a41"/>
      <stop offset="100%" stop-color="#01121d"/>
    </linearGradient>
    <radialGradient id="ocdMoon" cx="76%" cy="20%" r="48%">
      <stop offset="0%" stop-color="#7298af" stop-opacity="0.46"/>
      <stop offset="55%" stop-color="#004671" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="#021826" stop-opacity="0"/>
    </radialGradient>
    <filter id="ocdBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="26"/></filter>
  </defs>
  <rect width="1600" height="1000" fill="url(#ocdBg)"/>
  <rect width="1600" height="1000" fill="url(#ocdMoon)"/>
  <path d="M-80 640 C280 445 640 740 1040 505 C1320 345 1480 490 1700 365 L1700 1060 L-80 1060 Z" fill="#004671" opacity="0.58"/>
  <path d="M-60 830 C360 685 760 905 1180 725 C1420 625 1560 730 1700 665 L1700 1060 L-60 1060 Z" fill="#365c73" opacity="0.42" filter="url(#ocdBlur)"/>
  <path d="M-40 500 C360 365 760 555 1190 385 C1420 295 1560 360 1700 300" fill="none" stroke="#c2e8ff" stroke-width="1.8" opacity="0.28"/>
  <ellipse cx="360" cy="280" rx="300" ry="160" transform="rotate(19 360 280)" fill="#365c73" opacity="0.32" filter="url(#ocdBlur)"/>
</svg>`);

const kabulLightWall = svgUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="kblBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f1f5f9"/>
      <stop offset="52%" stop-color="#e2e8f0"/>
      <stop offset="100%" stop-color="#dbeafe"/>
    </linearGradient>
    <radialGradient id="kblGlow" cx="78%" cy="22%" r="48%">
      <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.22"/>
      <stop offset="60%" stop-color="#64748b" stop-opacity="0.12"/>
      <stop offset="100%" stop-color="#f1f5f9" stop-opacity="0"/>
    </radialGradient>
    <filter id="kblBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="24"/></filter>
  </defs>
  <rect width="1600" height="1000" fill="url(#kblBg)"/>
  <rect width="1600" height="1000" fill="url(#kblGlow)"/>
  <path d="M-80 780 C300 540 700 790 1120 535 C1380 380 1540 490 1700 390 L1700 1060 L-80 1060 Z" fill="#475569" opacity="0.12"/>
  <path d="M-50 470 C360 350 760 510 1180 360 C1400 282 1540 340 1680 290" fill="none" stroke="#2563eb" stroke-width="2.4" opacity="0.34"/>
  <ellipse cx="380" cy="260" rx="320" ry="165" transform="rotate(-16 380 260)" fill="#3b82f6" opacity="0.14" filter="url(#kblBlur)"/>
</svg>`);

const kabulDarkWall = svgUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="kbdBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#111419"/>
      <stop offset="56%" stop-color="#1b2029"/>
      <stop offset="100%" stop-color="#0d1015"/>
    </linearGradient>
    <radialGradient id="kbdTurq" cx="76%" cy="28%" r="46%">
      <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.28"/>
      <stop offset="55%" stop-color="#334155" stop-opacity="0.26"/>
      <stop offset="100%" stop-color="#111419" stop-opacity="0"/>
    </radialGradient>
    <filter id="kbdBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="28"/></filter>
  </defs>
  <rect width="1600" height="1000" fill="url(#kbdBg)"/>
  <rect width="1600" height="1000" fill="url(#kbdTurq)"/>
  <path d="M-80 740 C300 475 680 760 1080 505 C1340 345 1500 460 1700 335 L1700 1060 L-80 1060 Z" fill="#1e293b" opacity="0.54"/>
  <path d="M-40 520 C360 390 740 540 1160 380 C1400 288 1540 345 1680 280" fill="none" stroke="#60a5fa" stroke-width="2" opacity="0.30"/>
  <ellipse cx="340" cy="240" rx="340" ry="180" transform="rotate(-19 340 240)" fill="#2563eb" opacity="0.22" filter="url(#kbdBlur)"/>
</svg>`);

const emeraldGoldLightWall = svgUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="eglBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f7f1e8"/>
      <stop offset="50%" stop-color="#ebe0d0"/>
      <stop offset="100%" stop-color="#d8c2aa"/>
    </linearGradient>
    <radialGradient id="eglSun" cx="78%" cy="18%" r="50%">
      <stop offset="0%" stop-color="#fff8e8" stop-opacity="0.92"/>
      <stop offset="55%" stop-color="#d8c2aa" stop-opacity="0.40"/>
      <stop offset="100%" stop-color="#ebe0d0" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="eglSweep" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#051c10" stop-opacity="0.22"/>
      <stop offset="55%" stop-color="#0f4d40" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#8cb828" stop-opacity="0.30"/>
    </linearGradient>
    <filter id="eglBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="24"/></filter>
  </defs>
  <rect width="1600" height="1000" fill="url(#eglBg)"/>
  <rect width="1600" height="1000" fill="url(#eglSun)"/>
  <path d="M-80 680 C280 425 640 730 1060 445 C1340 260 1500 410 1700 275 L1700 1060 L-80 1060 Z" fill="url(#eglSweep)"/>
  <path d="M-60 360 C340 230 720 420 1150 250 C1400 152 1540 225 1680 170" fill="none" stroke="#8cb828" stroke-width="2" opacity="0.30"/>
  <ellipse cx="320" cy="240" rx="340" ry="180" transform="rotate(-14 320 240)" fill="#d8c2aa" opacity="0.58" filter="url(#eglBlur)"/>
  <ellipse cx="1180" cy="240" rx="300" ry="160" transform="rotate(18 1180 240)" fill="#ffffff" opacity="0.56" filter="url(#eglBlur)"/>
</svg>`);

const emeraldGoldDarkWall = svgUri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="egdBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#010202"/>
      <stop offset="52%" stop-color="#030805"/>
      <stop offset="100%" stop-color="#010202"/>
    </linearGradient>
    <radialGradient id="egdGold" cx="76%" cy="22%" r="48%">
      <stop offset="0%" stop-color="#a8d830" stop-opacity="0.30"/>
      <stop offset="55%" stop-color="#05140b" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#010202" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="egdArc" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#030905" stop-opacity="0.88"/>
      <stop offset="60%" stop-color="#06140c" stop-opacity="0.50"/>
      <stop offset="100%" stop-color="#a8d830" stop-opacity="0.30"/>
    </linearGradient>
    <filter id="egdBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="28"/></filter>
  </defs>
  <rect width="1600" height="1000" fill="url(#egdBg)"/>
  <rect width="1600" height="1000" fill="url(#egdGold)"/>
  <path d="M-80 740 C300 475 680 760 1080 485 C1340 310 1500 430 1700 295 L1700 1060 L-80 1060 Z" fill="url(#egdArc)"/>
  <path d="M-40 460 C380 320 760 510 1190 340 C1420 248 1560 315 1680 260" fill="none" stroke="#a8d830" stroke-width="1.6" opacity="0.30"/>
  <ellipse cx="340" cy="260" rx="340" ry="180" transform="rotate(-16 340 260)" fill="#041009" opacity="0.56" filter="url(#egdBlur)"/>
</svg>`);

export const THEME_META_MAP: Record<ThemeId, ThemeMeta> = {
  '1': {
    id: '1',
    name: 'Heritage Atelier Study',
    tagline: 'Original Walnut & Brass Linen Study · Espresso Night · Highland Stillness Backdrop',
    lightBg: '#f6f2ea',
    lightSurface: 'rgba(253, 251, 247, 0.84)',
    lightRaised: 'rgba(239, 228, 212, 0.88)',
    lightHeader: 'rgba(248, 244, 235, 0.82)',
    lightBorder: '#d8c8b0',
    lightInk: '#1c140e',
    lightMuted: '#6b5340',
    lightAccent: '#a47c43',
    lightAccentSoft: 'rgba(164, 124, 67, 0.14)',
    darkBg: '#080402',
    darkSurface: 'rgba(17, 8, 4, 0.88)',
    darkRaised: 'rgba(27, 13, 6, 0.9)',
    darkHeader: 'rgba(12, 6, 3, 0.88)',
    darkBorder: '#3a2011',
    darkInk: '#efe4d4',
    darkMuted: '#b79a79',
    darkAccent: '#d4a373',
    darkAccentSoft: 'rgba(212, 163, 115, 0.16)',
    shapeName: 'Soft Pill',
    buttonRadius: '11px',
    lightWallpaperUri: resolvePublicAsset('assets/aistudio/kellen-riggin-GHyl3680YJs-unsplash_result_0db549ed.webp'),
    darkWallpaperUri: resolvePublicAsset('assets/aistudio/theme_1_dark_6824bab3.webp'),
    sidebar: {
      light: {
        railBg: 'linear-gradient(180deg, rgba(250,246,238,0.84) 0%, rgba(241,232,218,0.82) 55%, rgba(232,220,201,0.86) 100%)',
        railBorder: '#dcd0bd',
        railText: '#2a1f18',
        brandSectionBg: 'linear-gradient(155deg, rgba(255,251,243,0.9) 0%, rgba(238,224,202,0.82) 100%)',
        navSectionBg: 'linear-gradient(180deg, rgba(248,241,229,0.75) 0%, rgba(238,227,210,0.68) 100%)',
        thoughtSectionBg: 'linear-gradient(160deg, rgba(246,236,220,0.86) 0%, rgba(232,216,192,0.78) 100%)',
        footerSectionBg: 'linear-gradient(180deg, rgba(239,228,211,0.84) 0%, rgba(227,212,190,0.92) 100%)',
        sectionBorder: 'rgba(176,144,104,0.28)',
        activeBtnBg: 'linear-gradient(155deg, #6f4225 0%, #522e18 100%)',
        activeBtnBorder: '#7f4c2a',
        activeBtnText: '#ffffff',
        idleBtnBg: '#fbf7f0',
        idleBtnText: '#4c3b31',
        activeIconColor: '#ffd899',
        idleIconColor: '#6c4830',
        toggleBtnBg: 'linear-gradient(180deg, rgba(242,232,216,0.92) 0%, rgba(227,214,193,0.92) 100%)',
        toggleBtnText: '#554236',
        toggleBtnBorder: '#d6c7b0',
        mutedLabelColor: '#8a6851',
        thoughtColor: '#35251c',
        authorColor: '#85532d',
        trashTextColor: '#6e1418',
        trashIconColor: '#7f1d1d',
      },
      dark: {
        railBg: 'linear-gradient(180deg, #120904 0%, #0b0502 58%, #070301 100%)',
        railBorder: '#2a160b',
        railText: '#efe4d4',
        brandSectionBg: 'transparent',
        navSectionBg: 'rgba(19, 9, 4, 0.62)',
        thoughtSectionBg: 'transparent',
        footerSectionBg: 'linear-gradient(180deg, #120904 0%, #090402 100%)',
        sectionBorder: '#2a160b',
        activeBtnBg: 'linear-gradient(155deg, #9c623d 0%, #7d4b2c 52%, #5e351c 100%)',
        activeBtnBorder: '#cf8e63',
        activeBtnText: '#ffffff',
        idleBtnBg: 'linear-gradient(180deg, rgba(48, 28, 16, 0.72) 0%, rgba(26, 14, 7, 0.88) 100%)',
        idleBtnText: '#f4e2cb',
        activeIconColor: '#ffecc9',
        idleIconColor: '#dbb88e',
        toggleBtnBg: 'linear-gradient(180deg, #3c2415 0%, #29170c 58%, #1a0e06 100%)',
        toggleBtnText: '#faebd6',
        toggleBtnBorder: '#5c3821',
        mutedLabelColor: '#b7946e',
        thoughtColor: '#ede0cc',
        authorColor: '#d4a373',
        trashTextColor: '#e27477',
        trashIconColor: '#e0585c',
      },
    },
  },
  '2': {
    id: '2',
    name: 'Twilight Sunset',
    tagline: 'Twilight Plum #473E66 · Orchid Mauve #BD83B8 · Rose Blush #F5D7DB · Coral Peach #F1916D',
    lightBg: '#fdf3f5',
    lightSurface: 'rgba(255, 247, 249, 0.88)',
    lightRaised: 'rgba(245, 215, 219, 0.90)',
    lightHeader: 'rgba(253, 241, 244, 0.88)',
    lightBorder: '#e2becb',
    lightInk: '#2a1d3d',
    lightMuted: '#473e66',
    lightAccent: '#c95d38',
    lightAccentSoft: 'rgba(241, 145, 109, 0.16)',
    darkBg: '#100d1d',
    darkSurface: 'rgba(26, 22, 48, 0.90)',
    darkRaised: 'rgba(45, 37, 80, 0.92)',
    darkHeader: 'rgba(18, 14, 34, 0.92)',
    darkBorder: '#473e66',
    darkInk: '#f8e8ec',
    darkMuted: '#cfaed0',
    darkAccent: '#f1916d',
    darkAccentSoft: 'rgba(241, 145, 109, 0.18)',
    shapeName: 'Sunset Contour',
    buttonRadius: '15px 4px 15px 4px',
    lightWallpaperUri: resolvePublicAsset('assets/aistudio/theme_2_light_2154fec8.webp'),
    darkWallpaperUri: resolvePublicAsset('assets/aistudio/theme_2_dark_2150f906.webp'),
    sidebar: {
      light: {
        railBg: 'linear-gradient(180deg, rgba(253,242,245,0.90) 0%, rgba(245,215,219,0.88) 58%, rgba(235,204,224,0.92) 100%)',
        railBorder: '#dfb9c8',
        railText: '#2a1d3d',
        brandSectionBg: 'linear-gradient(155deg, rgba(255,248,250,0.90) 0%, rgba(245,215,219,0.80) 100%)',
        navSectionBg: 'linear-gradient(180deg, rgba(252,238,242,0.78) 0%, rgba(244,218,229,0.72) 100%)',
        thoughtSectionBg: 'linear-gradient(155deg, rgba(248,225,232,0.86) 0%, rgba(232,202,226,0.78) 100%)',
        footerSectionBg: 'linear-gradient(180deg, rgba(245,215,219,0.84) 0%, rgba(232,198,218,0.90) 100%)',
        sectionBorder: 'rgba(71,62,102,0.22)',
        activeBtnBg: 'linear-gradient(145deg, #473e66 0%, #7d5382 58%, #c9684b 100%)',
        activeBtnBorder: '#8d5b8c',
        activeBtnText: '#ffffff',
        idleBtnBg: 'rgba(255,255,255,0.42)',
        idleBtnText: '#382a52',
        activeIconColor: '#ffd4c2',
        idleIconColor: '#694e80',
        toggleBtnBg: 'linear-gradient(180deg, rgba(253,240,243,0.92) 0%, rgba(245,215,219,0.92) 100%)',
        toggleBtnText: '#3b2d56',
        toggleBtnBorder: '#d7b2c3',
        mutedLabelColor: '#6d5480',
        thoughtColor: '#2d2042',
        authorColor: '#b95331',
        trashTextColor: '#8c2228',
        trashIconColor: '#a3282f',
      },
      dark: {
        railBg: 'linear-gradient(180deg, rgba(22,19,44,0.94) 0%, rgba(16,13,32,0.96) 58%, rgba(11,9,22,0.98) 100%)',
        railBorder: '#473e66',
        railText: '#f8e8ec',
        brandSectionBg: 'linear-gradient(155deg, rgba(44,36,74,0.72) 0%, rgba(20,16,38,0.88) 100%)',
        navSectionBg: 'linear-gradient(180deg, rgba(32,26,56,0.62) 0%, rgba(16,13,30,0.78) 100%)',
        thoughtSectionBg: 'linear-gradient(155deg, rgba(44,36,74,0.72) 0%, rgba(18,15,35,0.88) 100%)',
        footerSectionBg: 'linear-gradient(180deg, rgba(28,22,48,0.80) 0%, rgba(12,10,24,0.94) 100%)',
        sectionBorder: 'rgba(189,131,184,0.22)',
        activeBtnBg: 'linear-gradient(155deg, #e07651 0%, #b86292 52%, #6d4785 100%)',
        activeBtnBorder: '#f1916d',
        activeBtnText: '#ffffff',
        idleBtnBg: 'linear-gradient(180deg, rgba(50, 42, 82, 0.78) 0%, rgba(28, 22, 50, 0.90) 100%)',
        idleBtnText: '#f5d7db',
        activeIconColor: '#fff1eb',
        idleIconColor: '#d4a3d0',
        toggleBtnBg: 'linear-gradient(180deg, #352b59 0%, #241d40 58%, #161129 100%)',
        toggleBtnText: '#f5d7db',
        toggleBtnBorder: '#5d4f88',
        mutedLabelColor: '#bd83b8',
        thoughtColor: '#f5d7db',
        authorColor: '#f1916d',
        trashTextColor: '#f5989b',
        trashIconColor: '#f17c80',
      },
    },
  },
  '3': {
    id: '3',
    name: 'Royal Blush & Plum',
    tagline: 'Royal Baby-Pink & Beige Mist (#FBF3F2 / #F5E6E7) · Sober Plum-Cocoa Accent (#6E4253 / #D49AA6)',
    lightBg: '#fbf3f2',
    lightSurface: 'rgba(253, 248, 247, 0.92)',
    lightRaised: 'rgba(246, 229, 229, 0.90)',
    lightHeader: 'rgba(249, 238, 237, 0.92)',
    lightBorder: '#dec4c9',
    lightInk: '#3d212b',
    lightMuted: '#78525f',
    lightAccent: '#6e4253',
    lightAccentSoft: 'rgba(110, 66, 83, 0.12)',
    darkBg: '#1c1115',
    darkSurface: 'rgba(38, 22, 28, 0.92)',
    darkRaised: 'rgba(53, 32, 40, 0.94)',
    darkHeader: 'rgba(29, 17, 21, 0.92)',
    darkBorder: '#5a3a46',
    darkInk: '#f8eaeb',
    darkMuted: '#cfaab3',
    darkAccent: '#d49aa6',
    darkAccentSoft: 'rgba(212, 154, 166, 0.16)',
    shapeName: 'Cushioned Rounded',
    buttonRadius: '15px',
    lightWallpaperUri: resolvePublicAsset('assets/aistudio/theme_3_light_747f0ee7.webp'),
    darkWallpaperUri: resolvePublicAsset('assets/aistudio/theme_3_dark_f34fe2bc.webp'),
    sidebar: {
      light: {
        railBg: 'linear-gradient(180deg, rgba(252,245,244,0.92) 0%, rgba(246,232,232,0.90) 58%, rgba(238,218,220,0.94) 100%)',
        railBorder: '#dec4c9',
        railText: '#3d212b',
        brandSectionBg: 'linear-gradient(155deg, rgba(254,250,249,0.94) 0%, rgba(244,226,227,0.82) 100%)',
        navSectionBg: 'linear-gradient(180deg, rgba(250,239,238,0.80) 0%, rgba(242,223,225,0.74) 100%)',
        thoughtSectionBg: 'linear-gradient(155deg, rgba(249,235,235,0.88) 0%, rgba(239,218,221,0.82) 100%)',
        footerSectionBg: 'linear-gradient(180deg, rgba(245,228,229,0.88) 0%, rgba(235,213,217,0.94) 100%)',
        sectionBorder: 'rgba(110,66,83,0.18)',
        activeBtnBg: 'linear-gradient(145deg, #7d4e60 0%, #633949 58%, #4d2a37 100%)',
        activeBtnBorder: '#8c5c6e',
        activeBtnText: '#fff8f8',
        idleBtnBg: 'rgba(255,255,255,0.50)',
        idleBtnText: '#3d212b',
        activeIconColor: '#f5d8dc',
        idleIconColor: '#78525f',
        toggleBtnBg: 'linear-gradient(180deg, rgba(253,247,246,0.94) 0%, rgba(244,225,227,0.94) 100%)',
        toggleBtnText: '#3d212b',
        toggleBtnBorder: '#dec4c9',
        mutedLabelColor: '#78525f',
        thoughtColor: '#3d212b',
        authorColor: '#6e4253',
        trashTextColor: '#8e242a',
        trashIconColor: '#a62a31',
      },
      dark: {
        railBg: 'linear-gradient(180deg, rgba(35,20,26,0.94) 0%, rgba(28,16,20,0.96) 58%, rgba(20,11,15,0.98) 100%)',
        railBorder: '#5a3a46',
        railText: '#f8eaeb',
        brandSectionBg: 'linear-gradient(155deg, rgba(61,35,45,0.72) 0%, rgba(30,17,22,0.88) 100%)',
        navSectionBg: 'linear-gradient(180deg, rgba(46,27,34,0.62) 0%, rgba(25,14,18,0.78) 100%)',
        thoughtSectionBg: 'linear-gradient(155deg, rgba(56,32,41,0.72) 0%, rgba(28,16,20,0.88) 100%)',
        footerSectionBg: 'linear-gradient(180deg, rgba(40,23,29,0.82) 0%, rgba(22,12,16,0.94) 100%)',
        sectionBorder: 'rgba(212,154,166,0.22)',
        activeBtnBg: 'linear-gradient(155deg, #9d6376 0%, #7d4a5b 54%, #613544 100%)',
        activeBtnBorder: '#d49aa6',
        activeBtnText: '#fff7f8',
        idleBtnBg: 'linear-gradient(180deg, rgba(60, 36, 45, 0.76) 0%, rgba(36, 20, 27, 0.90) 100%)',
        idleBtnText: '#f4dfe2',
        activeIconColor: '#fff7f8',
        idleIconColor: '#d49aa6',
        toggleBtnBg: 'linear-gradient(180deg, #4b2d38 0%, #341d26 58%, #221218 100%)',
        toggleBtnText: '#f8eaeb',
        toggleBtnBorder: '#6e4554',
        mutedLabelColor: '#cfaab3',
        thoughtColor: '#f8eaeb',
        authorColor: '#d49aa6',
        trashTextColor: '#f08285',
        trashIconColor: '#eb6c70',
      },
    },
  },
  '4': {
    id: '4',
    name: 'Muted Slate & Cobalt',
    tagline: 'Subtle Matte Slate (#EDF1F5 / #171B22) · Muted Slate-Cobalt (#56728F / #7D9AB5) · Sharp 90° Edges',
    lightBg: '#edf1f5',
    lightSurface: 'rgba(246, 248, 250, 0.92)',
    lightRaised: 'rgba(226, 232, 239, 0.92)',
    lightHeader: 'rgba(240, 243, 247, 0.92)',
    lightBorder: '#c5ced9',
    lightInk: '#222b38',
    lightMuted: '#546273',
    lightAccent: '#56728f',
    lightAccentSoft: 'rgba(86, 114, 143, 0.13)',
    darkBg: '#13161c',
    darkSurface: 'rgba(23, 27, 34, 0.92)',
    darkRaised: 'rgba(34, 40, 51, 0.94)',
    darkHeader: 'rgba(19, 22, 28, 0.92)',
    darkBorder: '#384352',
    darkInk: '#e9eef4',
    darkMuted: '#9aa7b8',
    darkAccent: '#7d9ab5',
    darkAccentSoft: 'rgba(125, 154, 181, 0.18)',
    shapeName: 'Sharp 90° Right-Angle',
    buttonRadius: '0px',
    lightWallpaperUri: resolvePublicAsset('assets/aistudio/theme_4_light_38459ce4.webp'),
    darkWallpaperUri: resolvePublicAsset('assets/aistudio/theme_4_dark_a700b823.webp'),
    sidebar: {
      light: {
        railBg: 'linear-gradient(180deg, rgba(246,248,250,0.92) 0%, rgba(236,240,245,0.90) 58%, rgba(224,230,238,0.94) 100%)',
        railBorder: '#c5ced9',
        railText: '#222b38',
        brandSectionBg: 'linear-gradient(155deg, rgba(252,253,254,0.94) 0%, rgba(228,234,240,0.84) 100%)',
        navSectionBg: 'linear-gradient(180deg, rgba(240,244,248,0.80) 0%, rgba(226,232,239,0.74) 100%)',
        thoughtSectionBg: 'linear-gradient(155deg, rgba(236,242,248,0.88) 0%, rgba(224,231,239,0.82) 100%)',
        footerSectionBg: 'linear-gradient(180deg, rgba(238,242,247,0.90) 0%, rgba(224,230,238,0.94) 100%)',
        sectionBorder: 'rgba(54,67,85,0.16)',
        activeBtnBg: 'linear-gradient(145deg, #5c7896 0%, #48617c 54%, #374b61 100%)',
        activeBtnBorder: '#7d9ab5',
        activeBtnText: '#f8fafc',
        idleBtnBg: 'rgba(255,255,255,0.52)',
        idleBtnText: '#222b38',
        activeIconColor: '#dde6f0',
        idleIconColor: '#546273',
        toggleBtnBg: 'linear-gradient(180deg, rgba(246,248,250,0.94) 0%, rgba(228,234,240,0.94) 100%)',
        toggleBtnText: '#222b38',
        toggleBtnBorder: '#c5ced9',
        mutedLabelColor: '#627182',
        thoughtColor: '#222b38',
        authorColor: '#48617c',
        trashTextColor: '#8e242a',
        trashIconColor: '#a62a31',
      },
      dark: {
        railBg: 'linear-gradient(180deg, rgba(22,26,33,0.94) 0%, rgba(17,20,27,0.96) 58%, rgba(12,15,20,0.98) 100%)',
        railBorder: '#384352',
        railText: '#e9eef4',
        brandSectionBg: 'linear-gradient(155deg, rgba(34,40,51,0.74) 0%, rgba(20,24,31,0.90) 100%)',
        navSectionBg: 'linear-gradient(180deg, rgba(29,34,44,0.68) 0%, rgba(18,21,28,0.82) 100%)',
        thoughtSectionBg: 'linear-gradient(155deg, rgba(32,38,49,0.72) 0%, rgba(20,24,31,0.88) 100%)',
        footerSectionBg: 'linear-gradient(180deg, rgba(27,32,41,0.82) 0%, rgba(15,18,24,0.96) 100%)',
        sectionBorder: 'rgba(125,154,181,0.20)',
        activeBtnBg: 'linear-gradient(155deg, #6b88a6 0%, #55708d 55%, #415872 100%)',
        activeBtnBorder: '#8eabca',
        activeBtnText: '#f8fafc',
        idleBtnBg: 'linear-gradient(180deg, rgba(43, 50, 63, 0.80) 0%, rgba(27, 32, 41, 0.92) 100%)',
        idleBtnText: '#dce4ee',
        activeIconColor: '#f1f5f9',
        idleIconColor: '#8eabca',
        toggleBtnBg: 'linear-gradient(180deg, #2d3543 0%, #202632 58%, #151922 100%)',
        toggleBtnText: '#e9eef4',
        toggleBtnBorder: '#465366',
        mutedLabelColor: '#9aa7b8',
        thoughtColor: '#e9eef4',
        authorColor: '#8eabca',
        trashTextColor: '#f08285',
        trashIconColor: '#eb6c70',
      },
    },
  },
  '5': {
    id: '5',
    name: 'Vacuum Obsidian & Emerald',
    tagline: '95% Vacuum Space Black & 5% Dark Green (#020302 / #06120B) · Yellowish-Green Translucent Accents (70% Transparency)',
    lightBg: '#d9ebd0',
    lightSurface: 'rgba(232, 245, 223, 0.90)',
    lightRaised: 'rgba(202, 228, 186, 0.88)',
    lightHeader: 'rgba(222, 239, 211, 0.90)',
    lightBorder: '#9bc08b',
    lightInk: '#0c3322',
    lightMuted: '#2a5841',
    lightAccent: '#1c5f3f',
    lightAccentSoft: 'rgba(166, 212, 48, 0.30)',
    darkBg: '#020302',
    darkSurface: 'rgba(4, 9, 6, 0.95)',
    darkRaised: 'rgba(6, 14, 9, 0.96)',
    darkHeader: 'rgba(2, 5, 3, 0.95)',
    darkBorder: '#0f2418',
    darkInk: '#ebf4e6',
    darkMuted: '#9eb59c',
    darkAccent: 'rgba(176, 222, 54, 0.85)',
    darkAccentSoft: 'rgba(170, 216, 48, 0.30)',
    shapeName: 'Emerald Tab',
    buttonRadius: '8px 14px 8px 14px',
    lightWallpaperUri: resolvePublicAsset('assets/aistudio/theme_5_light_66df4acc.webp'),
    darkWallpaperUri: resolvePublicAsset('assets/aistudio/theme_5_dark_5c285be9.webp'),
    sidebar: {
      light: {
        railBg: 'linear-gradient(180deg, rgba(226,241,215,0.92) 0%, rgba(206,230,192,0.90) 58%, rgba(188,219,172,0.94) 100%)',
        railBorder: '#95bd84',
        railText: '#0c3322',
        brandSectionBg: 'linear-gradient(155deg, rgba(238,248,230,0.92) 0%, rgba(207,231,192,0.84) 100%)',
        navSectionBg: 'linear-gradient(180deg, rgba(224,240,213,0.80) 0%, rgba(198,225,182,0.74) 100%)',
        thoughtSectionBg: 'linear-gradient(155deg, rgba(218,237,204,0.88) 0%, rgba(194,222,178,0.82) 100%)',
        footerSectionBg: 'linear-gradient(180deg, rgba(208,232,193,0.86) 0%, rgba(186,217,169,0.92) 100%)',
        sectionBorder: 'rgba(28,95,63,0.22)',
        activeBtnBg: 'linear-gradient(145deg, #1e6241 0%, #11452d 100%)',
        activeBtnBorder: '#438961',
        activeBtnText: '#f4fae9',
        idleBtnBg: 'rgba(241,250,234,0.58)',
        idleBtnText: '#0c3322',
        activeIconColor: '#e4f0ba',
        idleIconColor: '#1d5a3d',
        toggleBtnBg: 'linear-gradient(180deg, rgba(232,245,222,0.94) 0%, rgba(199,226,184,0.94) 100%)',
        toggleBtnText: '#0c3322',
        toggleBtnBorder: '#8bb47a',
        mutedLabelColor: '#2c6045',
        thoughtColor: '#0c3322',
        authorColor: '#1b5b3c',
        trashTextColor: '#8e242a',
        trashIconColor: '#a62a31',
      },
      dark: {
        railBg: 'linear-gradient(180deg, rgba(3, 7, 5, 0.97) 0%, rgba(2, 4, 3, 0.98) 58%, rgba(1, 2, 2, 0.99) 100%)',
        railBorder: '#0f2418',
        railText: '#ebf4e6',
        brandSectionBg: 'linear-gradient(155deg, rgba(6, 14, 9, 0.90) 0%, rgba(2, 4, 3, 0.96) 100%)',
        navSectionBg: 'linear-gradient(180deg, rgba(5, 11, 7, 0.78) 0%, rgba(2, 4, 3, 0.92) 100%)',
        thoughtSectionBg: 'linear-gradient(155deg, rgba(6, 14, 9, 0.88) 0%, rgba(2, 5, 3, 0.95) 100%)',
        footerSectionBg: 'linear-gradient(180deg, rgba(4, 9, 6, 0.90) 0%, rgba(1, 2, 2, 0.98) 100%)',
        sectionBorder: 'rgba(170, 216, 48, 0.22)',
        activeBtnBg: 'linear-gradient(155deg, rgba(176, 220, 52, 0.30) 0%, rgba(140, 188, 38, 0.30) 55%, rgba(102, 146, 24, 0.30) 100%)',
        activeBtnBorder: 'rgba(178, 222, 58, 0.48)',
        activeBtnText: '#f0fad6',
        idleBtnBg: 'linear-gradient(180deg, rgba(6, 14, 9, 0.88) 0%, rgba(2, 4, 3, 0.96) 100%)',
        idleBtnText: '#dce8d6',
        activeIconColor: '#e4f7b0',
        idleIconColor: 'rgba(176, 222, 54, 0.82)',
        toggleBtnBg: 'linear-gradient(180deg, #060e09 0%, #030705 58%, #010302 100%)',
        toggleBtnText: '#e4eee0',
        toggleBtnBorder: '#12291c',
        mutedLabelColor: '#8fa88e',
        thoughtColor: '#ebf4e6',
        authorColor: 'rgba(176, 222, 54, 0.86)',
        trashTextColor: '#f28b8d',
        trashIconColor: '#ee6f73',
      },
    },
  },
};

export function getThemeMeta(designId?: string | null): ThemeMeta {
  const key = (designId || '1') as ThemeId;
  return THEME_META_MAP[key] || THEME_META_MAP['1'];
}
