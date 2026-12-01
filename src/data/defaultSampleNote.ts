import { Notebook } from '../types';

export const DEFAULT_SAMPLE_NOTEBOOK_ID = 'sample-nb-antimicrobial-stewardship';

export function createDefaultSampleNotebook(customId?: string): Notebook {
  const today = new Date().toISOString().split('T')[0];
  const nowIso = new Date().toISOString();
  const id = customId || DEFAULT_SAMPLE_NOTEBOOK_ID;

  return {
    id,
    title: 'Antimicrobial Stewardship & Clinical Pharmacology Guide',
    subject: 'Pharmacology',
    coverTheme: 'botany',
    coverTitle: 'ANTIMICROBIAL STEWARDSHIP',
    coverSubtitle: 'Clinical Pharmacology & Dosing Guide',
    coverColor: '#A47C43',
    paperType: 'ruled-thin',
    paperColor: 'sepia',
    activePageIndex: 0,
    createdAt: today,
    updatedAt: nowIso,
    pages: [
      {
        id: `${id}-page-1`,
        title: 'Page 1: Main Pharmacology Overview',
        contentHtml: `
            <h1>Antimicrobial Stewardship & Clinical Pharmacology Guide</h1>
            <h3>Comprehensive Dosing, Mechanisms, and Ward Protocol Reference</h3>
            <img src="https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80" alt="Pharmacology & Pills" style="width:100%; max-height:220px; object-fit:cover; border-radius:12px; margin:10px 0;" />
            <blockquote>"Antibiotics are not mere commodities; they are shared ecological resources whose efficacy diminishes with every superfluous prescription." — Infectious Disease Ward Protocol</blockquote>
            <p><strong>Beta-Lactams</strong> inhibit bacterial cell wall synthesis by binding to penicillin-binding proteins (PBPs). E.g., <em>Penicillin G</em>. Notice surface area calculation factor <em>A</em> = 4πr<sup>2</sup> (Superscript x²) and intracellular potassium concentration [K<sup>+</sup>]<sub>in</sub> <u>140 mmol/L</u> (Subscript x₂ &amp; Underline).</p>
            <div class="callout pearl"><strong>Clinical Pearl:</strong> Always check renal creatinine clearance (CrCl) prior to prescribing renally eliminated agents such as aminoglycosides or vancomycin.</div>
            <div class="callout caution"><strong>Caution (ADR Warning):</strong> Fluoroquinolones carry an FDA black box warning for tendinitis and tendon rupture, especially when co-administered with systemic corticosteroids.</div>
            <div class="callout mnemonic"><strong>Mnemonic:</strong> <em>"MEDS"</em> for Broad-Spectrum Coverage: <u>M</u>eropenem, <u>E</u>rtapenem, <u>D</u>oripenem, <u>S</u>ulbactam-ampicillin.</div>
            <span class="badge high-yield" style="background:#A47C43; color:white; padding:2px 8px; border-radius:6px; font-size:10px; font-weight:bold;">HIGH-YIELD EXAM TOPIC</span>
            <details class="an-details" style="margin:8px 0; border:1px solid #352317; border-radius:8px; padding:8px;"><summary style="cursor:pointer; font-weight:bold; color:#A47C43;"><b>Expandable Pharmacokinetics (PK/PD) Profile</b></summary><p style="margin-top:6px; font-size:12px;">Time above MIC (%T&gt;MIC) is the primary pharmacodynamic driver for beta-lactam bacterial eradication, whereas peak-to-MIC ratio drives aminoglycoside efficacy.</p></details>
            <div style="border:1px dashed #A47C43; padding:12px; border-radius:12px; margin:8px 0;"><div style="font-weight:bold; color:#A47C43;">Flashcard Q: What is the primary mechanism of vancomycin resistance in VRE?</div><details><summary style="cursor:pointer; font-size:12px; color:#888;">Click to reveal answer</summary><p style="margin-top:6px; font-size:12px;">Substitution of D-alanyl-D-alanine with D-alanyl-D-lactate in cell wall peptidoglycan precursors, reducing drug binding affinity by 1,000-fold.</p></details></div>
            <div style="padding:10px; border-radius:10px; background:rgba(164,124,67,0.1); margin:8px 0;"><b>Cloze Practice:</b> The Cockcroft-Gault equation estimates creatinine clearance using age, weight, gender, and <span class="cloze" style="background:#332; padding:2px 6px; border-radius:4px; color:#A47C43; cursor:pointer;" title="Click to reveal">serum creatinine</span>.</div>
            <div style="font-family:monospace; background:#120c08; padding:10px; border-radius:8px; color:#d4aa6e; font-size:12px; margin:8px 0;">CrCl (mL/min) = [(140 - Age) × Weight (kg)] / [72 × Serum Cr (mg/dL)] {× 0.85 if female}</div>
            <hr style="border-color:#352317; margin:12px 0;"/>
            <p style="font-size:11px; color:#888;">📌 Date &amp; Time Stamp: 2026-12-01 14:30 | 🔗 <a href="#page-2" style="color:#A47C43; font-weight:bold; text-decoration:underline; cursor:pointer;">Jump to Page 2: Surgical Prophylaxis &rarr;</a> | 🎥 Video Timestamp: <span style="font-family:monospace; background:#221; padding:1px 4px; border-radius:4px;">[04:22] Aminoglycoside Peak Trough Kinetics</span></p>
          `,
        inkStrokes: [],
        screenshots: [],
        date: today,
        updatedAt: nowIso,
      },
      {
        id: `${id}-page-2`,
        title: 'Page 2: Surgical Prophylaxis & Renal Adjustment',
        contentHtml: `
            <h1>Page 2: Orthopaedic Surgical Prophylaxis &amp; Renal Dosing</h1>
            <h3>Perioperative Antibiotic Timing and Adjustment Guidelines</h3>
            <img src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80" alt="Clinical Ward & Surgery" style="width:100%; max-height:220px; object-fit:cover; border-radius:12px; margin:10px 0;" />
            <p>Prophylactic cefazolin must be infused within <strong>60 minutes prior to surgical incision</strong> to achieve peak tissue concentration at the bone-cement interface.</p>
            <div class="callout pearl"><strong>Ward Protocol Case Note:</strong> Patient J.M. (Age 68, 72kg, CrCl 42 mL/min). Adjusted cefepime dose from 2g q8h to 2g q12h to prevent neurotoxicity due to reduced renal clearance.</div>
            <hr style="border-color:#352317; margin:12px 0;"/>
            <p><a href="#page-1" style="color:#A47C43; font-weight:bold; text-decoration:underline; cursor:pointer;">&larr; Back to Page 1: Pharmacology Overview</a></p>
            <p><em>Tip: Use the Attachments panel to attach reference PDF guidelines, lecture audio clips, or YouTube surgical walkthroughs. Use the Canvas drawing tool above the editor to sketch bone fixation or drug infusion curves!</em></p>
          `,
        inkStrokes: [],
        screenshots: [],
        date: today,
        updatedAt: nowIso,
      },
    ],
  };
}
