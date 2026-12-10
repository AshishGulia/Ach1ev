/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { AuthPortal } from './components/auth/AuthPortal';
import { AchievBrand } from './components/common/AchievBrand';
import { useAuth } from './contexts/AuthContext';
import { initSmartOverflowGuard } from './utils/smartOverflow';

const AuthenticatedWorkspace = lazy(() =>
  import('./components/workspace/AuthenticatedWorkspace').then((m) => ({
    default: m.AuthenticatedWorkspace,
  }))
);
const PenStudio = lazy(() =>
  import('./components/PenStudio').then((m) => ({
    default: m.PenStudio,
  }))
);
const PdfWorkspace = lazy(() =>
  import('./components/PdfWorkspace').then((m) => ({
    default: m.PdfWorkspace,
  }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./components/common/PrivacyPolicyModal').then((m) => ({
    default: m.PrivacyPolicyModal,
  }))
);

type StandaloneToolView = 'pen-studio' | 'pdf-workspace' | 'privacy-policy' | 'terms-conditions' | null;

const detectStandaloneToolView = (): StandaloneToolView => {
  if (typeof window === 'undefined') return null;
  try {
    const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
    if (pathname === '/privacy-policy' || pathname === '/privacy') return 'privacy-policy';
    if (pathname === '/terms-and-conditions' || pathname === '/terms') return 'terms-conditions';
    const params = new URLSearchParams(window.location.search);
    const v = params.get('view') || window.location.hash.replace(/^#\/?/, '');
    if (v === 'pen-studio') return 'pen-studio';
    if (v === 'pdf-workspace') return 'pdf-workspace';
    if (v === 'privacy' || v === 'privacy-policy') return 'privacy-policy';
    if (v === 'terms' || v === 'terms-conditions') return 'terms-conditions';
  } catch {}
  return null;
};

export default function App() {
  useEffect(() => {
    return initSmartOverflowGuard();
  }, []);

  const {
    user,
    googleUser,
    phoneUser,
    isLoading: authLoading,
    isGuestMode,
    enterGuestMode,
  } = useAuth();

  const [standaloneView, setStandaloneView] = useState<StandaloneToolView>(detectStandaloneToolView);
  const isInsideDashboard = Boolean(user || googleUser || phoneUser || isGuestMode) && !authLoading;

  const [landingDarkMode, setLandingDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('medden_theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (isInsideDashboard) return;
    const root = document.documentElement;
    if (landingDarkMode) {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
      root.classList.add('theme-1-dark');
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
      root.classList.remove('theme-1-dark');
    }
    root.setAttribute('data-design', '1');
    root.setAttribute('data-edition', '1');
    localStorage.setItem('medden_theme', landingDarkMode ? 'dark' : 'light');
  }, [isInsideDashboard, landingDarkMode]);

  useEffect(() => {
    const handleOpenPrivacy = (e: Event) => {
      const customEvent = e as CustomEvent<string | undefined>;
      if (customEvent?.detail === 'terms') {
        setStandaloneView('terms-conditions');
      } else {
        setStandaloneView('privacy-policy');
      }
    };
    const handleOpenTerms = () => setStandaloneView('terms-conditions');
    const handleSkipOnLogin = () => {
      if (isInsideDashboard) return;
      try {
        localStorage.setItem('achiev_pending_guest_new_note_v1', '1');
      } catch {}
      enterGuestMode();
    };
    const handleOpenPenStudio = () => {
      if (!isInsideDashboard) setStandaloneView('pen-studio');
    };
    const handleOpenPdfWorkspace = () => {
      if (!isInsideDashboard) setStandaloneView('pdf-workspace');
    };

    window.addEventListener('achiev_open_privacy_policy', handleOpenPrivacy);
    window.addEventListener('achiev_open_terms_conditions', handleOpenTerms);
    window.addEventListener('achiev_skip_create_note', handleSkipOnLogin);
    window.addEventListener('achiev_open_pen_studio', handleOpenPenStudio);
    window.addEventListener('achiev_open_pdf_workspace', handleOpenPdfWorkspace);
    return () => {
      window.removeEventListener('achiev_open_privacy_policy', handleOpenPrivacy);
      window.removeEventListener('achiev_open_terms_conditions', handleOpenTerms);
      window.removeEventListener('achiev_skip_create_note', handleSkipOnLogin);
      window.removeEventListener('achiev_open_pen_studio', handleOpenPenStudio);
      window.removeEventListener('achiev_open_pdf_workspace', handleOpenPdfWorkspace);
    };
  }, [enterGuestMode, isInsideDashboard]);

  const clearStandaloneView = () => {
    setStandaloneView(null);
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has('view')) {
        url.searchParams.delete('view');
        window.history.replaceState({}, '', url.toString());
      }
      if (
        window.location.hash === '#pen-studio' ||
        window.location.hash === '#pdf-workspace' ||
        window.location.hash === '#privacy' ||
        window.location.hash === '#privacy-policy' ||
        window.location.hash === '#terms' ||
        window.location.hash === '#terms-conditions'
      ) {
        window.history.replaceState({}, '', url.pathname + url.search);
      }
    } catch {}
  };

  if (authLoading) {
    return (
      <div
        className="min-h-screen w-screen flex flex-col items-center justify-center gap-4 px-4"
        style={{
          background:
            'radial-gradient(ellipse 85% 78% at 50% 50%, #1c0c05 0%, #100502 50%, #090301 100%)',
          color: '#efe4d4',
        }}
      >
        <div
          className="animate-pulse max-w-full flex items-center justify-center"
          style={{
            filter: 'drop-shadow(0 14px 36px rgba(10, 4, 1, 0.38))',
          }}
        >
          <AchievBrand variant="lockup" />
        </div>
        <p className="text-xs font-mono opacity-75">Initializing Achiev Cloud Workspace...</p>
      </div>
    );
  }

  return (
    <>
      {standaloneView === 'privacy-policy' || standaloneView === 'terms-conditions' ? (
        <Suspense
          fallback={
            <div className="min-h-screen w-screen flex items-center justify-center text-xs font-mono opacity-70">
              Loading Privacy Policy &amp; Terms...
            </div>
          }
        >
          <PrivacyPolicyPage
            isOpen={true}
            initialSection={standaloneView === 'terms-conditions' ? 'terms' : 'privacy'}
            onClose={clearStandaloneView}
          />
        </Suspense>
      ) : standaloneView === 'pen-studio' ? (
        <Suspense
          fallback={
            <div className="min-h-screen w-screen flex items-center justify-center text-xs font-mono opacity-70">
              Loading Pen Studio...
            </div>
          }
        >
          <div className="h-[100dvh] w-screen overflow-hidden flex flex-col">
            <PenStudio onBack={clearStandaloneView} />
          </div>
        </Suspense>
      ) : standaloneView === 'pdf-workspace' ? (
        <Suspense
          fallback={
            <div className="min-h-screen w-screen flex items-center justify-center text-xs font-mono opacity-70">
              Loading PDF Workspace...
            </div>
          }
        >
          <div className="h-[100dvh] w-screen overflow-hidden flex flex-col">
            <PdfWorkspace onBack={clearStandaloneView} className="w-full h-full" />
          </div>
        </Suspense>
      ) : !isInsideDashboard ? (
        <AuthPortal
          isDarkMode={landingDarkMode}
          onToggleDarkMode={() => setLandingDarkMode((prev) => !prev)}
        />
      ) : (
        <Suspense
          fallback={
            <div className="min-h-screen w-screen flex items-center justify-center text-xs font-mono opacity-70">
              Loading Ach1ev Workspace...
            </div>
          }
        >
          <AuthenticatedWorkspace />
        </Suspense>
      )}
    </>
  );
}
