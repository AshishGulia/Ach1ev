import { Notebook, SubjectCourse, InkStroke, NoteAttachment } from '../types';

export const SIX_SAMPLE_NOTEBOOK_SPECS: ReadonlyArray<{
  id: string;
  specialty: 'Anatomy' | 'Pharmacology' | 'Dermatology' | 'Radiology' | 'Surgery' | 'Gynaecology';
  subject: SubjectCourse;
  shortTitle: string;
  fullTitle: string;
  coverColor: string;
  shelfCover: string;
  iconName: string;
  letter: string;
  author: string;
}> = [
  {
    id: 'sample-nb-anatomy',
    specialty: 'Anatomy',
    subject: 'Anatomy',
    shortTitle: 'Anatomy',
    fullTitle: 'Anatomy — Brachial Plexus, Circle of Willis & Carpal Tunnel Atlas',
    coverColor: '#7c3f1d',
    shelfCover: 'Ochre',
    iconName: 'Brain',
    letter: 'AN',
    author: 'Sample Notes · Clinical Anatomy',
  },
  {
    id: 'sample-nb-pharmacology',
    specialty: 'Pharmacology',
    subject: 'Pharmacology',
    shortTitle: 'Pharmacology',
    fullTitle: 'Pharmacology — Antimicrobials, Autonomic Receptors & Renal Kinetics',
    coverColor: '#1e3a8a',
    shelfCover: 'Navy',
    iconName: 'Pill',
    letter: 'PH',
    author: 'Sample Notes · Clinical Pharmacology',
  },
  {
    id: 'sample-nb-dermatology',
    specialty: 'Dermatology',
    subject: 'Pathology',
    shortTitle: 'Dermatology',
    fullTitle: 'Dermatology — Vesiculobullous Disorders, Psoriasis & Dermoscopy',
    coverColor: '#881337',
    shelfCover: 'Maroon',
    iconName: 'Sparkles',
    letter: 'DM',
    author: 'Sample Notes · Clinical Dermatology',
  },
  {
    id: 'sample-nb-radiology',
    specialty: 'Radiology',
    subject: 'Internal Medicine',
    shortTitle: 'Radiology',
    fullTitle: 'Radiology — Chest X-Ray Zones, Neuro-CT Hemorrhage & FAST Scan',
    coverColor: '#334155',
    shelfCover: 'Slate',
    iconName: 'Microscope',
    letter: 'RD',
    author: 'Sample Notes · Diagnostic Radiology',
  },
  {
    id: 'sample-nb-surgery',
    specialty: 'Surgery',
    subject: 'Surgery',
    shortTitle: 'Surgery',
    fullTitle: "Surgery — Acute Abdomen, Calot's Triangle & ATLS Trauma Protocol",
    coverColor: '#064e3b',
    shelfCover: 'Forest',
    iconName: 'Syringe',
    letter: 'SR',
    author: 'Sample Notes · General Surgery',
  },
  {
    id: 'sample-nb-gynaecology',
    specialty: 'Gynaecology',
    subject: 'Pediatrics',
    shortTitle: 'Gynaecology',
    fullTitle: 'Gynaecology — PCOS Rotterdam Criteria, PALM-COEIN AUB & Labor Curve',
    coverColor: '#991b1b',
    shelfCover: 'Crimson',
    iconName: 'HeartPulse',
    letter: 'GY',
    author: 'Sample Notes · Obs & Gynaecology',
  },
];

export const SIX_SAMPLE_NOTEBOOK_IDS: readonly string[] = SIX_SAMPLE_NOTEBOOK_SPECS.map((s) => s.id);
export const DEFAULT_SAMPLE_NOTEBOOK_ID = 'sample-nb-anatomy';

export const SAMPLE_NOTEBOOK_IDS: Record<SubjectCourse, string> = {
  Anatomy: 'sample-nb-anatomy',
  Physiology: 'sample-nb-anatomy',
  Biochemistry: 'sample-nb-pharmacology',
  Pathology: 'sample-nb-dermatology',
  Pharmacology: 'sample-nb-pharmacology',
  Microbiology: 'sample-nb-pharmacology',
  'Internal Medicine': 'sample-nb-radiology',
  Surgery: 'sample-nb-surgery',
  Pediatrics: 'sample-nb-gynaecology',
  'Forensic Medicine': 'sample-nb-dermatology',
};

/**
 * Generates a compact, valid playable WAV data URL (soft clinical bell chime)
 * so the embedded audio/voice-note player in every sample note plays real audio offline.
 */
function buildSampleWavDataUrl(freqHz = 528): string {
  const sampleRate = 8000;
  const durationSec = 1.5;
  const numSamples = Math.floor(sampleRate * durationSec);
  const dataSize = numSamples;
  const buffer = new Uint8Array(44 + dataSize);
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) buffer[offset + i] = str.charCodeAt(i);
  };
  const writeU32 = (offset: number, val: number) => {
    buffer[offset] = val & 0xff;
    buffer[offset + 1] = (val >> 8) & 0xff;
    buffer[offset + 2] = (val >> 16) & 0xff;
    buffer[offset + 3] = (val >> 24) & 0xff;
  };
  const writeU16 = (offset: number, val: number) => {
    buffer[offset] = val & 0xff;
    buffer[offset + 1] = (val >> 8) & 0xff;
  };

  writeStr(0, 'RIFF');
  writeU32(4, 36 + dataSize);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  writeU32(16, 16);
  writeU16(20, 1); // PCM
  writeU16(22, 1); // Mono
  writeU32(24, sampleRate);
  writeU32(28, sampleRate);
  writeU16(32, 1);
  writeU16(34, 8); // 8-bit
  writeStr(36, 'data');
  writeU32(40, dataSize);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const envelope = Math.exp(-2.2 * t);
    const wave =
      0.65 * Math.sin(2 * Math.PI * freqHz * t) +
      0.35 * Math.sin(2 * Math.PI * (freqHz * 1.5) * t);
    const sample = Math.max(0, Math.min(255, Math.round(128 + 90 * envelope * wave)));
    buffer[44 + i] = sample;
  }

  let binary = '';
  for (let i = 0; i < buffer.length; i++) {
    binary += String.fromCharCode(buffer[i]);
  }
  const b64 =
    typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(buffer).toString('base64');
  return `data:audio/wav;base64,${b64}`;
}

export const SAMPLE_VOICE_AUDIO_URLS: Record<string, string> = {
  'sample-nb-anatomy': buildSampleWavDataUrl(440),
  'sample-nb-pharmacology': buildSampleWavDataUrl(528),
  'sample-nb-dermatology': buildSampleWavDataUrl(587),
  'sample-nb-radiology': buildSampleWavDataUrl(494),
  'sample-nb-surgery': buildSampleWavDataUrl(659),
  'sample-nb-gynaecology': buildSampleWavDataUrl(554),
};

export interface SampleSpecialtyData {
  id: string;
  specialty: 'Anatomy' | 'Pharmacology' | 'Dermatology' | 'Radiology' | 'Surgery' | 'Gynaecology';
  subject: SubjectCourse;
  title: string;
  subtitle: string;
  coverColor: string;
  highYieldTag: string;
  leadIntro: string;
  photoUrl: string;
  photoCaption: string;
  photoAnnotations: Array<{ x: string; y: string; label: string; color: string }>;
  diagramTitle: string;
  diagramSvg: string;
  page1SectionTitle: string;
  tableHeaders: [string, string, string, string];
  tableRows: Array<[string, string, string, string]>;
  pearlTitle: string;
  pearlBody: string;
  cautionTitle: string;
  cautionBody: string;
  mnemonicTitle: string;
  mnemonicAcronym: string;
  mnemonicBody: string;
  equationTitle: string;
  equationFormula: string;
  equationNote: string;
  toggleSummary: string;
  toggleBullets: string[];
  flashcardQ: string;
  flashcardA: string;
  clozePrompt: string;
  clozeHidden: string;
  clozeSuffix: string;
  checklistItems: Array<{ text: string; done: boolean }>;
  voiceNoteTitle: string;
  voiceNoteDuration: string;
  voiceNoteSummary: string;
  linkedNoteId: string;
  linkedNoteTitle: string;
  externalRefs: Array<{ label: string; url: string; source: string }>;
  attachments: NoteAttachment[];
  page2Title: string;
  page2Intro: string;
  page2Bullets: string[];
  page2Pearl: string;
  page2Checklist: Array<{ text: string; done: boolean }>;
}

const SPECIALTY_SAMPLE_DATA: SampleSpecialtyData[] = [
  /* ─────────────────────── 1. ANATOMY ─────────────────────── */
  {
    id: 'sample-nb-anatomy',
    specialty: 'Anatomy',
    subject: 'Anatomy',
    title: 'Anatomy — Brachial Plexus, Circle of Willis & Carpal Tunnel Atlas',
    subtitle: 'Handwritten Dissection Notes · C5–T1 Roots, Trunks, Cords & Neurovascular Traps',
    coverColor: '#7c3f1d',
    highYieldTag: 'UPPER LIMB & NEURO-ANATOMY · C5–T1 PLEXUS',
    leadIntro:
      'Complete handwritten dissection synthesis of the Brachial Plexus (C5–T1), Erb-Duchenne vs. Klumpke palsy localization, Carpal Tunnel flexor retinaculum boundaries, and Circle of Willis berry aneurysm sites.',
    photoUrl:
      'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?auto=format&fit=crop&w=900&q=80',
    photoCaption:
      'Fig 1.1 — Annotated Upper Limb & Cervical Plexus Radiograph / Dissection Overlay with C5–C6 Erb Point & Median Nerve Carpal Tunnel Pinpoints.',
    photoAnnotations: [
      { x: '22%', y: '24%', label: "Erb's Point (C5–C6 Superior Trunk)", color: '#f59e0b' },
      { x: '58%', y: '46%', label: 'Posterior Cord → Radial Nerve (C5–T1)', color: '#38bdf8' },
      { x: '36%', y: '72%', label: 'Carpal Tunnel · Median Nerve Deep to Retinaculum', color: '#f43f5e' },
    ],
    diagramTitle: 'Hand-Annotated Brachial Plexus (Roots → Trunks → Divisions → Cords → Branches)',
    diagramSvg: `<svg viewBox="0 0 680 230" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block;background:#fdf8ee;border-radius:10px;border:1.5px solid #d7c3a3;">
      <g stroke="#7c3f1d" stroke-width="2.2" fill="none" stroke-linecap="round">
        <path d="M55 38 L175 58 M55 78 L175 58"/>
        <path d="M55 118 L175 118"/>
        <path d="M55 158 L175 178 M55 198 L175 178"/>
        <path d="M175 58 L320 55 M175 118 L320 55"/>
        <path d="M175 58 L320 118 M175 118 L320 118 M175 178 L320 118"/>
        <path d="M175 178 L320 180"/>
        <path d="M320 55 L485 45 M320 55 L485 95 M320 180 L485 95"/>
        <path d="M320 118 L485 135 M320 118 L485 168"/>
        <path d="M320 180 L485 202"/>
      </g>
      <circle cx="175" cy="58" r="16" fill="rgba(239,68,68,0.16)" stroke="#dc2626" stroke-width="2" stroke-dasharray="4 3"/>
      <text x="155" y="32" fill="#b91c1c" font-size="12" font-weight="bold">★ Erb's Point (C5-C6)</text>
      <text x="18" y="42" fill="#431407" font-size="13" font-weight="bold">C5</text>
      <text x="18" y="82" fill="#431407" font-size="13" font-weight="bold">C6</text>
      <text x="18" y="122" fill="#431407" font-size="13" font-weight="bold">C7</text>
      <text x="18" y="162" fill="#431407" font-size="13" font-weight="bold">C8</text>
      <text x="18" y="202" fill="#431407" font-size="13" font-weight="bold">T1</text>
      <text x="150" y="84" fill="#7c2d12" font-size="11" font-weight="bold">Superior Trunk</text>
      <text x="150" y="140" fill="#7c2d12" font-size="11" font-weight="bold">Middle Trunk</text>
      <text x="150" y="202" fill="#7c2d12" font-size="11" font-weight="bold">Inferior Trunk</text>
      <text x="305" y="42" fill="#1e3a8a" font-size="11" font-weight="bold">Lateral Cord</text>
      <text x="305" y="108" fill="#065f46" font-size="11" font-weight="bold">Posterior Cord (ULTRA)</text>
      <text x="305" y="202" fill="#9a3412" font-size="11" font-weight="bold">Medial Cord</text>
      <text x="495" y="49" fill="#1e293b" font-size="12" font-weight="bold">Musculocutaneous (C5-C7)</text>
      <text x="495" y="99" fill="#b45309" font-size="12" font-weight="bold">Median Nerve (C5-T1)</text>
      <text x="495" y="139" fill="#047857" font-size="12" font-weight="bold">Axillary (C5-C6)</text>
      <text x="495" y="171" fill="#047857" font-size="12" font-weight="bold">Radial Nerve (C5-T1)</text>
      <text x="495" y="205" fill="#991b1b" font-size="12" font-weight="bold">Ulnar Nerve (C8-T1)</text>
    </svg>`,
    page1SectionTitle: '1. Brachial Plexus Trunks, Cords & Classic Nerve Lesions',
    tableHeaders: ['Nerve / Root', 'Anatomical Site of Injury', 'Motor Deficit & Deformity', 'Cutaneous Sensory Loss'],
    tableRows: [
      ['Superior Trunk (C5–C6)', "Erb's Point (birth traction / fall)", "Waiter's Tip (adducted, pronated arm)", 'Lateral deltoid & lateral forearm'],
      ['Inferior Trunk (C8–T1)', 'Thoracic outlet / hyperabduction', 'Klumpke Total Claw Hand + Horner sign', 'Medial forearm & ulnar 1.5 digits'],
      ['Median Nerve (C5–T1)', 'Carpal tunnel / supracondylar humerus', 'Ape thumb + Pope blessing on flexion', 'Palmar lateral 3.5 digits (spares palm)'],
      ['Radial Nerve (C5–T1)', 'Spiral groove of mid-shaft humerus', 'Wrist drop (extensor paralysis)', 'Posterior 1st web space'],
    ],
    pearlTitle: 'Superficial Palmar Branch Spares the Thenar Skin in Carpal Tunnel Syndrome',
    pearlBody:
      'In Carpal Tunnel Syndrome, the palmar cutaneous branch of the median nerve arises 5 cm proximal to the flexor retinaculum and travels superficial to it—so sensation over the central thenar eminence remains INTACT.',
    cautionTitle: 'Red Flag — Surgical Neck of Humerus vs. Mid-Shaft Spiral Groove Fracture',
    cautionBody:
      'Surgical neck fracture injures the Axillary nerve + Posterior circumflex humeral artery (flattened deltoid). Mid-shaft spiral groove fracture injures the Radial nerve + Profunda brachii artery (wrist drop, triceps spared).',
    mnemonicTitle: 'Brachial Plexus Subdivisions & Posterior Cord Branches',
    mnemonicAcronym: 'Randy Travis Drinks Cold Beer · ULTRA',
    mnemonicBody:
      'Roots (C5–T1) → Trunks (Sup/Mid/Inf) → Divisions (3 Ant, 3 Post) → Cords (Lat/Post/Med) → Branches. Posterior Cord = Upper subscapular, Lower subscapular, Thoracodorsal, Radial, Axillary.',
    equationTitle: 'Cerebral Perfusion Pressure (CPP) across the Circle of Willis',
    equationFormula: 'CPP = MAP − ICP   (Normal CPP: 60–80 mmHg · Ischemic threshold < 50 mmHg)',
    equationNote:
      'Anterior communicating artery (ACom) is the #1 Circle of Willis berry aneurysm site (compresses optic chiasm → bitemporal hemianopia).',
    toggleSummary: 'Carpal Tunnel Contents: 9 Flexor Tendons + 1 Nerve (Click to Expand/Collapse)',
    toggleBullets: [
      '4 tendons of Flexor Digitorum Superficialis (FDS) + 4 tendons of Flexor Digitorum Profundus (FDP) inside common ulnar bursa.',
      '1 tendon of Flexor Pollicis Longus (FPL) in its radial synovial sheath.',
      'Median Nerve lies immediately deep to the flexor retinaculum between FPL and FDS tendons (Palmaris longus passes superficial!).',
    ],
    flashcardQ: 'Which muscle initiates 0°–15° of shoulder abduction, and which nerve innervates it?',
    flashcardA:
      'Supraspinatus initiates 0°–15° abduction, innervated by the Suprascapular nerve (C5–C6 from Superior Trunk). Deltoid (Axillary nerve) performs 15°–90°.',
    clozePrompt: 'Winging of the medial border of the scapula when pushing against a wall is caused by injury to the',
    clozeHidden: 'Long Thoracic Nerve (C5, C6, C7 — paralyzing Serratus Anterior)',
    clozeSuffix: 'often during axillary lymph node dissection in radical mastectomy.',
    checklistItems: [
      { text: 'Trace all 5 terminal branches of the Brachial Plexus on cadaveric prosection', done: true },
      { text: 'Differentiate Ulnar Claw (paradox) vs. Median Pope Blessing hand posture', done: true },
      { text: 'Review Circle of Willis ACom, PCom (CN III palsy), and Charcot-Bouchard microaneurysms', done: false },
    ],
    voiceNoteTitle: 'Dissection Hall Audio Summary — Brachial Plexus & Carpal Tunnel Landmarks',
    voiceNoteDuration: '01:28',
    voiceNoteSummary:
      'Recorded voice walkthrough covering Erb point 6 nerves meeting at C5–C6, Allen test for palmar arches, and anatomical snuffbox scaphoid blood supply.',
    linkedNoteId: 'sample-nb-surgery',
    linkedNoteTitle: "Surgery — Acute Abdomen & Calot's Triangle",
    externalRefs: [
      { label: "Gray's Anatomy: Brachial Plexus & Upper Limb", url: 'https://en.wikipedia.org/wiki/Brachial_plexus', source: 'GraysAtlas' },
      { label: 'TeachMeAnatomy: Circle of Willis & Cerebral Arteries', url: 'https://teachmeanatomy.info/neuroanatomy/vessels/circle-of-willis/', source: 'TeachMeAnatomy' },
    ],
    attachments: [
      { id: 'att-anat-1', name: 'Brachial_Plexus_Cadaver_Prosection_HD.pdf', type: 'doc', size: '3.2 MB', addedAt: '2025-05-01T09:00:00Z' },
      { id: 'att-anat-2', name: 'Circle_of_Willis_Angiogram_Annotated.png', type: 'photo', size: '1.4 MB', addedAt: '2025-05-01T09:10:00Z' },
      { id: 'att-anat-3', name: 'Anatomy_Lab_Voice_Walkthrough.wav', type: 'audio', size: '640 KB', addedAt: '2025-05-01T09:15:00Z' },
    ],
    page2Title: 'Page 2 · Circle of Willis, Anatomical Snuffbox & Cranial Foramina',
    page2Intro:
      'Continuation page linked from Page 1: Vascular neuroanatomy of the Circle of Willis, scaphoid retrograde avascular necrosis in the Anatomical Snuffbox, and Skull Base Foramina.',
    page2Bullets: [
      'Anterior Communicating Artery (ACom): Most common berry aneurysm site; rupture causes subarachnoid hemorrhage ("worst headache of life").',
      'Posterior Communicating Artery (PCom): Aneurysm compresses CN III (Oculomotor) → "down and out" eye + blown pupil (mydriasis).',
      'Anatomical Snuffbox Borders: Lateral = APL + EPB; Medial = EPL; Floor = Scaphoid + Trapezium; Roof = Cephalic vein & Superficial radial nerve; Content = Radial artery.',
    ],
    page2Pearl:
      'Distal-to-proximal blood supply of the Scaphoid bone from the radial artery means waist fractures carry a high risk of proximal pole avascular necrosis.',
    page2Checklist: [
      { text: 'Memorize Foramen Ovale (MALE: Mandibular V3, Accessory meningeal, Lesser petrosal, Emissary)', done: true },
      { text: 'Palpate anatomical snuffbox tenderness in fall on outstretched hand (FOOSH)', done: true },
    ],
  },

  /* ─────────────────────── 2. PHARMACOLOGY ─────────────────────── */
  {
    id: 'sample-nb-pharmacology',
    specialty: 'Pharmacology',
    subject: 'Pharmacology',
    title: 'Pharmacology — Antimicrobials, Autonomic Receptors & Renal Kinetics',
    subtitle: 'Handwritten Therapeutics Notes · PK/PD Curves, Vancomycin AUC/MIC & Receptor Cascades',
    coverColor: '#1e3a8a',
    highYieldTag: 'CLINICAL PHARMACOLOGY & ANTIMICROBIAL STEWARDSHIP',
    leadIntro:
      'Handwritten clinical pharmacology compendium comparing time-dependent vs. concentration-dependent bactericidal kinetics, autonomic receptor G-protein coupling (Gq, Gs, Gi), and Cockcroft-Gault renal dosing adjustments.',
    photoUrl:
      'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=900&q=80',
    photoCaption:
      'Fig 2.1 — Annotated Antimicrobial Susceptibility & Pharmacokinetic Concentration-Time Curve with MIC, Cmax, and AUC24/MIC Target Window.',
    photoAnnotations: [
      { x: '20%', y: '28%', label: 'Cmax / MIC > 10 (Aminoglycosides)', color: '#38bdf8' },
      { x: '54%', y: '48%', label: 'fT > MIC (Beta-Lactams & Carbapenems)', color: '#10b981' },
      { x: '42%', y: '74%', label: 'AUC24/MIC 400–600 (Vancomycin Target)', color: '#f59e0b' },
    ],
    diagramTitle: 'Hand-Annotated PK/PD Concentration vs. Time Curve & MIC Threshold',
    diagramSvg: `<svg viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block;background:#fdf8ee;border-radius:10px;border:1.5px solid #d7c3a3;">
      <line x1="60" y1="185" x2="635" y2="185" stroke="#334155" stroke-width="2"/>
      <line x1="60" y1="25" x2="60" y2="185" stroke="#334155" stroke-width="2"/>
      <line x1="60" y1="125" x2="635" y2="125" stroke="#dc2626" stroke-width="2" stroke-dasharray="6 4"/>
      <text x="530" y="118" fill="#b91c1c" font-size="12" font-weight="bold">MIC Threshold (Minimum Inhibitory Conc.)</text>
      <path d="M60 180 Q 115 15, 190 70 T 390 145 T 590 176" fill="rgba(59,130,246,0.14)" stroke="#1d4ed8" stroke-width="3"/>
      <circle cx="132" cy="44" r="6" fill="#1d4ed8"/>
      <text x="145" y="44" fill="#1e3a8a" font-size="12" font-weight="bold">Peak Cmax (Aminoglycoside Kill)</text>
      <text x="205" y="105" fill="#065f46" font-size="12" font-weight="bold">Area Under Curve (AUC₂₄/MIC = 400–600)</text>
      <path d="M60 125 L340 125" stroke="#16a34a" stroke-width="4"/>
      <text x="125" y="146" fill="#15803d" font-size="12" font-weight="bold">← Time Above MIC (fT &gt; MIC: β-Lactams) →</text>
      <text x="290" y="208" fill="#475569" font-size="12" font-weight="bold">Time Post-Infusion (Hours)</text>
    </svg>`,
    page1SectionTitle: '1. Antimicrobial Mechanisms, PK/PD Targets & Toxicity Pearls',
    tableHeaders: ['Drug Class', 'Target & Mechanism', 'PK/PD Driver', 'Signature Board Toxicity'],
    tableRows: [
      ['β-Lactams (Penicillins/Cephs)', 'Inhibit PBP transpeptidation (D-Ala-D-Ala)', 'Time > MIC (fT > MIC)', 'Hypersensitivity, Acute Interstitial Nephritis'],
      ['Aminoglycosides (Gent/Amikacin)', 'Irreversible 30S initiation complex block', 'Peak Cmax / MIC ratio', 'Nephrotoxicity (ATN) + Ototoxicity + Neuromuscular block'],
      ['Glycopeptides (Vancomycin)', 'Binds D-Ala-D-Ala peptide; blocks muramyl wall', 'AUC₂₄ / MIC (400–600)', 'Vancomycin Flushing Syndrome (histamine) + Nephrotoxicity'],
      ['Oxazolidinones (Linezolid)', 'Binds 50S (23S rRNA); blocks 70S initiation', 'AUC / MIC & Time > MIC', 'Thrombocytopenia (>14d), Serotonin Syndrome (weak MAO-I)'],
    ],
    pearlTitle: 'Vancomycin Resistance (VRE) — D-Ala-D-Ala to D-Ala-D-Lac Substitution',
    pearlBody:
      'Enterococcus faecium acquires vanA/vanB operons altering cell wall terminal peptides from D-Ala-D-Ala to D-Ala-D-Lactate, removing a critical hydrogen bond and lowering Vancomycin affinity 1,000-fold. Treat VRE with Linezolid or Daptomycin (not for pneumonia — inactivated by pulmonary surfactant!).',
    cautionTitle: 'Red Flag — Linezolid + SSRIs & Daptomycin CPK Monitoring',
    cautionBody:
      'Never co-administer Linezolid with SSRIs/SNRIs without washout due to Serotonin Syndrome risk (hyperthermia, clonus, autonomic instability). Check weekly CPK on Daptomycin for myopathy/rhabdomyolysis.',
    mnemonicTitle: '30S vs. 50S Ribosomal Protein Synthesis Inhibitors & G-Protein Coupling',
    mnemonicAcronym: 'Buy AT 30, CCEL at 50 · QISS & QIQ (α1, α2, β1, β2, M1, M2, M3)',
    mnemonicBody:
      '30S = Aminoglycosides, Tetracyclines. 50S = Chloramphenicol, Clindamycin, Erythromycin (Macrolides), Linezolid. Autonomic G-proteins: α1=Gq, α2=Gi, β1=Gs, β2=Gs; M1=Gq, M2=Gi, M3=Gq.',
    equationTitle: 'Cockcroft-Gault Creatinine Clearance & Loading Dose Equation',
    equationFormula: 'CrCl = [((140 − Age) × Weight_kg) / (72 × SCr)] × (0.85 if female)   |   LD = (Vd × Cp_target) / F',
    equationNote:
      'Loading Dose (LD) depends on Volume of Distribution (Vd) and stays UNCHANGED in renal failure; Maintenance Dose (MD = CL × Cp × τ / F) must be reduced when CrCl drops.',
    toggleSummary: 'Autonomic Receptor G-Protein Second Messengers (Click to Expand/Collapse)',
    toggleBullets: [
      'Gq Coupled (HAV1 M1M3): Histamine H1, α1-adrenergic, Vasopressin V1, Muscarinic M1 & M3 → PLC → IP3 (↑Ca²⁺) + DAG (PKC).',
      'Gs Coupled (β1, β2, D1, H2, V2): Stimulates Adenylyl Cyclase → ↑cAMP → Protein Kinase A.',
      'Gi Coupled (M2, α2, D2): Inhibits Adenylyl Cyclase → ↓cAMP + opens K⁺ channels (hyperpolarization).',
    ],
    flashcardQ: 'Why is Daptomycin contraindicated in MRSA pneumonia despite potent bactericidal activity in bacteremia?',
    flashcardA:
      'Daptomycin is bound and sequestered by pulmonary surfactant in the alveoli, rendering it clinically ineffective for parenchymal lung infections.',
    clozePrompt: 'Aminoglycosides require oxygen-dependent active transport to enter bacterial cells and therefore have zero activity against',
    clozeHidden: 'strict anaerobes (e.g., Bacteroides fragilis, Clostridium species)',
    clozeSuffix: 'and show synergistic killing when paired with a cell-wall active β-lactam.',
    checklistItems: [
      { text: 'Calculate Cockcroft-Gault CrCl before ordering IV Vancomycin or Gentamicin', done: true },
      { text: 'Verify Vancomycin AUC24/MIC target (400–600) for MRSA bacteremia', done: true },
      { text: 'Screen medication list for SSRIs/MAOIs prior to initiating Linezolid', done: false },
    ],
    voiceNoteTitle: 'Ward Rounds Audio — Antibiotic Stewardship & Renal Dosing Pearls',
    voiceNoteDuration: '01:42',
    voiceNoteSummary:
      'Recorded clinical pharmacology brief covering pseudomonal coverage (Piperacillin-Tazobactam, Cefepime, Meropenem, Ciprofloxacin) and post-antibiotic effect.',
    linkedNoteId: 'sample-nb-dermatology',
    linkedNoteTitle: 'Dermatology — Vesiculobullous Disorders & Stevens-Johnson Syndrome',
    externalRefs: [
      { label: 'IDSA Antimicrobial Stewardship & MRSA Guidelines', url: 'https://www.idsociety.org/practice-guideline/', source: 'IDSA' },
      { label: 'CDC Core Elements of Hospital Antibiotic Stewardship', url: 'https://www.cdc.gov/antibiotic-use/', source: 'CDC.gov' },
    ],
    attachments: [
      { id: 'att-pharm-1', name: 'ICU_Renal_Antibiotic_Dosing_Nomogram.pdf', type: 'doc', size: '2.1 MB', addedAt: '2025-05-01T10:00:00Z' },
      { id: 'att-pharm-2', name: 'Autonomic_Receptor_G_Protein_Chart.png', type: 'photo', size: '1.1 MB', addedAt: '2025-05-01T10:05:00Z' },
      { id: 'att-pharm-3', name: 'Pharmacology_Stewardship_Audio.wav', type: 'audio', size: '710 KB', addedAt: '2025-05-01T10:12:00Z' },
    ],
    page2Title: 'Page 2 · Anti-Pseudomonal Agents, Cytochrome P450 Inducers & Inhibitors',
    page2Intro:
      'Continuation page linked from Page 1: High-yield CYP450 drug interactions, anti-pseudomonal spectrum, and zero-order elimination drugs.',
    page2Bullets: [
      'CYP450 Inducers (CRAP GPS): Carbamazepine, Rifampin, Alcohol (chronic), Phenytoin, Griseofulvin, Phenobarbital, St. John’s Wort.',
      'CYP450 Inhibitors (SICKFACES.COM): Sodium valproate, Isoniazid, Cimetidine, Ketoconazole, Fluconazole, Alcohol (acute), Chloramphenicol, Erythromycin, Sulfonamides, Ciprofloxacin, Omeprazole, Metronidazole.',
      'Zero-Order Elimination (PEA): Phenytoin, Ethanol, Aspirin (constant amount eliminated per hour regardless of concentration).',
    ],
    page2Pearl:
      'Always check Warfarin INR when starting or stopping any CYP2C9 inhibitor (Metronidazole, TMP-SMX, Amiodarone) or inducer (Rifampin).',
    page2Checklist: [
      { text: 'Memorize anti-pseudomonal β-lactams: Cefepime, Ceftazidime, Pip-Tazo, Meropenem, Imipenem, Aztreonam', done: true },
      { text: 'Review therapeutic drug monitoring ranges for Lithium, Digoxin, and Phenytoin', done: true },
    ],
  },

  /* ─────────────────────── 3. DERMATOLOGY ─────────────────────── */
  {
    id: 'sample-nb-dermatology',
    specialty: 'Dermatology',
    subject: 'Pathology',
    title: 'Dermatology — Vesiculobullous Disorders, Psoriasis & Dermoscopy',
    subtitle: 'Handwritten Clinical Atlas · Pemphigus vs. Pemphigoid, Auspitz Sign & ABCDE Melanoma',
    coverColor: '#881337',
    highYieldTag: 'IMMUNOBULLOUS DERMATOLOGY & DERMOSCOPY ATLAS',
    leadIntro:
      'Handwritten dermatology & dermatopathology guide contrasting Pemphigus Vulgaris (flaccid intraepidermal blisters, Nikolsky +) against Bullous Pemphigoid (tense subepidermal bullae, Nikolsky −), Psoriasis plaques, and ABCDE melanoma criteria.',
    photoUrl:
      'https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=900&q=80',
    photoCaption:
      'Fig 3.1 — Annotated Direct Immunofluorescence (DIF) & Epidermal Junction Micrograph showing Desmoglein Net-Like IgG vs. Linear Basement Membrane IgG.',
    photoAnnotations: [
      { x: '24%', y: '30%', label: 'Stratum Spinosum · Desmoglein-3 (Pemphigus Vulgaris)', color: '#f43f5e' },
      { x: '56%', y: '52%', label: 'Acantholysis · "Row of Tombstones" Basal Cells', color: '#f59e0b' },
      { x: '34%', y: '78%', label: 'Hemidesmosome BP180/BP230 · Linear IgG (Pemphigoid)', color: '#10b981' },
    ],
    diagramTitle: 'Hand-Annotated Epidermal Layers: Intraepidermal Desmosome vs. Subepidermal Hemidesmosome Split',
    diagramSvg: `<svg viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block;background:#fdf8ee;border-radius:10px;border:1.5px solid #d7c3a3;">
      <rect x="35" y="25" width="285" height="170" rx="10" fill="rgba(244,63,94,0.08)" stroke="#e11d48" stroke-width="2"/>
      <text x="55" y="48" fill="#9f1239" font-size="13" font-weight="bold">Pemphigus Vulgaris (Intraepidermal)</text>
      <text x="55" y="72" fill="#4c0519" font-size="11.5">• Autoantibody: Anti-Desmoglein 3 (&amp; 1)</text>
      <text x="55" y="94" fill="#4c0519" font-size="11.5">• Flaccid bullae + Oral mucosal erosions</text>
      <text x="55" y="116" fill="#be123c" font-size="11.5" font-weight="bold">• Nikolsky Sign: POSITIVE (+)</text>
      <text x="55" y="138" fill="#4c0519" font-size="11.5">• DIF: Reticular "Fish-Net / Chicken-Wire" IgG</text>
      <text x="55" y="160" fill="#4c0519" font-size="11.5">• H&amp;E: Suprabasal acantholysis ("Tombstones")</text>

      <rect x="355" y="25" width="290" height="170" rx="10" fill="rgba(16,185,129,0.08)" stroke="#059669" stroke-width="2"/>
      <text x="375" y="48" fill="#065f46" font-size="13" font-weight="bold">Bullous Pemphigoid (Subepidermal)</text>
      <text x="375" y="72" fill="#064e3b" font-size="11.5">• Autoantibody: Anti-Hemidesmosome (BP180/230)</text>
      <text x="375" y="94" fill="#064e3b" font-size="11.5">• Tense bullae in elderly · Oral mucosa spared</text>
      <text x="375" y="116" fill="#047857" font-size="11.5" font-weight="bold">• Nikolsky Sign: NEGATIVE (−)</text>
      <text x="375" y="138" fill="#064e3b" font-size="11.5">• DIF: Linear IgG &amp; C3 along dermo-epidermal jxn</text>
      <text x="375" y="160" fill="#064e3b" font-size="11.5">• H&amp;E: Eosinophil-rich subepidermal blister</text>
    </svg>`,
    page1SectionTitle: '1. Immunobullous Diseases, Papulosquamous Plaques & DIF Patterns',
    tableHeaders: ['Condition', 'Target Antigen / Pathogenesis', 'Clinical Morphology & Signs', 'Direct Immunofluorescence / Histology'],
    tableRows: [
      ['Pemphigus Vulgaris', 'IgG vs. Desmoglein-3 (Stratum spinosum)', 'Flaccid blisters, painful oral ulcers, Nikolsky (+)', 'Reticular net-like intercellular IgG; Tombstone row'],
      ['Bullous Pemphigoid', 'IgG vs. BP180 / BP230 (Hemidesmosome)', 'Tense bullae on flexor skin, oral spared, Nikolsky (−)', 'Linear IgG & C3 at dermo-epidermal basement membrane'],
      ['Dermatitis Herpetiformis', 'IgA vs. Epidermal Transglutaminase (Celiac)', 'Pruritic grouped vesicles on extensor elbows/knees', 'Granular IgA deposits at tips of dermal papillae'],
      ['Psoriasis Vulgaris', 'IL-17 / IL-23 / Th1 keratinocyte hyperproliferation', 'Salmon plaques, silvery scale, Auspitz (+) & Koebner (+)', 'Munro microabscesses (neutrophils in stratum corneum)'],
    ],
    pearlTitle: 'Auspitz Sign & Koebner Phenomenon in Plaque Psoriasis',
    pearlBody:
      'Scraping off silvery parakeratotic scale in Psoriasis reveals pinpoint bleeding (Auspitz sign) because dermal papillae are thinned over dilated tortuous capillaries. New plaques also form along lines of skin trauma (Koebner phenomenon).',
    cautionTitle: 'Red Flag — SJS (<10% BSA) vs. TEN (>30% BSA) Epidermal Detachment',
    cautionBody:
      'Stevens-Johnson Syndrome (SJS) and Toxic Epidermal Necrolysis (TEN) are triggered by Lamotrigine, Allopurinol, Sulfa drugs, or Carbamazepine. Full-thickness epidermal necrosis with Nikolsky (+) and ≥2 mucosal sites requires immediate burn-unit care.',
    mnemonicTitle: 'Lichen Planus "6 Ps" & Melanoma ABCDE Dermoscopy Rules',
    mnemonicAcronym: 'Pruritic, Purple, Polygonal, Planar, Papules & Plaques (Wickham Striae)',
    mnemonicBody:
      'Lichen Planus shows sawtooth lymphocytic infiltrate at the dermo-epidermal junction and Hepatitis C association. Melanoma ABCDE: Asymmetry, Border irregularity, Color variation, Diameter >6mm, Evolving; Breslow depth is the #1 prognostic factor.',
    equationTitle: 'PASI Score & Body Surface Area (Rule of Nines / Palm = 1% BSA)',
    equationFormula: 'SJS < 10% BSA   |   SJS/TEN Overlap = 10%–30% BSA   |   TEN > 30% BSA   (1 Patient Palm ≈ 1% BSA)',
    equationNote:
      'SCORTEN severity score predicts mortality in SJS/TEN using age >40, malignancy, HR >120, initial BSA >10%, BUN >28, glucose >252, and HCO3 <20.',
    toggleSummary: 'Dermoscopy & Histopathology High-Yield Clues (Click to Expand/Collapse)',
    toggleBullets: [
      'Basal Cell Carcinoma (BCC): Pearly telangiectatic papule with rolled borders; histology shows peripheral palisading nuclei with clefting artifact.',
      'Squamous Cell Carcinoma (SCC): Ulcerated hyperkeratotic nodule on sun-exposed lower lip/ear; histology shows keratin pearls.',
      'Seborrheic Keratosis: "Stuck-on" waxy brown coin-like lesion with horn cysts on histology; sudden eruption of hundreds = Leser-Trélat sign (GI adenocarcinoma).',
    ],
    flashcardQ: 'What is the diagnostic Direct Immunofluorescence (DIF) finding and first-line drug for Dermatitis Herpetiformis?',
    flashcardA:
      'Granular IgA deposits at the tips of dermal papillae (strongly associated with Celiac disease). First-line treatment is a strict gluten-free diet + Dapsone (screen for G6PD deficiency first!).',
    clozePrompt: 'The single most important prognostic indicator for survival and sentinel lymph node biopsy in Cutaneous Malignant Melanoma is',
    clozeHidden: 'Breslow Thickness (vertical depth of invasion in millimeters from the granular layer)',
    clozeSuffix: 'measured on full-thickness excisional biopsy.',
    checklistItems: [
      { text: 'Compare net-like DIF (Pemphigus) vs. linear DIF (Pemphigoid) vs. granular papillary IgA (DH)', done: true },
      { text: 'Check G6PD status before prescribing Dapsone for Dermatitis Herpetiformis', done: true },
      { text: 'Examine nails for pitting/oil-drop sign and joints for pencil-in-cup psoriatic arthritis', done: false },
    ],
    voiceNoteTitle: 'Dermatology Clinic Audio — Blistering Disorders & Dermoscopy Pearls',
    voiceNoteDuration: '01:19',
    voiceNoteSummary:
      'Audio recap of Nikolsky vs. Asboe-Hansen sign, Tzanck smear multinucleated giant cells in HSV/VZV, and Woods lamp coral-red fluorescence in Erythrasma.',
    linkedNoteId: 'sample-nb-pharmacology',
    linkedNoteTitle: 'Pharmacology — Antimicrobials & Drug Reactions',
    externalRefs: [
      { label: 'DermNet NZ: Bullous Pemphigoid & Immunobullous Atlas', url: 'https://dermnetnz.org/topics/bullous-pemphigoid', source: 'DermNetNZ' },
      { label: 'AAD Clinical Guidelines for Psoriasis & Melanoma', url: 'https://www.aad.org/member/clinical-quality/guidelines', source: 'AAD.org' },
    ],
    attachments: [
      { id: 'att-derm-1', name: 'DIF_Immunofluorescence_Atlas_Comparison.pdf', type: 'doc', size: '2.8 MB', addedAt: '2025-05-01T11:00:00Z' },
      { id: 'att-derm-2', name: 'Melanoma_Dermoscopy_ABCDE_Breslow.png', type: 'photo', size: '1.6 MB', addedAt: '2025-05-01T11:08:00Z' },
      { id: 'att-derm-3', name: 'Derm_Clinic_Voice_Note.wav', type: 'audio', size: '590 KB', addedAt: '2025-05-01T11:15:00Z' },
    ],
    page2Title: 'Page 2 · Wood’s Lamp Fluorescence, Tzanck Smear & Neurocutaneous Syndromes',
    page2Intro:
      'Continuation page linked from Page 1: Bedside dermatological diagnostic tests and phakomatoses.',
    page2Bullets: [
      "Wood's Lamp Exam: Coral-red fluorescence = Erythrasma (Corynebacterium minutissimum); Yellow-gold = Pityriasis versicolor (Malassezia spaghetti & meatballs on KOH); Accentuated hypopigmented macules = Ash-leaf spots in Tuberous Sclerosis.",
      'Neurofibromatosis Type 1 (NF1, Chr 17): ≥6 Café-au-lait macules, axillary freckling (Crowe sign), Lisch iris hamartomas, and cutaneous neurofibromas.',
      'Sturge-Weber Syndrome (GNAQ mosaicism): Port-wine nevus flammeus in CN V1/V2 distribution + ipsilateral leptomeningeal angioma ("tram-track" calcifications on CT) + glaucoma.',
    ],
    page2Pearl:
      'Pemphigus Foliaceus targets Desmoglein-1 only (superficial subcorneal blisters), so unlike Pemphigus Vulgaris, oral mucosa is completely SPARED.',
    page2Checklist: [
      { text: 'Perform KOH prep ("spaghetti and meatballs") for Malassezia furfur', done: true },
      { text: 'Review Topical Corticosteroid potency classes (Class I Clobetasol vs. Class VII Hydrocortisone)', done: true },
    ],
  },

  /* ─────────────────────── 4. RADIOLOGY ─────────────────────── */
  {
    id: 'sample-nb-radiology',
    specialty: 'Radiology',
    subject: 'Internal Medicine',
    title: 'Radiology — Chest X-Ray Zones, Neuro-CT Hemorrhage & FAST Scan',
    subtitle: 'Handwritten Imaging Atlas · Silhouette Sign, Biconvex EDH vs. Crescent SDH & eFAST Windows',
    coverColor: '#334155',
    highYieldTag: 'DIAGNOSTIC RADIOLOGY & EMERGENCY IMAGING',
    leadIntro:
      'Handwritten radiology interpretation guide covering systematic ABCDEF Chest X-Ray reading, Felson Silhouette Sign localization, non-contrast Head CT hemorrhage morphology (Epidural vs. Subdural vs. SAH), and 4-view trauma FAST ultrasound.',
    photoUrl:
      'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=900&q=80',
    photoCaption:
      'Fig 4.1 — Annotated Thoracic & Neuro-CT Diagnostic Workstation with Silhouette Sign Borders, Carina Angle, and Costophrenic Meniscus.',
    photoAnnotations: [
      { x: '28%', y: '30%', label: 'Right Heart Border Silhouette = Right Middle Lobe (RML)', color: '#38bdf8' },
      { x: '62%', y: '38%', label: 'Left Heart Border Silhouette = Lingula (LUL)', color: '#f59e0b' },
      { x: '26%', y: '74%', label: 'Right Hemidiaphragm Silhouette = Right Lower Lobe (RLL)', color: '#10b981' },
    ],
    diagramTitle: 'Hand-Annotated Neuro-CT Intracranial Hemorrhage Patterns & CXR Silhouette Zones',
    diagramSvg: `<svg viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block;background:#fdf8ee;border-radius:10px;border:1.5px solid #d7c3a3;">
      <g transform="translate(30,20)">
        <ellipse cx="95" cy="90" rx="78" ry="82" fill="#1e293b" stroke="#64748b" stroke-width="3"/>
        <path d="M148 38 Q 118 90, 148 142 Q 172 90, 148 38 Z" fill="#ef4444" stroke="#fca5a5" stroke-width="2"/>
        <text x="20" y="190" fill="#991b1b" font-size="12" font-weight="bold">1. Epidural (EDH): Biconvex Lens</text>
      </g>
      <g transform="translate(245,20)">
        <ellipse cx="95" cy="90" rx="78" ry="82" fill="#1e293b" stroke="#64748b" stroke-width="3"/>
        <path d="M125 18 Q 172 90, 125 162 Q 152 90, 125 18 Z" fill="#38bdf8" stroke="#bae6fd" stroke-width="2"/>
        <text x="15" y="190" fill="#1e3a8a" font-size="12" font-weight="bold">2. Subdural (SDH): Crescent</text>
      </g>
      <g transform="translate(460,20)">
        <ellipse cx="95" cy="90" rx="78" ry="82" fill="#1e293b" stroke="#64748b" stroke-width="3"/>
        <polygon points="95,55 103,78 128,78 108,92 115,116 95,102 75,116 82,92 62,78 87,78" fill="#f59e0b" stroke="#fde68a" stroke-width="1.5"/>
        <text x="10" y="190" fill="#9a3412" font-size="12" font-weight="bold">3. SAH: Basal Cistern Star</text>
      </g>
    </svg>`,
    page1SectionTitle: '1. Neuro-CT Hemorrhage Shapes & Chest X-Ray Silhouette Localization',
    tableHeaders: ['Imaging Pattern', 'Vascular Source', 'CT / X-Ray Morphology', 'Clinical Presentation & Suture Rule'],
    tableRows: [
      ['Epidural Hematoma (EDH)', 'Middle Meningeal Artery (Pterion fracture)', 'Biconvex (lentiform) hyperdense lens', 'Lucid interval → rapid herniation; DOES NOT cross sutures'],
      ['Subdural Hematoma (SDH)', 'Bridging Cortical Veins (elderly / shaken)', 'Concave crescent hugging hemisphere', 'Gradual headache/confusion; CROSSES suture lines (stopped by falx)'],
      ['Subarachnoid (SAH)', 'Circle of Willis Berry Aneurysm (ACom)', 'Hyperdense star in basal cisterns & Sylvian fissures', 'Thunderclap headache + meningismus; xanthochromia on LP'],
      ['Tension Pneumothorax', 'Pleural one-way valve air trap', 'Visceral pleural line, absent lung markings, contralateral shift', 'Immediate needle decompression BEFORE CXR if unstable'],
    ],
    pearlTitle: 'Felson Silhouette Sign on PA Chest X-Ray',
    pearlBody:
      'Loss of the Right Heart Border localizes consolidation to the Right Middle Lobe (RML). Loss of the Left Heart Border localizes to the Lingula (LUL). Loss of either Hemidiaphragm contour localizes to the ipsilateral Lower Lobe (RLL / LLL).',
    cautionTitle: 'Red Flag — Never Delay Needle Decompression or Give Contrast in Acute Bleed',
    cautionBody:
      'Always order NON-CONTRAST Head CT first for suspected acute stroke or intracranial hemorrhage (IV iodinated contrast mimics bright blood!). In unstable Tension Pneumothorax (JVD, tracheal deviation, hypotension), decompress immediately at 2nd ICS MCL or 5th ICS MAL.',
    mnemonicTitle: 'Systematic Chest X-Ray Reading & eFAST 4 Ultrasound Windows',
    mnemonicAcronym: 'ABCDEFG on CXR · 4 Ps of FAST (Pericardial, Perihepatic, Perisplenic, Pelvic)',
    mnemonicBody:
      'CXR: Airway (trachea midline), Bones (ribs/clavicles), Cardiac silhouette (CTR < 0.5 on PA), Diaphragm (Right 1–2 cm higher + free air under dome), Effusion/costophrenic angles, Fields (lung parenchyma), Gadgets (ET tube 3–5 cm above carina).',
    equationTitle: 'Cardiothoracic Ratio (CTR) & Hounsfield Units (HU) Attenuation Scale',
    equationFormula: 'CTR = (Max Cardiac Width / Max Internal Thoracic Width) ≤ 0.50 on PA CXR   |   Acute Blood = +50 to +80 HU',
    equationNote:
      'Hounsfield Units: Air = −1000 HU · Fat = −50 to −100 HU · Water/CSF = 0 HU · Brain parenchyma = +30–40 HU · Acute Clotted Blood = +60–80 HU · Cortical Bone = +1000 HU.',
    toggleSummary: '4 eFAST Trauma Ultrasound Views & Morison Pouch (Click to Expand/Collapse)',
    toggleBullets: [
      '1. RUQ (Morison Pouch — Hepatorenal recess): Most sensitive dependent site for free intraperitoneal fluid in a supine trauma patient.',
      '2. LUQ (Splenorenal recess & subphrenic space) + 3. Subxiphoid Pericardial window (tamponade) + 4. Suprapubic Pelvic pouch of Douglas / rectovesical pouch.',
      'Extended FAST (eFAST) adds anterior thoracic pleural sliding check: absence of "seashore sign" + presence of "barcode/stratosphere sign" on M-mode = Pneumothorax.',
    ],
    flashcardQ: 'Why does an Epidural Hematoma stop at cranial suture lines while a Subdural Hematoma crosses sutures?',
    flashcardA:
      'The periosteal dura mater is tightly adherent to the inner skull table at the cranial sutures, confining Epidural blood to a biconvex lens. Subdural blood lies beneath the dura and spreads freely across sutures along the hemisphere.',
    clozePrompt: 'On M-mode thoracic ultrasound during an eFAST exam, replacement of the normal granular "seashore sign" by parallel horizontal lines called the',
    clozeHidden: 'Barcode / Stratosphere Sign (with absent lung sliding)',
    clozeSuffix: 'is diagnostic of a Pneumothorax.',
    checklistItems: [
      { text: 'Check ET tube tip position (3–5 cm above carina, roughly T2–T4 level) on portable ICU CXR', done: true },
      { text: 'Distinguish biconvex EDH vs. crescentic SDH on non-contrast Head CT', done: true },
      { text: 'Inspect Morison pouch on RUQ FAST scan for anechoic dark free fluid', done: false },
    ],
    voiceNoteTitle: 'Radiology Reading Room Audio — CXR Silhouette Sign & Head CT Drills',
    voiceNoteDuration: '01:36',
    voiceNoteSummary:
      'Audio guide walking through Kerley B lines in pulmonary edema, Bat-wing perihilar infiltrates, and hyperdense MCA sign in acute ischemic stroke.',
    linkedNoteId: 'sample-nb-anatomy',
    linkedNoteTitle: 'Anatomy — Circle of Willis & Neuro-Vascular Atlas',
    externalRefs: [
      { label: 'Radiopaedia: Felson Silhouette Sign & Chest X-Ray Approach', url: 'https://radiopaedia.org/articles/silhouette-sign', source: 'Radiopaedia' },
      { label: 'ACR Appropriateness Criteria for Acute Head Trauma & Imaging', url: 'https://www.acr.org/Clinical-Resources/ACR-Appropriateness-Criteria', source: 'ACR.org' },
    ],
    attachments: [
      { id: 'att-rad-1', name: 'Chest_XRay_Silhouette_Sign_Reference.pdf', type: 'doc', size: '3.0 MB', addedAt: '2025-05-01T12:00:00Z' },
      { id: 'att-rad-2', name: 'Neuro_CT_EDH_SDH_SAH_Comparison.png', type: 'photo', size: '1.8 MB', addedAt: '2025-05-01T12:06:00Z' },
      { id: 'att-rad-3', name: 'Radiology_Reading_Room_Audio.wav', type: 'audio', size: '680 KB', addedAt: '2025-05-01T12:12:00Z' },
    ],
    page2Title: 'Page 2 · Abdominal X-Ray Volvulus Signs ("Coffee Bean") & Bone Tumor Radiology',
    page2Intro:
      'Continuation page linked from Page 1: Classic abdominal radiograph signs and orthopedic bone tumor periosteal reactions.',
    page2Bullets: [
      'Sigmoid Volvulus: "Coffee-bean / Omega loop" pointing from LLQ toward RUQ; decompress with rigid sigmoidoscopy before elective resection.',
      'Intussusception: "Target / Bull’s-eye sign" on abdominal ultrasound; treat and diagnose with air or saline contrast enema.',
      'Bone Tumor Periosteal Patterns: Codman triangle + Sunburst appearance = Osteosarcoma; Onion-skinning = Ewing sarcoma t(11;22); Soap-bubble epiphysis = Giant cell tumor.',
    ],
    page2Pearl:
      'Free subdiaphragmatic air (pneumoperitoneum) is best detected on an UPRIGHT Chest X-Ray (or left lateral decubitus abdominal film if the patient cannot sit upright).',
    page2Checklist: [
      { text: 'Compare Small Bowel Obstruction (central, valvulae conniventes, >3 cm) vs. Large Bowel (peripheral, haustra, >6 cm / 9 cm cecum)', done: true },
      { text: 'Review MRI T1 (CSF dark) vs. T2 (CSF bright — "Water is H2O = T2")', done: true },
    ],
  },

  /* ─────────────────────── 5. SURGERY ─────────────────────── */
  {
    id: 'sample-nb-surgery',
    specialty: 'Surgery',
    subject: 'Surgery',
    title: "Surgery — Acute Abdomen, Calot's Triangle & ATLS Trauma Protocol",
    subtitle: 'Handwritten Surgical Notes · Laparoscopic Critical View of Safety, Alvarado & Shock Classes',
    coverColor: '#064e3b',
    highYieldTag: 'GENERAL SURGERY · HEPATOBILIARY & ATLS TRAUMA',
    leadIntro:
      "Handwritten operative and emergency surgery notes detailing Calot's cystohepatic triangle & Critical View of Safety in laparoscopic cholecystectomy, acute abdomen localization (Charcot triad vs. Reynolds pentad), and ATLS hemorrhagic shock resuscitation.",
    photoUrl:
      'https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=900&q=80',
    photoCaption:
      "Fig 5.1 — Annotated Laparoscopic & Operative Anatomy Overlay highlighting Calot's Triangle, Cystic Artery, Common Hepatic Duct, and McBurney's Point.",
    photoAnnotations: [
      { x: '26%', y: '28%', label: 'Superior Border: Inferior Surface of Liver', color: '#10b981' },
      { x: '56%', y: '48%', label: "Calot's Node & Cystic Artery (from Right Hepatic A.)", color: '#f43f5e' },
      { x: '34%', y: '74%', label: 'Medial: Common Hepatic Duct · Lateral: Cystic Duct', color: '#f59e0b' },
    ],
    diagramTitle: "Hand-Annotated Calot's Cystohepatic Triangle & Strasberg Critical View of Safety",
    diagramSvg: `<svg viewBox="0 0 680 225" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block;background:#fdf8ee;border-radius:10px;border:1.5px solid #d7c3a3;">
      <path d="M120 42 L520 42 L320 65 Z" fill="rgba(180,83,9,0.22)" stroke="#92400e" stroke-width="2.5"/>
      <text x="245" y="34" fill="#78350f" font-size="13" font-weight="bold">Superior Border: Inferior Surface of Liver (Segment IVb/V)</text>
      <polygon points="240,58 415,58 320,165" fill="rgba(16,185,129,0.18)" stroke="#059669" stroke-width="2.5" stroke-dasharray="5 3"/>
      <line x1="240" y1="58" x2="320" y2="165" stroke="#047857" stroke-width="6" stroke-linecap="round"/>
      <line x1="320" y1="165" x2="320" y2="210" stroke="#047857" stroke-width="7" stroke-linecap="round"/>
      <line x1="415" y1="58" x2="320" y2="165" stroke="#15803d" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="450" cy="70" rx="45" ry="26" fill="rgba(22,163,74,0.25)" stroke="#166534" stroke-width="2"/>
      <text x="415" y="74" fill="#14532d" font-size="11.5" font-weight="bold">Gallbladder</text>
      <path d="M270 110 Q 325 95, 385 95" fill="none" stroke="#dc2626" stroke-width="3"/>
      <circle cx="335" cy="95" r="7" fill="#f59e0b" stroke="#b45309" stroke-width="2"/>
      <text x="275" y="84" fill="#991b1b" font-size="11.5" font-weight="bold">Content: Cystic Artery + Lund's Node</text>
      <text x="115" y="122" fill="#065f46" font-size="12" font-weight="bold">Medial: Common Hepatic Duct</text>
      <text x="372" y="132" fill="#065f46" font-size="12" font-weight="bold">Lateral: Cystic Duct</text>
      <text x="335" y="198" fill="#064e3b" font-size="12" font-weight="bold">Common Bile Duct (CBD)</text>
    </svg>`,
    page1SectionTitle: "1. Hepatobiliary Surgery, Acute Abdomen Triads & ATLS Trauma",
    tableHeaders: ['Surgical Emergency', 'Diagnostic Triad / Sign', 'Gold Standard Investigation', 'Definitive Surgical Management'],
    tableRows: [
      ['Acute Cholecystitis', 'Murphy sign (+) · Inspiratory arrest on RUQ palpation', 'RUQ Ultrasound (wall >4mm, pericholecystic fluid); HIDA', 'Early Laparoscopic Cholecystectomy (<72 hours)'],
      ['Ascending Cholangitis', 'Charcot Triad + Reynolds Pentad (+ shock & confusion)', 'MRCP / ERCP (dilated CBD >6mm with choledocholithiasis)', 'IV fluids + Pip-Tazo + Urgent ERCP biliary decompression'],
      ['Acute Appendicitis', "Migratory periumbilical → RLQ McBurney's point, Rovsing (+)", 'Graded-compression US (peds/preg) or Contrast CT Abdomen', 'Laparoscopic Appendectomy + preoperative cefoxitin'],
      ['Perforated Peptic Ulcer', 'Sudden rigid board-like abdomen, loss of liver dullness', 'Upright CXR (free subdiaphragmatic air); anterior duodenal bulb', 'Modified Graham Omental Patch repair + H. pylori eradication'],
    ],
    pearlTitle: 'Pringle Maneuver Distinguishes Hepatic Artery/Portal Vein vs. Retrohepatic IVC Bleeding',
    pearlBody:
      'Clamping the hepatoduodenal ligament (foramen of Winslow free edge containing Proper Hepatic Artery, Portal Vein, and CBD) stops bleeding from the hepatic artery or portal vein. If brisk dark venous bleeding continues despite the Pringle maneuver, the source is the hepatic veins or retrohepatic IVC.',
    cautionTitle: 'Red Flag — Critical View of Safety Before Clipping Any Duct in Lap Chole',
    cautionBody:
      'Never clip or divide tubular structures until all 3 Strasberg Critical View of Safety criteria are met: (1) Calot triangle cleared of fat/fibrous tissue, (2) lower 1/3 of gallbladder separated from cystic plate, and (3) ONLY 2 structures (cystic duct & cystic artery) seen entering the gallbladder.',
    mnemonicTitle: 'ATLS Primary Survey & Retroperitoneal Zone Management',
    mnemonicAcronym: 'ABCDE Primary Survey + Lethal Triad of Trauma (Coagulopathy, Acidosis, Hypothermia)',
    mnemonicBody:
      'Airway with C-spine control → Breathing & ventilation → Circulation with hemorrhage control → Disability (GCS/pupils) → Exposure & environment (prevent hypothermia!). Zone 1 central retroperitoneal hematomas are ALWAYS explored; Zone 2 (renal) & Zone 3 (pelvic) blunt hematomas are observed/embolized unless expanding.',
    equationTitle: 'Parkland Burn Resuscitation Formula & Shock Index (SI)',
    equationFormula: 'Parkland 24h Crystalloid = 4 mL × Weight_kg × %TBSA Burn (2° & 3°)   [Give ½ in first 8h from time of burn]',
    equationNote:
      'Titrate Ringer Lactate to urine output ≥ 0.5 mL/kg/hr in adults (1.0 mL/kg/hr in children). Shock Index = HR / SBP (Normal 0.5–0.7; SI > 0.9 predicts massive transfusion need).',
    toggleSummary: 'Inguinal Hernia: Indirect (Lateral to Inferior Epigastric) vs. Direct (Hesselbach Triangle)',
    toggleBullets: [
      'Indirect Inguinal Hernia: Passes through Deep Inguinal Ring LATERAL to inferior epigastric vessels due to patent processus vaginalis (covered by all 3 spermatic fascia layers).',
      'Direct Inguinal Hernia: Protrudes through Hesselbach Triangle MEDIAL to inferior epigastric vessels, superior to inguinal ligament, and lateral to rectus abdominis border (acquired transversalis fascia weakness).',
      'Femoral Hernia: Protrudes below the inguinal ligament through the femoral canal medial to femoral vein; highest rate of incarceration/strangulation.',
    ],
    flashcardQ: 'What distinguishes Posterior Duodenal Ulcer perforation/erosion from Anterior Duodenal Ulcer perforation?',
    flashcardA:
      'Anterior duodenal bulb ulcers perforate into the peritoneal cavity causing pneumoperitoneum. Posterior duodenal ulcers erode into the Gastroduodenal Artery (branch of common hepatic artery) causing massive upper GI hemorrhage.',
    clozePrompt: "Within Calot's cystohepatic triangle, the Cystic Artery typically arises as a branch of the",
    clozeHidden: "Right Hepatic Artery (passing posterior to the common hepatic duct alongside Lund's sentinel lymph node)",
    clozeSuffix: 'and must be skeletonized before clipping.',
    checklistItems: [
      { text: 'Confirm Critical View of Safety (3 Strasberg criteria) prior to clipping cystic duct & artery', done: true },
      { text: 'Check serum amylase/lipase and Ranson/BISAP score in gallstone pancreatitis', done: true },
      { text: 'Review ATLS Class I–IV Hemorrhagic Shock blood loss percentages (<15%, 15–30%, 30–40%, >40%)', done: false },
    ],
    voiceNoteTitle: "OT Surgical Briefing Audio — Calot's Triangle & Acute Abdomen Pearls",
    voiceNoteDuration: '01:33',
    voiceNoteSummary:
      'Audio operative note covering Hasson open vs. Veress needle pneumoperitoneum, Goodsall rule for fistula-in-ano, and Whipple procedure anastomoses.',
    linkedNoteId: 'sample-nb-anatomy',
    linkedNoteTitle: 'Anatomy — Neurovascular & Visceral Anatomy',
    externalRefs: [
      { label: 'SAGES Safe Cholecystectomy & Critical View of Safety Program', url: 'https://www.sages.org/safe-cholecystectomy-program/', source: 'SAGES.org' },
      { label: 'ACS ATLS Trauma Guidelines & Shock Classification', url: 'https://www.facs.org/quality-programs/trauma/education/advanced-trauma-life-support/', source: 'ACS' },
    ],
    attachments: [
      { id: 'att-surg-1', name: 'Strasberg_Critical_View_of_Safety_Checklist.pdf', type: 'doc', size: '2.5 MB', addedAt: '2025-05-01T13:00:00Z' },
      { id: 'att-surg-2', name: 'Hesselbach_Triangle_Inguinal_Hernia_Map.png', type: 'photo', size: '1.5 MB', addedAt: '2025-05-01T13:07:00Z' },
      { id: 'att-surg-3', name: 'Surgery_OT_Briefing_Audio.wav', type: 'audio', size: '660 KB', addedAt: '2025-05-01T13:14:00Z' },
    ],
    page2Title: 'Page 2 · ATLS Hemorrhagic Shock Classes (I–IV) & Glasgow Coma Scale',
    page2Intro:
      'Continuation page linked from Page 1: Trauma bay resuscitation tables, chest tube triangle of safety, and damage control laparotomy.',
    page2Bullets: [
      'Class I Shock (<15% / <750 mL blood loss): Normal HR (<100), normal BP, normal pulse pressure.',
      'Class II Shock (15–30% / 750–1500 mL): Tachycardia (100–120), narrowed pulse pressure, delayed capillary refill, normotensive.',
      'Class III Shock (30–40% / 1500–2000 mL): First class where SYSTOLIC BP DROPS! HR >120, tachypnea, confusion; initiate 1:1:1 pRBC:FFP:Platelets massive transfusion protocol.',
    ],
    page2Pearl:
      'Triangle of Safety for Chest Tube (Thoracostomy) insertion: Lateral border of Pectoralis Major, Anterior border of Latissimus Dorsi, Superior to 5th intercostal space (nipple level), and Apex below axilla—insert just ABOVE the rib to avoid the inferior subcostal VAN bundle.',
    page2Checklist: [
      { text: 'Administer Tranexamic Acid (TXA 1g IV over 10 min) within 3 hours of major hemorrhagic trauma (CRASH-2)', done: true },
      { text: 'Memorize Goodsall Rule (anterior anal fistulas open radially; posterior fistulas curve to 6 o’clock midline)', done: true },
    ],
  },

  /* ─────────────────────── 6. GYNAECOLOGY ─────────────────────── */
  {
    id: 'sample-nb-gynaecology',
    specialty: 'Gynaecology',
    subject: 'Pediatrics',
    title: 'Gynaecology — PCOS Rotterdam Criteria, PALM-COEIN AUB & Labor Curve',
    subtitle: 'Handwritten OB/GYN Notes · Ovulation Induction, Endometriosis, Pre-Eclampsia & Partogram',
    coverColor: '#991b1b',
    highYieldTag: 'OBSTETRICS & GYNAECOLOGY · ENDOCRINE & AUB',
    leadIntro:
      'Handwritten gynaecology and obstetrics synthesis covering Rotterdam PCOS diagnostic criteria, FIGO PALM-COEIN classification of Abnormal Uterine Bleeding, Letrozole vs. Clomiphene ovulation induction, and WHO active labor partogram milestones.',
    photoUrl:
      'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&w=900&q=80',
    photoCaption:
      'Fig 6.1 — Annotated Pelvic Ultrasound & Hormonal Feedback Axis showing "String of Pearls" Ovarian Follicles, LH:FSH Ratio, and FIGO Submucosal Fibroid Types.',
    photoAnnotations: [
      { x: '24%', y: '30%', label: 'Rotterdam US: ≥20 Follicles (2–9mm) or Ovarian Vol >10 mL', color: '#f43f5e' },
      { x: '56%', y: '48%', label: '↑ LH : FSH Pulse Ratio (>2:1) → Theca Androgen Excess', color: '#f59e0b' },
      { x: '34%', y: '75%', label: 'First-Line Ovulation Induction in PCOS = Letrozole', color: '#10b981' },
    ],
    diagramTitle: 'Hand-Annotated FIGO PALM-COEIN Classification & WHO Labor Cervical Dilation Curve',
    diagramSvg: `<svg viewBox="0 0 680 220" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;display:block;background:#fdf8ee;border-radius:10px;border:1.5px solid #d7c3a3;">
      <rect x="25" y="22" width="290" height="176" rx="10" fill="rgba(225,29,72,0.08)" stroke="#be123c" stroke-width="2"/>
      <text x="42" y="45" fill="#881337" font-size="13" font-weight="bold">FIGO PALM-COEIN (Abnormal Uterine Bleeding)</text>
      <text x="42" y="68" fill="#9f1239" font-size="11.5" font-weight="bold">Structural (PALM — Imaged / Biopsied):</text>
      <text x="42" y="88" fill="#4c0519" font-size="11.5">• Polyp · Adenomyosis · Leiomyoma · Malignancy/Hyperplasia</text>
      <text x="42" y="114" fill="#065f46" font-size="11.5" font-weight="bold">Non-Structural (COEIN — Systemic / Ovulatory):</text>
      <text x="42" y="134" fill="#064e3b" font-size="11.5">• Coagulopathy (vWD) · Ovulatory (PCOS) · Endometrial</text>
      <text x="42" y="154" fill="#064e3b" font-size="11.5">• Iatrogenic (IUD/Anticoag) · Not otherwise classified</text>

      <line x1="365" y1="185" x2="645" y2="185" stroke="#334155" stroke-width="2"/>
      <line x1="365" y1="28" x2="365" y2="185" stroke="#334155" stroke-width="2"/>
      <line x1="365" y1="115" x2="645" y2="115" stroke="#f59e0b" stroke-width="1.8" stroke-dasharray="5 3"/>
      <text x="372" y="110" fill="#b45309" font-size="11" font-weight="bold">6 cm Active Phase Threshold (ACOG/WHO)</text>
      <path d="M365 168 Q 445 158, 495 115 Q 555 55, 625 32" fill="none" stroke="#be123c" stroke-width="3.2"/>
      <circle cx="495" cy="115" r="5.5" fill="#be123c"/>
      <text x="375" y="155" fill="#475569" font-size="11">Latent Phase (0–6 cm)</text>
      <text x="515" y="75" fill="#9f1239" font-size="11.5" font-weight="bold">Active Phase (6–10 cm)</text>
      <text x="460" y="206" fill="#334155" font-size="11.5" font-weight="bold">Hours in Labor (Partogram)</text>
    </svg>`,
    page1SectionTitle: '1. PCOS Rotterdam Criteria, PALM-COEIN AUB & High-Risk Obstetrics',
    tableHeaders: ['Condition', 'Diagnostic Criteria & Hormone Profile', 'Pathophysiology / Ultrasound', 'First-Line Clinical Management'],
    tableRows: [
      ['PCOS (Stein-Leventhal)', 'Rotterdam (≥2 of 3): Oligo/anovulation, Hyperandrogenism, PCOM on US', '↑LH/FSH pulse + insulin resistance → theca androgen → unopposed E1', 'Weight loss + OCPs (if not conceiving) or Letrozole (1st-line fertility)'],
      ['Adenomyosis vs. Fibroid', 'Uniform boggy globular tender uterus + dysmenorrhea + menorrhagia', 'Endometrial glands/stroma invade myometrium; MRI junctional zone >12mm', 'Levonorgestrel-IUS (Mirena); definitive = Hysterectomy'],
      ['Endometriosis', 'Cyclic pelvic pain, dyspareunia, dyschezia, infertility', 'Ectopic glands outside uterus; "Chocolate cyst" endometrioma & powder-burn', 'NSAIDs + continuous OCPs/progestins; Laparoscopic excision'],
      ['Pre-Eclampsia (Severe)', 'BP ≥140/90 after 20w + proteinuria (≥300mg/24h or P/C ≥0.3) or end-organ', 'Failed spiral artery trophoblast remodeling → placental sFlt-1 excess', 'IV Magnesium Sulfate seizure prophylaxis + Labetalol/Hydralazine + Delivery'],
    ],
    pearlTitle: 'Letrozole (Aromatase Inhibitor) Beats Clomiphene as First-Line Ovulation Induction in PCOS',
    pearlBody:
      'Letrozole inhibits aromatase conversion of androgens to estrogens, releasing the hypothalamus/pituitary from negative feedback to increase FSH without depleting endometrial estrogen receptors—resulting in higher live-birth rates than Clomiphene citrate in PCOS.',
    cautionTitle: 'Red Flag — Endometrial Biopsy Thresholds & Magnesium Sulfate Toxicity Antidote',
    cautionBody:
      'Perform Endometrial Biopsy in ANY postmenopausal bleeding (or AUB age ≥45, or <45 with unopposed estrogen/PCOS/obesity) to rule out endometrial carcinoma. On IV MgSO4 for eclampsia, watch for loss of patellar reflex (>7 mEq/L) & respiratory depression (>10 mEq/L) → immediate antidote is IV Calcium Gluconate!',
    mnemonicTitle: 'FIGO PALM-COEIN Causes of AUB & Bishop Score Components',
    mnemonicAcronym: 'PALM (Structural) - COEIN (Non-Structural) · Bishop Score = Dilation, Effacement, Station, Consistency, Position',
    mnemonicBody:
      'PALM = Polyp, Adenomyosis, Leiomyoma (Submucosal FIGO Type 0–2 causes heaviest bleeding), Malignancy/hyperplasia. COEIN = Coagulopathy, Ovulatory dysfunction, Endometrial, Iatrogenic, Not yet classified. Bishop Score ≥ 8 indicates a favorable cervix ready for oxytocin induction.',
    equationTitle: "Naegele's Rule for Estimated Due Date (EDD) & Urine Protein/Creatinine Ratio",
    equationFormula: "EDD = (First Day of Last Menstrual Period + 7 Days) − 3 Months + 1 Year   |   Pre-Eclampsia Spot P/C Ratio ≥ 0.3",
    equationNote:
      'Active phase arrest of labor requires: Cervix ≥ 6 cm dilated with ruptured membranes AND either ≥ 4 hours of adequate contractions (>200 Montevideo units) or ≥ 6 hours of inadequate contractions with zero cervical change.',
    toggleSummary: 'Uterine Artery vs. Ureter Crossing ("Water Under the Bridge") & Ovarian Ligaments',
    toggleBullets: [
      'Uterine Artery (from Anterior Division of Internal Iliac) crosses ANTERIOR & SUPERIOR to the Ureter 1.5 cm lateral to the cervix ("Water [ureter] flows under the bridge [uterine artery]").',
      'Infundibulopelvic (Suspensory) Ligament of the Ovary contains the Ovarian Artery, Ovarian Vein, and lymphatics—risk of ureteral injury just deep to the pelvic brim during oophorectomy.',
      'Cardinal (Mackenrodt) Ligament carries the Uterine Vessels at the base of the broad ligament and provides primary apical support.',
    ],
    flashcardQ: 'Why must unopposed estrogen in anovulatory PCOS patients be treated with cyclic or continuous progestin even if fertility is not desired?',
    flashcardA:
      'Chronic unopposed estrone (from peripheral adipose conversion of androstenedione) stimulates continuous endometrial proliferation, markedly increasing the risk of Endometrial Hyperplasia and Type I Endometrioid Adenocarcinoma.',
    clozePrompt: 'During hysterectomy, ligation of the Infundibulopelvic (suspensory) ligament of the ovary puts the',
    clozeHidden: 'Ureter (running retroperitoneally at the pelvic brim just deep to the ovarian vessels)',
    clozeSuffix: 'at highest risk of inadvertent clamping.',
    checklistItems: [
      { text: 'Apply Rotterdam PCOS criteria (≥2 of 3) after excluding CAH (17-OH progesterone), prolactinoma, and hypothyroidism', done: true },
      { text: 'Check patellar deep tendon reflexes, respiratory rate (>12/min), and urine output (≥30 mL/hr) on IV MgSO4', done: true },
      { text: 'Review Cervical Cancer screening (Pap + HPV co-testing) & colposcopy biopsy algorithm', done: false },
    ],
    voiceNoteTitle: 'OB/GYN Ward Audio — PCOS, PALM-COEIN & Active Labor Partogram',
    voiceNoteDuration: '01:38',
    voiceNoteSummary:
      'Audio walkthrough covering HELLP syndrome (Hemolysis, Elevated Liver enzymes, Low Platelets), Ectopic pregnancy methotrexate criteria, and fetal heart rate VEAL CHOP.',
    linkedNoteId: 'sample-nb-radiology',
    linkedNoteTitle: 'Radiology — Pelvic Ultrasound & Diagnostic Imaging',
    externalRefs: [
      { label: 'ACOG Practice Bulletin: Polycystic Ovary Syndrome & AUB', url: 'https://www.acog.org/clinical', source: 'ACOG.org' },
      { label: 'FIGO PALM-COEIN Classification System for Abnormal Uterine Bleeding', url: 'https://www.figo.org/', source: 'FIGO' },
    ],
    attachments: [
      { id: 'att-gyn-1', name: 'FIGO_PALM_COEIN_&_PCOS_Rotterdam_Guide.pdf', type: 'doc', size: '2.6 MB', addedAt: '2025-05-01T14:00:00Z' },
      { id: 'att-gyn-2', name: 'Fetal_Heart_Rate_VEAL_CHOP_Tracings.png', type: 'photo', size: '1.4 MB', addedAt: '2025-05-01T14:06:00Z' },
      { id: 'att-gyn-3', name: 'OBGYN_Labor_Ward_Voice_Summary.wav', type: 'audio', size: '690 KB', addedAt: '2025-05-01T14:12:00Z' },
    ],
    page2Title: 'Page 2 · Fetal Heart Rate Monitoring (VEAL CHOP) & Ectopic Pregnancy Protocol',
    page2Intro:
      'Continuation page linked from Page 1: Intrapartum cardiotocography interpretation and early pregnancy emergencies.',
    page2Bullets: [
      'VEAL CHOP: Variable decelerations = Cord compression (amnioinfusion/reposition); Early decelerations = Head compression (benign); Accelerations = Okay; Late decelerations = Placental uteroplacental insufficiency (left lateral position, O2, stop oxytocin, emergent delivery if Category III).',
      'Ectopic Pregnancy (Ampulla of Fallopian tube #1 site): Transvaginal US discriminatory β-hCG zone ~1,500–2,000 mIU/mL; Methotrexate criteria = hemodynamically stable, β-hCG <5,000, mass <3.5 cm, no fetal cardiac activity.',
      'Postpartum Hemorrhage (4 Ts): Tone (Uterine atony 70% — bimanual massage, Oxytocin, Methylergonovine [avoid in HTN], Carboprost [avoid in asthma], Misoprostol), Trauma, Tissue, Thrombin.',
    ],
    page2Pearl:
      'Methylergonovine is contraindicated in hypertension/pre-eclampsia (causes severe vasoconstriction); Carboprost (PGF2α) is contraindicated in asthma (causes bronchospasm).',
    page2Checklist: [
      { text: 'Administer Anti-D Rho(D) Immune Globulin at 28 weeks and within 72h postpartum to Rh-negative mothers', done: true },
      { text: 'Review Bishop Score and Leopold Maneuvers for fetal presentation & station', done: true },
    ],
  },
];

function buildFallbackMedicalSvgDataUrl(title: string, accent: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 320"><rect width="800" height="320" fill="#1b120c"/><rect x="16" y="16" width="768" height="288" rx="14" fill="#261910" stroke="${accent}" stroke-width="2.5"/><text x="45" y="140" fill="#f5e7c4" font-family="Georgia,serif" font-size="24" font-weight="bold">${title}</text><text x="45" y="180" fill="#d6c3a5" font-family="sans-serif" font-size="16">Ach1ev Clinical Visual Reference Plate · Annotated High-Yield Study Figure</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function buildSamplePage1Html(spec: SampleSpecialtyData): string {
  const audioDataUrl = SAMPLE_VOICE_AUDIO_URLS[spec.id] || buildSampleWavDataUrl(528);
  const fallbackImg = buildFallbackMedicalSvgDataUrl(spec.specialty + ' Clinical Atlas', spec.coverColor);

  const pinBadgesHtml = spec.photoAnnotations
    .map(
      (pin, idx) =>
        `<div style="position:absolute;left:${pin.x};top:${pin.y};transform:translate(-10%,-50%);background:rgba(15,10,6,0.86);color:#fff8ee;border:1.5px solid ${pin.color};border-radius:999px;padding:3px 10px;font-size:12px;font-weight:700;box-shadow:0 4px 12px rgba(0,0,0,0.45);display:inline-flex;align-items:center;gap:5px;pointer-events:none;">
          <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${pin.color};"></span>
          <span>#${idx + 1} ${pin.label}</span>
        </div>`
    )
    .join('');

  const tableRowsHtml = spec.tableRows
    .map(
      (row) =>
        `<tr><td><strong>${row[0]}</strong></td><td>${row[1]}</td><td>${row[2]}</td><td>${row[3]}</td></tr>`
    )
    .join('');

  const toggleListHtml = spec.toggleBullets.map((b) => `<li>${b}</li>`).join('');

  const checklistHtml = spec.checklistItems
    .map(
      (item) =>
        `<div class="chk${item.done ? ' done' : ''}"><span class="box" role="checkbox" aria-checked="${
          item.done ? 'true' : 'false'
        }" tabindex="0"></span><div>${item.text}</div></div>`
    )
    .join('');

  const externalLinksHtml = spec.externalRefs
    .map(
      (ref) =>
        `<a href="${ref.url}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:999px;background:rgba(29,78,216,0.1);border:1px solid rgba(29,78,216,0.3);color:#1d4ed8;text-decoration:none;font-weight:700;font-size:13px;margin-right:6px;margin-bottom:4px;">🔗 ${ref.label} <span style="opacity:0.75;font-size:11px;">(${ref.source})</span></a>`
    )
    .join('');

  const attachmentsListHtml = spec.attachments
    .map(
      (att) =>
        `<span style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:8px;background:rgba(164,124,67,0.12);border:1px solid rgba(164,124,67,0.35);font-size:13px;font-weight:600;margin-right:6px;margin-bottom:4px;">📎 ${att.name} <span style="opacity:0.7;font-size:11px;">(${att.size || ''})</span></span>`
    )
    .join('');

  return `<div class="sample-handwriting-note" data-handwriting="true" style="font-family:'Patrick Hand','Kalam','Caveat',cursive;font-size:17px;line-height:1.62;">
<p class="lead" style="font-size:18px;"><strong>[${spec.specialty.toUpperCase()} SAMPLE NOTE — HANDWRITTEN STUDY EDITION]:</strong> ${spec.leadIntro}</p>

<p><span style="display:inline-flex;align-items:center;gap:5px;padding:2px 10px;border-radius:999px;background:rgba(180,88,74,0.15);color:#b4584a;border:1px solid rgba(180,88,74,0.38);font-size:12px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;">★ HIGH-YIELD BOARD FOCUS · ${spec.highYieldTag}</span> &nbsp;<span class="an-video-ts-pill" data-ts="145" style="display:inline-flex;align-items:center;gap:4px;padding:2px 9px;border-radius:999px;background:rgba(164,124,67,0.16);color:#8a5a24;border:1px solid rgba(164,124,67,0.38);font-size:12px;font-weight:700;cursor:pointer;">▶ Lecture Timestamp 02:25</span></p>

<!-- INTERNAL PAGE LINKS & CROSS-NOTE REFERENCE LINKS -->
<div style="margin:10px 0 14px;padding:10px 12px;border-radius:10px;background:rgba(164,124,67,0.09);border:1px dashed rgba(164,124,67,0.45);">
  <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#7c4521;margin-bottom:6px;">🔗 Linked Pages &amp; Clinical Reference Links</div>
  <div style="margin-bottom:6px;">
    <a href="#page-2" data-page-link="1" style="display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:999px;background:rgba(124,69,33,0.16);border:1px solid rgba(124,69,33,0.42);color:#5c2f12;text-decoration:none;font-weight:700;font-size:13px;margin-right:6px;">📄 Internal Linked Page → Page 2 (${spec.page2Title})</a>
    <a href="#${spec.linkedNoteId}" data-note-link="${spec.linkedNoteId}" style="display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:999px;background:rgba(6,95,70,0.12);border:1px solid rgba(6,95,70,0.35);color:#065f46;text-decoration:none;font-weight:700;font-size:13px;">↗ Cross-Linked Sample Note: ${spec.linkedNoteTitle}</a>
  </div>
  <div>${externalLinksHtml}</div>
</div>

<!-- REAL MEDICAL PICTURE WITH VISUAL CALLOUT ANNOTATIONS + HAND-ANNOTATED DIAGRAM -->
<h2>Visual Atlas &amp; Annotated Clinical Figures</h2>
<figure class="an-img-resizable" style="margin:12px 0;border:1.5px solid #d4c0a1;border-radius:12px;overflow:hidden;background:#19120c;">
  <div style="position:relative;width:100%;max-height:255px;overflow:hidden;">
    <img src="${spec.photoUrl}" alt="${spec.specialty} Clinical Study Plate" onerror="this.onerror=null;this.src='${fallbackImg}';" style="width:100%;height:245px;object-fit:cover;display:block;filter:brightness(0.88) contrast(1.06);" />
    <svg viewBox="0 0 600 245" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;">
      <ellipse cx="165" cy="70" rx="48" ry="26" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="5 3"/>
      <path d="M215 72 Q 285 95, 330 112" fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="340" cy="115" r="7" fill="#38bdf8"/>
      <path d="M180 175 L245 155" fill="none" stroke="#f43f5e" stroke-width="2.5" stroke-linecap="round"/>
    </svg>
    ${pinBadgesHtml}
  </div>
  <figcaption style="padding:8px 12px;background:#f7efe1;color:#3d2817;font-size:13.5px;border-top:1px solid #d4c0a1;"><strong>📸 Annotated Medical Image:</strong> ${spec.photoCaption}</figcaption>
</figure>

<div style="margin:12px 0;">
  <div style="font-size:13px;font-weight:800;color:#6b4423;margin-bottom:4px;">✍️ ${spec.diagramTitle}</div>
  ${spec.diagramSvg}
</div>

<!-- STRUCTURED COMPARISON TABLE -->
<h2>${spec.page1SectionTitle}</h2>
<table>
  <thead>
    <tr>
      <th>${spec.tableHeaders[0]}</th>
      <th>${spec.tableHeaders[1]}</th>
      <th>${spec.tableHeaders[2]}</th>
      <th>${spec.tableHeaders[3]}</th>
    </tr>
  </thead>
  <tbody>
    ${tableRowsHtml}
  </tbody>
</table>

<!-- STUDY CALLOUT BOXES: PEARL, CAUTION & MNEMONIC -->
<div class="callout pearl">
  <div class="ct">💡 Clinical Pearl — ${spec.pearlTitle}</div>
  <p>${spec.pearlBody}</p>
</div>

<div class="callout caution">
  <div class="ct">⚠️ Red Flag Caution — ${spec.cautionTitle}</div>
  <p>${spec.cautionBody}</p>
</div>

<div class="callout mnemonic">
  <div class="ct">🧠 High-Yield Mnemonic — ${spec.mnemonicTitle}</div>
  <p><strong>${spec.mnemonicAcronym}:</strong> ${spec.mnemonicBody}</p>
</div>

<!-- SCIENTIFIC / DOSAGE / CLINICAL EQUATION BLOCK -->
<div style="margin:14px 0;padding:12px 16px;border-radius:10px;background:rgba(164,124,67,0.1);border:1px solid rgba(164,124,67,0.34);text-align:center;">
  <div style="font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#8a5a24;margin-bottom:4px;">∑ Clinical Equation — ${spec.equationTitle}</div>
  <div style="font-size:16.5px;font-weight:700;color:#2c1b0e;">${spec.equationFormula}</div>
  <div style="font-size:13.5px;color:#5c4028;margin-top:4px;">${spec.equationNote}</div>
</div>

<!-- COLLAPSIBLE STUDY TOGGLE -->
<details class="an-details" open style="margin:12px 0;padding:10px 14px;border-radius:10px;border:1px solid rgba(164,124,67,0.36);background:rgba(164,124,67,0.06);">
  <summary style="font-weight:700;cursor:pointer;color:#7a4e1d;">▸ Collapsible Study Toggle: ${spec.toggleSummary}</summary>
  <ul style="margin-top:8px;padding-left:20px;">
    ${toggleListHtml}
  </ul>
</details>

<!-- EMBEDDED AUDIO / VOICE-NOTE ATTACHMENT BLOCK & ATTACHED FILES -->
<h2>🎙️ Audio Voice-Note &amp; Attached Study Files</h2>
<div contenteditable="false" style="margin:10px 0;padding:12px 14px;border-radius:12px;background:linear-gradient(135deg,rgba(124,69,33,0.14),rgba(164,124,67,0.07));border:1.5px solid rgba(164,124,67,0.45);">
  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
    <div style="font-weight:800;font-size:14.5px;color:#4a2c11;">🎙️ Embedded Voice Note: ${spec.voiceNoteTitle}</div>
    <span style="padding:2px 8px;border-radius:999px;background:rgba(124,69,33,0.2);color:#5c3415;font-size:11.5px;font-weight:700;">Duration ${spec.voiceNoteDuration} · Chief Fellow Audio</span>
  </div>
  <p style="margin:0 0 8px;font-size:13.5px;color:#5a3e28;">${spec.voiceNoteSummary}</p>
  <audio controls preload="metadata" src="${audioDataUrl}" style="width:100%;height:34px;border-radius:8px;"></audio>
  <div style="margin-top:10px;padding-top:8px;border-top:1px dashed rgba(164,124,67,0.38);">
    <div style="font-size:11.5px;font-weight:800;text-transform:uppercase;color:#7c4521;margin-bottom:5px;">📂 Attached Study Files (${spec.attachments.length} items)</div>
    <div>${attachmentsListHtml}</div>
  </div>
</div>

<!-- ACTIVE RECALL: FLASHCARD Q/A & CLOZE DELETION BLOCK -->
<h2>Active Recall Flashcard, Cloze Practice &amp; Ward Checklist</h2>
<div class="callout" style="border-left:4px solid #8a5a24;background:rgba(164,124,67,0.08);padding:10px 14px;border-radius:8px;margin:12px 0;">
  <div class="ct" style="font-weight:800;color:#7a4e1d;">🃏 Flashcard Q: ${spec.flashcardQ}</div>
  <p style="margin-top:6px;"><strong>Answer:</strong> ${spec.flashcardA}</p>
</div>

<p><strong>Cloze Recall Practice:</strong> ${spec.clozePrompt} <span class="cloze" title="Click to reveal answer">${spec.clozeHidden}</span> ${spec.clozeSuffix}</p>

${checklistHtml}
</div>`;
}

function buildSamplePage2Html(spec: SampleSpecialtyData): string {
  const bulletsHtml = spec.page2Bullets.map((b) => `<li>${b}</li>`).join('');
  const checklistHtml = spec.page2Checklist
    .map(
      (item) =>
        `<div class="chk${item.done ? ' done' : ''}"><span class="box" role="checkbox" aria-checked="${
          item.done ? 'true' : 'false'
        }" tabindex="0"></span><div>${item.text}</div></div>`
    )
    .join('');

  return `<div class="sample-handwriting-note" data-handwriting="true" style="font-family:'Patrick Hand','Kalam','Caveat',cursive;font-size:17px;line-height:1.65;">
<div style="margin:0 0 12px;padding:8px 12px;border-radius:10px;background:rgba(164,124,67,0.1);border:1px dashed rgba(164,124,67,0.45);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
  <span style="font-size:13px;font-weight:800;color:#7c4521;">🔗 Linked Continuation Sheet (${spec.specialty} · Page 2 of 2)</span>
  <a href="#page-1" data-page-link="0" style="display:inline-flex;align-items:center;gap:5px;padding:2px 10px;border-radius:999px;background:rgba(124,69,33,0.16);border:1px solid rgba(124,69,33,0.42);color:#5c2f12;text-decoration:none;font-weight:700;font-size:12.5px;">← Return to Page 1 (${spec.specialty} Atlas)</a>
</div>

<h2>${spec.page2Title}</h2>
<p class="lead">${spec.page2Intro}</p>

<ul>
  ${bulletsHtml}
</ul>

<div class="callout pearl">
  <div class="ct">💡 Page 2 Examination Pearl</div>
  <p>${spec.page2Pearl}</p>
</div>

<h3>Follow-Up Revision Checklist</h3>
${checklistHtml}
</div>`;
}

function buildDefaultSampleInkStrokes(accentColor: string): InkStroke[] {
  return [
    {
      id: 'sample-stroke-highlight-1',
      mode: 'highlighter',
      color: '#eab308',
      width: 14,
      opacity: 0.28,
      points: [
        [62, 56, 0.6],
        [160, 55, 0.6],
        [270, 56, 0.6],
        [375, 55, 0.6],
      ],
    },
    {
      id: 'sample-stroke-pen-underline',
      mode: 'fountain',
      color: accentColor,
      width: 2.4,
      opacity: 0.9,
      points: [
        [64, 114, 0.55],
        [150, 116, 0.65],
        [240, 113, 0.6],
        [330, 115, 0.55],
      ],
    },
    {
      id: 'sample-stroke-margin-star',
      mode: 'ballpoint',
      color: '#b91c1c',
      width: 2.1,
      opacity: 0.88,
      points: [
        [28, 390, 0.6],
        [36, 405, 0.7],
        [26, 412, 0.65],
        [40, 412, 0.65],
        [30, 403, 0.6],
        [34, 390, 0.6],
      ],
    },
  ] as unknown as InkStroke[];
}

export function createSampleNotebookById(sampleId: string): Notebook {
  const spec =
    SPECIALTY_SAMPLE_DATA.find((s) => s.id === sampleId) || SPECIALTY_SAMPLE_DATA[0];
  const today = new Date().toISOString().split('T')[0];
  const nowIso = new Date().toISOString();

  return {
    id: spec.id,
    title: spec.title,
    subject: spec.subject,
    coverTheme: 'anatomy',
    coverTitle: `${spec.specialty.toUpperCase()} NOTES`,
    coverSubtitle: 'Handwritten Sample Note · Full Feature Demo',
    coverColor: spec.coverColor,
    paperType: 'ruled-thin',
    paperColor: 'beige',
    activePageIndex: 0,
    createdAt: today,
    updatedAt: nowIso,
    pages: [
      {
        id: `${spec.id}-page-1`,
        title: `${spec.specialty} — Page 1: Handwritten Clinical Atlas & Annotated Figures`,
        contentHtml: buildSamplePage1Html(spec),
        inkStrokes: buildDefaultSampleInkStrokes(spec.coverColor),
        screenshots: [],
        attachments: spec.attachments,
        date: today,
        updatedAt: nowIso,
      },
      {
        id: `${spec.id}-page-2`,
        title: spec.page2Title,
        contentHtml: buildSamplePage2Html(spec),
        inkStrokes: [
          {
            id: `${spec.id}-p2-stroke-1`,
            mode: 'highlighter',
            color: '#22c55e',
            width: 13,
            opacity: 0.25,
            points: [
              [65, 92, 0.6],
              [195, 92, 0.6],
              [310, 91, 0.6],
            ],
          },
        ] as unknown as InkStroke[],
        screenshots: [],
        attachments: spec.attachments.slice(0, 2),
        date: today,
        updatedAt: nowIso,
      },
    ],
  };
}

export function createAllDefaultSampleNotebooks(): Notebook[] {
  return SPECIALTY_SAMPLE_DATA.map((spec) => createSampleNotebookById(spec.id));
}

export function createDefaultSampleNotebook(subjectOrCustomId?: string): Notebook {
  if (subjectOrCustomId && subjectOrCustomId in SAMPLE_NOTEBOOK_IDS) {
    return createSampleNotebookById(
      SAMPLE_NOTEBOOK_IDS[subjectOrCustomId as SubjectCourse]
    );
  }
  if (
    subjectOrCustomId &&
    SIX_SAMPLE_NOTEBOOK_IDS.includes(subjectOrCustomId)
  ) {
    return createSampleNotebookById(subjectOrCustomId);
  }
  const base = createSampleNotebookById('sample-nb-anatomy');
  if (subjectOrCustomId) {
    return { ...base, id: subjectOrCustomId };
  }
  return base;
}

export function getSampleNoteAttachedResources(notebookId: string) {
  const spec =
    SPECIALTY_SAMPLE_DATA.find((s) => s.id === notebookId) || SPECIALTY_SAMPLE_DATA[0];
  return [
    {
      id: `${spec.id}-res-yt`,
      type: 'youtube' as const,
      title: `${spec.specialty} High-Yield Clinical Masterclass`,
      meta: 'YouTube · 14:20',
      vid: 'dQw4w9WgXcQ',
      url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    },
    ...spec.externalRefs.map((ref, idx) => ({
      id: `${spec.id}-res-web-${idx}`,
      type: 'web' as const,
      title: ref.label,
      meta: `Web · ${ref.source}`,
      url: ref.url,
    })),
    ...spec.attachments.map((att) => ({
      id: att.id,
      type: (att.type === 'photo' ? 'image' : 'doc') as 'image' | 'doc',
      title: att.name,
      meta: `${att.type.toUpperCase()} · ${att.size || ''}`,
    })),
  ];
}

export function getSampleNoteDefaultVoiceClip(notebookId: string) {
  const spec =
    SPECIALTY_SAMPLE_DATA.find((s) => s.id === notebookId) || SPECIALTY_SAMPLE_DATA[0];
  return {
    id: `${spec.id}-voice-1`,
    title: spec.voiceNoteTitle,
    durationSec: 88,
    dataUrl: SAMPLE_VOICE_AUDIO_URLS[spec.id] || buildSampleWavDataUrl(528),
    createdAt: new Date().toISOString(),
  };
}
