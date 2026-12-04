'use client';
/* Proofs v3: a review-only sample of grade 9's screens (/topics/proofs-9?demo=1). Not course content — it shows that
   the engine already does what grade 9 needs: the direction tag under the צ״ל, a proof cut into stages that fold,
   "מספיק או לא?" with a counter-example drawing, a calculation question (Calc.jsx), and the two-column shape card.
   Wording: docs/proofs/ministry-theorems.md
   (I1–I9). Every claim here is true on its drawing (data in content/g9/demo.js, checked by content/content.test.mjs). */
import React, { useEffect, useState } from 'react';
import ProofBoard from './ProofBoard.jsx';
import Pick from './Pick.jsx';
import { TheoremCard } from './TheoremSheet.jsx';
import { LessonBar } from './Lesson.jsx';
import { R as BASE } from './content/index.js';
import { DEMO_CARDS, DEMO_PROOF, DEMO_ENOUGH, DEMO_CHAPTER, DEMO_CALC } from './content/g9/demo.js';
import Calc from './Calc.jsx';
import { IcNext } from './ui.jsx';

const R = { ...BASE, ...Object.fromEntries(DEMO_CARDS.map((c) => [c.id, c])) };
const CH = DEMO_CHAPTER;

export default function Demo9() {
  const [step, setStep] = useState(0);
  // the review strip stays on the demo (the way back to the other versions)
  useEffect(() => { const html = document.documentElement; html.classList.add('pv3-focus', 'pv3-demo'); return () => html.classList.remove('pv3-focus', 'pv3-demo'); }, []);
  const top = () => { try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch { /* old */ } };
  return (
    <div className="pv3 pv3-in is-demo">
      <LessonBar title="איך מוכיחים שמרובע הוא מקבילית" sub="כיתה ט׳ · דוגמה לבדיקת המנוע" onBack={() => { window.location.href = '/topics/proofs-9'; }} onTools={() => setStep(3)} step={-1} />
      <p className="pv3-now-note">דוגמה לבדיקה בלבד (לא תוכן הפרק): כיוון מתחת לצ״ל, שלבים שמתקפלים, "מספיק או לא?", שאלת חישוב, כרטיס צורה בשני טורים.</p>
      {step === 0 && <ProofBoard key="p" problem={DEMO_PROOF} mode="reasons" fold R={R} chapter={CH} onOpenCard={() => setStep(3)} doneLabel="הבא" onDone={() => { setStep(1); top(); }} />}
      {step === 1 && <Pick key="q" q={DEMO_ENOUGH} onDone={() => { setStep(2); top(); }} />}
      {step === 2 && <Calc key="c" q={DEMO_CALC} R={R} label="שאלת חישוב" onOpenCard={() => {}} onDone={() => { setStep(3); top(); }} />}
      {step === 3 && (
        <div className="pv3-screen">
          <section className="pv3-group"><p className="pv3-group-t">כרטיס צורה: מקבילית</p><TheoremCard card={R.pgram} R={R} /></section>
          <div className="pv3-thumb"><button type="button" className="pv3-main" onClick={() => { setStep(0); top(); }}><span>מההתחלה</span><IcNext /></button></div>
        </div>
      )}
    </div>
  );
}
