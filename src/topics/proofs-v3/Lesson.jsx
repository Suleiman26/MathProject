'use client';
/* Proofs v3: one lesson, a straight line with no tabs: (from lesson 2) two memory questions → דוגמה → משלימים
   (the lesson's short questions, then Q1: the reasons, Q2: the last two lines) → לבד (2 questions without
   "הראו לי את השורה"; one that needed it adds one more similar question; after two that needed it, the next one comes
   with chips) → the end card. The three step dots show where the student is; each is one tap away (no locks). */
import React, { useMemo, useState } from 'react';
import ProofBoard from './ProofBoard.jsx';
import Pick from './Pick.jsx';
import { IcBack, IcBox, IcCheck, IcNext } from './ui.jsx';
import { recordStep, recordMemory, stepOf, lessonOf, aloneWithChips, dueCards, lessonDone, NEED_CLEAN } from './model/progress.js';
import { variantOf } from './model/problem.js';
import { memoryPool, memoryOf } from './content/index.js';

export const STEPS = ['דוגמה', 'משלימים', 'לבד'];

/** The lesson's top: back · name · the toolbox ("המשפטים"); under it the three steps. */
export function LessonBar({ title, sub, onBack, onTools, step = -1, doneSteps = [], onStep }) {
  return (
    <div className="pv3-top">
      <div className="pv3-bar">
        <button type="button" className="pv3-back" onClick={onBack} aria-label={`חזרה: ${sub}`}><IcBack /></button>
        <div className="pv3-bar-t"><b>{title}</b><span>{sub}</span></div>
        <button type="button" className="pv3-box" onClick={onTools} aria-label="המשפטים"><IcBox /></button>
      </div>
      {step >= 0 && (
        <nav className="pv3-steps" aria-label="שלבי השיעור">
          {STEPS.map((s, i) => (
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
  // memory questions first (from lesson 2): up to two cards that are due, one question about each
  const memQs = useMemo(() => {
    if (lesson.n < 2) return [];
    const pool = memoryPool(chapter, lesson).filter((c) => memoryOf(c).length);
    return dueCards(state, pool, now, 2).map((c) => pickOne(memoryOf(c), `${c}${now.slice(0, 10)}`));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [mem, setMem] = useState(0);
  const [step, setStep] = useState(() => stepOf(state, chapter.id, lesson.id));
  const [sub, setSub] = useState(0);                    // inside משלימים: picks, then Q1, Q2 · inside לבד: the problem number
  const [end, setEnd] = useState(false);
  const picks = lesson.pick || [];
  const doneSteps = [L.ex && 0, L.c[0] && L.c[1] && 1, L.done && 2].filter((x) => x !== false && x !== undefined && x !== null);

  const go = (s) => { setStep(s); setSub(0); setEnd(false); window.scrollTo && window.scrollTo({ top: 0, behavior: 'instant' }); };
  const top = () => { try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch { window.scrollTo(0, 0); } };
  const bar = (stepNo) => <LessonBar title={lesson.name} sub={chapter.name} onBack={onBack} onTools={() => onTools(lesson.theorem)} step={stepNo} doneSteps={doneSteps} onStep={go} />;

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
        {bar(2)}
        <section className="pv3-endcard">
          <span className="pv3-endcard-ic"><IcCheck /></span>
          <h2>סיימתם את השיעור</h2>
          <p>{lesson.name} — פתרתם {NEED_CLEAN} הוכחות לבד.</p>
        </section>
        <div className="pv3-thumb">
          {nextLesson ? <button type="button" className="pv3-main" onClick={onNext}><span>לשיעור הבא: {nextLesson.name}</span><IcNext /></button>
            : <button type="button" className="pv3-main" onClick={onBack}><span>לרשימת השיעורים</span><IcNext /></button>}
          {nextLesson && <button type="button" className="pv3-link is-center" onClick={onBack}>לרשימת השיעורים</button>}
        </div>
      </div>
    );
  }

  if (step === 0) {
    const ex = lesson.example;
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
    const qi = sub - picks.length, q = lesson.complete[qi];
    return (
      <div className="pv3-screen">
        {bar(1)}
        <ProofBoard key={q.id} problem={q} mode={qi === 0 ? 'reasons' : 'last2'} R={R} chapter={chapter} lesson={lesson} onOpenCard={onTools}
          doneLabel={qi === 0 ? 'לשאלה הבאה' : 'ללבד'}
          onDone={() => { update((s) => recordStep(s, chapter.id, lesson.id, qi === 0 ? 'c0' : 'c1', {}, now)); if (qi === 0) { setSub(sub + 1); top(); } else go(2); }} />
      </div>
    );
  }

  // לבד: the authored problems first, then new drawings of them (turned, mirrored, other letters)
  const k = sub, base = lesson.alone[k % lesson.alone.length];
  const prob = k < lesson.alone.length ? base : variantOf(base, k, (k * 67) % 360, k % 2 === 1);
  const chips = aloneWithChips(state, chapter.id, lesson.id);
  return (
    <div className="pv3-screen">
      {bar(2)}
      <ProofBoard key={prob.id} problem={prob} mode={chips ? 'chips' : 'alone'} R={R} chapter={chapter} lesson={lesson} onOpenCard={onTools}
        doneLabel="המשך"
        onDone={({ shown }) => {
          const after = recordStep(state, chapter.id, lesson.id, 'alone', { id: prob.id, shown }, now);
          update(() => after);
          if (lessonDone(after, chapter.id, lesson.id)) setEnd(true); else setSub(sub + 1);
          top();
        }} />
    </div>
  );
}
