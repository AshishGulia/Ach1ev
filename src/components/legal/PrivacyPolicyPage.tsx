import React, { useEffect } from 'react';
import {
  ArrowLeft,
  Shield,
  Lock,
  Database,
  CreditCard,
  Mail,
  FileDown,
  BookOpen,
  FileText,
  ExternalLink,
  ChevronRight,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { AchievBrand } from '../common/AchievBrand';

interface PrivacyPolicyPageProps {
  onBack: () => void;
  onNavigateToTerms?: () => void;
}

export const PrivacyPolicyPage: React.FC<PrivacyPolicyPageProps> = ({
  onBack,
  onNavigateToTerms,
}) => {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Privacy Policy — Ach1ev (ach1ev.com)';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      document.title = prevTitle;
    };
  }, []);

  const handleGoToTerms = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onNavigateToTerms) {
      onNavigateToTerms();
    } else {
      window.dispatchEvent(new CustomEvent('achiev_open_terms_conditions'));
    }
  };

  return (
    <div
      data-allow-page-scroll="true"
      className="min-h-screen w-screen overflow-y-auto overflow-x-hidden bg-[#f8f2e7] dark:bg-[#0d0704] text-[#2c1608] dark:text-[#efe4d4] selection:bg-amber-500/30"
    >
      {/* Top Sticky Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#d9c1a0]/80 dark:border-[#382518] bg-[#f4e8d5]/95 dark:bg-[#140b06]/95 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#4a2511] hover:bg-[#381b0b] text-[#f6ebd8] text-xs font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Ach1ev</span>
            </button>
            <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-[#d4ba96] dark:border-[#382518]">
              <AchievBrand variant="compact" />
              <span className="text-xs font-semibold opacity-75">Privacy &amp; Data Governance</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Direct Switcher to Terms and Conditions */}
            <a
              href="/terms-and-conditions"
              onClick={handleGoToTerms}
              className="px-3 py-1.5 rounded-xl border border-[#cfaea0] dark:border-[#3b2618] hover:bg-[#ebdcc4] dark:hover:bg-[#1f130c] text-xs font-semibold text-[#5b3318] dark:text-[#e4d1b8] flex items-center gap-1.5 transition-colors cursor-pointer"
              title="View Terms &amp; Conditions Page"
            >
              <FileText className="w-3.5 h-3.5 text-[#8c5220] dark:text-amber-400" />
              <span>Terms &amp; Conditions</span>
              <ChevronRight className="w-3 h-3 opacity-60" />
            </a>

            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-xl border border-[#c7a982] dark:border-[#4b3120] hover:bg-[#ead8bd] dark:hover:bg-[#2a1a11] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              title="Print or Save as PDF"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Save PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Page Container */}
      <main className="max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
        {/* Breadcrumb / Section Tag */}
        <div className="flex items-center gap-2 text-xs font-medium text-[#7a4822] dark:text-[#c4a98a]">
          <a href="/" onClick={(e) => { e.preventDefault(); onBack(); }} className="hover:underline">Home</a>
          <span>/</span>
          <span className="font-semibold text-[#2c1608] dark:text-[#f3e5d3]">Privacy Policy</span>
        </div>

        {/* Hero Header Card */}
        <div className="rounded-2xl p-6 sm:p-9 bg-gradient-to-br from-[#efe0c7] via-[#f7eedf] to-[#ead5b5] dark:from-[#1b1009] dark:via-[#140c07] dark:to-[#22140b] border border-[#cfb28c] dark:border-[#3b2618] shadow-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#4a2511]/10 dark:bg-amber-500/15 text-[#6b3410] dark:text-amber-300 text-xs font-mono font-semibold uppercase tracking-wider mb-3">
            <Shield className="w-4 h-4" />
            <span>ach1ev.com Official Privacy Policy</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight font-serif text-[#2b1407] dark:text-[#f8efe2]">
            Privacy Policy
          </h1>
          <p className="mt-3 text-xs sm:text-base text-[#5c371c] dark:text-[#cab69e] leading-relaxed max-w-2xl">
            Effective Date: April 1, 2026 · Last Updated: December 2026<br />
            Applicable to all users of <span className="font-semibold">ach1ev.com</span>, Achiev Cloud Workspace, Notebooks, 3D Almirah Shelf, and Flowchart Studio.
          </p>
        </div>

        {/* Core Privacy Policy Sections */}
        <article className="rounded-2xl bg-[#fcf8f0] dark:bg-[#150d08] border border-[#d9c1a0] dark:border-[#352216] p-6 sm:p-10 shadow-sm space-y-8">
          {/* Quick Summary Highlights */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#f3e5ce]/70 dark:bg-[#20140d]/70 border border-[#dfc5a4] dark:border-[#3d271a] space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[#7a4114] dark:text-amber-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Core Privacy Commitments</span>
            </div>
            <ul className="text-xs sm:text-sm space-y-1.5 text-[#4a2811] dark:text-[#d8c7b4]">
              <li>&bull; <strong className="font-semibold">Zero Advertising or Data Selling:</strong> We never sell, rent, or trade your personal information or study notes.</li>
              <li>&bull; <strong className="font-semibold">Google API Limited Use:</strong> Google OAuth 2.0 and Google Drive data strictly adhere to the Google API Services User Data Policy.</li>
              <li>&bull; <strong className="font-semibold">Offline-First Privacy:</strong> Your notes are cached locally in your browser (`IndexedDB` &amp; `localStorage`) and encrypted via Supabase Row-Level Security.</li>
              <li>&bull; <strong className="font-semibold">Complete Data Ownership:</strong> You can export full archives or request permanent account deletion at any time.</li>
            </ul>
          </div>

          <div className="space-y-8 text-xs sm:text-base leading-relaxed divide-y divide-[#ebdcc4] dark:divide-[#2d1b11]">
            {/* Section 1 */}
            <section className="space-y-3 pt-2 first:pt-0">
              <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2.5 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <Lock className="w-5 h-5 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>1. Information We Collect</span>
              </h2>
              <p className="opacity-95">
                When you create an account, log in, or use the features on <strong>ach1ev.com</strong>, we collect information necessary to deliver and sync your personal academic study workspace:
              </p>
              <ul className="list-disc pl-5 space-y-2 opacity-90">
                <li>
                  <strong className="font-semibold">Account Identity Information:</strong> Your email address, chosen display name, avatar URL (if provided through Google Sign-In), phone number (if using SMS verification), and system-generated unique account ID.
                </li>
                <li>
                  <strong className="font-semibold">User-Authored Study Content:</strong> Notes, handwritten stylus canvas strokes, vector drawings, flowcharts, flashcards, clinical mnemonics, habit trackers, and 3D Almirah shelf layouts that you author or save.
                </li>
                <li>
                  <strong className="font-semibold">Uploaded Academic Documents:</strong> PDF textbooks, lecture slides, Word documents (<code>.docx</code>), EPUBs, and voice recordings you attach to your notes or library for revision.
                </li>
                <li>
                  <strong className="font-semibold">Technical Device Data:</strong> Basic browser user-agent, screen resolution, and error logs collected solely to maintain offline-canvas stability and optimize touch/pen stylus calibration.
                </li>
              </ul>
            </section>

            {/* Section 2 */}
            <section className="space-y-3 pt-6">
              <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2.5 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <ExternalLink className="w-5 h-5 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>2. Google OAuth 2.0 &amp; Google API Services Limited Use Compliance</span>
              </h2>
              <p className="opacity-95">
                Ach1ev integrates Google Sign-In (OAuth 2.0) and optional Google Drive textbook sync. When you authorize Ach1ev to connect with your Google Account, we request only the minimal scopes required:
              </p>
              <div className="p-4 rounded-xl bg-[#eee1cd]/60 dark:bg-[#1a100a] border border-[#d6ba96] dark:border-[#382317] space-y-2">
                <p className="font-semibold text-xs sm:text-sm">
                  Google API Services User Data Policy Compliance:
                </p>
                <p className="text-xs sm:text-sm opacity-90">
                  Ach1ev’s use and transfer of information received from Google APIs to any other application will adhere strictly to the{' '}
                  <a
                    href="https://developers.google.com/terms/api-services-user-data-policy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold underline text-[#8c5220] dark:text-amber-400"
                  >
                    Google API Services User Data Policy
                  </a>
                  , including the Limited Use requirements:
                </p>
                <ul className="list-disc pl-5 text-xs sm:text-sm space-y-1.5 opacity-90">
                  <li>We <strong>do not sell</strong> user data obtained through Google APIs.</li>
                  <li>We <strong>do not use or transfer</strong> Google user data for serving advertisements, retargeting campaigns, or broker profiles.</li>
                  <li>We <strong>do not use</strong> private Google user data to train generalized machine learning or artificial intelligence models.</li>
                  <li>Human access to user data is strictly prohibited, except with your affirmative consent for technical troubleshooting or when mandated by law.</li>
                </ul>
              </div>
            </section>

            {/* Section 3 */}
            <section className="space-y-3 pt-6">
              <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2.5 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <Database className="w-5 h-5 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>3. Local Browser Storage &amp; Supabase Cloud Database Architecture</span>
              </h2>
              <p className="opacity-95">
                Ach1ev operates on an offline-first foundation. Your handwritten notes, canvas vectors, and active study sessions are cached locally in your device&apos;s <code>IndexedDB</code> and <code>localStorage</code>. This ensures you never lose work during network fluctuations in hospitals, libraries, or transport.
              </p>
              <p className="opacity-95">
                When signed in and online, workspace records synchronize over encrypted TLS/HTTPS connections to our managed Supabase PostgreSQL cloud database. Every database table enforces strict <strong>Row-Level Security (RLS)</strong>: each query is authoritatively checked against your session&apos;s cryptographically signed <code>auth.uid()</code> token, guaranteeing that no other user can access, read, or modify your study materials.
              </p>
            </section>

            {/* Section 4 */}
            <section className="space-y-3 pt-6">
              <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2.5 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <CreditCard className="w-5 h-5 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>4. Payment Processing &amp; Razorpay Financial Security</span>
              </h2>
              <p className="opacity-95">
                Paid upgrades (Clinical Scholar Pro and Chief Fellow Master) are processed through <strong>Razorpay</strong>, a PCI-DSS Level 1 compliant payment provider.
              </p>
              <ul className="list-disc pl-5 space-y-2 opacity-90">
                <li>
                  Ach1ev <strong>never</strong> collects, handles, or stores your credit card number, debit card number, CVV, Net Banking credentials, or UPI PIN on our servers.
                </li>
                <li>
                  All payment transactions occur within Razorpay&apos;s encrypted payment window.
                </li>
                <li>
                  Upon transaction completion, our server receives only a secure cryptographic transaction identifier (<code>razorpay_payment_id</code>, <code>razorpay_order_id</code>, and HMAC-SHA256 signature) used solely to provision your subscription features.
                </li>
              </ul>
            </section>

            {/* Section 5 */}
            <section className="space-y-3 pt-6">
              <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2.5 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <BookOpen className="w-5 h-5 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>5. Confidentiality of Academic Notes &amp; AI Tools</span>
              </h2>
              <p className="opacity-95">
                Your medical notes, anatomical drawings, flashcards, and clinical mnemonics are your personal academic property. When you invoke optional AI study assistants (such as clinical case synthesis, mnemonic builders, or diagram-to-table extraction), only the specific excerpt you submit is processed over TLS to return your requested academic response. We do not aggregate your notes into public data corpuses or advertising databases.
              </p>
            </section>

            {/* Section 6 */}
            <section className="space-y-3 pt-6">
              <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2.5 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <Trash2 className="w-5 h-5 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>6. Data Export, Retention &amp; Right to Erasure (Account Deletion)</span>
              </h2>
              <p className="opacity-95">
                We believe you must have full control over your academic data at all times:
              </p>
              <ul className="list-disc pl-5 space-y-2 opacity-90">
                <li>
                  <strong className="font-semibold">Instant Local Archive:</strong> You can download a complete JSON backup of all your notes, drawings, and metadata at any time from <span className="font-semibold">Settings &rarr; Export Notes Archive</span>.
                </li>
                <li>
                  <strong className="font-semibold">Revoking Google Permissions:</strong> You can disconnect Google Drive at any time inside Ach1ev or revoke access from your Google Account Security Dashboard (<a href="https://myaccount.google.com/permissions" target="_blank" rel="noopener noreferrer" className="underline font-mono">myaccount.google.com/permissions</a>).
                </li>
                <li>
                  <strong className="font-semibold">Permanent Account &amp; Data Deletion:</strong> You have the right to request permanent deletion of your account and all associated cloud records. Send an email from your registered address to <a href="mailto:achievtechnologies@gmail.com" className="font-mono font-semibold underline text-[#8c5220] dark:text-amber-400">achievtechnologies@gmail.com</a> with the subject line <code>Data Deletion Request</code>. Deletion requests are processed and irreversibly purged from Supabase within 7 business days.
                </li>
              </ul>
            </section>

            {/* Section 7 */}
            <section className="space-y-3 pt-6">
              <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2.5 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <Mail className="w-5 h-5 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>7. Grievance Officer &amp; Contact Information</span>
              </h2>
              <div className="p-5 rounded-xl bg-[#eee1cd]/70 dark:bg-[#1f130c] border border-[#d6ba96] dark:border-[#382317] space-y-2">
                <p className="font-semibold">Ach1ev Technologies &mdash; Legal &amp; Privacy Office</p>
                <p className="text-xs sm:text-sm opacity-90">
                  <strong>Website:</strong> <a href="https://ach1ev.com" className="underline">https://ach1ev.com</a><br />
                  <strong>Grievance &amp; Privacy Email:</strong>{' '}
                  <a href="mailto:achievtechnologies@gmail.com" className="font-mono underline text-[#8c5220] dark:text-amber-400">
                    achievtechnologies@gmail.com
                  </a><br />
                  <strong>Response Window:</strong> All privacy inquiries, data deletion requests, or compliance questions are addressed within 48 to 72 hours.
                </p>
              </div>
            </section>
          </div>
        </article>

        {/* Cross-Link Card to Terms and Conditions */}
        <div className="p-6 rounded-2xl bg-[#efe1cd]/80 dark:bg-[#1a110a] border border-[#d6ba96] dark:border-[#382317] flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#7a4114] dark:text-amber-400 mb-1">
              Looking for Service Rules &amp; Disclaimers?
            </div>
            <p className="text-xs sm:text-sm text-[#4a2811] dark:text-[#d8c7b4]">
              Read our full Terms and Conditions covering educational disclaimers, billing, user agreement, and subscriptions.
            </p>
          </div>
          <a
            href="/terms-and-conditions"
            onClick={handleGoToTerms}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4a2511] hover:bg-[#381b0b] text-[#f6ebd8] text-xs font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <span>Open Terms and Conditions</span>
            <ChevronRight className="w-4 h-4" />
          </a>
        </div>

        {/* Page Footer */}
        <footer className="pt-6 pb-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#d9c1a0] dark:border-[#352216] text-xs opacity-80">
          <div>
            <p className="font-semibold">Ach1ev &mdash; Settle Ideas (ach1ev.com)</p>
            <p className="text-[11px] opacity-75 mt-0.5">
              &copy; 2026 Ach1ev Technologies. Dedicated to medical students, residents, and scholars.
            </p>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4a2511] hover:bg-[#381b0b] text-[#f6ebd8] text-xs font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Ach1ev</span>
          </button>
        </footer>
      </main>
    </div>
  );
};
