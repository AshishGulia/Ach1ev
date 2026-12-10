import React, { useEffect } from 'react';
import {
  ArrowLeft,
  Scale,
  AlertTriangle,
  FileText,
  CreditCard,
  CheckCircle2,
  Shield,
  FileDown,
  Mail,
  UserCheck,
  ChevronRight,
  BookOpen,
  HelpCircle,
} from 'lucide-react';
import { AchievBrand } from '../common/AchievBrand';

interface TermsAndConditionsPageProps {
  onBack: () => void;
  onNavigateToPrivacy?: () => void;
}

export const TermsAndConditionsPage: React.FC<TermsAndConditionsPageProps> = ({
  onBack,
  onNavigateToPrivacy,
}) => {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = 'Terms & Conditions — Ach1ev (ach1ev.com)';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      document.title = prevTitle;
    };
  }, []);

  const handleGoToPrivacy = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onNavigateToPrivacy) {
      onNavigateToPrivacy();
    } else {
      window.dispatchEvent(new CustomEvent('achiev_open_privacy_policy'));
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
              <span className="text-xs font-semibold opacity-75">Terms &amp; User Agreement</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Direct Switcher to Privacy Policy */}
            <a
              href="/privacy-policy"
              onClick={handleGoToPrivacy}
              className="px-3 py-1.5 rounded-xl border border-[#cfaea0] dark:border-[#3b2618] hover:bg-[#ebdcc4] dark:hover:bg-[#1f130c] text-xs font-semibold text-[#5b3318] dark:text-[#e4d1b8] flex items-center gap-1.5 transition-colors cursor-pointer"
              title="View Privacy Policy Page"
            >
              <Shield className="w-3.5 h-3.5 text-[#8c5220] dark:text-amber-400" />
              <span>Privacy Policy</span>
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
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-medium text-[#7a4822] dark:text-[#c4a98a]">
          <a href="/" onClick={(e) => { e.preventDefault(); onBack(); }} className="hover:underline">Home</a>
          <span>/</span>
          <span className="font-semibold text-[#2c1608] dark:text-[#f3e5d3]">Terms &amp; Conditions</span>
        </div>

        {/* Hero Header Card */}
        <div className="rounded-2xl p-6 sm:p-9 bg-gradient-to-br from-[#efe0c7] via-[#f7eedf] to-[#ead5b5] dark:from-[#1b1009] dark:via-[#140c07] dark:to-[#22140b] border border-[#cfb28c] dark:border-[#3b2618] shadow-md">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#4a2511]/10 dark:bg-amber-500/15 text-[#6b3410] dark:text-amber-300 text-xs font-mono font-semibold uppercase tracking-wider mb-3">
            <Scale className="w-4 h-4" />
            <span>ach1ev.com Terms of Service &amp; Agreement</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight font-serif text-[#2b1407] dark:text-[#f8efe2]">
            Terms and Conditions
          </h1>
          <p className="mt-3 text-xs sm:text-base text-[#5c371c] dark:text-[#cab69e] leading-relaxed max-w-2xl">
            Effective Date: April 1, 2026 · Last Updated: December 2026<br />
            Governing your access and subscription usage across <span className="font-semibold">ach1ev.com</span>, Achiev Cloud Workspace, Side-by-Side PDF Workspace, Flowchart Builder, and 3D Almirah Shelf.
          </p>
        </div>

        {/* Core Terms and Conditions Card */}
        <article className="rounded-2xl bg-[#fcf8f0] dark:bg-[#150d08] border border-[#d9c1a0] dark:border-[#352216] p-6 sm:p-10 shadow-sm space-y-8">
          {/* Key Terms Highlights */}
          <div className="p-4 sm:p-5 rounded-xl bg-[#f3e5ce]/70 dark:bg-[#20140d]/70 border border-[#dfc5a4] dark:border-[#3d271a] space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[#7a4114] dark:text-amber-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Key Terms at a Glance</span>
            </div>
            <ul className="text-xs sm:text-sm space-y-1.5 text-[#4a2811] dark:text-[#d8c7b4]">
              <li>&bull; <strong className="font-semibold">Educational Use Only:</strong> Notes and materials are for exam preparation and study; they do not constitute clinical or medical diagnosis.</li>
              <li>&bull; <strong className="font-semibold">Your Intellectual Property:</strong> You own all your handwritten canvas strokes, notes, flowcharts, and recorded audio files.</li>
              <li>&bull; <strong className="font-semibold">Transparent Billing:</strong> Subscriptions are billed through Razorpay. You can cancel renewals anytime.</li>
              <li>&bull; <strong className="font-semibold">Data Backup:</strong> While Ach1ev provides local caching and cloud sync, users should periodically download export archives.</li>
            </ul>
          </div>

          <div className="space-y-8 text-xs sm:text-base leading-relaxed divide-y divide-[#ebdcc4] dark:divide-[#2d1b11]">
            {/* Section 1 */}
            <section className="space-y-3 pt-2 first:pt-0">
              <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2.5 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <UserCheck className="w-5 h-5 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>1. Acceptance of Agreement &amp; Platform Scope</span>
              </h2>
              <p className="opacity-95">
                These Terms and Conditions (&ldquo;Terms&rdquo;) constitute a legally binding agreement between you (&ldquo;User&rdquo;, &ldquo;Student&rdquo;, or &ldquo;You&rdquo;) and <strong>Ach1ev Technologies</strong> (&ldquo;Ach1ev&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;), governing your access to and use of <a href="https://ach1ev.com" className="font-mono underline">https://ach1ev.com</a> and its suite of productivity tools—including Cockpit Dashboard, Create Note, Pen Studio, Side-by-Side PDF Workspace, Flowchart Studio, 3D Almirah Shelf, Library, Mnemonics, Goals, and Leisure.
              </p>
              <p className="opacity-95">
                By registering an account, signing in with Google OAuth 2.0 or Phone OTP, or otherwise accessing our workspace, you acknowledge that you have read, understood, and agreed to be bound by these Terms and our companion <a href="/privacy-policy" onClick={handleGoToPrivacy} className="underline font-semibold text-[#8c5220] dark:text-amber-400">Privacy Policy</a>.
              </p>
            </section>

            {/* Section 2 */}
            <section className="space-y-3 pt-6">
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-600/30 space-y-2">
                <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2.5 text-amber-900 dark:text-amber-200">
                  <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>2. Medical Education &amp; Clinical Disclaimer (Strictly Not Medical Advice)</span>
                </h2>
                <p className="text-xs sm:text-sm text-amber-950 dark:text-amber-100/90 leading-relaxed">
                  <strong>CRITICAL NOTICE:</strong> Ach1ev is an academic study notes, memory retention, and revision workspace created specifically for medical students, healthcare trainees, and lifelong scholars.
                </p>
                <ul className="list-disc pl-5 text-xs sm:text-sm space-y-1.5 text-amber-950 dark:text-amber-100/90">
                  <li>Sample notes (covering Anatomy, Pharmacology, Pathology, Surgery, Dermatology, Gynaecology, and Radiology), flowcharts, clinical algorithms, and AI-assisted summaries are provided strictly for educational reference and exam preparation.</li>
                  <li>Nothing on <code>ach1ev.com</code> constitutes professional medical diagnosis, patient treatment advice, or emergency clinical guidance.</li>
                  <li>Never rely on notes on Ach1ev to make real-time clinical decisions or administer medications. Always consult validated clinical guidelines, institutional formularies, and supervising senior physicians.</li>
                </ul>
              </div>
            </section>

            {/* Section 3 */}
            <section className="space-y-3 pt-6">
              <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2.5 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <FileText className="w-5 h-5 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>3. User Accounts, Eligibility &amp; Security</span>
              </h2>
              <p className="opacity-95">
                To access cloud synchronization, PDF workspace persistence, and premium features, you must register an account. You represent that you are at least 16 years of age or possess legal parental/guardian consent. You are responsible for safeguarding your login credentials, including passwords and session tokens. If you suspect unauthorized access to your account, you must notify us immediately at <a href="mailto:achievtechnologies@gmail.com" className="font-mono underline">achievtechnologies@gmail.com</a>.
              </p>
            </section>

            {/* Section 4 */}
            <section className="space-y-3 pt-6">
              <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2.5 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <BookOpen className="w-5 h-5 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>4. Intellectual Property Rights &amp; User Ownership</span>
              </h2>
              <ul className="list-disc pl-5 space-y-2 opacity-90">
                <li>
                  <strong className="font-semibold">Your Content:</strong> You retain 100% intellectual property ownership of the notes, diagrams, flowcharts, audio recordings, and annotations you author on Ach1ev. We do not claim any copyright over your academic creations.
                </li>
                <li>
                  <strong className="font-semibold">Uploaded Reference Materials:</strong> When you import PDFs, EPUBs, or images into your personal Library or Shelf, you warrant that you possess the lawful right or educational fair-use privilege to store and annotate those documents for personal study.
                </li>
                <li>
                  <strong className="font-semibold">Ach1ev Platform IP:</strong> The application software, user interface design, 3D Almirah algorithms, Flowchart layout engines, visual styling, trademarks, and logos (&ldquo;Ach1ev — Settle Ideas&rdquo;) are the exclusive intellectual property of Ach1ev Technologies. You may not copy, reverse-engineer, decompile, or redistribute the platform codebase.
                </li>
              </ul>
            </section>

            {/* Section 5 */}
            <section className="space-y-3 pt-6">
              <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2.5 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <CreditCard className="w-5 h-5 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>5. Subscription Plans, Billing &amp; Razorpay Processing</span>
              </h2>
              <p className="opacity-95">
                Ach1ev offers free and paid subscription tiers:
              </p>
              <ul className="list-disc pl-5 space-y-2 opacity-90">
                <li><strong className="font-semibold">Free Scholar Tier:</strong> Basic offline notes, limited local documents, and essential study tools.</li>
                <li><strong className="font-semibold">Clinical Scholar Pro (₹100 / month):</strong> Expanded Supabase cloud sync, voice recordings inside Create Note, unlimited flowchart nodes, and priority synthesis.</li>
                <li><strong className="font-semibold">Chief Fellow Master (₹300 / month):</strong> Full suite access, unlimited 3D Almirah book storage, high-resolution pen export, and advanced multi-device sync.</li>
              </ul>
              <p className="opacity-95">
                Payments are securely processed by <strong>Razorpay</strong>. Subscriptions are billed in Indian Rupees (INR) inclusive of applicable taxes. Paid access activates immediately upon cryptographic confirmation of the transaction.
              </p>
            </section>

            {/* Section 6 */}
            <section className="space-y-3 pt-6">
              <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2.5 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <HelpCircle className="w-5 h-5 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>6. Cancellation &amp; Refund Policy</span>
              </h2>
              <p className="opacity-95">
                You may cancel your recurring subscription at any time through your account settings or by notifying support. Cancellation prevents subsequent billing cycles.
              </p>
              <p className="opacity-95">
                If you encounter accidental duplicate transactions, billing errors, or service delivery failures, you may request a refund by emailing <a href="mailto:achievtechnologies@gmail.com" className="font-mono font-semibold underline text-[#8c5220] dark:text-amber-400">achievtechnologies@gmail.com</a> within <strong>7 calendar days</strong> of the transaction. Please provide your registered email address and Razorpay Payment ID. Valid refund requests are reviewed and initiated back to the original payment source within 5 to 7 business days.
              </p>
            </section>

            {/* Section 7 */}
            <section className="space-y-3 pt-6">
              <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2.5 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <Shield className="w-5 h-5 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>7. Acceptable Use &amp; Prohibited Conduct</span>
              </h2>
              <p className="opacity-95">
                You agree to use Ach1ev exclusively for lawful educational and academic productivity purposes. You strictly agree not to:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 opacity-90">
                <li>Deploy automated bots, spiders, or scrapers against <code>ach1ev.com</code>.</li>
                <li>Attempt to bypass Row-Level Security, attack API endpoints, or probe server infrastructure.</li>
                <li>Upload malware, viruses, or defamatory, harassing, or infringing files.</li>
                <li>Resell, sublicense, or share your paid account credentials with commercial coaching entities.</li>
              </ul>
            </section>

            {/* Section 8 */}
            <section className="space-y-3 pt-6">
              <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2.5 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <AlertTriangle className="w-5 h-5 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>8. Disclaimer of Warranties &amp; Limitation of Liability</span>
              </h2>
              <p className="opacity-95">
                Ach1ev is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis without warranties of any kind, either express or implied. While we employ robust local storage fail-safes and enterprise cloud infrastructure, we cannot guarantee zero downtime or complete immunity from catastrophic hardware failures. We strongly encourage all users to utilize the built-in <strong>Settings &rarr; Export Notes Archive</strong> feature to keep local JSON/PDF backups of essential exam notes.
              </p>
              <p className="opacity-95">
                To the fullest extent permitted by applicable law, Ach1ev Technologies shall not be liable for any indirect, incidental, punitive, or consequential damages resulting from your use of or inability to use the service.
              </p>
            </section>

            {/* Section 9 */}
            <section className="space-y-3 pt-6">
              <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2.5 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <Scale className="w-5 h-5 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>9. Governing Law, Jurisdiction &amp; Dispute Resolution</span>
              </h2>
              <p className="opacity-95">
                These Terms are governed by and construed in accordance with the laws of the Republic of India, including the Information Technology Act, 2000 and rules framed thereunder. Any legal dispute arising out of or in connection with these Terms shall be subject to the exclusive jurisdiction of the competent courts in Bengaluru, Karnataka, India.
              </p>
            </section>

            {/* Section 10 */}
            <section className="space-y-3 pt-6">
              <h2 className="font-bold text-lg sm:text-xl flex items-center gap-2.5 text-[#3a1c0a] dark:text-[#f5e7d4]">
                <Mail className="w-5 h-5 text-[#8c5220] dark:text-amber-400 shrink-0" />
                <span>10. Contacting Support</span>
              </h2>
              <div className="p-5 rounded-xl bg-[#eee1cd]/70 dark:bg-[#1f130c] border border-[#d6ba96] dark:border-[#382317] space-y-2">
                <p className="font-semibold">Ach1ev Technologies Legal &amp; Student Support</p>
                <p className="text-xs sm:text-sm opacity-90">
                  <strong>Official Website:</strong> <a href="https://ach1ev.com" className="underline">https://ach1ev.com</a><br />
                  <strong>Support &amp; Billing Email:</strong>{' '}
                  <a href="mailto:achievtechnologies@gmail.com" className="font-mono underline text-[#8c5220] dark:text-amber-400">
                    achievtechnologies@gmail.com
                  </a><br />
                  <strong>Direct In-App Contact:</strong> Use the <em>Talk to Developer</em> portal inside your sidebar or dashboard.
                </p>
              </div>
            </section>
          </div>
        </article>

        {/* Cross-Link Card to Privacy Policy */}
        <div className="p-6 rounded-2xl bg-[#efe1cd]/80 dark:bg-[#1a110a] border border-[#d6ba96] dark:border-[#382317] flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-[#7a4114] dark:text-amber-400 mb-1">
              Need Privacy &amp; Data Protection Information?
            </div>
            <p className="text-xs sm:text-sm text-[#4a2811] dark:text-[#d8c7b4]">
              Learn how we protect your Google OAuth data, offline storage, Supabase database, and user data deletion procedures.
            </p>
          </div>
          <a
            href="/privacy-policy"
            onClick={handleGoToPrivacy}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4a2511] hover:bg-[#381b0b] text-[#f6ebd8] text-xs font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <span>Open Privacy Policy</span>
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
