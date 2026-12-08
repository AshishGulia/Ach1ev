export interface SlabSource {
  name: string;
  url: string;
}

export interface SlabMonthlyEdition {
  month: string; // e.g. "March 2026"
  headline: string;
  pictureUrl: string;
  content: string;
  takeaway: string;
  sources: SlabSource[];
}

export interface CuratedSlab {
  id: string;
  wingId: string;
  name: string;
  tagline: string;
  badge: string;
  modulesCount: number;
  icon: string;
  bannerType:
    | 'ripple'
    | 'tiles'
    | 'letters'
    | 'neural'
    | 'network'
    | 'arches'
    | 'ribbons'
    | 'velocity'
    | 'editorial';
  primaryColor: string;
  consoleId: string;
  watermark: string;
  pictureUrl: string;
  currentEdition: SlabMonthlyEdition;
  archive: SlabMonthlyEdition[];
}

export interface CuratedWing {
  id: string;
  title: string;
  badge: string;
  tagline: string;
  icon: string;
  badgeColor: string;
  slabs: CuratedSlab[];
}

function createSlab(
  id: string,
  wingId: string,
  name: string,
  tagline: string,
  badge: string,
  icon: string,
  bannerType: CuratedSlab['bannerType'],
  primaryColor: string,
  watermark: string,
  pictureUrl: string,
  currentEdition: SlabMonthlyEdition,
  pastEditions: SlabMonthlyEdition[] = [],
  consoleId: string = 'wing-guide'
): CuratedSlab {
  return {
    id,
    wingId,
    name,
    tagline,
    badge,
    modulesCount: 3 + (id.length % 3),
    icon,
    bannerType,
    primaryColor,
    consoleId,
    watermark,
    pictureUrl,
    currentEdition,
    archive: pastEditions.length > 0 ? pastEditions : [
      {
        month: 'February 2026',
        headline: `${name}: Winter Core Principles`,
        pictureUrl,
        content: `In the February retrospective, we examined how environmental and seasonal shifts alter the neurochemistry and mechanics of ${name.toLowerCase()}. Empirical data highlights consistent baseline retention.`,
        takeaway: 'Consistent micro-habits trump episodic intensity.',
        sources: currentEdition.sources,
      },
      {
        month: 'January 2026',
        headline: `${name}: Foundational Blueprint`,
        pictureUrl,
        content: `The January benchmark focused on eliminating cognitive drag and establishing baseline physiological markers in ${name.toLowerCase()}.`,
        takeaway: 'Establish the baseline before attempting optimization.',
        sources: currentEdition.sources,
      },
      {
        month: 'December 2025',
        headline: `${name}: Consolidation & Neural Rest`,
        pictureUrl,
        content: `December explored the biology of deliberate downtime in ${name.toLowerCase()}, contrasting passive distraction with active cognitive recovery.`,
        takeaway: 'Active recovery accelerates subsequent learning velocity.',
        sources: currentEdition.sources,
      },
    ],
  };
}

export const CURATED_18_WINGS: CuratedWing[] = [
  // 1. DECOMPRESSION LAB
  {
    id: 'decompression',
    title: 'Decompression Lab',
    badge: 'DECOMPRESSION',
    tagline: 'Unclench the jaw, slow the pulse · 10 slabs',
    icon: '🫁',
    badgeColor: '#ec4899',
    slabs: [
      createSlab('slab-breathing', 'decompression', 'Ocular Health & Breathing', 'Vagal brakes, pink noise rain & desk stretches', 'DECOMPRESSION', '🫁', 'ripple', '#9a6b3b', 'R', 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Cyclic Sighing: Autonomic Nervous System Modulation', pictureUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80', content: 'A randomized controlled trial from Stanford Medicine demonstrated that 5 minutes of cyclic physiological sighing (two deep nasal inhales followed by one long, slow oral exhalation) significantly outperforms mindfulness meditation in reducing autonomic arousal and improving heart rate variability (HRV).', takeaway: 'Two quick inhales + extended slow exhale engages the vagal brake in under 90 seconds.', sources: [{ name: 'Cell Reports Medicine (Stanford Study)', url: 'https://www.cell.com/cell-reports-medicine/home' }, { name: 'American Psychological Association', url: 'https://www.apa.org' }],
      }, [], 'nature'),
      createSlab('slab-stretches', 'decompression', 'Desk Reset Ritual', 'A two-minute full-body circuit for study chairs', 'DECOMPRESSION', '🧘', 'ripple', '#b45309', 'B', 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Scapular Retraction & Thoracic Extension on Demand', pictureUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80', content: 'Prolonged sitting produces an anterior head carriage and internal shoulder rotation. By performing isometric doorway pectoral stretches paired with chin tucks, cervical shear stress is reduced by up to 42% in clinical ergonomics assessments.', takeaway: 'Interlocking fingers behind the sacrum while lifting the sternum immediately restores diaphragmatic tidal volume.', sources: [{ name: 'Spine Journal', url: 'https://www.thespinejournalonline.com' }, { name: 'Ergonomics in Medicine', url: 'https://www.ncbi.nlm.nih.gov' }],
      }, [], 'stretches'),
      createSlab('slab-nap', 'decompression', 'Micro-Nap Studio', 'Engineered naps without the grog', 'DECOMPRESSION', '🌙', 'ripple', '#78350f', 'M', 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The NASA 26-Minute Power Nap Protocol', pictureUrl: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80', content: 'NASA military aviator evaluations established that a scheduled 26-minute nap in high-workload environments boosts cognitive vigilance by 34% and working memory by 54%. Waking prior to Stage 3 slow-wave sleep prevents sleep inertia.', takeaway: 'Cap day naps at 20-25 minutes or allow a full 90-minute ultradian sleep cycle.', sources: [{ name: 'NASA Technical Reports Server', url: 'https://ntrs.nasa.gov' }, { name: 'Sleep Medicine Reviews', url: 'https://www.journals.elsevier.com/sleep-medicine-reviews' }],
      }, [], 'sleep-cycles'),
      createSlab('slab-dec-sigh', 'decompression', 'Physiological Sigh', 'Rapid alveolar reinflation & carbon dioxide offloading', 'DECOMPRESSION', '🌬️', 'ripple', '#ec4899', 'S', 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Alveolar Collapse Reversal in High-Stress Moments', pictureUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=600&q=80', content: 'During shallow breathing, terminal alveoli tend to atelectasize (collapse). A dual-stage inspiration pops collapsed alveoli back open, facilitating rapid arterial CO2 clearance and signaling brainstem respiratory centers to decrease sympathetic outflow.', takeaway: 'Use 3 consecutive physiological sighs before exams or ward rounds.', sources: [{ name: 'Nature Reviews Neuroscience', url: 'https://www.nature.com/nrn' }],
      }),
      createSlab('slab-dec-pinknoise', 'decompression', 'Pink & Brown Noise Immersion', 'Spectral slope masking for hyperactive thought loops', 'ACOUSTICS', '🎧', 'ripple', '#831843', 'P', 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: '1/f Spectral Power Distribution & Sleep Spindles', pictureUrl: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=600&q=80', content: 'Unlike harsh white noise, pink noise features equal energy per octave (1/f drop-off). Auditory stimulation with pink noise during deep rest significantly increases slow-wave amplitudes and stabilizes auditory arousal thresholds.', takeaway: 'Brown noise (heavy waterfall rumble) calms sensory overload in loud study halls.', sources: [{ name: 'Frontiers in Human Neuroscience', url: 'https://www.frontiersin.org' }],
      }),
      createSlab('slab-dec-autogenic', 'decompression', 'Autogenic Body Scan', 'Schultz somatosensory heaviness and warmth formulas', 'DECOMPRESSION', '✨', 'ripple', '#9d174d', 'A', 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Peripheral Vasodilation via Focused Verbal Induction', pictureUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=600&q=80', content: 'Developed by Johannes Schultz, autogenic training trains peripheral vasodilation by silently repeating cues: "My right arm is heavy and warm." Thermal imaging confirms measured microvascular warming of up to 1.4°C in fingertips.', takeaway: 'Peripheral hand warmth correlates with sympathetic nervous system dampening.', sources: [{ name: 'British Journal of Medical Psychology', url: 'https://bpspsychub.onlinelibrary.wiley.com' }],
      }),
      createSlab('slab-dec-darkroom', 'decompression', 'Sensory Deprivation & Dark Quiet', 'Photoreceptor regeneration & retinal ganglion reset', 'RECOVERY', '🕶️', 'ripple', '#4c0519', 'D', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Dark Adaptation & Intrinsically Photosensitive RGCs', pictureUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80', content: 'Exposing photoreceptors to complete blackout for 10 minutes resets rhodopsin pigments and silences ipRGC firing to the suprachiasmatic nucleus, effectively halting digital ocular strain.', takeaway: 'Lie flat in a dark room with a weighted eye mask for 8 minutes after intense monitor reading.', sources: [{ name: 'Investigative Ophthalmology & Visual Science', url: 'https://iovs.arvojournals.org' }],
      }),
      createSlab('slab-dec-forest', 'decompression', 'Forest Bathing (Shinrin-Yoku)', 'Phytoncides, natural killer cells & salivary cortisol drops', 'NATURE CURE', '🌲', 'ripple', '#065f46', 'F', 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Inhaled Alpha-Pinene & Immune Natural Killer (NK) Activity', pictureUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=600&q=80', content: 'Immersion in evergreen forests exposes the olfactory system to phytoncides (terpenes such as alpha-pinene). Clinical trials found a 50% surge in NK cell activity and significant drops in salivary cortisol lasting 7 days.', takeaway: 'Even visual exposure to canopy fractal geometries calms amygdala reactivity.', sources: [{ name: 'Environmental Health and Preventive Medicine', url: 'https://environhealthprevmed.biomedcentral.com' }],
      }),
      createSlab('slab-dec-palming', 'decompression', 'Ocular Palming & Eye Tracts', 'Bates warmed palm cup for ciliary muscle spasticity', 'OCULAR', '🤲', 'ripple', '#047857', 'O', 'https://images.unsplash.com/photo-1512438248247-f0f2a5a8b7f0?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Ciliary Spasm Relief via Thermal Contact', pictureUrl: 'https://images.unsplash.com/photo-1512438248247-f0f2a5a8b7f0?auto=format&fit=crop&w=600&q=80', content: 'Cupping warm palms over the closed orbital rim without exerting pressure onto the eyeball creates complete thermal darkness, releasing sustained tonus in the circular ciliary fibers that regulate lens accommodation.', takeaway: 'Rub palms vigorously until warm, then cup over closed eyes for 60 seconds.', sources: [{ name: 'Ophthalmic and Physiological Optics', url: 'https://onlinelibrary.wiley.com' }],
      }),
      createSlab('slab-dec-braindump', 'decompression', 'Cognitive Brain Dump', 'Zeigarnik closure & rapid somatic offloading before bed', 'COGNITION', '📝', 'ripple', '#0284c7', 'W', 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Closing Open Cognitive Loops via Analog Paper Inscription', pictureUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80', content: 'The Zeigarnik effect dictates that uncompleted tasks occupy working memory slots indefinitely. Writing a handwritten 5-minute list of tomorrow’s top three responsibilities accelerates sleep onset by an average of 9 minutes.', takeaway: 'Pen on paper closes working memory loops far better than phone notes.', sources: [{ name: 'Journal of Experimental Psychology', url: 'https://www.apa.org' }],
      }),
    ],
  },

  // 2. COGNITIVE FUN
  {
    id: 'cognitive',
    title: 'Cognitive Fun',
    badge: 'COGNITIVE FUN',
    tagline: 'Games that sharpen without straining · 10 slabs',
    icon: '🧩',
    badgeColor: '#eab308',
    slabs: [
      createSlab('slab-scramble', 'cognitive', 'Word Scramble', 'Medical terms & anagram unscrambler', 'COGNITIVE FUN', '🔤', 'tiles', '#d97706', 'W', 'https://images.unsplash.com/photo-1546776310-eef45dd6d63c?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Lexical Access & Phonological Orthography', pictureUrl: 'https://images.unsplash.com/photo-1546776310-eef45dd6d63c?auto=format&fit=crop&w=600&q=80', content: 'Anagram unscrambling activates the left fusiform gyrus (visual word form area) and ventral temporal pathways. Studies show rapid anagram solving strengthens lexical retrieval pathways under pressure.', takeaway: 'Pattern matching anagrams exercises sub-conscious diagnostic word recall.', sources: [{ name: 'Journal of Memory and Language', url: 'https://www.sciencedirect.com' }],
      }, [], 'scramble'),
      createSlab('slab-logic', 'cognitive', 'Logic Puzzles', 'Bite-sized algorithmic thinking', 'LOGIC', '💻', 'tiles', '#ea580c', 'L', 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Constraint Satisfaction & Deductive Trees', pictureUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80', content: 'Algorithmic logic puzzles train conditional branching (if-then-else) in prefrontal cortices. Solving discrete grid logic prevents cognitive bias traps during clinical differential diagnoses.', takeaway: 'Break down multi-variable dilemmas into independent constraint gates.', sources: [{ name: 'Artificial Intelligence & Logic Review', url: 'https://sciencedirect.com' }],
      }, [], 'coding'),
      createSlab('slab-trivia', 'cognitive', 'Medical Trivia', 'Greek roots, anatomy & quick quizzes', 'COGNITIVE FUN', '💡', 'tiles', '#ca8a04', 'T', 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Etymological Anchor Points in Anatomy', pictureUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80', content: 'Anatomical terms carry hidden historical narratives: "Ansa Cervicalis" (handle of the neck) or "Infundibulum" (funnel). Knowing the origin cements memory far more than raw repetition.', takeaway: 'Every medical root word has a visual concrete metaphor behind it.', sources: [{ name: 'Clinical Anatomy Journal', url: 'https://onlinelibrary.wiley.com' }],
      }, [], 'vocab'),
      createSlab('slab-chess', 'cognitive', 'Chess Tactics', 'Tactical mating nets & spatial calculation', 'STRATEGY', '♟️', 'tiles', '#64748b', 'C', 'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Candidate Move Pruning in Chess & Diagnosis', pictureUrl: 'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?auto=format&fit=crop&w=600&q=80', content: 'Grandmasters do not calculate every move; they chunk geometric board relationships into tactical motifs (pins, forks, skewers) and prune bad branches within milliseconds. The exact same pathway governs differential diagnosis.', takeaway: 'Identify the checks, captures, and threats first before committing.', sources: [{ name: 'Cognitive Science Society', url: 'https://cognitivesciencesociety.org' }],
      }, [], 'chess'),
      createSlab('slab-cog-lateral', 'cognitive', 'Lateral Thinking Paradoxes', 'Thinking outside standard cognitive frames', 'PARADOX', '🔮', 'tiles', '#f59e0b', 'P', 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'De Bono Lateral Provocations', pictureUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80', content: 'Edward de Bono showed that vertical logic develops existing ideas, whereas lateral logic escapes the established conceptual valley. Exercising lateral riddles breaks clinical anchoring biases.', takeaway: 'When an obvious pattern fails, question the foundational premise.', sources: [{ name: 'International Journal of Creativity & Problem Solving', url: 'https://creativity.or.kr' }],
      }),
      createSlab('slab-cog-memorymatrix', 'cognitive', 'Spatial Memory Matrix', 'Visual-spatial span and chunking arrays', 'MEMORY', '🔲', 'tiles', '#d97706', 'M', 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Visuospatial Sketchpad Span Enhancement', pictureUrl: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80', content: 'Baddeley’s visuospatial sketchpad allows temporary storage of spatial coordinates. Testing 4x4 matrix position recall expands working capacity for imaging interpretation (CT/MRI slices).', takeaway: 'Chunk visual arrays into symmetric geometric polygons.', sources: [{ name: 'Neuropsychologia', url: 'https://sciencedirect.com' }],
      }),
      createSlab('slab-cog-illusions', 'cognitive', 'Optical Illusions & Perception', 'Where the visual cortex tricks conscious awareness', 'PERCEPTION', '🌀', 'tiles', '#b45309', 'I', 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Lateral Inhibition & The Hermann Grid', pictureUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80', content: 'The visual cortex enhances edge contrast via lateral inhibition among neighboring retinal ganglion cells. Understanding optical illusions exposes why radiologic artifacts can mimic lesions.', takeaway: 'Perception is a predictive hallucination constrained by sensory input.', sources: [{ name: 'Vision Research', url: 'https://journals.elsevier.com/vision-research' }],
      }),
      createSlab('slab-cog-patterns', 'cognitive', 'Pattern Recognition Engine', 'Sequences, decryptions & Fibonacci spirals', 'PATTERNS', '🧬', 'tiles', '#92400e', 'F', 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Mathematical Self-Similarity in Biological Systems', pictureUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80', content: 'From bronchial arborization to vascular bifurcations, human anatomy mirrors fractal scaling. Recognizing mathematical series enhances systemic intuition across biological networks.', takeaway: 'Branching ratios follow Murray’s law of minimum work.', sources: [{ name: 'Journal of Mathematical Biology', url: 'https://springer.com' }],
      }),
      createSlab('slab-cog-cryptic', 'cognitive', 'Cryptic Crosswords Gym', 'Double meanings, hidden indicators & anagram flags', 'WORDS', '📰', 'tiles', '#78350f', 'K', 'https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Mechanics of the Dual Clue', pictureUrl: 'https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?auto=format&fit=crop&w=600&q=80', content: 'Every cryptic clue contains both a straightforward definition and a secondary wordplay recipe (homophone, charade, container). Deciphering them rewires semantic flexibility.', takeaway: 'Look for wordplay indicator flags like "broken", "turning", or "reported".', sources: [{ name: 'Oxford University Press Cryptic Guide', url: 'https://oup.com' }],
      }),
      createSlab('slab-cog-sudoku', 'cognitive', 'Constraint Sudoku Matrix', 'Elimination tactics and X-wing mechanics', 'LOGIC', '🔢', 'tiles', '#451a03', 'S', 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Bifurcation vs Deterministic Elimination', pictureUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80', content: 'Advanced Sudoku requires locked candidates and naked pairs. Relying on deterministic deductions rather than guessing mirrors rigorous diagnostic evidence gathering.', takeaway: 'Rule out the impossible until only the truth remains.', sources: [{ name: 'Discrete Applied Mathematics', url: 'https://sciencedirect.com' }],
      }),
    ],
  },

  // 3. LANGUAGE BYTES
  {
    id: 'language',
    title: 'Language Bytes',
    badge: 'LANGUAGE BYTES',
    tagline: 'Words as playgrounds · 10 slabs',
    icon: '🔤',
    badgeColor: '#a855f7',
    slabs: [
      createSlab('slab-latin', 'language', 'Clinical Languages & Mnemonics', 'Latin roots for ward rounds', 'LANGUAGE BYTES', '📜', 'letters', '#8b5cf6', 'L', 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Living Etymology of the Physical Exam', pictureUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80', content: 'Medical Latin provides a universal tongue across global health literature. "Auscultation" comes from auscultare (to listen attentively). Understanding these prefixes prevents spelling and prescription blunders.', takeaway: 'Prefixes dictate orientation; suffixes define clinical pathology.', sources: [{ name: 'Journal of the History of Medicine', url: 'https://academic.oup.com' }],
      }, [], 'latin-roots'),
      createSlab('slab-poetry', 'language', 'Poetry Corners & Verse', 'Meter as meditation', 'READING LOUNGE', '🪶', 'letters', '#a855f7', 'P', 'https://images.unsplash.com/photo-1473186578172-c141e6798cf4?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Iambic Pentameter and Respiratory Entrainment', pictureUrl: 'https://images.unsplash.com/photo-1473186578172-c141e6798cf4?auto=format&fit=crop&w=600&q=80', content: 'Reciting rhythmic poetry (such as Shakespearean sonnets or Virgil’s hexameter) naturally induces 6 breaths per minute, mirroring the natural baroreflex resonance peak in cardiovascular physiology.', takeaway: 'Poetry read aloud is a rhythmic cardiopulmonary regulator.', sources: [{ name: 'International Journal of Cardiology', url: 'https://ijc-online.com' }],
      }, [], 'poetry'),
      createSlab('slab-idioms', 'language', 'Idiom Gym', 'Phrases that refuse to translate', 'LANGUAGE BYTES', '💬', 'letters', '#7c3aed', 'I', 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Untranslatable Words for Complex Emotions', pictureUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80', content: 'Languages invent words for feelings that others ignore: "Fernweh" (homesickness for a place never visited in German) or "Komorebi" (sunlight filtering through leaves in Japanese). Exploring them broadens emotional intelligence.', takeaway: 'Vocabulary granularity directly enhances clinical empathy.', sources: [{ name: 'Linguistic Inquiry', url: 'https://mitpressjournals.org' }],
      }, [], 'idioms'),
      createSlab('slab-lang-greek', 'language', 'Greek Anatomical Heritage', 'From Hippocrates to modern surgical theaters', 'CLASSICAL', '🏛️', 'letters', '#6d28d9', 'G', 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Why Greek Names Organs & Latin Names Relations', pictureUrl: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=600&q=80', content: 'In anatomical tradition, actual diseases and viscera derive from Greek (nephros, kardia, splen), whereas spatial anatomical architecture uses Latin (ren, cor, lien). This dual-layer heritage unlocks medical terminology effortlessly.', takeaway: 'Greek gives disease its name; Latin gives the scalpel its path.', sources: [{ name: 'World Journal of Surgery', url: 'https://springer.com' }],
      }),
      createSlab('slab-lang-etymology', 'language', 'Etymological Oddities', 'Surprising historical origins of everyday words', 'HISTORY', '🔍', 'letters', '#5b21b6', 'E', 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Quarantine, Clue & Muscle: Hidden Historical Metaphors', pictureUrl: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=600&q=80', content: '"Quarantine" stems from quaranta giorni (40 days of Venice plague isolation). "Clue" was originally cleowen (a ball of thread, from Ariadne’s labyrinth). Words carry deep architectural relics.', takeaway: 'Tracing word history turns dry terminology into vivid living memories.', sources: [{ name: 'Oxford English Dictionary Archive', url: 'https://oed.com' }],
      }),
      createSlab('slab-lang-rhetoric', 'language', 'The Art of Rhetoric', 'Aristotle’s tripartite persuasion matrix', 'ORATORY', '🗣️', 'letters', '#4c1d95', 'R', 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Balancing Logos, Ethos and Pathos in Consultations', pictureUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80', content: 'Aristotle demonstrated that pure logic (Logos) rarely inspires action without ethical credibility (Ethos) and emotional empathy (Pathos). Mastering rhetoric transforms doctor-patient rapport.', takeaway: 'Evidence convinces the mind; genuine empathy secures treatment adherence.', sources: [{ name: 'Philosophy & Rhetoric Journal', url: 'https://psupress.org' }],
      }),
      createSlab('slab-lang-polyglot', 'language', 'Polyglot Medical Phrases', '5-language bedside emergency survival phrases', 'GLOBAL', '🌐', 'letters', '#7e22ce', 'M', 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Rapid Triaging Across Global Dialects', pictureUrl: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=600&q=80', content: 'Learning essential phrases ("Where does it hurt?", "Take a deep breath", "You are safe") in Hindi, Spanish, Arabic, French, and German bridges panic in emergency departments.', takeaway: 'Clear tone and open palm gestures transcend language barriers.', sources: [{ name: 'WHO Cultural Competency in Healthcare', url: 'https://who.int' }],
      }),
      createSlab('slab-lang-haiku', 'language', 'Medical Haiku Workshop', 'Condensing complex clinical dilemmas into 17 syllables', 'CREATIVE', '🍃', 'letters', '#9333ea', 'H', 'https://images.unsplash.com/photo-1507842229458-57793d5507b5?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Haiku as Reflective Medical Practice', pictureUrl: 'https://images.unsplash.com/photo-1507842229458-57793d5507b5?auto=format&fit=crop&w=600&q=80', content: 'Framing a traumatic patient case in 5-7-5 syllables forces precise distillation of the clinical truth, preventing burnout and serving as an evidence-backed narrative medicine tool.', takeaway: 'Brevity sharpens observation and preserves human tenderness.', sources: [{ name: 'Academic Medicine', url: 'https://journals.lww.com/academicmedicine' }],
      }),
      createSlab('slab-lang-semantics', 'language', 'Clinical Semantics & Framing', 'How wording influences patient pain thresholds', 'PSYCHOLOGY', '🎯', 'letters', '#c084fc', 'S', 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Nocebo Priming: "This will sting" vs "Cool sensation"', pictureUrl: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=600&q=80', content: 'Warning a patient that an injection "will hurt like a bee sting" increases subjective pain ratings by 30% due to anticipatory dorsal anterior cingulate activation. Reframing minimizes pain perception.', takeaway: 'Gentle, neutral phrasing dampens autonomic pain amplification.', sources: [{ name: 'The Lancet Psychiatry', url: 'https://thelancet.com' }],
      }),
      createSlab('slab-lang-scripts', 'language', 'Calligraphy & Ancient Scripts', 'Stroke geometry from Devanagari to Roman Uncials', 'ART', '✒️', 'letters', '#e9d5ff', 'C', 'https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Fine Motor Zen of Ink Flow & Broad Nibs', pictureUrl: 'https://images.unsplash.com/photo-1516962215378-7fa2e137ae93?auto=format&fit=crop&w=600&q=80', content: 'Calligraphic stroke execution requires precise hand-eye coordination and diaphragmatic regulation. Practicing broad-edge pen lettering sharpens microsurgical instrument control.', takeaway: 'Steady penmanship trains fine digital micro-steadiness.', sources: [{ name: 'Journal of Fine Art & Calligraphy', url: 'https://calligraphyonline.org' }],
      }),
    ],
  },

  // 4. HUMAN MIND
  {
    id: 'mind',
    title: 'Human Mind',
    badge: 'HUMAN MIND',
    tagline: 'Read the machine inside · 10 slabs',
    icon: '🧠',
    badgeColor: '#ec4899',
    slabs: [
      createSlab('slab-psychology', 'mind', 'Psychology & Human Behaviour', 'Why we do the strange things we do', 'HUMAN MIND', '🧠', 'neural', '#ec4899', 'P', 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Social Brain Hypothesis & Neocortex Ratio', pictureUrl: 'https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&w=600&q=80', content: 'Robin Dunbar’s cross-species analyses proved primate brain expansion was driven primarily by managing complex social allegiances rather than finding food. Human working groups naturally cap at ~150 members.', takeaway: 'Our cognitive machinery is optimized for narrative social alliance tracking.', sources: [{ name: 'Evolutionary Anthropology', url: 'https://onlinelibrary.wiley.com' }],
      }, [], 'daily-biases'),
      createSlab('slab-biases', 'mind', 'Cognitive Biases Casino', 'Gamble against your own shortcuts', 'HUMAN MIND', '🎰', 'neural', '#f43f5e', 'B', 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Anchoring Bias in Diagnostic Medicine', pictureUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80', content: 'Physicians who are handed an initial handover diagnosis have a 62% tendency to dismiss contradictory lab indicators. Active de-biasing protocols mandate explicitly listing three alternative possibilities.', takeaway: 'Never accept the first differential without asking: "What if this is wrong?"', sources: [{ name: 'New England Journal of Medicine (Diagnostic Error)', url: 'https://nejm.org' }],
      }, [], 'biases-casino'),
      createSlab('slab-mind-dualprocess', 'mind', 'System 1 & System 2 Thinking', 'Kahneman’s fast heuristics vs slow deliberate logic', 'COGNITION', '⚖️', 'neural', '#e11d48', 'K', 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Cognitive Ease vs Cognitive Strain', pictureUrl: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80', content: 'System 1 runs automatically on pattern recognition and low energy; System 2 allocates effortful working memory. High clinical fatigue causes default regression into unchecked System 1 heuristics.', takeaway: 'Complex patient cases require deliberate System 2 engagement checklists.', sources: [{ name: 'Daniel Kahneman: Thinking, Fast and Slow', url: 'https://scholar.google.com' }],
      }),
      createSlab('slab-mind-neuroplasticity', 'mind', 'Neuroplasticity & Synaptic Pruning', 'How repeated experience physically sculpts cortical dendrites', 'NEUROLOGY', '🌱', 'neural', '#be123c', 'N', 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Long-Term Potentiation (LTP) & BDNF Dynamics', pictureUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80', content: 'Repeated high-frequency stimulation of glutamatergic synapses strengthens AMPA receptor insertion. Aerobic exercise triggers Brain-Derived Neurotrophic Factor (BDNF), priming the hippocampus for new learning.', takeaway: 'Cardio right before an intensive revision session dramatically improves memory encoding.', sources: [{ name: 'Nature Reviews Neuroscience', url: 'https://nature.com' }],
      }),
      createSlab('slab-mind-flow', 'mind', 'Flow State Architecture', 'Csikszentmihalyi’s challenge-skill sweet spot', 'PERFORMANCE', '🌊', 'neural', '#9f1239', 'F', 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Transient Hypofrontality During Deep Immersion', pictureUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80', content: 'During peak flow states, the dorsolateral prefrontal cortex downregulates (transient hypofrontality), muting the inner self-critic and eliminating subjective time distortion.', takeaway: 'Set task challenge precisely 4% above your current skill baseline.', sources: [{ name: 'Journal of Happiness Studies', url: 'https://springer.com' }],
      }),
      createSlab('slab-mind-memorypalace', 'mind', 'Method of Loci (Memory Palace)', 'Spatial navigation circuits hijacked for encyclopedic recall', 'MNEMONICS', '🏰', 'neural', '#881337', 'M', 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Grid Cells & Place Cells in Hippocampal Architecture', pictureUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80', content: 'Nobel-prize winning research on place and grid cells confirmed that spatial memory is evolutionary bedrock. Anchoring pharmacological drug classes along a familiar childhood bedroom unlocks permanent retrieval.', takeaway: 'Anchor abstract facts onto tangible physical geometry.', sources: [{ name: 'Neuron', url: 'https://cell.com/neuron' }],
      }),
      createSlab('slab-mind-sleepneuro', 'mind', 'Sleep Neurobiology & Replay', 'Sharp wave ripples and memory transfer during NREM sleep', 'SLEEP', '💤', 'neural', '#ec4899', 'S', 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Glymphatic System Clearance of Amyloid-Beta', pictureUrl: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80', content: 'During slow-wave sleep, interstitial space expands by 60%, allowing cerebrospinal fluid to flush metabolic toxins. Concurrently, hippocampal sharp wave ripples replay daytime memories at 20x speed into neocortical storage.', takeaway: 'All-nighters directly dismantle your brain’s long-term memory consolidation hardware.', sources: [{ name: 'Science Magazine (Maiken Nedergaard Study)', url: 'https://science.org' }],
      }),
      createSlab('slab-mind-cognitiveload', 'mind', 'Cognitive Load Theory', 'Sweller’s limits on intrinsic, extraneous & germane load', 'EDUCATION', '🔋', 'neural', '#db2777', 'C', 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Eliminating Split-Attention Effect in Study Notes', pictureUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80', content: 'When students must constantly cross-reference a separate diagram key with a text description, working memory saturates with extraneous load. Integrating labels directly into diagrams halves comprehension time.', takeaway: 'Clean, integrated study layouts preserve cognitive budget for actual understanding.', sources: [{ name: 'Educational Psychologist', url: 'https://tandfonline.com' }],
      }),
      createSlab('slab-mind-metacognition', 'mind', 'Metacognition & Self-Testing', 'Knowing what you know versus the illusion of competence', 'MASTERY', '🪞', 'neural', '#be185d', 'T', 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Testing Effect (Roediger & Karpicke)', pictureUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80', content: 'Re-reading notes creates fluency (feeling familiar) but yields rapid decay. Active recall testing with closed book builds robust retrieval routes, doubling delayed retention over 6 months.', takeaway: 'If study feels easy, retention is poor; effortful retrieval creates lasting memory.', sources: [{ name: 'Psychological Science', url: 'https://journals.sagepub.com' }],
      }),
      createSlab('slab-mind-emotionalreg', 'mind', 'Emotional Regulation & Vagal Tone', 'Polyvagal theory and amygdala down-regulation', 'EMOTION', '❤️', 'neural', '#9d174d', 'E', 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Affect Labeling: "Name It to Tame It"', pictureUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80', content: 'fMRI studies show that silently labeling an emotion ("I feel acute exam anxiety") immediately decreases amygdala activation while increasing right ventrolateral prefrontal activity.', takeaway: 'Naming an anxious sensation neutralizes its physiological grip.', sources: [{ name: 'Psychological Science', url: 'https://journals.sagepub.com' }],
      }),
    ],
  },

  // 5. SOCIAL SYSTEMS
  {
    id: 'social',
    title: 'Social Systems',
    badge: 'SOCIAL SYSTEMS',
    tagline: 'The invisible choreography of people · 10 slabs',
    icon: '🌐',
    badgeColor: '#0ea5e9',
    slabs: [
      createSlab('slab-sociology', 'social', 'Sociology & Social Currents', 'The physics of crowds and cultures', 'SOCIAL SYSTEMS', '👥', 'network', '#0ea5e9', 'S', 'https://images.unsplash.com/photo-1477959858617-67f30bc75b82?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Weak Ties as Bridges for Breakthrough Opportunities', pictureUrl: 'https://images.unsplash.com/photo-1477959858617-67f30bc75b82?auto=format&fit=crop&w=600&q=80', content: 'Mark Granovetter’s classic sociology established that novel clinical fellowships, ideas, and jobs rarely come from intimate inner circles (strong ties) because they share the same information. Weak acquaintances span disparate social clusters.', takeaway: 'Cultivate respectful, wide peripheral professional ties across medical specialties.', sources: [{ name: 'American Journal of Sociology', url: 'https://journals.uchicago.edu' }],
      }, [], 'sociology'),
      createSlab('slab-cities', 'social', 'Urbanism & Cities', 'Cities as the greatest social invention', 'SOCIAL SYSTEMS', '🏙️', 'network', '#06b6d4', 'U', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Jane Jacobs: The Sidewalk Ballet & Eyes on the Street', pictureUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80', content: 'Urban safety and vibrant community health are maintained not by police perimeters, but by spontaneous street-level density: ground-floor storefronts, short blocks, and diverse foot traffic creating constant natural surveillance.', takeaway: 'Human scale and active ground planes foster psychological safety.', sources: [{ name: 'The Death and Life of Great American Cities', url: 'https://vintagebooks.com' }],
      }, [], 'urbanism'),
      createSlab('slab-soc-dunbar', 'social', 'Dunbar’s Number & Kinship', 'The 150-person cognitive bandwidth limit', 'ANTHROPOLOGY', '🤝', 'network', '#0284c7', 'D', 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Nested Circles of Social Proximity (5, 15, 50, 150)', pictureUrl: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=600&q=80', content: 'Dunbar demonstrated human intimacy scales in concentric layers: 5 support clique members (loved ones), 15 sympathy group confidants, 50 friends, and 150 meaningful contacts. Attempting 5,000 digital friends dilutes real social resilience.', takeaway: 'Protect your core 5 support members; they buffer chronic medical training burnout.', sources: [{ name: 'Behavioral and Brain Sciences', url: 'https://cambridge.org' }],
      }),
      createSlab('slab-soc-gametheory', 'social', 'Game Theory & Cooperation', 'Tit-for-Tat and the evolution of trust', 'GAME THEORY', '♟️', 'network', '#0369a1', 'G', 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Axelrod’s Tournaments: Why Generous Tit-for-Tat Wins', pictureUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80', content: 'In repeated Prisoner’s Dilemma computer tournaments, the simplest strategy won: be nice (start with cooperation), retaliate immediately if cheated, and forgive instantly once cooperation resumes.', takeaway: 'Clarity, prompt boundary setting, and quick forgiveness anchor institutional collaboration.', sources: [{ name: 'The Evolution of Cooperation (Robert Axelrod)', url: 'https://basicbooks.com' }],
      }),
      createSlab('slab-soc-cascades', 'social', 'Information Cascades & Herds', 'Why crowds make identical choices regardless of private signal', 'BEHAVIOUR', '🌊', 'network', '#075985', 'C', 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Bayesian Herding in Clinical Protocols', pictureUrl: 'https://images.unsplash.com/photo-1506157786151-b8491531f063?auto=format&fit=crop&w=600&q=80', content: 'When individuals observe prior actors choosing Option A, it rationally overrules their own private signal, creating an information cascade. Knowing this prevents blind protocol adherence when fresh patient signs contradict it.', takeaway: 'Value your empirical bedside finding over collective conversational inertia.', sources: [{ name: 'Journal of Political Economy', url: 'https://journals.uchicago.edu' }],
      }),
      createSlab('slab-soc-trust', 'social', 'Institutional Trust & Capital', 'The invisible glue of healthcare systems', 'INSTITUTIONS', '🏛️', 'network', '#0c4a6e', 'T', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Social Capital as a Public Health Determinant', pictureUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80', content: 'Communities with high generalized interpersonal trust show lower cardiovascular mortality and higher vaccination compliance. Transparent hospital governance builds clinical adherence.', takeaway: 'Trust is not an emotional luxury; it is an epidemiological lifeline.', sources: [{ name: 'Social Science & Medicine', url: 'https://sciencedirect.com' }],
      }),
      createSlab('slab-soc-squares', 'social', 'Public Squares & Third Places', 'Ray Oldenburg’s theory of neutral communal grounds', 'CIVIC', '☕', 'network', '#38bdf8', 'P', 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Third Place: Beyond Home and Hospital Wards', pictureUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80', content: 'Third places (libraries, quiet coffeehouses, communal parks) provide low-stakes social connection where social hierarchy drops away. Having a consistent third place guards against resident physician isolation.', takeaway: 'Find a sanctuary where you are neither doctor nor student.', sources: [{ name: 'The Great Good Place (Ray Oldenburg)', url: 'https://marlowe.com' }],
      }),
      createSlab('slab-soc-culture', 'social', 'Cross-Cultural Body Language', 'High-context versus low-context communicative signals', 'CULTURE', '🌍', 'network', '#7dd3fc', 'K', 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Edward T. Hall’s Proxemics in Patient Bedside Care', pictureUrl: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=600&q=80', content: 'Different cultures maintain distinct personal distance thresholds (intimate, personal, social, public). Sitting at eye level rather than hovering over a bed instantly lowers perceived intimidation.', takeaway: 'Always sit at eye level when delivering clinical updates.', sources: [{ name: 'The Hidden Dimension (Edward T. Hall)', url: 'https://anchorbooks.com' }],
      }),
      createSlab('slab-soc-transit', 'social', 'Transit Metabolism of Megacities', 'How subway lines shape human social mobility', 'TRANSIT', '🚇', 'network', '#bae6fd', 'M', 'https://images.unsplash.com/photo-1494522855154-9297ac14b55f?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Marchetti’s Constant: The 1-Hour Commute Budget', pictureUrl: 'https://images.unsplash.com/photo-1494522855154-9297ac14b55f?auto=format&fit=crop&w=600&q=80', content: 'Throughout historical millennia—from ancient walking Rome to modern transit Tokyo—humans have preserved a daily travel time budget of roughly one hour roundtrip. Fast transit expands city boundary radii, not commute duration.', takeaway: 'Cities grow only as far as 30 minutes of transit can carry you.', sources: [{ name: 'Technological Forecasting & Social Change', url: 'https://sciencedirect.com' }],
      }),
      createSlab('slab-soc-digital', 'social', 'Digital Tribes & Collective Action', 'Algorithmic affinity groups and polarization mechanics', 'DIGITAL', '📱', 'network', '#e0f2fe', 'D', 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Moral Contagion and Ingroup-Outgroup Signaling', pictureUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80', content: 'Social media algorithms optimize for engagement via outrage. Studies reveal moral-emotional words increase retweets by 20% per word, creating echo chambers that polarize public health consensus.', takeaway: 'Seek nuanced longform journals over social timeline consensus.', sources: [{ name: 'Proceedings of the National Academy of Sciences (PNAS)', url: 'https://pnas.org' }],
      }),
    ],
  },

  // 6. CIVILIZATION ARCHIVE
  {
    id: 'civilization',
    title: 'Civilization Archive',
    badge: 'CIVILIZATION',
    tagline: 'Deep time, open shelves · 10 slabs',
    icon: '🏛️',
    badgeColor: '#b45309',
    slabs: [
      createSlab('slab-history', 'civilization', 'World History & Timeline', 'Pivot points and their aftershocks', 'CIVILIZATION', '🏛️', 'arches', '#b45309', 'H', 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The 1918 Influenza & The Genesis of Modern Public Health', pictureUrl: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=600&q=80', content: 'The Great Influenza spurred the establishment of centralized health ministries, disease surveillance bureaus, and universal healthcare models across Europe. History shows every great pandemic reshapes institutional architecture.', takeaway: 'Crisis accelerates institutional innovation by decades.', sources: [{ name: 'Bulletin of the World Health Organization', url: 'https://who.int' }],
      }, [], 'history'),
      createSlab('slab-maps', 'civilization', 'World Map Sanctuaries', 'Global odyssey for map-people', 'GLOBAL ODYSSEY', '🗺️', 'arches', '#92400e', 'M', 'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'John Snow’s 1854 Broad Street Cholera Pump Map', pictureUrl: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=600&q=80', content: 'By plotting cholera deaths as bar clusters on a street map of Soho, London, Dr. John Snow discovered cases centered around a single public water pump, giving birth to spatial epidemiology decades before germ theory.', takeaway: 'Spatial visualization exposes causation where tabular statistics hide it.', sources: [{ name: 'UCLA Epidemiology John Snow Archives', url: 'https://ucla.edu' }],
      }, [], 'worldmap'),
      createSlab('slab-heritage', 'civilization', 'Art & Heritage Walks', 'Museums without the queue', 'CIVILIZATION', '🖼️', 'arches', '#78350f', 'A', 'https://images.unsplash.com/photo-1544531586-fde5298cdd40?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Conservation Science: Preserving Renaissance Frescoes', pictureUrl: 'https://images.unsplash.com/photo-1544531586-fde5298cdd40?auto=format&fit=crop&w=600&q=80', content: 'Modern museum laboratories use infrared reflectography and Raman spectroscopy to view preparatory charcoal underdrawings (sinopia) hidden for 500 years beneath Leonardo and Michelangelo frescoes.', takeaway: 'Preservation is the deliberate preservation of human creative memory.', sources: [{ name: 'The Metropolitan Museum of Art Bulletin', url: 'https://metmuseum.org' }],
      }, [], 'heritage'),
      createSlab('slab-civ-silkroad', 'civilization', 'The Silk Road Conduits', 'Caravanserais, oasis cities and spice routes', 'TRADE', '🐪', 'arches', '#9a3412', 'S', 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Sogdian Merchants and Cross-Eurasian Botanical Exchanges', pictureUrl: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=600&q=80', content: 'The Silk Road was never a single paved highway, but an adaptive network stretching from Chang’an to Antioch. Alongside silk, it ferried paper, rhubarb, citrus, and ancient Arabic pharmacopoeias.', takeaway: 'Interconnected conduits survive disruptions via distributed redundant nodes.', sources: [{ name: 'Silk Roads: A New History of the World (Peter Frankopan)', url: 'https://bloomsbury.com' }],
      }),
      createSlab('slab-civ-scripts', 'civilization', 'Writing Systems Evolution', 'From Mesopotamian cuneiform to the Phoenician alphabet', 'WRITING', '🪨', 'arches', '#c2410c', 'W', 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Leap from Pictograms to Phonetic Symbols', pictureUrl: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=600&q=80', content: 'When Phoenician traders abandoned thousands of complex Egyptian logograms in favor of 22 phonetic consonants, literacy democratized across the Mediterranean basin, unlocking civil law and scientific dialogue.', takeaway: 'Standardization and abstraction drastically lower transmission friction.', sources: [{ name: 'British Museum Writing Archives', url: 'https://britishmuseum.org' }],
      }),
      createSlab('slab-civ-classicalmed', 'civilization', 'Classical Medicine: Charaka to Galen', 'Ayurvedic samhitás and Greco-Roman surgical kits', 'MEDICINE', '🌿', 'arches', '#ea580c', 'C', 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Sushruta Samhita: The Cradle of Rhinoplasty', pictureUrl: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=600&q=80', content: 'Over 2,500 years ago in Varanasi, Sushruta described the forehead flap rhinoplasty, cataract couching, and 121 specialized surgical instruments. His pedicle flap design remains standard reconstructive surgery today.', takeaway: 'Modern surgical principles stand on centuries of empirical courage.', sources: [{ name: 'Indian Journal of Plastic Surgery', url: 'https://thieme-connect.com' }],
      }),
      createSlab('slab-civ-florence', 'civilization', 'The Florence Renaissance Studios', 'Bottega apprenticeships where anatomy met perspective', 'RENAISSANCE', '🎨', 'arches', '#d97706', 'F', 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Verrocchio’s Workshop: Leonardo’s Hands-On Anatomy', pictureUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80', content: 'Renaissance master workshops did not isolate art from anatomy. Leonardo da Vinci performed human cadaver dissections alongside anatomist Marcantonio della Torre, producing the first accurate cross-sections of coronary arteries.', takeaway: 'True mastery fuses aesthetic precision with biological rigor.', sources: [{ name: 'Royal Collection Trust (Leonardo Anatomical Drawings)', url: 'https://rct.uk' }],
      }),
      createSlab('slab-civ-enlightenment', 'civilization', 'Enlightenment & Scientific Societies', 'The Royal Society, peer review and "Nullius in verba"', 'SCIENCE', '🔬', 'arches', '#b45309', 'E', 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Nullius in Verba: Take Nobody’s Word for It', pictureUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=600&q=80', content: 'Founded in 1660, the Royal Society instituted open experimental demonstrations and peer correspondence, establishing the bedrock principle that scientific authority must rest on reproducible evidence rather than dogma.', takeaway: 'Demand empirical evidence over seniority or tradition.', sources: [{ name: 'Notes and Records of the Royal Society', url: 'https://royalsocietypublishing.org' }],
      }),
      createSlab('slab-civ-industrial', 'civilization', 'Industrial Metamorphosis', 'Steam, telegraph networks and synchronized time zones', 'INDUSTRY', '⚙️', 'arches', '#78350f', 'I', 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Railroads & Greenwich Mean Time Standardization', pictureUrl: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=600&q=80', content: 'Before railroad timetables in the 1840s, every town set its clocks by local noon solar zenith. The need to prevent rail collisions forced the global adoption of synchronized 24-hour time zones.', takeaway: 'Technological acceleration demands systemic temporal coordination.', sources: [{ name: 'Technology and Culture Journal', url: 'https://press.jhu.edu' }],
      }),
      createSlab('slab-civ-libraries', 'civilization', 'Lost Libraries & Codex Safekeeping', 'From Alexandria to the House of Wisdom in Baghdad', 'LIBRARIES', '📚', 'arches', '#451a03', 'L', 'https://images.unsplash.com/photo-1507842229458-57793d5507b5?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Bayt al-Hikma Translation Movement', pictureUrl: 'https://images.unsplash.com/photo-1507842229458-57793d5507b5?auto=format&fit=crop&w=600&q=80', content: 'In 9th-century Baghdad, scholars translated Greek, Persian, and Sanskrit scientific manuscripts into Arabic, preserving Aristotle, Euclid, and Galen through the Dark Ages before re-transmitting them back into Renaissance Europe.', takeaway: 'Knowledge survives through active translation and redundant custody.', sources: [{ name: 'Islamic Science and the Making of the European Renaissance', url: 'https://mitpress.mit.edu' }],
      }),
    ],
  },

  // 7. AESTHETIC MIND
  {
    id: 'aesthetic',
    title: 'Aesthetic Mind',
    badge: 'AESTHETIC MIND',
    tagline: 'Beauty as a form of rest · 10 slabs',
    icon: '🎨',
    badgeColor: '#f43f5e',
    slabs: [
      createSlab('slab-art', 'aesthetic', 'Masterpiece Art & Palettes', 'Color theory as a soothing drug', 'AESTHETIC MIND', '🎨', 'ribbons', '#f43f5e', 'A', 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Johannes Itten’s Seven Contrasts in Visual Composition', pictureUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80', content: 'Bauhaus master Johannes Itten classified color relationships: hue contrast, light-dark, cold-warm, and complementary contrast. Complementary pairings (such as blue and brass amber) create visual rest through simultaneous harmony.', takeaway: 'Warm amber against muted slate grounds visual focus without fatigue.', sources: [{ name: 'The Art of Color (Johannes Itten)', url: 'https://wiley.com' }],
      }, [], 'art'),
      createSlab('slab-fashion', 'aesthetic', 'High Fashion, Textiles & Couture', 'Fabric, form and cultural memory', 'COUTURE & DESIGN', '✂️', 'ribbons', '#fb7185', 'F', 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Cristóbal Balenciaga: Structural Architecture in Silk', pictureUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80', content: 'Known as the master of sculptured silhouettes (the cocoon coat, the baby doll dress), Balenciaga treated heavy silk gazar not as drapery, but as architectural material that carved volume around the moving body.', takeaway: 'Form should follow structure, creating freedom rather than restriction.', sources: [{ name: 'Victoria and Albert Museum Fashion Archives', url: 'https://vam.ac.uk' }],
      }, [], 'fashion'),
      createSlab('slab-architecture', 'aesthetic', 'Architecture Digest', 'Buildings as frozen music', 'AESTHETIC MIND', '📐', 'ribbons', '#e11d48', 'D', 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Louis Kahn: "What Does a Brick Want to Be?"', pictureUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80', content: 'Architect Louis Kahn designed the Salk Institute for Biological Studies in La Jolla with open travertine plazas framing the Pacific horizon. He proved monumental, serene natural light fosters scientific contemplation.', takeaway: 'Uncluttered horizon lines and unpainted materials calm the human psyche.', sources: [{ name: 'Salk Institute Architectural Archives', url: 'https://salk.edu' }],
      }, [], 'architecture'),
      createSlab('slab-aes-goldenratio', 'aesthetic', 'The Golden Ratio in Form', 'Phi (1.618) from nautilus shells to Greek facades', 'PROPORTION', '🐚', 'ribbons', '#be123c', 'G', 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Harmonic Subdivisions in Spatial Design', pictureUrl: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80', content: 'Rectangles proportioned according to Phi are scanned by the human eye with 30% less saccadic ocular effort than square boxes. This geometric harmony explains why classical facades feel inherently grounded.', takeaway: 'Maintain 60-40 spatial distribution ratios across interfaces.', sources: [{ name: 'Architectural Science Review', url: 'https://tandfonline.com' }],
      }),
      createSlab('slab-aes-bauhaus', 'aesthetic', 'Bauhaus & Modernism', 'Gropius, Mies van der Rohe & "Less is More"', 'MODERNISM', '⬛', 'ribbons', '#9f1239', 'B', 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Form Follows Function in Modern Clinical Workspaces', pictureUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80', content: 'The 1919 Weimar Bauhaus stripped ornamental Victorian clutter in favor of clean tubular steel, glass, and geometric clarity. Eradicating ornamental fluff reduces sensory distraction.', takeaway: 'Every line in an environment must serve a direct, unpretentious purpose.', sources: [{ name: 'Bauhaus Archiv Berlin', url: 'https://bauhaus.de' }],
      }),
      createSlab('slab-aes-wabisabi', 'aesthetic', 'Wabi-Sabi & Material Honesty', 'The Japanese beauty of the weathered and imperfect', 'PHILOSOPHY', '🍵', 'ribbons', '#881337', 'W', 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Kintsugi: Mending Fractures with Gold Dust', pictureUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=600&q=80', content: 'In Japanese tea aesthetics, cracked ceramics are repaired with gold lacquer (Kintsugi), honoring the break as part of the object’s history rather than disguising it. Applied to medicine, it cultivates compassionate resilience.', takeaway: 'Flaws and recovery scars are markers of authentic strength.', sources: [{ name: 'Wabi-Sabi for Artists, Designers, Poets & Philosophers', url: 'https://imperfection.com' }],
      }),
      createSlab('slab-aes-typography', 'aesthetic', 'Typography & Book Arts', 'Leading, kerning, counters and the tactile printed page', 'PRINT', '📖', 'ribbons', '#4c0519', 'T', 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Jan Tschichold & The New Typography Rules', pictureUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80', content: 'Tschichold proved that generous line-height (leading 1.5–1.6) and optimal line lengths (65–75 characters) prevent reader eye strain. Elegant typography makes dense medical reading effortless.', takeaway: 'Generous margins and readable type scales preserve long study stamina.', sources: [{ name: 'Penguin Composition Rules (Jan Tschichold)', url: 'https://penguin.co.uk' }],
      }),
      createSlab('slab-aes-nordic', 'aesthetic', 'Nordic Light & Hygge', 'Alvar Aalto’s bent wood and pale Finnish daylight', 'INTERIOR', '🕯️', 'ribbons', '#fb7185', 'N', 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Paimio Sanatorium: Healing Architecture by Alvar Aalto', pictureUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80', content: 'Designed for tuberculosis patients in 1932, Aalto angled sanatorium balconies to maximize solar healing, designed curved splash-less washbasins, and used warm birch plywood to comfort resting bodies.', takeaway: 'Architecture directly impacts biological recovery rates.', sources: [{ name: 'Alvar Aalto Museum Architectural Foundation', url: 'https://alvaraalto.fi' }],
      }),
      createSlab('slab-aes-sculpture', 'aesthetic', 'Sculpture & Tactile Form', 'Rodin, Brancusi & The Essential Silhouette', 'SCULPTURE', '🗿', 'ribbons', '#fda4af', 'S', 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Brancusi’s "Bird in Space": Distilling Pure Motion', pictureUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80', content: 'Constantin Brancusi removed feathers, beak, and wings, reducing flight to a polished bronze aerodynamic taper. Stripping the non-essential leaves the purest functional truth.', takeaway: 'Perfection is achieved not when nothing more can be added, but when nothing can be taken away.', sources: [{ name: 'Museum of Modern Art (MoMA) Sculpture Archive', url: 'https://moma.org' }],
      }),
      createSlab('slab-aes-colorharmony', 'aesthetic', 'Color Harmonies & Scrims', 'Goethe’s Theory of Colours and psychological mood', 'COLOR', '🌈', 'ribbons', '#f43f5e', 'C', 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Warm Neutrals vs Cool Slate in Cognitive Environments', pictureUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=600&q=80', content: 'Neutral dark backgrounds with balanced warm brass accents reduce melanopic lux, preventing pupil dilation jitter and preserving reading speed over 4-hour study sessions.', takeaway: 'Dual-tone contrast balances emotional warmth with intellectual rigor.', sources: [{ name: 'Color Research & Application Journal', url: 'https://onlinelibrary.wiley.com' }],
      }),
    ],
  },

  // 8. HIGH PERFORMANCE
  {
    id: 'performance',
    title: 'High Performance',
    badge: 'HIGH PERFORMANCE',
    tagline: 'Machines and margins of perfection · 10 slabs',
    icon: '🏎️',
    badgeColor: '#ea580c',
    slabs: [
      createSlab('slab-f1', 'performance', 'Formula 1 & Precision Machines', 'Splits measured in thousandths', 'HIGH PERFORMANCE', '🏎️', 'velocity', '#ea580c', 'F', 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The 1.80-Second F1 Pit Stop: Ergonomic Ballet', pictureUrl: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=600&q=80', content: 'A 20-person Formula 1 pit crew changes 4 tires in under two seconds. Each member performs 1-2 pre-rehearsed muscle movements with zero hesitation. Trauma resuscitation teams use identical closed-loop choreography.', takeaway: 'Flawless execution comes from role clarity and zero ambiguous handoffs.', sources: [{ name: 'Formula 1 Technical Analysis', url: 'https://formula1.com' }],
      }, [], 'motorsport'),
      createSlab('slab-racing', 'performance', 'Motorsport Mindset', 'Calm hands at 300 km/h', 'HIGH PERFORMANCE', '🏁', 'velocity', '#c2410c', 'R', 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Ayrton Senna: Sensory Apex Anticipation', pictureUrl: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=600&q=80', content: 'At 300 km/h in the rain, a driver cannot react to what is happening right now; they must steer where the car will be in 200 milliseconds. Elite surgeons and clinicians anticipate clinical crashes through the same prospective mental simulation.', takeaway: 'Look where you want the car to go, not at the barrier.', sources: [{ name: 'Autosport Archive', url: 'https://autosport.com' }],
      }, [], 'racing-mindset'),
      createSlab('slab-perf-crm', 'performance', 'Crew Resource Management (CRM)', 'Aviation cockpit safety protocols in the operating room', 'SAFETY', '✈️', 'velocity', '#9a3412', 'A', 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Flattening Steep Authority Gradients', pictureUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80', content: 'Developed after airline disasters where co-pilots were too intimidated to correct senior captains, CRM mandates assertiveness formulas (e.g., PACE: Probe, Alert, Challenge, Emergency). It is now standard across trauma operating theaters.', takeaway: 'Junior members must have psychological safety to voice safety concerns.', sources: [{ name: 'FAA Aviation Safety & Human Factors', url: 'https://faa.gov' }],
      }),
      createSlab('slab-perf-surgical', 'performance', 'Microsurgical Ergonomics', 'Resting tremors, armrests and 10-0 suture steadiness', 'PRECISION', '🔬', 'velocity', '#ea580c', 'S', 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Eliminating Physiological Hand Tremor via Arm Stabilization', pictureUrl: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=600&q=80', content: 'Human resting tremor has an 8–12 Hz frequency. By anchoring the ulnar border of the forearm onto solid table rests and exhaling slowly while placing microvascular clips, physical tremor amplitude drops by 80%.', takeaway: 'Never operate with free-floating elbows; anchor the skeletal frame.', sources: [{ name: 'Journal of Neurosurgery', url: 'https://thejns.org' }],
      }),
      createSlab('slab-perf-altitude', 'performance', 'High-Altitude Physiology', 'Hypoxia, 2,3-DPG shifts and Himalayan survival', 'MOUNTAIN', '🏔️', 'velocity', '#f97316', 'H', 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Oxygen-Hemoglobin Dissociation Curve in the Death Zone', pictureUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80', content: 'Above 8,000 meters, atmospheric pressure drops to one-third of sea level. Acclimatization triggers hyperventilation-induced respiratory alkalosis, renal bicarbonate wasting, and erythropoietin surges to sustain cerebral perfusion.', takeaway: 'Physiology adapts gradually to extreme stress; sudden jumps cause system collapse.', sources: [{ name: 'High Altitude Medicine & Biology', url: 'https://liebertpub.com' }],
      }),
      createSlab('slab-perf-diving', 'performance', 'Deep-Sea Saturation Diving', 'Heliox gas mixtures and barometric extreme focus', 'OCEAN', '🤿', 'velocity', '#fb923c', 'D', 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Eliminating Nitrogen Narcosis via Trimix Helium Breathing', pictureUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80', content: 'Saturation divers live under high atmospheric pressure for weeks inside pressurized hyperbaric chambers to repair undersea pipelines. Replacing nitrogen with helium prevents lipid cell membrane narcosis.', takeaway: 'Control your internal chemical inputs when the external environment turns extreme.', sources: [{ name: 'Undersea & Hyperbaric Medical Society', url: 'https://uhms.org' }],
      }),
      createSlab('slab-perf-checklists', 'performance', 'The Checklist Manifesto', 'Gawande’s surgical safety checklist that halved mortality', 'CHECKLISTS', '📋', 'velocity', '#c2410c', 'C', 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The 19-Item WHO Surgical Safety Checklist Study', pictureUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=600&q=80', content: 'Atul Gawande implemented a simple 2-minute checklist across 8 global hospitals. Major complications dropped by 36% and deaths fell by 47%. Checklists protect memory under acute cognitive fatigue.', takeaway: 'Checklists are not for beginners; they are the mark of true professionals.', sources: [{ name: 'New England Journal of Medicine (Atul Gawande Study)', url: 'https://nejm.org' }],
      }),
      createSlab('slab-perf-ooda', 'performance', 'The OODA Loop', 'Boyd’s Observe-Orient-Decide-Act rapid tactical cycle', 'STRATEGY', '⚡', 'velocity', '#ea580c', 'O', 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Orientation as the Critical Pivot in Emergency Triage', pictureUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80', content: 'Air Force fighter pilot John Boyd proved that the competitor who cycles through the OODA loop fastest forces the opponent to react to obsolete scenarios. Accurate orientation outclasses raw brute force.', takeaway: 'Update your mental model faster than the crisis evolves.', sources: [{ name: 'US Air Force Doctrine & John Boyd Papers', url: 'https://airuniversity.af.edu' }],
      }),
      createSlab('slab-perf-tapering', 'performance', 'Olympic Tapering & Supercompensation', 'Decreasing training volume while preserving intensity', 'ATHLETICS', '🥇', 'velocity', '#9a3412', 'T', 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Biology of the Pre-Competition Taper', pictureUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=600&q=80', content: 'In the final 10–14 days before an Olympic final, athletes cut training volume by 50% while maintaining speed bursts. This triggers glycogen supercompensation, hormonal balance restoration, and peak neuromuscular power.', takeaway: 'Taper your study volume before major board exams to ensure peak mental sharpness.', sources: [{ name: 'Medicine & Science in Sports & Exercise', url: 'https://journals.lww.com' }],
      }),
      createSlab('slab-perf-grandmaster', 'performance', 'Grandmaster Chunking', 'How experts store 50,000 domain patterns in long-term memory', 'EXPERTISE', '🧠', 'velocity', '#7c2d12', 'G', 'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'De Groot & Chase: The Mechanics of Expert Memory', pictureUrl: 'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?auto=format&fit=crop&w=600&q=80', content: 'Classic studies revealed grandmasters recall real chess positions with near-100% accuracy because they remember functional groups (chunks), yet score no better than novices on random scrambled pieces.', takeaway: 'Expertise is not general IQ; it is a catalog of organized domain chunks.', sources: [{ name: 'Cognitive Psychology', url: 'https://sciencedirect.com' }],
      }),
    ],
  },

  // 9. DAILY PULSE
  {
    id: 'pulse',
    title: 'Daily Pulse',
    badge: 'DAILY PULSE',
    tagline: 'The world, gently filtered · 10 slabs',
    icon: '📰',
    badgeColor: '#64748b',
    slabs: [
      createSlab('slab-news', 'pulse', 'World News & India Pulse', 'Stay informed without being consumed', 'DAILY PULSE', '📰', 'editorial', '#64748b', 'N', 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Calm News Curation: Filtering Signal from Noise', pictureUrl: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=600&q=80', content: 'Consuming news as discrete, calm text summaries twice daily prevents chronic cortisol elevation associated with live rolling-news tickers. Understanding geopolitical currents anchors professional perspective.', takeaway: 'Batch your news consumption once in the morning and once at sunset.', sources: [{ name: 'Reuters Global News Wire', url: 'https://reuters.com' }],
      }, [], 'news'),
      createSlab('slab-magazines', 'pulse', 'Curated Magazines & Longform', 'Slow reading for fast times', 'READING LOUNGE', '📖', 'editorial', '#475569', 'M', 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Value of Narrative Longform Journalism', pictureUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80', content: 'Reading 5,000-word investigative essays restores sustained narrative attention spans degraded by short-form video feeds. Slow reading engages deep comprehension circuitry in the bilateral temporal lobes.', takeaway: 'Replace 20 fragmented social swipes with 1 thoughtful longform essay.', sources: [{ name: 'The Atlantic & The New Yorker Archives', url: 'https://theatlantic.com' }],
      }, [], 'magazines'),
      createSlab('slab-pulse-macro', 'pulse', 'Global Macroeconomics & Central Banks', 'Interest rates, sovereign debt & currency mechanics', 'MACRO', '📈', 'editorial', '#334155', 'E', 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Central Bank Balance Sheets & Global Liquidity Cycles', pictureUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80', content: 'Understanding how central bank rate adjustments dictate capital investment into pharmaceutical R&D and hospital infrastructure provides clarity on broader healthcare system funding shifts.', takeaway: 'Macroeconomic liquidity dictates the speed of clinical innovation.', sources: [{ name: 'Bank for International Settlements (BIS)', url: 'https://bis.org' }],
      }),
      createSlab('slab-pulse-climate', 'pulse', 'Climate Science & Renewable Horizons', 'Carbon sequestration, solar efficiency & grid battery storage', 'CLIMATE', '☀️', 'editorial', '#0f766e', 'C', 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Perovskite-Silicon Tandem Solar Cells Exceed 34% Efficiency', pictureUrl: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=600&q=80', content: 'Layering perovskite thin films over conventional silicon crystals captures blue and red solar wavelengths simultaneously, shattering the theoretical Shockley-Queisser single-junction limit.', takeaway: 'Material science breakthroughs pave the path for carbon-neutral grids.', sources: [{ name: 'Nature Energy', url: 'https://nature.com/nenergy' }],
      }),
      createSlab('slab-pulse-tech', 'pulse', 'Quantum & Deep Tech Dispatch', 'Superconducting qubits, optical chips & neural interfaces', 'FRONTIER', '⚡', 'editorial', '#1e293b', 'Q', 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Quantum Error Correction via Surface Codes', pictureUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80', content: 'Researchers successfully demonstrated physical qubit scaling where adding physical qubits decreases logical error rates. Reliable quantum computers will simulate complex protein folding for customized pharmacology.', takeaway: 'Error-corrected quantum machines will revolutionize molecular drug discovery.', sources: [{ name: 'Nature Physics', url: 'https://nature.com' }],
      }),
      createSlab('slab-pulse-longevity', 'pulse', 'Global Public Health & Longevity', 'WHO health indicators, blue zones and morbidity shifts', 'PUBLIC HEALTH', '🌏', 'editorial', '#047857', 'L', 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Healthspan vs Lifespan: Compressing Morbidity', pictureUrl: 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=600&q=80', content: 'James Fries’ concept of compression of morbidity aims to maintain physical and cognitive vigor until the final weeks of life. Epidemiological evidence shows cardiovascular health and resistance training are key drivers.', takeaway: 'The goal of modern medicine is vitality, not merely prolonged infirmity.', sources: [{ name: 'World Health Organization (Global Health Observatory)', url: 'https://who.int' }],
      }),
      createSlab('slab-pulse-futurework', 'pulse', 'The Future of Work & Automation', 'Human-in-the-loop AI and high-judgment professions', 'WORK', '🤖', 'editorial', '#3b82f6', 'W', 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Centaur Intelligence: Clinicians Augmented by AI', pictureUrl: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=600&q=80', content: 'Algorithms excel at pixel-level image segmentation and vast guideline search; humans excel at nuance, emotional rapport, and ethical discretion. The clinician of the future leverages AI as a tireless copilot.', takeaway: 'AI will not replace physicians; physicians who use AI will replace those who do not.', sources: [{ name: 'Harvard Business Review', url: 'https://hbr.org' }],
      }),
      createSlab('slab-pulse-agritech', 'pulse', 'Global Food Security & Agritech', 'Precision irrigation, drought-resistant crops & CRISPR grain', 'AGRITECH', '🌾', 'editorial', '#65a30d', 'F', 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'CRISPR-Edited C4 Rice Strains for Climate Resilience', pictureUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80', content: 'Engineers are transferring efficient C4 photosynthetic machinery into standard C3 rice crops, improving water-use efficiency by 60% and shielding global staple nutrition against arid shifts.', takeaway: 'Food security is the baseline foundation of all societal stability.', sources: [{ name: 'International Rice Research Institute (IRRI)', url: 'https://irri.org' }],
      }),
      createSlab('slab-pulse-railtransit', 'pulse', 'High-Speed Rail & Connectivity', 'Shinkansen maglevs and intercity economic corridors', 'TRANSIT', '🚅', 'editorial', '#0284c7', 'R', 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Tokyo-Nagoya Chuo Shinkansen L0 Series Maglev', pictureUrl: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=600&q=80', content: 'Superconducting magnetic levitation allows bullet trains to reach 500 km/h with zero track friction, cutting 3-hour transit journeys to 40 minutes and linking regional medical hubs into unified networks.', takeaway: 'Frictionless transit networks redistribute economic opportunity.', sources: [{ name: 'Railway Gazette International', url: 'https://railwaygazette.com' }],
      }),
      createSlab('slab-pulse-spacefrontier', 'pulse', 'Commercial Space & Lunar Gateways', 'Artemis program, Starship payloads & lunar geology', 'SPACE', '🚀', 'editorial', '#6366f1', 'S', 'https://images.unsplash.com/photo-1517976487502-5f653457579d?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Lunar Water Ice Extraction at Shackleton Crater', pictureUrl: 'https://images.unsplash.com/photo-1517976487502-5f653457579d?auto=format&fit=crop&w=600&q=80', content: 'Permanently shadowed craters at the Moon’s South Pole hold billions of tons of water ice. Electrolyzing lunar ice into hydrogen and oxygen will provide rocket fuel and life support for Mars voyages.', takeaway: 'The Moon is the stepping stone to deep planetary exploration.', sources: [{ name: 'NASA Artemis Program Dispatch', url: 'https://nasa.gov' }],
      }),
    ],
  },

  // 10. CAREER DIVERSITY / POST-MBBS
  {
    id: 'post-mbbs-wing',
    title: 'Career Diversity',
    badge: 'CAREER DIVERSITY',
    tagline: 'Pathways after MBBS, global licensing & healthcare horizons · 10 slabs',
    icon: '🩺',
    badgeColor: '#0ea5e9',
    slabs: [
      createSlab('slab-post-mbbs', 'post-mbbs-wing', 'Post-MBBS Careers', 'NHS UK, USMLE Match, Clinical AI, UPSC CMS & Consulting', 'CAREER PATHWAYS', '🩺', 'network', '#0ea5e9', 'MD', 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Expanding Beyond Traditional Residency Tracks', pictureUrl: 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=600&q=80', content: 'MBBS graduates today possess an unprecedented spectrum of global opportunities: clinical residency (MD/MS/DNB), UK NHS Foundation training (GMC PLAB/MLA), US residency (USMLE), healthcare management, and health-tech venture engineering.', takeaway: 'Your medical degree is a versatile passport to clinical, scientific, and corporate leadership.', sources: [{ name: 'General Medical Council UK', url: 'https://gmc-uk.org' }, { name: 'USMLE Official Board', url: 'https://usmle.org' }],
      }, [], 'post-mbbs-careers'),
      createSlab('slab-overseas-jobs', 'post-mbbs-wing', 'Overseas & Global Registry', 'International hospital rosters, licensing exams & directory', 'GLOBAL REACH', '🌍', 'arches', '#b45309', 'G', 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Navigating AMC Australia & PLAB/MLA Requirements', pictureUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=600&q=80', content: 'Understanding verification timelines through EPIC (ECFMG), English competency (OET/IELTS scores), and national clinical skills exams enables smooth international career transitions without lost years.', takeaway: 'Start EPIC primary source credential verification early during internship.', sources: [{ name: 'ECFMG / Intealth', url: 'https://ecfmg.org' }],
      }, [], 'overseas-jobs'),
      createSlab('slab-car-ai', 'post-mbbs-wing', 'Health Informatics & Clinical AI', 'Physician-engineers building diagnostic algorithms', 'HEALTH TECH', '🤖', 'network', '#0284c7', 'A', 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Rise of the Chief Medical Information Officer (CMIO)', pictureUrl: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80', content: 'Tech enterprises and hospital groups aggressively recruit doctors who understand clinical workflows and machine learning pipelines. Medical informatics fellowships bridge medicine and computer science.', takeaway: 'Physicians who code shape the clinical software everyone else uses.', sources: [{ name: 'American Medical Informatics Association (AMIA)', url: 'https://amia.org' }],
      }),
      createSlab('slab-car-biodesign', 'post-mbbs-wing', 'Medical Device Innovation & Biodesign', 'Stanford Biodesign methodology: Identify, Invent, Implement', 'INNOVATION', '💡', 'network', '#0369a1', 'B', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Needs-Driven Innovation in the Catheterization Lab', pictureUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80', content: 'The Stanford Biodesign process starts with 200 hours of clinical observation to identify unmet clinical needs before sketching any device. Doctors hold the frontline insight required for medical patents.', takeaway: 'Observe bedside pain points closely; every friction is an invention opportunity.', sources: [{ name: 'Stanford Byers Center for Biodesign', url: 'https://biodesign.stanford.edu' }],
      }),
      createSlab('slab-car-consulting', 'post-mbbs-wing', 'Healthcare Management & Consulting', 'McKinsey, BCG and hospital administrative leadership', 'STRATEGY', '📊', 'network', '#075985', 'C', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Physicians in Strategic Healthcare Consulting', pictureUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80', content: 'Global strategy consulting firms actively hire MBBS and MD graduates to evaluate pharmaceutical acquisitions, hospital turnaround operations, and national health policy reforms.', takeaway: 'Clinical analytical skills transfer directly to large-scale operational problem-solving.', sources: [{ name: 'McKinsey & Company Healthcare Insights', url: 'https://mckinsey.com' }],
      }),
      createSlab('slab-car-who', 'post-mbbs-wing', 'Public Health & Global Epidemiology', 'WHO, CDC Epidemic Intelligence Service & Médecins Sans Frontières', 'GLOBAL HEALTH', '🌐', 'network', '#0c4a6e', 'W', 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The CDC Epidemic Intelligence Service (EIS) Fellowship', pictureUrl: 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=600&q=80', content: 'Known as "disease detectives," EIS officers deploy globally to investigate infectious outbreaks, environmental hazards, and biosecurity threats. Master of Public Health (MPH) pathways open these global doors.', takeaway: 'Treating populations prevents thousands of patients from ever reaching emergency beds.', sources: [{ name: 'CDC Epidemic Intelligence Service', url: 'https://cdc.gov' }],
      }),
      createSlab('slab-car-pharma', 'post-mbbs-wing', 'Pharmaceutical Medicine & Clinical Trials', 'Medical Science Liaisons (MSL) and Phase I-IV trials', 'PHARMA', '💊', 'network', '#0284c7', 'P', 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Medical Science Liaison (MSL) Career Track', pictureUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80', content: 'MSLs act as peer-to-peer scientific bridges between pharmaceutical research teams and leading academic Key Opinion Leaders (KOLs), discussing complex trial biomarkers and clinical outcomes.', takeaway: 'Strong scientific rigor paired with charismatic communication is in immense demand.', sources: [{ name: 'Medical Science Liaison Society', url: 'https://themsls.org' }],
      }),
      createSlab('slab-car-forensic', 'post-mbbs-wing', 'Forensic Medicine & Legal Advisory', 'Autopsy pathology, death investigation & court testimony', 'FORENSIC', '⚖️', 'network', '#38bdf8', 'F', 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Medicolegal Investigation & Objective Expert Witnessing', pictureUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80', content: 'Forensic pathologists piece together traumatic mechanisms and toxicological kinetics to provide justice in legal proceedings. Post-MBBS MD in Forensic Medicine leads to influential judicial advisory careers.', takeaway: 'Forensic medicine is medicine speaking for those who can no longer speak.', sources: [{ name: 'National Association of Medical Examiners', url: 'https://thename.org' }],
      }),
      createSlab('slab-car-wilderness', 'post-mbbs-wing', 'Wilderness & Expedition Medicine', 'High-altitude, polar, maritime & search-and-rescue teams', 'EXPEDITION', '🏕️', 'network', '#7dd3fc', 'E', 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Fellow of the Academy of Wilderness Medicine (FAWM)', pictureUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80', content: 'Expedition physicians treat hypothermia, envenomations, dive trauma, and altitude sickness in austere wilderness settings with minimal equipment. Certifications through the Wilderness Medical Society open polar base roles.', takeaway: 'Resourcefulness and clinical autonomy peak when diagnostic labs are absent.', sources: [{ name: 'Wilderness Medical Society', url: 'https://wms.org' }],
      }),
      createSlab('slab-car-journalism', 'post-mbbs-wing', 'Medical Journalism & Science Writing', 'Translating complex breakthroughs for the public press', 'MEDIA', '✍️', 'network', '#bae6fd', 'J', 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Critical Role of Physician Science Journalists', pictureUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80', content: 'During health crises and medical misinformation panics, clear physician communicators (writing for Nature, The New York Times, or The Hindu) debunk pseudo-science and shape public policy.', takeaway: 'Lucid science communication saves lives as surely as emergency medicine.', sources: [{ name: 'Association of Health Care Journalists', url: 'https://healthjournalism.org' }],
      }),
    ],
  },

  // 11. PHOTOGRAPHY
  {
    id: 'photography',
    title: 'Photography',
    badge: 'PHOTOGRAPHY',
    tagline: 'Light, depth of field & visual framing · 10 slabs',
    icon: '📷',
    badgeColor: '#d97706',
    slabs: [
      createSlab('slab-photo-optics', 'photography', 'Exposure Triangle & Lens Craft', 'Aperture bokeh, shutter freeze & clinical eye calibration', 'OPTICS', '📷', 'arches', '#d97706', 'P', 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Physics of Depth of Field and Circle of Confusion', pictureUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=600&q=80', content: 'Balancing Aperture (depth of field), Shutter Speed (motion blur), and ISO (sensor gain) governs optical exposure. A fast f/1.4 prime lens isolates subject from distracting backgrounds by softening background clutter into creamy bokeh.', takeaway: 'Aperture commands attention; shutter speed freezes or celebrates motion.', sources: [{ name: 'Cambridge in Colour Photography Tutorials', url: 'https://cambridgeincolour.com' }],
      }),
      createSlab('slab-photo-story', 'photography', 'Chiaroscuro & Street Narrative', 'Golden-hour lighting, color temperature & 12-frame archives', 'VISUAL STORY', '🎞️', 'ribbons', '#b45309', 'F', 'https://images.unsplash.com/photo-1473186578172-c141e6798cf4?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Cartier-Bresson: The Decisive Moment', pictureUrl: 'https://images.unsplash.com/photo-1473186578172-c141e6798cf4?auto=format&fit=crop&w=600&q=80', content: 'Henri Cartier-Bresson defined street photography as capturing the fleeting instant where visual geometry and human emotion intersect. Anticipating motion before it occurs is identical to clinical anticipation.', takeaway: 'Patience and framed readiness capture what wandering cannot.', sources: [{ name: 'Henri Cartier-Bresson Foundation', url: 'https://henricartierbresson.org' }],
      }),
      createSlab('slab-photo-macro', 'photography', 'Macro Optics & The Miniature', '1:1 magnification and histological microscopy', 'MACRO', '🔍', 'arches', '#92400e', 'M', 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Focus Stacking & Depth of Field at 1:1 Magnification', pictureUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=600&q=80', content: 'At high magnification, optical depth of field narrows to fractions of a millimeter. Combining 20 focus-bracketed slices into one crisp composite reveals hidden cellular details in insect anatomy and histological specimens.', takeaway: 'Focus stacking stitches tiny slices of clarity into vast depth.', sources: [{ name: 'Nikon MicroscopyU Guide', url: 'https://microscopyu.com' }],
      }),
      createSlab('slab-photo-architecture', 'photography', 'Architectural Geometry & Lines', 'Tilt-shift optics, keystoning and vanishing points', 'GEOMETRY', '📐', 'arches', '#78350f', 'A', 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Eliminating Parallax Keystoning with Shift Lenses', pictureUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80', content: 'Pointing a standard wide lens upward creates keystoning (converging vertical lines). Tilt-shift lenses shift the optical axis parallel to the sensor plane, preserving true vertical architectural alignment.', takeaway: 'Keep vertical lines strictly parallel to evoke architectural serenity.', sources: [{ name: 'Architectural Photography Almanac', url: 'https://apalmanac.com' }],
      }),
      createSlab('slab-photo-bw', 'photography', 'Monochrome & The Zone System', 'Ansel Adams: Tonal contrast from pure black to crisp white', 'MONOCHROME', '⬛', 'arches', '#451a03', 'Z', 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The 10 Tonal Zones of Ansel Adams', pictureUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80', content: 'Ansel Adams divided exposure into 10 discrete luminance zones (from Zone 0 maximum black to Zone IX pure paper white). Pre-visualizing where middle grey (Zone V) lands produces balanced black-and-white tonal richness.', takeaway: 'Stripping color forces the brain to evaluate form, light, and texture.', sources: [{ name: 'The Camera & The Negative (Ansel Adams)', url: 'https://anseladams.com' }],
      }),
      createSlab('slab-photo-astro', 'photography', 'Astrophotography & Night Skys', 'Long exposures, equatorial trackers & Milky Way arcs', 'ASTRO', '🌌', 'arches', '#d97706', 'S', 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The 500 Rule and Star Trailing Prevention', pictureUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=600&q=80', content: 'Due to Earth’s rotation, star exposures longer than 500 divided by focal length smear stars into trails. Motorized equatorial star trackers follow the sky, allowing 3-minute exposures at low ISO for breathtaking galactic core clarity.', takeaway: 'Tracking Earth’s rotation unveils the silent galactic river overhead.', sources: [{ name: 'Sky & Telescope Photography Guide', url: 'https://skyandtelescope.org' }],
      }),
      createSlab('slab-photo-portrait', 'photography', 'Rembrandt Portrait Lighting', 'The triangular cheek highlight and soft shadow modeling', 'PORTRAIT', '👤', 'arches', '#b45309', 'R', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Mastering the 45-Degree Key Light Ratio', pictureUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80', content: 'Named after Dutch master Rembrandt van Rijn, this lighting style positions the key light 45 degrees to the side and slightly above eye level, casting a signature luminous inverted triangle of light on the shadowed cheek.', takeaway: 'Directional shadow creates depth, dignity, and character in portraiture.', sources: [{ name: 'National Portrait Gallery Lighting Handbook', url: 'https://npg.org.uk' }],
      }),
      createSlab('slab-photo-documentary', 'photography', 'Documentary Photojournalism', 'Visual ethics, candid dignity and long-form photo essays', 'JOURNALISM', '🗞️', 'arches', '#92400e', 'J', 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'W. Eugene Smith’s Country Doctor Photo Essay', pictureUrl: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=600&q=80', content: 'In 1948, W. Eugene Smith shadowed Dr. Ernest Ceriani in rural Colorado for LIFE magazine, capturing clinical exhaustion, intimate bedside care, and rugged surgery, establishing the gold standard of compassionate medical photojournalism.', takeaway: 'Honest photography bears witness to human vulnerability without sensationalism.', sources: [{ name: 'Magnum Photos Archive', url: 'https://magnumphotos.com' }],
      }),
      createSlab('slab-photo-colorgrade', 'photography', 'Cinematic Color Grading', 'LUT curves, complementary split-toning & film stock grain', 'CINEMA', '🎬', 'arches', '#78350f', 'C', 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Teal & Orange: Dual Color Contrast in Modern Cinema', pictureUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80', content: 'Because human skin tones naturally fall along an orange-warm hue line (regardless of race), pushing shadows into cool complementary teal creates instantaneous visual subject separation and cinematic depth.', takeaway: 'Color grading guides the viewer’s eye through psychological warmth.', sources: [{ name: 'American Cinematographer', url: 'https://theasc.com' }],
      }),
      createSlab('slab-photo-mediumformat', 'photography', 'Medium Format & Film Emulsion', 'Sensor size physics, smooth rolloff and 120 film richness', 'ANALOG', '🎞️', 'arches', '#451a03', 'M', 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The "Medium Format Look": Tonal Transitions', pictureUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=600&q=80', content: 'A sensor or film negative 4x larger than standard 35mm captures wider angles of view at equivalent focal lengths, creating a gradual, three-dimensional transition from focus into out-of-focus background.', takeaway: 'Physical sensor area delivers organic dimensionality that software cannot fake.', sources: [{ name: 'Hasselblad Masters Digest', url: 'https://hasselblad.com' }],
      }),
    ],
  },

  // 12. MUSIC
  {
    id: 'music',
    title: 'Music',
    badge: 'MUSIC',
    tagline: 'Rhythm, counterpoint & neurological reset · 10 slabs',
    icon: '🎵',
    badgeColor: '#8b5cf6',
    slabs: [
      createSlab('slab-music-rhythm', 'music', 'Acoustic Theory & Baroque Tempo', '60 BPM string clarity, modal intervals & neural synchrony', 'HARMONY', '🎼', 'ripple', '#8b5cf6', 'M', 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Mozart Effect & Cardiovascular Resonance at 60 BPM', pictureUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80', content: 'Baroque compositions set to 60 beats per minute (Largo or Andante movements by Bach, Vivaldi, and Corelli) mirror the resting heart rate, shifting EEG brainwaves from agitated Beta (15–30 Hz) to calm Alpha focus (8–12 Hz).', takeaway: 'Baroque adagios provide optimal non-intrusive auditory background for dense memorization.', sources: [{ name: 'Journal of the Royal Society of Medicine', url: 'https://rsm.ac.uk' }],
      }),
      createSlab('slab-music-vinyl', 'music', 'Deep-Album Listening Lounge', 'Uninterrupted lossless sessions & ambient instrumentals', 'LISTENING', '🎧', 'ribbons', '#7c3aed', 'V', 'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Lost Art of the Complete Album Journey', pictureUrl: 'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=600&q=80', content: 'Streaming algorithms encourage 30-second skipping, training rapid attentional fragmentation. Committing to a 45-minute continuous record playback (Miles Davis, Pink Floyd, or Brian Eno) exercises prolonged auditory presence.', takeaway: 'Listen to an album from track 1 to end without touching your phone.', sources: [{ name: 'Pitchfork Sunday Reviews', url: 'https://pitchfork.com' }],
      }),
      createSlab('slab-mus-neuro', 'music', 'Neurology of Musical Rhythm', 'Auditory-motor coupling in basal ganglia and cerebellum', 'NEUROLOGY', '🧠', 'ripple', '#6d28d9', 'N', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Rhythmic Auditory Stimulation in Parkinson’s Gait', pictureUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80', content: 'Auditory pulses bypass damaged basal ganglia pathways by driving motor synchronization directly through cerebellar reticulospinal tracts. A strong metronome beat immediately restores fluid walking cadence in Parkinson’s patients.', takeaway: 'Rhythm is an innate biological pacemaker wired directly into the motor cortex.', sources: [{ name: 'Annals of the New York Academy of Sciences', url: 'https://nyas.org' }],
      }),
      createSlab('slab-mus-jazz', 'music', 'Jazz & Modal Improvisation', 'Miles Davis, Kind of Blue and harmonic space', 'JAZZ', '🎷', 'ribbons', '#5b21b6', 'J', 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Modal Jazz: Stripping Chord Density for Melodic Freedom', pictureUrl: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=600&q=80', content: 'In 1959, Miles Davis abandoned dizzying bebop chord changes in "Kind of Blue," building improvisations around simple modal scales (Dorian, Mixolydian). Playing fewer notes with exquisite tone creates profound emotional weight.', takeaway: 'Don’t play what’s there; play what’s not there.', sources: [{ name: 'Blue Note Records Historic Archives', url: 'https://bluenote.com' }],
      }),
      createSlab('slab-mus-ragas', 'music', 'Indian Classical Ragas & Circadian Modes', 'Time-of-day melodic scales matching natural biorhythms', 'RAGAS', '🪕', 'ripple', '#4c1d95', 'R', 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Samay Raga System: Dawn (Bhairav) to Midnight (Darbari)', pictureUrl: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=600&q=80', content: 'Indian classical music assigns specific microtonal scales (Ragas) to strict 3-hour day/night cycles (Prahars). Morning ragas use energizing shuddha notes; midnight ragas utilize deep, resonant komal gandhar to settle autonomic tonus.', takeaway: 'Aligning melodic frequencies with circadian hours deepens biological relaxation.', sources: [{ name: 'Sangeet Natak Akademi Archives', url: 'https://sangeetnatak.gov.in' }],
      }),
      createSlab('slab-mus-harmonics', 'music', 'Physics of Harmonics & Overtones', 'Pythagorean monochord, overtone series and timbre', 'ACOUSTICS', '🎻', 'ripple', '#7e22ce', 'H', 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Why Cello Strings Vibrate in Integer Subdivisions', pictureUrl: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=600&q=80', content: 'When a cello string is bowed, it does not merely vibrate as a whole; it divides simultaneously into halves (octave), thirds (fifth), and fourths. The unique mix of these overtone amplitudes gives instruments their warm acoustic soul.', takeaway: 'Timbre is the mathematical spectrum of invisible micro-vibrations.', sources: [{ name: 'Acoustical Society of America', url: 'https://acoustics.org' }],
      }),
      createSlab('slab-mus-filmscore', 'music', 'Film Scores & The Emotional Leitmotif', 'John Williams, Ennio Morricone and musical memory', 'CINEMA', '🎬', 'ribbons', '#9333ea', 'L', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Wagnerian Leitmotifs in Modern Cinema Scores', pictureUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80', content: 'Associating a specific 4-note melodic phrase with a character or theme primes the amygdala to feel fear, wonder, or grief before any spoken dialogue occurs. Film music acts as the film’s emotional subconscious.', takeaway: 'Melodic anchors trigger immediate somatic memories across decades.', sources: [{ name: 'Film Music Magazine', url: 'https://filmmusicmag.com' }],
      }),
      createSlab('slab-mus-binaural', 'music', 'Binaural Beats & Auditory Entrainment', 'Frequency-following response in the brainstem', 'BRAINWAVES', '🎧', 'ripple', '#c084fc', 'B', 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Superior Olivary Complex & 10 Hz Alpha Entrainment', pictureUrl: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=600&q=80', content: 'Playing 400 Hz in one ear and 410 Hz in the other forces the brainstem’s superior olivary complex to synthesize a phantom 10 Hz rhythm, gently guiding cortical rhythms into calm, alert Alpha states.', takeaway: 'Stereo headphones are mandatory for true binaural frequency synthesis.', sources: [{ name: 'Frontiers in Human Neuroscience', url: 'https://frontiersin.org' }],
      }),
      createSlab('slab-mus-synthesizer', 'music', 'Analog Synthesizers & Sound Waves', 'Bob Moog, voltage-controlled filters and saw waves', 'SYNTH', '🎹', 'ribbons', '#e9d5ff', 'S', 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Subtractive Synthesis: Sculpting Electricity into Warmth', pictureUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=600&q=80', content: 'Analog synthesizers generate raw harmonic-rich sawtooth waves and sculpt them using 24dB/octave ladder filters. The subtle thermal drift in vintage transistor circuits imparts an organic, human warmth.', takeaway: 'Subtle imperfections and thermal variations turn electronic waveforms into living art.', sources: [{ name: 'Bob Moog Foundation Archives', url: 'https://moogfoundation.org' }],
      }),
      createSlab('slab-mus-counterpoint', 'music', 'Bach’s Polyphonic Counterpoint', 'The Well-Tempered Clavier and mathematical symmetry', 'COUNTERPOINT', '🎼', 'ripple', '#8b5cf6', 'B', 'https://images.unsplash.com/photo-1507842229458-57793d5507b5?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Fugues: Independent Melodies Weaving Single Tapestries', pictureUrl: 'https://images.unsplash.com/photo-1507842229458-57793d5507b5?auto=format&fit=crop&w=600&q=80', content: 'In a J.S. Bach four-part fugue, four independent voices sing different melodies simultaneously according to strict contrapuntal rules, resolving into mathematical consonances that stimulate multi-channel neural processing.', takeaway: 'Polyphony exercises simultaneous multi-stream working memory.', sources: [{ name: 'Gödel, Escher, Bach (Douglas Hofstadter)', url: 'https://basicbooks.com' }],
      }),
    ],
  },

  // 13. TRAVEL
  {
    id: 'travel',
    title: 'Travel',
    badge: 'TRAVEL',
    tagline: 'Slow rail routes, alpine passes & cultural immersion · 10 slabs',
    icon: '🧭',
    badgeColor: '#0284c7',
    slabs: [
      createSlab('slab-travel-rails', 'travel', 'Scenic Rail & Coastal Sanctuaries', 'Himalayan toy trains, coastal towns & offline field journals', 'EXPEDITIONS', '🚆', 'arches', '#0284c7', 'T', 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Glacier Express: Swiss Alpine Engineering', pictureUrl: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=600&q=80', content: 'Connecting Zermatt and St. Moritz over 291 bridges and 91 tunnels, slow mountain rail travel restores a contemplative sense of geography. The gentle rhythm of tracks encourages deep retrospective journaling.', takeaway: 'Slow travel values the landscape between destinations as the true journey.', sources: [{ name: 'Swiss Federal Railways Heritage', url: 'https://sbb.ch' }],
      }),
      createSlab('slab-travel-trails', 'travel', 'Micro-Escape & Heritage Atlas', 'Weekend walk blueprints & architectural mapping', 'ATLAS', '🗺️', 'network', '#0369a1', 'E', 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The 48-Hour Micro-Adventure: Rewilding the Weekend', pictureUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80', content: 'Alastair Humphreys coined micro-adventures: taking a commuter train to a local ridge, sleeping under the stars, and swimming in a river before catching the early morning train back to Monday rounds.', takeaway: 'You don’t need two weeks in Bali to completely break urban cognitive fatigue.', sources: [{ name: 'Royal Geographical Society Expedition Journals', url: 'https://rgs.org' }],
      }),
      createSlab('slab-trv-alpine', 'travel', 'Alpine High Passes & Hut Hikes', 'Dolomite via ferratas and high-altitude mountain refuges', 'ALPS', '🏔️', 'arches', '#075985', 'A', 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Alta Via 1: Traversing the Pale Mountains', pictureUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80', content: 'Hiking along the limestone crags of the Italian Dolomites from refuge to refuge disconnects the mind from electronic alerts. Heavy physical exertion paired with simple hot polenta resets metabolic rhythms.', takeaway: 'Physical elevation strips everyday academic anxieties down to bare simplicity.', sources: [{ name: 'Club Alpino Italiano (CAI)', url: 'https://cai.it' }],
      }),
      createSlab('slab-trv-islands', 'travel', 'Archipelago Voyages & Biogeography', 'Galápagos endemism and Aegean island hops', 'ISLANDS', '🏝️', 'arches', '#0c4a6e', 'I', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Island Biogeography: Darwin’s Galápagos Awakening', pictureUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80', content: 'Observing how tortoise carapaces and finch beaks adapted to distinct vegetation across isolated volcanic islands sparked natural selection. Island hopping reminds travelers of evolutionary creativity.', takeaway: 'Geographic isolation produces the most distinctive adaptations.', sources: [{ name: 'Charles Darwin Foundation', url: 'https://darwinfoundation.org' }],
      }),
      createSlab('slab-trv-pilgrim', 'travel', 'Ancient Pilgrim Ways', 'The Camino de Santiago and Kumano Kodo forest trails', 'PILGRIM', '🥾', 'arches', '#0284c7', 'P', 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Solvitur Ambulando: It Is Solved by Walking', pictureUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=600&q=80', content: 'Walking 25 kilometers a day with a 7-kilogram backpack across northern Spain reduces life to four core verbs: walk, eat, rest, reflect. Longitudinal psychological testing records sustained drops in neuroticism.', takeaway: 'Rhythmic daily walking resolves mental knots that sitting only tightens.', sources: [{ name: 'UNESCO World Heritage Pilgrimage Routes', url: 'https://unesco.org' }],
      }),
      createSlab('slab-trv-fjords', 'travel', 'Nordic Fjords & Glacial Cuts', 'Geirangerfjord sheer cliffs and crystal glacial water', 'NORDIC', '🚢', 'arches', '#38bdf8', 'F', 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Geomorphology of U-Shaped Glacial Valleys', pictureUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80', content: 'Carved over two million years by Pleistocene ice sheets, the Norwegian fjords plunge 1,000 meters into sea inlets. Gliding through these sheer rock corridors evokes profound oceanic tranquility.', takeaway: 'Deep geological time contextualizes temporary daily stressors.', sources: [{ name: 'Norwegian Polar Institute', url: 'https://npolar.no' }],
      }),
      createSlab('slab-trv-slowfood', 'travel', 'Slow Food Regions & Terroir', 'Piedmont truffles, Tuscan vineyards and local harvests', 'SLOW FOOD', '🍇', 'arches', '#7dd3fc', 'S', 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Slow Food Manifesto: Resisting Fast-Paced Industrialization', pictureUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80', content: 'Founded by Carlo Petrini in Bra, Italy, the Slow Food movement celebrates biodiversity, heirloom seeds, and unhurried dining. Tasting heritage olive oil pressed within hours of harvest anchors sensory delight.', takeaway: 'Eating slowly in community is a foundational civilizational ritual.', sources: [{ name: 'Slow Food International', url: 'https://slowfood.com' }],
      }),
      createSlab('slab-trv-desert', 'travel', 'Desert Caravans & Star Nights', 'Wadi Rum red dunes and Saharan quietude', 'DESERT', '🏜️', 'arches', '#bae6fd', 'D', 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Acoustic Silence in the Red Sands of Wadi Rum', pictureUrl: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=600&q=80', content: 'Fine desert sand absorbs high-frequency sound waves, creating background acoustic decibel levels below 15 dB. In this stillness, the human ear adjusts to hear its own heartbeat and the whispers of evening wind.', takeaway: 'True silence is an increasingly rare and precious neurological medicine.', sources: [{ name: 'Royal Society for the Conservation of Nature Jordan', url: 'https://rscn.org.jo' }],
      }),
      createSlab('slab-trv-geoparks', 'travel', 'UNESCO Geoparks & Volcanism', 'Icelandic basalt columns, geysers & volcanic calderas', 'VOLCANO', '🌋', 'arches', '#e0f2fe', 'G', 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Mid-Atlantic Ridge: Standing Between Two Tectonic Plates', pictureUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80', content: 'At Thingvellir, Iceland, the North American and Eurasian tectonic plates drift apart by 2 cm per year. Walking inside this rift valley connects visitors directly with Earth’s dynamic thermal engine.', takeaway: 'Stand in awe of the subterranean heat that sustains our planetary crust.', sources: [{ name: 'UNESCO Global Geoparks Network', url: 'https://globalgeoparksnetwork.org' }],
      }),
      createSlab('slab-trv-oasis', 'travel', 'Silk Road Oasis Cities', 'Samarkand, Bukhara and turquoise mosaic domes', 'OASIS', '🕌', 'arches', '#0284c7', 'O', 'https://images.unsplash.com/photo-1544531586-fde5298cdd40?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Registan of Samarkand: Timurid Architectural Splendor', pictureUrl: 'https://images.unsplash.com/photo-1544531586-fde5298cdd40?auto=format&fit=crop&w=600&q=80', content: 'Rising out of the Central Asian steppe, Samarkand’s madrasahs are clad in geometric cobalt and turquoise glazed tiles, serving as astronomical and philosophical centers for Silk Road scholars.', takeaway: 'Beauty built with devotion outlives conquerors and empires.', sources: [{ name: 'Aga Khan Trust for Culture Architecture Archives', url: 'https://akdn.org' }],
      }),
    ],
  },

  // 14. NUTRITION
  {
    id: 'nutrition',
    title: 'Nutrition',
    badge: 'NUTRITION',
    tagline: 'Brain lipids, glycemic stability & hydration · 10 slabs',
    icon: '🥗',
    badgeColor: '#16a34a',
    slabs: [
      createSlab('slab-nutrition-plate', 'nutrition', 'Cognitive Plate & Brain Lipids', 'Omega-3 DHA, polyphenol pairings & zero afternoon crash', 'METABOLIC', '🥑', 'ripple', '#16a34a', 'N', 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'DHA/EPA Fatty Acids and Neuronal Membrane Fluidity', pictureUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80', content: 'DHA comprises 40% of the polyunsaturated fatty acids in the brain. Adequate intake preserves synaptic membrane fluidity, neurotransmitter receptor docking, and hippocampal volume during dense study sprints.', takeaway: 'Pair wild fatty fish or algal DHA with dark leafy greens to fuel cortical membranes.', sources: [{ name: 'American Journal of Clinical Nutrition', url: 'https://academic.oup.com/ajcn' }],
      }),
      createSlab('slab-nutrition-caffeine', 'nutrition', 'Smart Caffeine & Hydration Timing', 'Adenosine washout protocols & electrolyte balance', 'FUELING', '🍵', 'tiles', '#15803d', 'H', 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Delaying Morning Caffeine by 90 Minutes for Zero Crash', pictureUrl: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=600&q=80', content: 'Drinking caffeine immediately upon waking blocks adenosine receptors while cortisol is still rising. Allowing morning adenosine to clear naturally first and having coffee at 90 minutes prevents the 2 PM crash.', takeaway: 'Delay your first cup by 90 minutes post-waking and cut caffeine 8 hours before bed.', sources: [{ name: 'Sleep Medicine Reviews', url: 'https://sciencedirect.com' }],
      }),
      createSlab('slab-nut-microbiome', 'nutrition', 'The Gut-Brain Microbiome Axis', 'Short-chain fatty acids (SCFAs), vagus nerve & serotonin', 'MICROBIOME', '🦠', 'ripple', '#166534', 'M', 'https://images.unsplash.com/photo-1505576399279-565b52d4ac71?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Microbial Butyrate & Blood-Brain Barrier Tight Junctions', pictureUrl: 'https://images.unsplash.com/photo-1505576399279-565b52d4ac71?auto=format&fit=crop&w=600&q=80', content: 'Over 90% of peripheral serotonin and diverse neuroactive SCFAs are produced by colonic bacteria fermenting soluble prebiotic plant fibers. Eating 30 distinct plants weekly optimizes microbial diversity.', takeaway: 'Feed your gut flora diverse plant fibers to stabilize emotional equilibrium.', sources: [{ name: 'Cell Host & Microbe (American Gut Project)', url: 'https://cell.com' }],
      }),
      createSlab('slab-nut-glycemic', 'nutrition', 'Glycemic Index & Energy Curves', 'Avoiding insulin spikes for steady 4-hour cognitive focus', 'GLYCEMIC', '📉', 'tiles', '#14532d', 'G', 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Sequencing Effect: Fiber First, Carbs Last', pictureUrl: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=600&q=80', content: 'Clinical trials show that eating fiber and vegetables before carbohydrates slows gastric emptying and dampens post-meal glucose spikes by 40%, eliminating the postprandial brain fog.', takeaway: 'Eat vegetables and protein first, starchy carbohydrates last.', sources: [{ name: 'Diabetes Care', url: 'https://care.diabetesjournals.org' }],
      }),
      createSlab('slab-nut-protein', 'nutrition', 'Protein Kinetics & Leucine Threshold', 'Muscle protein synthesis and branched-chain amino acids', 'PROTEIN', '🥩', 'ripple', '#15803d', 'P', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Hitting the 2.5g Leucine Trigger per Meal', pictureUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80', content: 'Stimulating mTOR for muscle protein synthesis requires a threshold dose of ~2.5 to 3 grams of the amino acid leucine per bolus (~25-30g complete protein). Distributing protein across 3-4 meals preserves lean mass.', takeaway: 'Anchor each major meal around 25–35 grams of high-quality protein.', sources: [{ name: 'Journal of the International Society of Sports Nutrition', url: 'https://jissn.biomedcentral.com' }],
      }),
      createSlab('slab-nut-polyphenols', 'nutrition', 'Polyphenols & Cellular Autophagy', 'Flavonoids, dark berries, green tea and Nrf2 pathways', 'ANTIOXIDANTS', '🫐', 'ripple', '#16a34a', 'A', 'https://images.unsplash.com/photo-1514733670139-4d87a1941d55?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'EGCG and Anthocyanins in Cerebral Blood Flow', pictureUrl: 'https://images.unsplash.com/photo-1514733670139-4d87a1941d55?auto=format&fit=crop&w=600&q=80', content: 'Blueberry anthocyanins cross the blood-brain barrier and localize in hippocampal learning zones, upregulating brain-derived neurotrophic factor (BDNF) and promoting nitric oxide vasodilation.', takeaway: 'Add a handful of wild blueberries or green tea to your morning routine.', sources: [{ name: 'Free Radical Biology and Medicine', url: 'https://sciencedirect.com' }],
      }),
      createSlab('slab-nut-electrolytes', 'nutrition', 'Electrolytes & Cellular Hydration', 'Sodium-potassium pump, magnesium malate and water', 'HYDRATION', '💧', 'tiles', '#22c55e', 'E', 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'A 2% Dehydration Causes a 15% Drop in Working Memory', pictureUrl: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=600&q=80', content: 'Drinking plain distilled water without electrolytes can dilute blood sodium and pass quickly through kidneys. Adding a pinch of mineral salt and magnesium malate preserves cellular osmotic balance.', takeaway: 'Hydrate with water containing trace electrolytes for real cognitive stamina.', sources: [{ name: 'European Journal of Nutrition', url: 'https://springer.com' }],
      }),
      createSlab('slab-nut-chrononutrition', 'nutrition', 'Chrono-Nutrition & Meal Windows', 'Pancreatic beta cell clocks and evening glucose tolerance', 'TIMING', '⏰', 'tiles', '#4ade80', 'C', 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Why Late-Night Carbs Induce Prolonged Hyperglycemia', pictureUrl: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=600&q=80', content: 'Pancreatic insulin sensitivity declines substantially after sunset due to melatonin secretion. Eating heavy meals within 2 hours of sleep disrupts growth hormone secretion and fragments REM cycles.', takeaway: 'Finish dinner at least 3 hours before sleep for deep restorative slow-wave rest.', sources: [{ name: 'Cell Metabolism', url: 'https://cell.com/cell-metabolism' }],
      }),
      createSlab('slab-nut-mediterranean', 'nutrition', 'Mediterranean Diet Blueprint', 'Extra virgin olive oil, nuts, legumes and longevity', 'MEDITERRANEAN', '🫒', 'ripple', '#86efac', 'M', 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Landmark PREDIMED Trial (7,447 Participants)', pictureUrl: 'https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?auto=format&fit=crop&w=600&q=80', content: 'PREDIMED conclusively proved that a Mediterranean diet supplemented with extra virgin olive oil (rich in oleocanthal) or mixed tree nuts cut primary cardiovascular events by 30%.', takeaway: 'Use cold-pressed extra virgin olive oil generously as your primary dietary fat.', sources: [{ name: 'New England Journal of Medicine (PREDIMED Study)', url: 'https://nejm.org' }],
      }),
      createSlab('slab-nut-micronutrients', 'nutrition', 'Micronutrient Synergies', 'Vitamin D3 + K2, Zinc + Copper, and Iron + Vitamin C', 'SYNERGY', '🧪', 'tiles', '#16a34a', 'S', 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Why Calcium Must Be Paired with Vitamin K2 (MK-7)', pictureUrl: 'https://images.unsplash.com/photo-1584017911766-d451b3d0e843?auto=format&fit=crop&w=600&q=80', content: 'Vitamin D3 increases intestinal calcium absorption, but Vitamin K2 activates osteocalcin and matrix Gla protein, directing calcium into bone tissue rather than depositing into coronary arterial walls.', takeaway: 'Nutrients work in synergistic pairs; isolated megadoses cause competitive imbalances.', sources: [{ name: 'Integrative Medicine: A Clinician’s Journal', url: 'https://ncbi.nlm.nih.gov' }],
      }),
    ],
  },

  // 15. SPORTS
  {
    id: 'sports',
    title: 'Sports',
    badge: 'SPORTS',
    tagline: 'Zone-2 cardio, racquet reflexes & championship tactics · 10 slabs',
    icon: '🏅',
    badgeColor: '#ea580c',
    slabs: [
      createSlab('slab-sports-tactics', 'sports', 'Badminton, Tennis & Racquet Reflexes', 'Visuomotor anticipation drills & quick match decompression', 'REFLEXES', '🏸', 'velocity', '#ea580c', 'S', 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Visuomotor Saccades and Split-Step Timing in Tennis', pictureUrl: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=600&q=80', content: 'In high-velocity racquet sports, the ball travels too fast for conscious correction. The split-step (a tiny hop right as the opponent strikes) pre-tenses the Achilles tendon stretch-shortening cycle for explosive lateral pushes.', takeaway: 'Hop lightly onto the balls of your feet right as the opponent initiates their swing.', sources: [{ name: 'British Journal of Sports Medicine', url: 'https://bjsm.bmj.com' }],
      }),
      createSlab('slab-sports-zone2', 'sports', 'Zone-2 Aerobic Base & Vo2 Peak', 'Mitochondrial endurance protocols & pacing charts', 'ENDURANCE', '🏃', 'velocity', '#c2410c', 'Z', 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Mitochondrial Density at Blood Lactate Under 2.0 mmol/L', pictureUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=600&q=80', content: 'Training in Zone 2 (a conversational pace where you can speak full sentences without gasping) forces type-1 slow-twitch muscle fibers to maximize fat oxidation and multiply mitochondrial enzymes.', takeaway: 'Spend 80% of your aerobic cardio at conversational Zone 2 intensity.', sources: [{ name: 'San Millán & Brooks (Metabolic Flexibility Study)', url: 'https://cell.com' }],
      }),
      createSlab('slab-spt-football', 'sports', 'Football (Soccer) Tactical Systems', 'Guardiola’s positional play and pressing triggers', 'TACTICS', '⚽', 'velocity', '#9a3412', 'F', 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Juego de Posición: Creating Numerical Overloads', pictureUrl: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=600&q=80', content: 'Positional play divides the pitch into 20 geometric zones, ensuring no more than two players occupy the same vertical line and no more than three in a horizontal band, maintaining passing triangles.', takeaway: 'Structured spatial spacing creates spontaneous attacking options.', sources: [{ name: 'The Coaches’ Voice Tactical Analysis', url: 'https://coachesvoice.com' }],
      }),
      createSlab('slab-spt-swimming', 'sports', 'Swimming Hydrodynamics', 'Stroke efficiency, body position and reducing drag', 'AQUATICS', '🏊', 'velocity', '#ea580c', 'W', 'https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Bow Wave and Hip Rotation in Freestyle Propulsion', pictureUrl: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=600&q=80', content: 'Water is 800 times denser than air; swimming faster is 80% about reducing frontal drag rather than pushing harder. Pressing the chest downward brings the hips to the surface, streamlining drag.', takeaway: 'Swim downhill: pressing the sternum down elevates the legs effortlessly.', sources: [{ name: 'Journal of Sports Sciences', url: 'https://tandfonline.com' }],
      }),
      createSlab('slab-spt-running', 'sports', 'Distance Running Cadence & Form', '180 SPM cadence, midfoot striking and tendon elasticity', 'RUNNING', '👟', 'velocity', '#f97316', 'R', 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Preventing Patellofemoral Pain via 180 Steps/Minute', pictureUrl: 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=600&q=80', content: 'Overstriding (landing ahead of the center of mass with heel strikes) sends impact shock through the tibia into the patella. Increasing cadence to ~175–180 steps per minute lands the foot under the hips, recycling energy.', takeaway: 'Quick, short steps reduce joint impact forces by up to 30%.', sources: [{ name: 'Journal of Orthopaedic & Sports Physical Therapy (JOSPT)', url: 'https://jospt.org' }],
      }),
      createSlab('slab-spt-martialarts', 'sports', 'Martial Arts: Kinesiology & Balance', 'Judo leverage, center of gravity and somatic calm', 'MARTIAL ARTS', '🥋', 'velocity', '#fb923c', 'M', 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Kuzushi: Off-Balancing Opponents with Minimal Effort', pictureUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80', content: 'Judo founder Jigoro Kano based throws on Kuzushi (breaking the opponent’s balance before initiating the throw). Lowering one’s own center of mass creates unbeatable biomechanical leverage.', takeaway: 'Yield to incoming force to redirect it cleanly without brute confrontation.', sources: [{ name: 'Kodokan Judo Institute Official Archives', url: 'https://kodokanjudoinstitute.org' }],
      }),
      createSlab('slab-spt-basketball', 'sports', 'Basketball Court Geometry', 'Spacing, pick-and-roll mechanics and arc angles', 'HOOPS', '🏀', 'velocity', '#c2410c', 'B', 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The 45-Degree Shooting Arc: Maximizing Hoop Aperture', pictureUrl: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=600&q=80', content: 'A basketball entering the rim at a flat 35-degree angle has an effective target diameter of only 13 inches, while an arc of 45–50 degrees exposes the full 18-inch rim width to the ball.', takeaway: 'High entry arc geometrically multiplies your margin for error.', sources: [{ name: 'Journal of Quantitative Analysis in Sports', url: 'https://degruyter.com' }],
      }),
      createSlab('slab-spt-cycling', 'sports', 'Cycling Wattage & Aerodynamics', 'FTP testing, CdA drag area and pacing strategies', 'CYCLING', '🚴', 'velocity', '#ea580c', 'C', 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Overcoming Aerodynamic Resistance (Air Drag > 80%)', pictureUrl: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=600&q=80', content: 'Above 30 km/h, over 80% of cycling power is spent overcoming aerodynamic drag (CdA). Tucking the elbows and lowering the torso saves far more watts than spending thousands on carbon wheels.', takeaway: 'Rider position accounts for 75% of total aerodynamic resistance.', sources: [{ name: 'International Journal of Sports Physiology and Performance', url: 'https://journals.humankinetics.com' }],
      }),
      createSlab('slab-spt-climbing', 'sports', 'Rock Climbing & Route Reading', 'Grip crimps, drop-knees and somatic problem-solving', 'CLIMBING', '🧗', 'velocity', '#9a3412', 'K', 'https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Route Reading: Pre-Visualizing Beta from the Ground', pictureUrl: 'https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=600&q=80', content: 'Elite boulderers mentally climb the route beforehand, rehearsing heel-hooks and hand sequences. Keeping arms straight like ropes rather than bent saves forearm forearm flexor energy.', takeaway: 'Straight arms transfer weight to the skeleton, preserving forearm endurance.', sources: [{ name: 'International Rock Climbing Research Association (IRCRA)', url: 'https://ircra.rocks' }],
      }),
      createSlab('slab-spt-weightlifting', 'sports', 'Olympic Weightlifting Mechanics', 'The Snatch: Triple extension, bar path and bar trajectory', 'LIFTING', '🏋️', 'velocity', '#7c2d12', 'W', 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Triple Extension: Simultaneous Ankle, Knee and Hip Drive', pictureUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80', content: 'The Olympic snatch generates the highest human peak power output (over 5,000 watts). Rapid violent extension of ankles, knees, and hips launches the barbell vertically in an S-curve path close to the shins.', takeaway: 'Power originates from the hips; arms merely guide the bar path.', sources: [{ name: 'National Strength and Conditioning Association (NSCA)', url: 'https://nsca.com' }],
      }),
    ],
  },

  // 16. EXERCISES
  {
    id: 'exercises',
    title: 'Exercises',
    badge: 'EXERCISES',
    tagline: 'Desk mobility, cervical relief & functional strength · 10 slabs',
    icon: '🏋️',
    badgeColor: '#dc2626',
    slabs: [
      createSlab('slab-exercise-cspine', 'exercises', 'C-Spine & Thoracic Mobility Flow', 'Undo textbook hunching in 5 minutes with scapular resets', 'MOBILITY', '🤸', 'ripple', '#dc2626', 'X', 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Upper Crossed Syndrome Reversal Protocol', pictureUrl: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=600&q=80', content: 'Forward head tilt from prolonged tablet and textbook reading increases effective head weight on the cervical spine from 5 kg to 27 kg. Chin tucks and foam-roller thoracic extensions eliminate the dowager hump risk.', takeaway: 'Tuck the chin straight back like making a double chin for 10 seconds every hour.', sources: [{ name: 'Journal of Manual & Manipulative Therapy', url: 'https://tandfonline.com' }],
      }),
      createSlab('slab-exercise-compound', 'exercises', '30-Minute Student Compound Circuit', 'Push, pull, hinge & kettlebell conditioning for busy rosters', 'STRENGTH', '🏋️', 'tiles', '#b91c1c', 'K', 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Time-Efficient Resistance Training (The Big 4)', pictureUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=600&q=80', content: 'When study schedules leave only 30 minutes, isolation curls waste time. A compound circuit of Goblet Squats, Romanian Deadlifts, Overhead Presses, and Inverted Rows provides 90% of strength benefits in 25 minutes.', takeaway: 'Compound multi-joint lifts maximize systemic endocrine adaptation per minute.', sources: [{ name: 'Sports Medicine Journal', url: 'https://springer.com' }],
      }),
      createSlab('slab-exe-posterior', 'exercises', 'Posterior Chain & Deadlift', 'Glutes, hamstrings and spinal erectors for chair survivors', 'POSTERIOR', '⛓️', 'tiles', '#991b1b', 'P', 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Glute Amnesia and the Hip Hinge Solution', pictureUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80', content: 'Sitting disables the gluteus maximus (glute amnesia), forcing the lumbar spine to compensate during daily bending. Mastering the Romanian Deadlift hip hinge restores posterior chain dominance and shields the L4-L5 disc.', takeaway: 'Push the hips backward like closing a car door with your glutes.', sources: [{ name: 'Clinical Biomechanics', url: 'https://sciencedirect.com' }],
      }),
      createSlab('slab-exe-scapula', 'exercises', 'Scapular Stability & Rotator Cuff', 'Serratus anterior punches and face pulls for shoulder armor', 'SHOULDERS', '🛡️', 'ripple', '#7f1d1d', 'S', 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Face Pulls with External Rotation for Subacromial Space', pictureUrl: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=600&q=80', content: 'Weak lower trapezius and serratus anterior muscles allow the humeral head to migrate upward, impinging the supraspinatus tendon. Cable or band face pulls with thumbs rotated back restore subacromial clearance.', takeaway: 'Perform 3 sets of 15 band face pulls daily to counter desk slouch.', sources: [{ name: 'Journal of Shoulder and Elbow Surgery', url: 'https://jshoulderelbow.org' }],
      }),
      createSlab('slab-exe-hipmobility', 'exercises', 'Hip Mobility & 90/90 Stretches', 'Unlocking psoas tightness and deep squat depth', 'HIPS', '🦵', 'ripple', '#dc2626', 'H', 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The 90/90 Hip Flow for Internal and External Rotation', pictureUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80', content: 'Sitting traps the psoas in a chronically shortened state and robs the hip joint of internal rotation. The seated 90/90 drill lubricates the acetabular labrum and restores pelvic neutral alignment.', takeaway: 'Healthy hips relieve lower back compression instantly.', sources: [{ name: 'Physical Therapy in Sport', url: 'https://sciencedirect.com' }],
      }),
      createSlab('slab-exe-calisthenics', 'exercises', 'Calisthenics & Bodyweight Mastery', 'Hollow body holds, pull-up levers and push-up progressions', 'BODYWEIGHT', '🤸', 'tiles', '#ef4444', 'C', 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Hollow Body Position: The Core Bedrock', pictureUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80', content: 'Gymnastic hollow body holds lock the anterior core by flattening the lumbar spine against the ground. This tension transfers straight into strict pull-ups and push-up mechanics with zero lower back sagging.', takeaway: 'Press your lower back flush to the floor; do not let a piece of paper slide under.', sources: [{ name: 'Gymnastics Coaching Biomechanics Archives', url: 'https://gymnasticscoaching.com' }],
      }),
      createSlab('slab-exe-kettlebell', 'exercises', 'Kettlebell Swings & Explosive Hinge', 'Cardiovascular conditioning and posterior power', 'KETTLEBELL', '🔔', 'tiles', '#b91c1c', 'B', 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Hardstyle Kettlebell Swing: Cardio without Joint Wear', pictureUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=600&q=80', content: 'The Russian hardstyle swing uses an explosive hip snap to float the bell to chest height, generating high heart rates and VO2 peaks without knee impact shocks associated with pavement running.', takeaway: 'The swing is a hip snap, not an arm lift or squat.', sources: [{ name: 'Journal of Strength and Conditioning Research', url: 'https://journals.lww.com' }],
      }),
      createSlab('slab-exe-mcgill', 'exercises', 'McGill Big 3 Spinal Core', 'Curl-up, side plank & bird-dog for disc protection', 'SPINE', '🦴', 'ripple', '#991b1b', 'M', 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Stuart McGill: Core Stiffness Outclasses Spinal Flexion', pictureUrl: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80', content: 'Dr. Stuart McGill’s spine lab proved repetitive sit-ups delaminate lumbar disc rings. The McGill Big Three (modified curl-up, side bridge, and bird-dog) creates 360-degree core stiffness with minimal disc load.', takeaway: 'Never do traditional crunches; build isometric trunk stiffness instead.', sources: [{ name: 'Low Back Disorders (Stuart McGill, PhD)', url: 'https://humankinetics.com' }],
      }),
      createSlab('slab-exe-ankle', 'exercises', 'Ankle Dorsiflexion & Knee Tendons', 'Tibialis raises and slant-board squats for bulletproof knees', 'KNEES', '🦶', 'tiles', '#7f1d1d', 'A', 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Knee-Over-Toes Protocol for Patellar Tendonitis', pictureUrl: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=600&q=80', content: 'Strengthening the anterior tibialis and performing controlled slant-board squats promotes blood flow and collagen remodeling in patellar tendons, reversing patellofemoral pain.', takeaway: 'Strengthen the muscles on both sides of the knee joint.', sources: [{ name: 'British Journal of Sports Medicine', url: 'https://bjsm.bmj.com' }],
      }),
      createSlab('slab-exe-myofascial', 'exercises', 'Myofascial Release & Foam Rolling', 'Trigger point therapy and autogenic fascial gliding', 'RECOVERY', '💆', 'ripple', '#dc2626', 'R', 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Mechanisms of Foam Rolling: Neural Inhibition vs Tissue Breakdown', pictureUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=600&q=80', content: 'Foam rolling does not break physical scar tissue; it activates Ruffini and Pacinian mechanoreceptors, sending inhibitory signals to the central nervous system to relax hypertonic muscle bands.', takeaway: 'Roll slowly for 60 seconds per muscle group while breathing calmly.', sources: [{ name: 'International Journal of Sports Physical Therapy', url: 'https://ijspt.org' }],
      }),
    ],
  },

  // 17. LIFESTYLE
  {
    id: 'lifestyle',
    title: 'Lifestyle',
    badge: 'LIFESTYLE',
    tagline: 'Circadian alignment, analog wind-down & calm rooms · 10 slabs',
    icon: '🕯️',
    badgeColor: '#0d9488',
    slabs: [
      createSlab('slab-lifestyle-circadian', 'lifestyle', 'Circadian Wind-Down & Deep REM', '90-minute evening light curve & slow-wave memory consolidation', 'RITUALS', '🌙', 'neural', '#0d9488', 'L', 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Melanopic Lux and The Blue Light Filter Illusion', pictureUrl: 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=600&q=80', content: 'It is not merely the color of light that suppresses pineal melatonin secretion, but total photons hitting intrinsically photosensitive retinal ganglion cells. Dimmable floor lamps below eye level preserve evening drowsiness.', takeaway: 'Dim all ceiling lights 2 hours before bed; switch to low-wattage floor lamps.', sources: [{ name: 'Current Biology', url: 'https://cell.com/current-biology' }],
      }),
      createSlab('slab-lifestyle-minimal', 'lifestyle', 'Calm Room & Analog Reset Habits', 'Tactile tea rituals, frictionless desks & unhurried mornings', 'WELLBEING', '☕', 'editorial', '#0f766e', 'R', 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Visual Clutter and Baseline Cortisol Elevation', pictureUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80', content: 'UCLA’s Center on Everyday Lives of Families demonstrated that piles of unsorted clutter in the visual field trigger chronic cortisol spikes in residents. A clear study surface clears internal mental RAM.', takeaway: 'Clear your desk completely each evening so tomorrow begins with zero visual friction.', sources: [{ name: 'UCLA CELF Center Research', url: 'https://celf.ucla.edu' }],
      }),
      createSlab('slab-life-sunlight', 'lifestyle', 'Morning Sunlight Anchor', 'Dr. Huberman’s outdoor morning photons protocol', 'LIGHT', '☀️', 'neural', '#115e59', 'S', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Viewing 10,000 Lux Outdoor Sunlight Within 60 Minutes of Waking', pictureUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80', content: 'Looking toward outdoor morning sunlight for 10 minutes stimulates retinal ganglion cells, triggering a healthy cortisol awakening response and starting an internal 16-hour countdown timer for evening melatonin release.', takeaway: 'Step outside without sunglasses for 10 minutes every morning.', sources: [{ name: 'Nature Neuroscience', url: 'https://nature.com' }],
      }),
      createSlab('slab-life-tea', 'lifestyle', 'The Art of Tea & Mindful Pouring', 'L-theanine, roasted sencha and tactile pouring rituals', 'TEA', '🍵', 'editorial', '#134e4a', 'T', 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'L-Theanine Synergies: Calm Alertness Without Jitters', pictureUrl: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=600&q=80', content: 'Green tea contains the unique amino acid L-theanine, which crosses the blood-brain barrier to promote Alpha wave synchronization while moderating caffeine spikes. The slow ritual of brewing grounds mindfulness.', takeaway: 'Replace late-day coffee with roasted Japanese hojicha or green sencha.', sources: [{ name: 'Nutritional Neuroscience', url: 'https://tandfonline.com' }],
      }),
      createSlab('slab-life-biophilia', 'lifestyle', 'Biophilic Indoor Habitat Design', 'Sansevieria air filtration and natural wood textures', 'HABITAT', '🌿', 'editorial', '#14b8a6', 'B', 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'E.O. Wilson’s Biophilia Hypothesis in Urban Spaces', pictureUrl: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=600&q=80', content: 'Having living green foliage and natural grain wood in study rooms decreases autonomic sympathetic arousal and increases sustained problem-solving stamina by up to 15%.', takeaway: 'Place two hardy plants (Snake Plant, Pothos) within your immediate visual peripheral field.', sources: [{ name: 'Journal of Environmental Psychology', url: 'https://sciencedirect.com' }],
      }),
      createSlab('slab-life-screencurfew', 'lifestyle', 'Digital Sunset & Screen Curfew', 'Setting firm hardware boundaries 60 minutes before bed', 'DIGITAL', '📵', 'neural', '#2dd4bf', 'D', 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Social Dopamine Hook and Sleep Latency', pictureUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80', content: 'Phones delay sleep not just through light, but through anticipatory dopamine: waiting for replies and notifications. Charging your phone outside the bedroom restores sleep onset within 3 days.', takeaway: 'Charge your phone in the kitchen overnight; buy a standalone analog alarm clock.', sources: [{ name: 'JAMA Pediatrics', url: 'https://jamanetwork.com' }],
      }),
      createSlab('slab-life-thermal', 'lifestyle', 'Thermal Contrast: Sauna & Cold', 'Heat shock proteins, noradrenaline and lymphatic drainage', 'THERMAL', '❄️', 'neural', '#0d9488', 'C', 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Finnish Sauna Studies: 20 Minutes at 80°C Cuts Cardiac Risk', pictureUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=600&q=80', content: 'Sauna bathing mimics moderate aerobic exercise, elevating heart rate to 120 bpm and upregulating heat shock proteins (Hsp70) that repair cellular proteostasis. Cold contrast triggers a 250% surge in circulating noradrenaline.', takeaway: 'Heat expands and flushes; cold sharpens and anti-inflames.', sources: [{ name: 'JAMA Internal Medicine (Kuopio Ischaemic Heart Disease Study)', url: 'https://jamanetwork.com' }],
      }),
      createSlab('slab-life-walks', 'lifestyle', 'Daily Micro-Walking Routine', 'The ancient practice of the digestive post-meal stroll', 'WALKING', '🚶', 'editorial', '#0f766e', 'W', 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'A 10-Minute Post-Meal Walk Clears Blood Glucose', pictureUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=600&q=80', content: 'Light contraction of large leg muscles stimulates GLUT4 glucose transporter translocation independent of insulin, cutting postprandial glucose excursions by 22% compared to remaining seated.', takeaway: 'Walk for 10 minutes immediately after lunch and dinner.', sources: [{ name: 'Sports Medicine Review', url: 'https://springer.com' }],
      }),
      createSlab('slab-life-sundayreset', 'lifestyle', 'The Sunday Reset Routine', 'Weekly meal prepping, laundry batching and calendar audit', 'ROUTINE', '🗓️', 'editorial', '#115e59', 'R', 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Decision Fatigue Reduction via Systematic Weekly Batching', pictureUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=600&q=80', content: 'Humans make roughly 35,000 decisions daily. By pre-scheduling wardrobe outfits, batching meals, and mapping hospital shift rosters on Sunday afternoon, weekdays run with near-zero decision drag.', takeaway: 'Automate trivial decisions so your willpower remains full for clinical dilemmas.', sources: [{ name: 'Psychological Science', url: 'https://journals.sagepub.com' }],
      }),
      createSlab('slab-life-frictionless', 'lifestyle', 'Frictionless Desk Setup', 'Single-cable connectivity and clean field of view', 'DESK', '🖥️', 'editorial', '#134e4a', 'F', 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Activation Energy: The 20-Second Rule', pictureUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80', content: 'Shawn Achor’s behavioral studies show that reducing the activation energy required to start a positive habit by just 20 seconds (e.g. keeping your study notebook open with pen unclipped) triples adherence.', takeaway: 'Keep the barrier to starting deep work at absolute zero.', sources: [{ name: 'The Happiness Advantage (Shawn Achor)', url: 'https://crownpublishing.com' }],
      }),
    ],
  },

  // 18. SPACE
  {
    id: 'space',
    title: 'Space',
    badge: 'SPACE',
    tagline: 'JWST deep fields, orbital mechanics & exoplanet skies · 10 slabs',
    icon: '🪐',
    badgeColor: '#3b82f6',
    slabs: [
      createSlab('slab-space-jwst', 'space', 'Webb Infrared Deep-Field Atlas', 'Carina nebulae, high-redshift galaxies & cosmic spectroscopy', 'ASTROPHYSICS', '🔭', 'neural', '#3b82f6', 'W', 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Seeing the First Stars Born 13.5 Billion Years Ago', pictureUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=600&q=80', content: 'JWST’s beryllium gold-plated mirrors observe in mid-infrared wavelengths, piercing through cosmic dust clouds to reveal early universe galaxies born just 300 million years after the Big Bang.', takeaway: 'Cosmic deep space photography reminds us of our minuscule, miraculous place in time.', sources: [{ name: 'Space Telescope Science Institute (STScI)', url: 'https://webbtelescope.org' }],
      }),
      createSlab('slab-space-orbital', 'space', 'Orbital Mechanics & Exoplanet Worlds', 'Lagrange points, Europa oceans & ISRO deep-space missions', 'COSMOS', '🚀', 'arches', '#2563eb', 'O', 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Sun-Earth L2 Lagrange Gravitational Sweet Spot', pictureUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80', content: 'Positioned 1.5 million kilometers behind Earth, the second Lagrange point (L2) balances solar and terrestrial gravitational pull, allowing spacecraft to orbit a stable point with minimal station-keeping thrusters.', takeaway: 'Stability is achieved by finding the equilibrium between competing gravitational pulls.', sources: [{ name: 'NASA Jet Propulsion Laboratory (JPL)', url: 'https://jpl.nasa.gov' }],
      }),
      createSlab('slab-spc-lifecycle', 'space', 'Star Life Cycles & Supernovae', 'From hydrogen protostars to neutron stars and black holes', 'STARS', '🌟', 'neural', '#1d4ed8', 'S', 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'The Chandrasekhar Limit (1.44 Solar Masses)', pictureUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80', content: 'Indian-American astrophysicist Subrahmanyan Chandrasekhar proved that white dwarf stars with mass above 1.44 Suns can no longer support electron degeneracy pressure, collapsing catastrophically into neutron stars or black holes.', takeaway: 'We are made of stardust; every iron atom in your hemoglobin was forged in a supernova.', sources: [{ name: 'The Astrophysical Journal', url: 'https://iopscience.iop.org' }],
      }),
      createSlab('slab-spc-exoplanets', 'space', 'Exoplanet Goldilocks Zones', 'Transits, radial velocity & habitable water worlds', 'EXOPLANETS', '🪐', 'neural', '#1e40af', 'E', 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Atmospheric Water Vapor Detection in TRAPPIST-1 System', pictureUrl: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=600&q=80', content: 'Astronomers using transit transmission spectroscopy have analyzed planetary atmospheres 40 light-years away, looking for biosignature gases (water vapor, methane, ozone) in the habitable zone where liquid water can exist.', takeaway: 'Earth is one temperate pearl among billions of stellar worlds.', sources: [{ name: 'NASA Exoplanet Exploration Archive', url: 'https://exoplanets.nasa.gov' }],
      }),
      createSlab('slab-spc-mars', 'space', 'Mars Geology & Ancient Water', 'Perseverance rover, Jezero Crater and fossil search', 'MARS', '🔴', 'arches', '#1e3a8a', 'M', 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Sedimentary River Deltas in Jezero Crater', pictureUrl: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=600&q=80', content: 'Perseverance core drills confirmed layered mudstones and clays formed billions of years ago when Mars harbored active rivers and lakes, collecting samples for return to Earth in the 2030s.', takeaway: 'Planetary climates evolve dramatically across cosmic geological epochs.', sources: [{ name: 'NASA Mars Exploration Program', url: 'https://mars.nasa.gov' }],
      }),
      createSlab('slab-spc-outermoons', 'space', 'Ocean Moons: Europa & Enceladus', 'Cryovolcanoes, tidal heating and subterranean oceans', 'MOONS', '🌊', 'arches', '#2563eb', 'U', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Enceladus Hydrothermal Vents and Methanogenesis', pictureUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80', content: 'Cassini flew through water plumes shooting from the South Pole of Saturn’s moon Enceladus, finding molecular hydrogen, salts, and organic compounds fueled by hydrothermal vents on its deep ocean floor.', takeaway: 'Life in the solar system may thrive in sunless subterranean alien oceans.', sources: [{ name: 'NASA Cassini Mission Legacy', url: 'https://solarsystem.nasa.gov' }],
      }),
      createSlab('slab-spc-cmb', 'space', 'Cosmic Microwave Background (CMB)', 'The afterglow of the Big Bang frozen at 2.7 Kelvin', 'COSMOLOGY', '📻', 'neural', '#3b82f6', 'C', 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Planck Satellite Temperature Fluctuations (1 part in 100,000)', pictureUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80', content: 'The CMB is relic thermal radiation released 380,000 years after the Big Bang when electrons first combined with protons. Microscopic quantum fluctuations in this ancient snapshot seeded every modern galaxy cluster.', takeaway: 'Everything that exists originated from microscopic quantum ripples in space.', sources: [{ name: 'European Space Agency (ESA) Planck Science', url: 'https://cosmos.esa.int' }],
      }),
      createSlab('slab-spc-gravwaves', 'space', 'Gravitational Waves & LIGO', 'Ripples in spacetime from merging black holes', 'RELATIVITY', '〰️', 'neural', '#60a5fa', 'G', 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Measuring Distortion Less than 1/10,000th a Proton’s Width', pictureUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=600&q=80', content: 'Einstein predicted in 1916 that accelerating massive objects warp spacetime. A century later, LIGO’s 4-kilometer laser interferometers detected the gravitational chirp of two black holes colliding a billion light-years away.', takeaway: 'Extreme human engineering can measure distortions smaller than an atomic nucleus.', sources: [{ name: 'LIGO Caltech Collaboration', url: 'https://ligo.caltech.edu' }],
      }),
      createSlab('slab-spc-interstellar', 'space', 'Interstellar Flight & Solar Sails', 'Laser propulsion, Breakthrough Starshot and light pressure', 'INTERSTELLAR', '⛵', 'arches', '#93c5fd', 'I', 'https://images.unsplash.com/photo-1517976487502-5f653457579d?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Propelling Micro-Probes to 20% Light Speed via 100 GW Lasers', pictureUrl: 'https://images.unsplash.com/photo-1517976487502-5f653457579d?auto=format&fit=crop&w=600&q=80', content: 'Chemical rockets cannot reach neighboring stars within a human lifetime. Solar sails pushed by high-power Earth-based laser arrays could accelerate microchip probes to 60,000 km/s, reaching Alpha Centauri in 20 years.', takeaway: 'Photon momentum can carry human sensors across interstellar voids.', sources: [{ name: 'Breakthrough Initiatives Starshot', url: 'https://breakthroughinitiatives.org' }],
      }),
      createSlab('slab-spc-fermi', 'space', 'The Fermi Paradox & The Great Filter', '"Where is everybody?" and the Drake Equation', 'PHILOSOPHY', '👽', 'neural', '#bfdbfe', 'F', 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=600&q=80', {
        month: 'March 2026', headline: 'Robin Hanson’s Great Filter Hypothesis', pictureUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=600&q=80', content: 'Given the billions of older stars in our galaxy, intelligent technological civilizations should have colonized the Milky Way millions of years ago. Either life is astronomically rare, or technological civilizations face self-destruction filters.', takeaway: 'Cherish and protect the fragility of human civilization on Earth.', sources: [{ name: 'Oxford Future of Humanity Institute', url: 'https://fhi.ox.ac.uk' }],
      }),
    ],
  },
];
