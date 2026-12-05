import { SubscriptionTier, PostMbbsOpportunity, DeveloperSuggestion } from '../types';

export type { PostMbbsOpportunity, DeveloperSuggestion };

export const SUBSCRIPTION_TIERS: SubscriptionTier[] = [
  {
    id: 'free',
    name: 'Free Scholar',
    priceMonthly: 0,
    priceAnnual: 0,
    badge: '₹0 · Free Forever',
    description: 'Start studying free with Create Note, Library reading & your 1st 3D Almirah.',
    features: [
      'Create up to 10 Notes',
      'Upload up to 5 PDFs / Documents',
      'Access 1st 3D Almirah Cabinet on Shelf',
      '1 Peaceful Ambience Sound unlocked',
      'Cockpit Trackers, Sticky Tasks, Calendar & Reminders',
    ],
  },
  {
    id: 'scholar-pro',
    name: 'Scholar Pro',
    priceMonthly: 100,
    priceAnnual: 1200,
    badge: '₹100/mo · ₹1,200/yr',
    highlight: true,
    description: 'Essential upgrade for serious prep: 100 documents, first 3 Almirahs, all Peace Sounds & Club access.',
    features: [
      'Unlimited Notes + Upload up to 100 Documents',
      'First 3 3D Almirahs Unlocked',
      'All 10 Peaceful Ambience Focus Sounds Unlocked',
      'Full Access to Achievers Club Community & Study Circles',
    ],
  },
  {
    id: 'master-ultimate',
    name: 'Chief Fellow Master',
    priceMonthly: 300,
    priceAnnual: 3600,
    badge: '₹300/mo · ₹3,600/yr',
    description: 'Complete AI-powered command center: exclusive Gemini AI tutor, unlimited docs, all 5 Almirahs & unlimited favourites.',
    features: [
      'Voice Note Recording (Mic) inside Create Note',
      'Exclusive Gemini AI Tutor, Mnemonics Generator & Live News',
      'Unlimited PDF / Document Uploads & Unlimited Notes',
      'All 5 Showpiece 3D Almirahs',
      'Unlimited Leisure Favourites & Priority Research Lounge',
      'Unlimited Drive Vault Offloading & Cross-Device Sync',
    ],
  },
];

export interface AchievPlanComparisonRow {
  feature: string;
  free: string;
  pro: string;
  master: string;
}

export const ACHIEV_PLAN_COMPARISON_ROWS: AchievPlanComparisonRow[] = [
  {
    feature: 'Create Notes & Ruled Sheets',
    free: 'Up to 10',
    pro: 'Unlimited',
    master: 'Unlimited',
  },
  {
    feature: 'PDF & Document Uploads',
    free: 'Up to 5',
    pro: 'Up to 100',
    master: 'Unlimited',
  },
  {
    feature: '3D Bookshelf Almirahs',
    free: '1 Almirah',
    pro: '3 Almirahs',
    master: 'All 5 Almirahs',
  },
  {
    feature: 'Peaceful Ambience Sounds',
    free: '1 Sound',
    pro: 'All 10 Sounds',
    master: 'All 10 Sounds',
  },
  {
    feature: 'Clinical Flowcharts & Mind Maps',
    free: '5 Charts',
    pro: '10 Charts',
    master: 'Unlimited',
  },
  {
    feature: 'Audio File Attachments (Attach → Audio)',
    free: '✓',
    pro: '✓',
    master: '✓',
  },
  {
    feature: 'Voice Note Recording (Mic)',
    free: '—',
    pro: '—',
    master: '✓',
  },
  {
    feature: 'Create Mnemonics with Gemini',
    free: '—',
    pro: '—',
    master: '✓',
  },
  {
    feature: 'Achievers Club Community & Circles',
    free: '—',
    pro: '✓',
    master: '✓',
  },
  {
    feature: 'Gemini AI Tutor & Picture-to-Table',
    free: '—',
    pro: '—',
    master: '✓',
  },
  {
    feature: '5 Themes, 10 Wallpapers & Drive Vault Sync',
    free: 'Default Only',
    pro: 'Default Only',
    master: '✓',
  },
];

export interface CompetitorAppBenchmark {
  app: string;
  typicalPriceMonthlyInr: number;
  typicalPriceNote: string;
  matchedAchievTier: string;
  achievPriceMonthlyInr: number;
  achievPriceAnnualInr: number;
  keyMatchedFeatures: string;
  achievAdvantage: string;
}

export const COMPETITOR_BENCHMARKS: CompetitorAppBenchmark[] = [
  {
    app: 'GoodNotes 6 (Essential / Pro)',
    typicalPriceMonthlyInr: 300,
    typicalPriceNote: '₹999+/yr (iOS/iPad locked)',
    matchedAchievTier: 'Clinical Scholar Pro',
    achievPriceMonthlyInr: 100,
    achievPriceAnnualInr: 1200,
    keyMatchedFeatures: 'Ruled ink notebooks, custom text boxes, PDF reading & export',
    achievAdvantage: 'No iPad lock-in + 3D Almirah Shelf, Picture-to-Table & Eye Rest Timer',
  },
  {
    app: 'Notability Plus',
    typicalPriceMonthlyInr: 450,
    typicalPriceNote: '₹1,399–₹4,500/yr subscription',
    matchedAchievTier: 'Clinical Scholar Pro',
    achievPriceMonthlyInr: 100,
    achievPriceAnnualInr: 1200,
    keyMatchedFeatures: 'Custom ruled paper spacing/styles, image lock, peace ambience',
    achievAdvantage: 'Up to 78% cheaper with 5 Day/Night themes & Live News Leisure wings',
  },
  {
    app: 'RemNote Pro + AI',
    typicalPriceMonthlyInr: 650,
    typicalPriceNote: '$8/mo (~₹650/mo billed annually)',
    matchedAchievTier: 'Clinical Scholar Pro',
    achievPriceMonthlyInr: 100,
    achievPriceAnnualInr: 1200,
    keyMatchedFeatures: 'Mnemonics flashcards, AI table extraction, PDF annotation',
    achievAdvantage: "84% cheaper with Achiever's Hub community & book-beside-notes desk",
  },
  {
    app: 'Notion Plus + AI',
    typicalPriceMonthlyInr: 850,
    typicalPriceNote: '$10/mo (~₹850/mo)',
    matchedAchievTier: 'Chief Fellow Master',
    achievPriceMonthlyInr: 300,
    achievPriceAnnualInr: 3600,
    keyMatchedFeatures: 'Rich text studio, databases, timetable AI import, workspace sync',
    achievAdvantage: '65% cheaper + dual-pane textbook reader & Notion Markdown import',
  },
  {
    app: 'Obsidian Sync + Publish',
    typicalPriceMonthlyInr: 700,
    typicalPriceNote: '$8–$10/mo for cross-device vault sync',
    matchedAchievTier: 'Chief Fellow Master',
    achievPriceMonthlyInr: 300,
    achievPriceAnnualInr: 3600,
    keyMatchedFeatures: 'Multi-device cloud sync, canvas flowcharts, local vault portability',
    achievAdvantage: 'Direct Google Drive vault offloading + Developer priority hotline',
  },
  {
    app: 'Evernote Personal',
    typicalPriceMonthlyInr: 1100,
    typicalPriceNote: '₹1,099+/mo for multi-device & PDF search',
    matchedAchievTier: 'Chief Fellow Master',
    achievPriceMonthlyInr: 300,
    achievPriceAnnualInr: 3600,
    keyMatchedFeatures: 'Unlimited notebooks, PDF vault, cross-device sync, offline access',
    achievAdvantage: '73% more affordable with medical textbook studio & custom wallpapers',
  },
];

export const INITIAL_POST_MBBS_OPPORTUNITIES: PostMbbsOpportunity[] = [
  {
    id: 'opp-1',
    title: 'NHS Foundation Year & Specialty Training (UK)',
    category: 'global-exam',
    country: 'United Kingdom',
    stipendSalary: '£32,000 - £54,000 / year (~₹35 - 58 Lakhs)',
    organization: 'Health Education England / NHS Trusts',
    link: 'https://www.oriel.nhs.uk',
    contactEmail: 'medical.recruitment@hee.nhs.uk',
    verified: true,
    description: 'Pathways via PLAB / UKMLA. GMC registration opens direct entry into NHS trust doctor posts (CT1/ST1 core surgical/medical training) with visa sponsorship.',
    tags: ['NHS', 'UKMLA', 'PLAB', 'GMC Registered', 'Visa Sponsored'],
  },
  {
    id: 'opp-2',
    title: 'USMLE Clinical Residency (Internal Medicine, Pediatrics, Surgery)',
    category: 'clinical-residency',
    country: 'United States',
    stipendSalary: '$68,000 - $84,000 / year (~₹58 - 72 Lakhs)',
    organization: 'NRMP / ECFMG',
    link: 'https://www.nrmp.org',
    contactEmail: 'support@nrmp.org',
    verified: true,
    description: 'Step 1 (Pass/Fail), Step 2 CK (Scored), and OET lead to ECFMG certification. Direct ACGME residency match across top US teaching hospitals with J-1 / H-1B visas.',
    tags: ['USMLE', 'ECFMG', 'Residency Match', 'ACGME'],
  },
  {
    id: 'opp-3',
    title: 'Healthcare Strategy & Clinical Management Consultant',
    category: 'consulting-tech',
    country: 'India & Global',
    stipendSalary: '₹22,00,000 - ₹45,00,000 / year',
    organization: 'McKinsey Health / BCG / Bain Healthcare Practice',
    link: 'https://www.mckinsey.com/industries/healthcare',
    contactEmail: 'careers_healthcare@mckinsey.com',
    verified: true,
    description: 'MBBS graduates advise hospital chains, pharma giants, and digital health startups on clinical workflows, health economics, hospital M&A, and public health delivery.',
    tags: ['Consulting', 'Non-Clinical', 'High Growth', 'Strategy'],
  },
  {
    id: 'opp-4',
    title: 'AI Medical Evaluator & Clinical Knowledge Engineer',
    category: 'consulting-tech',
    country: 'India / Remote USA',
    stipendSalary: '$45 - $90 / hour (or ₹28 - 55 Lakhs / yr)',
    organization: 'Google Health / DeepMind Health Partners',
    link: 'https://health.google',
    contactEmail: 'clinical-ai-roles@google.com',
    verified: true,
    description: 'Benchmarking medical LLMs, reviewing clinical diagnostic safety, authoring gold-standard reasoning chains, and validating radiology/pathology multimodal models.',
    tags: ['Health-Tech', 'AI Medicine', 'Remote', 'Clinical AI'],
  },
  {
    id: 'opp-5',
    title: 'UPSC Combined Medical Services (Central Health Services)',
    category: 'civil-services',
    country: 'India',
    stipendSalary: '₹85,000 - ₹1,45,000 / month + Grade Pay & Perks (Pay Level 10)',
    organization: 'Government of India (Railways, Ordnance, CGHS, Municipal)',
    link: 'https://upsc.gov.in',
    contactEmail: 'feedback-upsc@gov.in',
    verified: true,
    description: 'Gazetted Officer post as Assistant Medical Officer in Indian Railways, CGHS wellness centres, and municipal corporations with government accommodation, pension & study leave.',
    tags: ['UPSC CMS', 'Govt of India', 'Gazetted Officer', 'Pension'],
  },
  {
    id: 'opp-6',
    title: 'Medical Director / Pharmacovigilance & Clinical Trials Physician',
    category: 'non-clinical',
    country: 'India & Switzerland',
    stipendSalary: '₹24,00,000 - ₹50,00,000 / year',
    organization: 'Novartis / IQVIA / Parexel',
    link: 'https://www.iqvia.com/careers',
    contactEmail: 'talent_acquisition@iqvia.com',
    verified: true,
    description: 'Designing Phase II-IV oncology and cardiovascular clinical protocols, reviewing adverse drug reaction signals, and coordinating with FDA/CDSCO regulators.',
    tags: ['Pharma', 'Pharmacovigilance', 'Clinical Trials', 'Regulatory'],
  },
  {
    id: 'opp-7',
    title: 'Australian Medical Council (AMC) Residency & Registrar Posts',
    category: 'global-exam',
    country: 'Australia',
    stipendSalary: 'AUD $85,000 - $135,000 / year (~₹48 - 76 Lakhs)',
    organization: 'AMC & Ahpra (Queensland, NSW, Victoria Health)',
    link: 'https://www.amc.org.au',
    contactEmail: 'amc@amc.org.au',
    verified: true,
    description: 'AMC MCQ Exam + Clinical Exam or Workplace-Based Assessment (WBA). High demand in regional and metropolitan hospitals with clear Permanent Residency (PR) pathways.',
    tags: ['Australia', 'AMC', 'Ahpra', 'PR Pathway'],
  },
  {
    id: 'opp-8',
    title: 'DHA / MOHAP Specialist & Resident Doctor (Dubai & UAE)',
    category: 'global-exam',
    country: 'United Arab Emirates',
    stipendSalary: 'AED 20,000 - 45,000 / month (Tax-Free, ~₹4.5 - 10 Lakhs/mo)',
    organization: 'Dubai Health Authority / Aster DM / Mediclinic',
    link: 'https://www.dha.gov.ae',
    contactEmail: 'info@dha.gov.ae',
    verified: true,
    description: 'DHA licensing examination for General Practitioners and post-MD/MS specialists. Completely tax-free income, Golden Visa eligibility, and hospital housing.',
    tags: ['Dubai', 'Tax-Free', 'DHA', 'Golden Visa'],
  },
];

export const INITIAL_DEVELOPER_SUGGESTIONS: DeveloperSuggestion[] = [];
