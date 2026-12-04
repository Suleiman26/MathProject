'use client';
/* Proofs v3: "כמו במבחן" (two parts, alone: tap the drawing, reasons from the chapter's whole list) and the later-day
   "שולט" question (a different drawing, no hints, 2+ days after level 2, written in the notebook and compared).
   Level 2 = the exam solved without "הראו לי את השורה". Level 3 = the master question with no hint at all, on a day
   2+ days after level 2. A badge is never taken away. */
import React, { useState } from 'react';
import ProofBoard from './ProofBoard.jsx';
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
          <p className="pv3-parts">{p.stages.map((s) => <span key={s.title} className="pv3-part-ok"><IcCheck />{s.title}</span>)}</p>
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

  return (
    <div className="pv3-screen">
      {bar}
      <ProofBoard key={`${kind}-${practice}`} problem={p} mode={isMaster ? 'master' : 'exam'} R={R} chapter={chapter} onOpenCard={onTools} title={title} doneLabel="סיום"
        onDone={(st) => {
          update((s) => (isMaster ? recordMaster(s, chapter.id, { hints: st.hints + (st.shown ? 1 : 0) }, now) : recordExam(s, chapter.id, { shown: st.shown }, now)));
          setResult(st);
          try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch { /* old */ }
        }} />
    </div>
  );
}
