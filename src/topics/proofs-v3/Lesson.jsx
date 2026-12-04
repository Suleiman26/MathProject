'use client';
/* Proofs v3: one lesson, a straight line with no tabs: (from lesson 2) two memory questions → דוגמה → משלימים
   (the lesson's short questions, its calculation questions, then Q1: the reasons, Q2: the last two lines) → לבד
   (2 questions without "הראו לי את השורה"; one that needed it adds one more similar question; after two that needed
   it, the next one comes with chips) → the end card. The three step dots show where the student is; each is one tap
   away (no locks).

   ── SCHEMA: the two lesson kinds ─────────────────────────────────────────────────────────────────────────────
   A proof lesson (the usual one; see content/g8/congruence.js):
     { id, n, name, theorem:'<card id>'|null, introduces?:['<card id>'…],
       intro?:[{ title, text, fig?, marks? }],       // optional, 1–3 cards shown before the example (step דוגמה)
       example:{ problem, whyRow:<≥1>, whyChoices:[2 ids] },
       pick?:[Pick questions],                        // short questions, first in משלימים
       calc?:[calc questions],                        // kind:'num' (Calc.jsx), in משלימים after `pick`, before Q1
       complete:[Q1, Q2],                             // Q1: claims shown, pick the reasons · Q2: the last two lines
       alone:[3+ proofs and/or calc questions] }      // לבד; a calc item counts like a proof (clean = no "הראו לי")
   A question-only lesson (grade 8 ch.1 "נתון וצ״ל", "איזה משפט מתאים?", "מוצאים צלע חסרה"…):
     { id, n, name, kind:'pick', theorem?:'<card id>'|null, introduces?:[…],
       intro?:[{ title, text, fig?, marks? }],       // 1–3 calm cards: the explanation (step "הסבר"); text may use
                                                      // **bold** and \n; marks are claims drawn on fig (val → a number)
       pick:[questions] }                             // Pick questions ({ id, q, choices, answer, why, fig?, marks?,
                                                      // marksAfter? … } — Pick.jsx) and/or calc questions (kind:'num'),
                                                      // one at a time; the lesson is done when all are answered
     Steps shown: "הסבר · שאלות" (no dots when there is no intro); the end card says it is done. Memory questions
     still come first from lesson 2, like every lesson.
   ──────────────────────────────────────────────────────────────────────────────────────────────────────────── */
import React, { useMemo, useState } from 'react';
import ProofBoard from './ProofBoard.jsx';
import Pick from './Pick.jsx';
import Calc from './Calc.jsx';
import Intro from './Intro.jsx';
import { isCalc, calcVariant } from './model/calc.js';
import { IcBack, IcBook, IcCheck, IcNext, MathText } from './ui.jsx';
import { recordStep, recordMemory, stepOf, lessonOf, aloneWithChips, dueCards, lessonDone, NEED_CLEAN, aloneStart, settleLevel, memoryCards } from './model/progress.js';
import { variantOf } from './model/problem.js';
import { introducedBy, memoryOf } from './content/index.js';

export const STEPS = ['דוגמה', 'משלימים', 'לבד'];
export const PICK_STEPS = ['הסבר', 'שאלות'];

/** The lesson's top: back · name · the toolbox ("המשפטים"); under it the three steps. */
export function LessonBar({ title, sub, onBack, onTools, step = -1, doneSteps = [], onStep, steps = STEPS }) {
  return (
    <div className="pv3-top">
      <div className="pv3-bar">
        <button type="button" className="pv3-back" onClick={onBack} aria-label={`חזרה: ${sub}`}><IcBack /></button>
        <div className="pv3-bar-t"><b><MathText s={title} /></b><span><MathText s={sub} /></span></div>
        <button type="button" className="pv3-box is-word" onClick={onTools}><IcBook /><span>המשפטים</span></button>
      </div>
      {step >= 0 && (
        <nav className="pv3-steps" aria-label="שלבי השיעור">
          {steps.map((s, i) => (
            <React.Fragment key={s}>
              {i > 0 && <span className={`pv3-step-line${doneSteps.includes(i - 1) ? ' is-done' : ''}`} aria-hidden="true" />}
              <button type="button" className={`pv3-step${i === step ? ' is-on' : ''}${doneSteps.includes(i) ? ' is-done' : ''}`} aria-current={i === step ? 'step' : undefined} onClick={() => onStep && onStep(i)}>
                {doneSteps.includes(i) && i !== step && <IcCheck />}{s}
              </button>
            </React.Fragment>
          ))}
        </nav>
      )}
    </div>
  );
}

const pickOne = (list, seed) => list[Math.abs([...seed].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)) % list.length];

export default function Lesson({ chapter, lesson, R, progress, now, onBack, onTools, onNext, nextLesson }) {
  const { state, update } = progress;
  const L = lessonOf(state, chapter.id, lesson.id);
  // memory questions first (from lesson 2): up to two cards that are due, one question about each. A card is asked only
  // after the student finished the lesson that introduced it, and first 1 day later (thinking.md §B: spaced, not minutes)
  const memQs = useMemo(() => {
    if (lesson.n < 2) return [];
    const pool = memoryCards(state, introducedBy(chapter, lesson), now).filter((c) => memoryOf(c).length);
    return dueCards(state, pool, now, 2).map((c) => pickOne(memoryOf(c), `${c}${now.slice(0, 10)}`));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [mem, setMem] = useState(0);
  const isPick = lesson.kind === 'pick';
  const intro = lesson.intro || [];
  const picks = lesson.pick || [];
  const calcs = lesson.calc || [];
  const [step, setStep] = useState(() => (isPick ? (L.ex || !intro.length ? 1 : 0) : stepOf(state, chapter.id, lesson.id)));
  // לבד's problem k: the authored ones, then new drawings of them (their ids end with ~k)
  const aloneId = (k) => { const b = (lesson.alone || [])[k % Math.max(1, (lesson.alone || []).length)]; return b ? (k < lesson.alone.length ? b.id : `${b.id}~${k}`) : String(k); };
  const firstAlone = () => (isPick || !lesson.alone ? 0 : aloneStart(state, chapter.id, lesson.id, aloneId));
  // inside משלימים: picks, calcs, then Q1, Q2 · inside לבד: the problem number (resumes at the first one not seen) ·
  // a question-only lesson: the question
  const [sub, setSub] = useState(() => (isPick ? (L.pk && L.pk < picks.length ? L.pk : 0) : stepOf(state, chapter.id, lesson.id) === 2 ? firstAlone() : 0));
  const [introDone, setIntroDone] = useState(() => !intro.length || L.ex);
  const [end, setEnd] = useState(false);
  const doneSteps = isPick
    ? [(L.ex || L.done) && 0, L.done && 1].filter((x) => x === 0 || x === 1)
    : [L.ex && 0, L.c[0] && L.c[1] && 1, L.done && 2].filter((x) => x !== false && x !== undefined && x !== null);

  const go = (s) => { setStep(s); setSub(s === 2 && !isPick ? firstAlone() : 0); setEnd(false); window.scrollTo && window.scrollTo({ top: 0, behavior: 'instant' }); };
  const top = () => { try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch { window.scrollTo(0, 0); } };
  const steps = isPick ? (intro.length ? PICK_STEPS : null) : STEPS;
  const bar = (stepNo) => <LessonBar title={lesson.name} sub={chapter.name} onBack={onBack} onTools={() => onTools(lesson.theorem)} step={steps ? stepNo : -1} steps={steps || STEPS} doneSteps={doneSteps} onStep={go} />;

  if (mem < memQs.length) {
    return (
      <div className="pv3-screen">
        {bar(-1)}
        <Pick key={memQs[mem].id} q={memQs[mem]} once label={`שאלת זיכרון ${mem + 1} מתוך ${memQs.length}`}
          onDone={(right) => { update((s) => recordMemory(s, memQs[mem].theorem, right, now)); setMem(mem + 1); top(); }} />
      </div>
    );
  }

  if (end) {
    return (
      <div className="pv3-screen">
        {bar(isPick ? 1 : 2)}
        <section className="pv3-endcard">
          <span className="pv3-endcard-ic"><IcCheck /></span>
          <h2>סיימתם את השיעור</h2>
          <p>{isPick ? `${lesson.name} — עניתם על כל ${picks.length} השאלות.` : `${lesson.name} — פתרתם ${NEED_CLEAN} הוכחות לבד.`}</p>
        </section>
        <div className="pv3-thumb">
          {nextLesson ? <button type="button" className="pv3-main" onClick={onNext}><span>לשיעור הבא: {nextLesson.name}</span><IcNext /></button>
            : <button type="button" className="pv3-main" onClick={onBack}><span>לרשימת השיעורים</span><IcNext /></button>}
          {nextLesson && <button type="button" className="pv3-link is-center" onClick={onBack}>לרשימת השיעורים</button>}
        </div>
      </div>
    );
  }

  /* ── a question-only lesson: the explanation, then the questions one at a time ── */
  if (isPick) {
    if (step === 0 && intro.length) {
      return (
        <div className="pv3-screen">
          {bar(0)}
          <Intro key={`in-${lesson.id}`} cards={intro} onSkip={L.ex ? null : () => { update((s) => recordStep(s, chapter.id, lesson.id, 'intro', {}, now)); go(1); }}
            onDone={() => { update((s) => recordStep(s, chapter.id, lesson.id, 'intro', {}, now)); go(1); }} />
        </div>
      );
    }
    const item = picks[Math.min(sub, picks.length - 1)];
    const label = `שאלה ${sub + 1} מתוך ${picks.length}`;
    const next = () => {
      const after = settleLevel(recordStep(state, chapter.id, lesson.id, 'pick', { i: sub, of: picks.length }, now), chapter, now);
      update(() => after);
      if (sub + 1 >= picks.length) setEnd(true); else setSub(sub + 1);
      top();
    };
    return (
      <div className="pv3-screen">
        {bar(1)}
        {isCalc(item)
          ? <Calc key={item.id} q={item} R={R} label={label} onOpenCard={onTools} onDone={next} />
          : <Pick key={item.id} q={item} label={label} onDone={next} />}
      </div>
    );
  }

  if (step === 0) {
    const ex = lesson.example;
    if (!introDone) {
      return (
        <div className="pv3-screen">
          {bar(0)}
          <Intro key={`in-${lesson.id}`} cards={intro} doneLabel="לדוגמה" onSkip={() => go(1)} onDone={() => { setIntroDone(true); top(); }} />
        </div>
      );
    }
    return (
      <div className="pv3-screen">
        {bar(0)}
        <button type="button" className="pv3-skip" onClick={() => go(1)}>כבר מכיר? ישר לתרגול</button>
        <ProofBoard key={`ex-${lesson.id}`} problem={ex.problem} mode="example" R={R} chapter={chapter} lesson={lesson} whyRow={ex.whyRow} whyChoices={ex.whyChoices} onOpenCard={onTools}
          title="הדוגמה המלאה" doneLabel="לתרגול"
          onDone={() => { update((s) => recordStep(s, chapter.id, lesson.id, 'ex', {}, now)); go(1); }} />
      </div>
    );
  }

  if (step === 1) {
    if (sub < picks.length) {
      return (
        <div className="pv3-screen">
          {bar(1)}
          <Pick key={picks[sub].id} q={picks[sub]} label={`שאלה קצרה ${sub + 1} מתוך ${picks.length}`} onDone={() => { setSub(sub + 1); top(); }} />
        </div>
      );
    }
    if (sub < picks.length + calcs.length) {
      const ci = sub - picks.length, cq = calcs[ci];
      return (
        <div className="pv3-screen">
          {bar(1)}
          <Calc key={cq.id} q={cq} R={R} label={`שאלת חישוב${calcs.length > 1 ? ` ${ci + 1} מתוך ${calcs.length}` : ''}`} onOpenCard={onTools} onDone={() => { setSub(sub + 1); top(); }} />
        </div>
      );
    }
    const qi = sub - picks.length - calcs.length, q = lesson.complete[qi];
    return (
      <div className="pv3-screen">
        {bar(1)}
        <ProofBoard key={q.id} problem={q} mode={qi === 0 ? 'reasons' : 'last2'} R={R} chapter={chapter} lesson={lesson} onOpenCard={onTools}
          doneLabel={qi === 0 ? 'לשאלה הבאה' : 'ללבד'}
          onDone={() => { update((s) => recordStep(s, chapter.id, lesson.id, qi === 0 ? 'c0' : 'c1', {}, now)); if (qi === 0) { setSub(sub + 1); top(); } else go(2); }} />
      </div>
    );
  }

  // לבד: the authored problems first, then new drawings of them (turned, mirrored, other letters); a calc item is
  // answered like a proof (clean = without "הראו לי")
  const k = sub, base = lesson.alone[k % lesson.alone.length];
  const fresh = k < lesson.alone.length;
  const deg = (k * 67) % 360, flip = k % 2 === 1;
  const prob = fresh ? base : isCalc(base) ? calcVariant(base, k, deg, flip) : variantOf(base, k, deg, flip);
  const chips = aloneWithChips(state, chapter.id, lesson.id);
  const finishAlone = ({ shown }) => {
    const after = settleLevel(recordStep(state, chapter.id, lesson.id, 'alone', { id: prob.id, shown }, now), chapter, now);
    update(() => after);
    if (lessonDone(after, chapter.id, lesson.id)) setEnd(true); else setSub(sub + 1);
    top();
  };
  return (
    <div className="pv3-screen">
      {bar(2)}
      {isCalc(prob)
        ? <Calc key={prob.id} q={prob} R={R} mode="alone" onOpenCard={onTools} doneLabel="המשך" onDone={finishAlone} />
        : <ProofBoard key={prob.id} problem={prob} mode={chips ? 'chips' : 'alone'} R={R} chapter={chapter} lesson={lesson} onOpenCard={onTools}
          doneLabel="המשך" onDone={finishAlone} />}
    </div>
  );
}
