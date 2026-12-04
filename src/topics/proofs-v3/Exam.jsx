'use client';
/* Proofs v3: "כמו במבחן" (two parts, alone: tap the drawing, reasons from the chapter's whole list) and the later-day
   "שולט" question (a different drawing, no hints, 2+ days after level 2, written in the notebook and compared).
   Level 2 = the exam solved without "הראו לי את השורה". Level 3 = the master question with no hint at all, on a day
   2+ days after level 2. A badge is never taken away.
   An exam is written with `stages` (two proof parts) or with `parts`, which may hold a calculation part:
     { id, fig, given, facts, parts:[{ label:'א', goal, rows }, { label:'ב', kind:'num', ask, of, answer, unit, steps,
       given?, facts? }] }  (schema: Calc.jsx). The proof parts are one board; each calc part is its own screen on the
   same drawing, with the parts already done shown above it ("סעיף א ✓"). Hints / "הראו לי" of every part count. */
import React, { useState } from 'react';
import ProofBoard from './ProofBoard.jsx';
import Calc from './Calc.jsx';
import { examParts, partDone } from './model/calc.js';
import { LessonBar } from './Lesson.jsx';
import { IcCheck, IcNext, IcLock } from './ui.jsx';
import { recordExam, recordMaster, masterOpen, masterFrom, chapterOf, badgeOf } from './model/progress.js';

const dateHe = (iso) => { try { return new Date(iso).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' }); } catch { return iso.slice(0, 10); } };

export default function Exam({ chapter, kind, R, progress, now, onBack, onTools }) {
  const { state, update } = progress;
  const isMaster = kind === 'master';
  const p = isMaster ? chapter.master : chapter.exam;
  const [result, setResult] = useState(null);
  const [practice, setPractice] = useState(false);
  const segs = examParts(p);
  const [seg, setSeg] = useState(0);
  const [acc, setAcc] = useState({ shown: false, hints: 0 });
  const counts = !isMaster || masterOpen(state, chapter.id, now);
  const C = chapterOf(state, chapter.id);
  const title = isMaster ? 'שאלת שולט' : 'כמו במבחן';
  const bar = <LessonBar title={title} sub={chapter.name} onBack={onBack} onTools={() => onTools(null)} />;

  if (isMaster && !counts && !practice) {
    return (
      <div className="pv3-screen">
        {bar}
        <section className="pv3-endcard is-wait">
          <span className="pv3-endcard-ic is-lock"><IcLock /></span>
          <h2>{C.l2At ? `שאלת השולט נפתחת ב־${dateHe(masterFrom(state, chapter.id))}` : 'קודם: כמו במבחן'}</h2>
          <p>{C.l2At ? 'רמה 3 צריכה יום אחר: חוזרים בעוד יומיים, ופותרים בלי רמזים.' : 'פותרים את "כמו במבחן" לבד, ואחרי יומיים השאלה הזו נפתחת.'}</p>
        </section>
        <div className="pv3-thumb">
          <button type="button" className="pv3-main is-soft" onClick={() => setPractice(true)}><span>לנסות עכשיו (לא נספר לרמה)</span></button>
          <button type="button" className="pv3-link is-center" onClick={onBack}>חזרה לפרק</button>
        </div>
      </div>
    );
  }

  if (result) {
    const lv = badgeOf(state, chapter);
    return (
      <div className="pv3-screen">
        {bar}
        <section className="pv3-endcard">
          <span className="pv3-endcard-ic"><IcCheck /></span>
          <p className="pv3-parts">{segs.flatMap((sg) => (sg.kind === 'proof' ? sg.labels : [sg.label])).map((t) => <span key={t} className="pv3-part-ok"><IcCheck />{t}</span>)}</p>
          {!isMaster && (result.shown
            ? <><h2>פתרתם את השאלה</h2><p>עם "הראו לי את השורה". נסו שוב בלי — ותגיעו לרמה 2: מוכיחים לבד.</p></>
            : <><h2>רמה 2: מוכיחים לבד</h2><p>חזרו בעוד יומיים לשאלה אחת — ותהיו שולטים.</p></>)}
          {isMaster && (lv >= 3 && counts && !result.hints
            ? <><h2>רמה 3: שולטים!</h2><p>פתרתם הוכחה שלמה, לבד, בלי רמזים, ביום אחר. זה מה שצריך במבחן.</p></>
            : <><h2>פתרתם את שאלת השולט</h2><p>{!counts ? 'זה היה תרגול. השאלה תיספר לרמה 3 ביום שהיא נפתחת.' : 'עם רמז. מחר אפשר לנסות שוב בלי רמזים — ולהגיע לרמה 3.'}</p></>)}
        </section>
        <div className="pv3-thumb"><button type="button" className="pv3-main" onClick={onBack}><span>חזרה לפרק</span><IcNext /></button></div>
      </div>
    );
  }

  const finish = (st) => {
    const all = { ...st, shown: acc.shown || !!st.shown, hints: acc.hints + (st.hints || 0) };
    if (seg + 1 < segs.length) {
      setAcc({ shown: all.shown, hints: all.hints });
      setSeg(seg + 1);
      try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch { /* old */ }
      return;
    }
    update((s) => (isMaster ? recordMaster(s, chapter.id, { hints: all.hints + (all.shown ? 1 : 0) }, now) : recordExam(s, chapter.id, { shown: all.shown }, now)));
    setResult(all);
    try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch { /* old */ }
  };
  const cur = segs[seg];
  const before = segs.slice(0, seg).flatMap(partDone);
  return (
    <div className="pv3-screen">
      {bar}
      {cur.kind === 'num'
        ? <Calc key={`${kind}-${practice}-${seg}`} q={cur.q} R={R} mode={isMaster ? 'master' : 'exam'} label={cur.label} before={before} onOpenCard={onTools} doneLabel={seg + 1 < segs.length ? 'לסעיף הבא' : 'סיום'} onDone={finish} />
        : <ProofBoard key={`${kind}-${practice}-${seg}`} problem={cur.problem} mode={isMaster ? 'master' : 'exam'} R={R} chapter={chapter} onOpenCard={onTools} title={title} doneLabel={seg + 1 < segs.length ? 'לסעיף הבא' : 'סיום'}
          onDone={finish} />}
    </div>
  );
}
