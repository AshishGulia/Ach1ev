import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Shield,
  Lock,
  Database,
  CreditCard,
  Mail,
  FileDown,
  FileText,
  Scale,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  UserCheck,
} from 'lucide-react';
import { AchievBrand } from './AchievBrand';

export type LegalPageSection = 'privacy' | 'terms';

interface PrivacyPolicyModalProps {
  isOpen?: boolean;
  onClose: () => void;
  initialSection?: LegalPageSection;
}

export const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({
  isOpen = true,
  onClose,
  initialSection = 'privacy',
}) => {
  const [activeSection, setActiveSection] = useState<LegalPageSection>(initialSection);

  useEffect(() => {
    setActiveSection(initialSection);
  }, [initialSection]);

  if (!isOpen) return null;

  const scrollToSection = (section: LegalPageSection) => {
    setActiveSection(section);
    const el = document.getElementById(
      section === 'privacy' ? 'achiev-legal-privacy' : 'achiev-legal-terms'
    );
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div
      data-allow-page-scroll="true"
      className="fixed inset-0 z-[150] h-[100dvh] w-screen overflow-y-auto overflow-x-hidden bg-[#f8f2e7] dark:bg-[#0d0704] text-[#2c1608] dark:text-[#efe4d4] selection:bg-amber-500/30"
    >
      {/* Top Sticky Website Navigation Ribbon */}
      <header className="sticky top-0 z-30 border-b border-[#d9c1a0]/80 dark:border-[#382518] bg-[#f4e8d5]/95 dark:bg-[#140b06]/95 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#4a2511] hover:bg-[#381b0b] text-[#f6ebd8] text-xs font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Ach1ev</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-[#d4ba96] dark:border-[#382518]">
              <AchievBrand variant="compact" />
              <span className="text-xs font-semibold opacity-75">Legal &amp; Compliance Center</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl p-0.5 bg-[#e7d6bc] dark:bg-[#1f130c] border border-[#cfaea0]/40 dark:border-[#3b2618]">
              <button
                type="button"
                onClick={() => scrollToSection('privacy')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeSection === 'privacy'
                    ? 'bg-[#4a2511] text-[#f6ebd8] shadow-xs'
                    : 'text-[#5b3318] dark:text-[#d5c1a9] hover:text-[#2c1608] dark:hover:text-white'
                }`}
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('terms')}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeSection === 'terms'
                    ? 'bg-[#4a2511] text-[#f6ebd8] shadow-xs'
                    : 'text-[#5b3318] dark:text-[#d5c1a9] hover:text-[#2c1608] dark:hover:text-white'
                }`}
              >
                Terms &amp; Conditions
              </button>
            </div>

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

      {/* Main Website Page Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-12">
        {/* Hero Banner */}
        <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-[#efe0c7] via-[#f7eedf] to-[#ead5b5] dark:from-[#1b1009] dark:via-[#140c07] dark:to-[#22140b] border border-[#cfb28c] dark:border-[#3b2618] shadow-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#4a2511]/10 dark:bg-amber-500/15 text-[#6b3410] dark:text-amber-300 text-[11px] font-mono font-semibold uppercase tracking-wider mb-3">
            <Shield className="w-3.5 h-3.5" />
            <span>ach1ev.com Official Legal Documentation</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight font-serif text-[#2b1407] dark:text-[#f8efe2]">
            Privacy Policy &amp; Terms and Conditions
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#5c371c] dark:text-[#cab69e] leading-relaxed max-w-2xl">
            Effective Date: April 2026 · Applicable across <span className="font-semibold">ach1ev.com</span>, Achiev Cloud Workspace, Notebook, 3D Almirah Shelf, Flowchart Studio, and Web/Mobile deployments.
          </p>
        </div>

        {/* SECTION 1: PRIVACY POLICY */}
        <article
          id="achiev-legal-privacy"
          className="scroll-mt-20 rounded-2xl bg-[#fcf8f0] dark:bg-[#150d08] border border-[#d9c1a0] dark:border-[#352216] p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="flex items-center gap-3 pb-4 border-b border-[#e4d1b5] dark:border-[#2c1c12]">
            <span className="p-2.5 rounded-xl bg-[#4a2511] text-[#f6ebd8]">
              <Shield className="w-5 h-5" />
            </span>
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#8c5220] dark:text-amber-400 font-semibold">
                Part I · Data Protection &amp; Privacy
              </span>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                Privacy Policy
              </h2>
            </div>
          </div>

          <div className="space-y-6 text-xs sm:text-sm leading-relaxed">
            <section className="space-y-2">
              <h3 className="font-bold text-base flex items-center gap-2 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <Lock className="w-4 h-4 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>1. Information We Collect &amp; Google OAuth 2.0 Data (Limited Use Compliance)</span>
              </h3>
              <p className="opacity-90">
                When you register or sign in to Ach1ev (`ach1ev.com`) via Email/Password, Phone OTP, or Google OAuth 2.0, we collect your basic account identifier (email address, display name, profile avatar, and unique user ID) along with the study materials you explicitly create or upload. If you connect Google Drive via OAuth 2.0, Ach1ev accesses only the specific textbook files or folder you select or create. Ach1ev’s use and transfer of information received from Google APIs adheres strictly to the Google API Services User Data Policy, including Limited Use requirements (no selling of user data, no advertising profiles, and no AI model training on private user files).
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-bold text-base flex items-center gap-2 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <Database className="w-4 h-4 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>2. Local Browser Storage, Supabase Cloud &amp; Optional Google Drive Sync</span>
              </h3>
              <p className="opacity-90">
                Ach1ev is engineered with an offline-first architecture. Your notes, drawings, and workspace settings are cached locally in your browser (`localStorage` and `IndexedDB`) so you never lose progress during unstable connectivity. When signed in with cloud sync enabled, your records are transmitted over TLS/HTTPS to Supabase with strict Row-Level Security (RLS) policies ensuring only your authenticated account can read or modify your records. If you connect Google Drive via OAuth 2.0, large PDF/DOCX textbooks are stored directly in your personal Google Drive account.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-bold text-base flex items-center gap-2 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <CreditCard className="w-4 h-4 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>3. Razorpay Payments &amp; Financial Security</span>
              </h3>
              <p className="opacity-90">
                Paid membership upgrades (Clinical Scholar Pro at ₹100/month and Chief Fellow Master at ₹300/month) are processed exclusively through Razorpay’s PCI-DSS compliant payment gateway. Ach1ev never collects, views, or stores your credit/debit card numbers, CVV, UPI PIN, or net-banking credentials. We store only the cryptographic payment reference (`razorpay_payment_id`, `razorpay_order_id`, and HMAC-SHA256 verification status) required to provision your subscription tier.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-bold text-base flex items-center gap-2 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <BookOpen className="w-4 h-4 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>4. Document Privacy &amp; AI Synthesis Tools</span>
              </h3>
              <p className="opacity-90">
                Your personal study notes, voice recordings, clipped textbook excerpts, and flowcharts remain strictly private to your workspace. When you invoke optional AI study assistance, only the specific prompt or snippet you select is processed to generate your requested summary, mnemonic, or table. Your study content is never sold, shared with advertisers, or used to train third-party marketing profiles.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-bold text-base flex items-center gap-2 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <Mail className="w-4 h-4 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>5. Data Export, Retention &amp; Account Deletion Rights</span>
              </h3>
              <p className="opacity-90">
                You retain full ownership of all notes and files you create on Ach1ev. You can export a complete archive of your workspace anytime from <span className="font-semibold">Settings &rarr; Export Notes Archive</span>, clear local browser storage, or request permanent deletion of your cloud account and associated Supabase records via <span className="font-semibold">Settings &rarr; Support / Talk to Developer</span> or by emailing <a href="mailto:achievtechnologies@gmail.com" className="font-mono underline">achievtechnologies@gmail.com</a>.
              </p>
            </section>
          </div>
        </article>

        {/* SECTION 2: TERMS AND CONDITIONS */}
        <article
          id="achiev-legal-terms"
          className="scroll-mt-20 rounded-2xl bg-[#fcf8f0] dark:bg-[#150d08] border border-[#d9c1a0] dark:border-[#352216] p-6 sm:p-8 shadow-sm space-y-6"
        >
          <div className="flex items-center gap-3 pb-4 border-b border-[#e4d1b5] dark:border-[#2c1c12]">
            <span className="p-2.5 rounded-xl bg-[#4a2511] text-[#f6ebd8]">
              <Scale className="w-5 h-5" />
            </span>
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#8c5220] dark:text-amber-400 font-semibold">
                Part II · User Agreement &amp; Service Terms
              </span>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                Terms and Conditions
              </h2>
            </div>
          </div>

          <div className="space-y-6 text-xs sm:text-sm leading-relaxed">
            <section className="space-y-2">
              <h3 className="font-bold text-base flex items-center gap-2 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <UserCheck className="w-4 h-4 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>1. Acceptance of Terms</span>
              </h3>
              <p className="opacity-90">
                By accessing or using Ach1ev (`ach1ev.com`) and its integrated modules—including Cockpit Dashboard, Create Note, Pen Studio, Side-by-Side PDF Workspace, Flowchart Builder, 3D Shelf, Library, Mnemonics, and Goals—you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, please discontinue use of the platform.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-bold text-base flex items-center gap-2 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <AlertTriangle className="w-4 h-4 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>2. Educational &amp; Clinical Disclaimer (Not Medical Advice)</span>
              </h3>
              <p className="opacity-90">
                Ach1ev is an academic productivity, note-taking, and exam-preparation workspace designed for medical students, residents, and lifelong learners. Sample notes (such as Anatomy, Pharmacology, Dermatology, Radiology, Surgery, and Gynaecology), flowcharts, equations, mnemonics, and medical news feeds provided in the app are strictly for educational reference and exam revision. Nothing on `ach1ev.com` constitutes professional medical diagnosis, clinical treatment advice, or prescription guidance. Always verify clinical decisions against official peer-reviewed guidelines and institutional protocols.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-bold text-base flex items-center gap-2 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <FileText className="w-4 h-4 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>3. User Content, Copyright &amp; Textbook Uploads</span>
              </h3>
              <p className="opacity-90">
                You retain all intellectual property rights to the original notes, diagrams, flowcharts, and voice recordings you create in Ach1ev. When uploading PDFs, EPUBs, Word documents, or reference images into your personal Library or Shelf, you confirm that you have the lawful right to store and annotate those files for personal study use.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-bold text-base flex items-center gap-2 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <CreditCard className="w-4 h-4 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>4. Subscriptions, Billing &amp; Plan Tiers</span>
              </h3>
              <p className="opacity-90">
                Ach1ev offers a Free tier alongside optional paid upgrades (Clinical Scholar Pro and Chief Fellow Master). Feature limits—such as voice note recording inside Create Note, cloud storage allowances, and advanced synthesis tools—depend on your active plan tier. Subscription payments processed via Razorpay unlock premium features immediately upon cryptographic verification. For billing support or duplicate charge resolution, contact <a href="mailto:achievtechnologies@gmail.com" className="font-mono underline">achievtechnologies@gmail.com</a> within 7 days of transaction.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="font-bold text-base flex items-center gap-2 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <CheckCircle2 className="w-4 h-4 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>5. Acceptable Use, Service Availability &amp; Limitation of Liability</span>
              </h3>
              <p className="opacity-90">
                You agree not to misuse the platform, attempt unauthorized access to other users’ workspaces, or interfere with application security. While we maintain automated local and cloud backups, Ach1ev is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of uninterrupted availability. We recommend periodically exporting a local JSON archive of critical exam notes via Settings.
              </p>
            </section>
          </div>
        </article>

        {/* Bottom Footer Bar on Page */}
        <footer className="pt-4 pb-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#d9c1a0] dark:border-[#352216] text-xs opacity-80">
          <div>
            <p className="font-semibold">Ach1ev — Settle Ideas (ach1ev.com)</p>
            <p className="text-[11px] opacity-75">
              Questions regarding Privacy or Terms? Email <a href="mailto:achievtechnologies@gmail.com" className="underline">achievtechnologies@gmail.com</a> or view static document at <a href="/privacy-policy.html" className="underline">/privacy-policy</a>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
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
