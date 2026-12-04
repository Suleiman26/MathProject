'use client';
/* Proofs v3: "כמו במבחן" (two parts, alone: tap the drawing, reasons from the chapter's whole list) and the later-day
   "שולט" question (a different drawing, no hints, 2+ days after level 2, written in the notebook and compared).
   Level 2 = the exam solved without "הראו לי את השורה". Level 3 = the master question with no hint at all, on a day
   2+ days after level 2. A badge is never taken away. After a try with a hint (or any earlier try, practice too), the
   next try comes on a new drawing of it (turned, other letters), and a hinted try that counted makes the student wait
   for the next day before a try counts again.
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
import { recordExam, recordMaster, masterOpen, masterFrom, chapterOf, badgeOf, masterWaits, masterDrawing, examDrawing, lessonDone } from './model/progress.js';
import { tryOf } from './model/problem.js';

const dateHe = (iso) => { try { return new Date(iso).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' }); } catch { return iso.slice(0, 10); } };

export default function Exam({ chapter, kind, R, progress, now, onBack, onTools }) {
  const { state, update } = progress;
  const isMaster = kind === 'master';
  // every try after the first one comes on a new drawing (turned, other letters) and, when the author wrote them,
  // with other numbers — the master question AND "כמו במבחן" (a retry after "הראו לי" must not be the same question)
  const [p] = useState(() => tryOf(isMaster ? chapter.master : chapter.exam, isMaster ? masterDrawing(state, chapter.id) : examDrawing(state, chapter.id)));
  const [result, setResult] = useState(null);
  const [practice, setPractice] = useState(false);
  const segs = examParts(p);
  const [seg, setSeg] = useState(0);
  const [acc, setAcc] = useState({ shown: false, hints: 0 });
  const waits = isMaster && masterWaits(state, chapter.id, now);
  const counts = !isMaster || (masterOpen(state, chapter.id, now) && !waits);
  // whether THIS try counts, frozen when it starts (finishing it with a hint sets the wait at once)
  const [countedTry] = useState(() => counts);
  // already "שולט" before this try: the result says so, never "come back to reach level 3" (check 3 g9d #4)
  const [wasClean] = useState(() => !!chapterOf(state, chapter.id).masterClean);
  const ready = chapter.lessons.every((l) => lessonDone(state, chapter.id, l.id));
  const C = chapterOf(state, chapter.id);
  const title = isMaster ? 'שאלת שולט' : 'כמו במבחן';
  const bar = <LessonBar title={title} sub={chapter.name} onBack={onBack} onTools={() => onTools(null)} />;

  // the result first: a hinted master try sets the wait at once, and must still show its result card
  if (result) {
    const lv = badgeOf(state, chapter);
    return (
      <div className="pv3-screen">
        {bar}
        <section className="pv3-endcard">
          <span className="pv3-endcard-ic"><IcCheck /></span>
          <p className="pv3-parts">{segs.flatMap((sg) => (sg.kind === 'proof' ? sg.labels : [sg.label])).map((t) => <span key={t} className="pv3-part-ok"><IcCheck />{t}</span>)}</p>
          {!isMaster && (result.shown
            ? <><h2>פתרתם את השאלה</h2><p>עם עזרה ("הראו לי"). נסו שוב בלי — בציור חדש — ותגיעו לרמה 2: מוכיחים לבד.</p></>
            : lv >= 2
              ? <><h2>רמה 2: מוכיחים לבד</h2><p>חזרו בעוד יומיים לשאלה אחת — ותהיו שולטים.</p></>
              : <><h2>פתרתם לבד!</h2><p>בלי "הראו לי". רמה 2 תגיע כשתסיימו את כל השיעורים של הפרק.</p></>)}
          {isMaster && wasClean && <><h2>כבר שולטים ✓</h2><p>{result.hints || result.shown ? 'זה היה תרגול. רמה 3 נשארת שלכם.' : 'פתרתם שוב, בלי רמזים. רמה 3 נשארת שלכם.'}</p></>}
          {isMaster && !wasClean && (lv >= 3 && countedTry && !result.hints && !result.shown
            ? <><h2>רמה 3: שולטים!</h2><p>פתרתם הוכחה שלמה, לבד, בלי רמזים, ביום אחר. זה מה שצריך במבחן.</p></>
            : <><h2>פתרתם את שאלת השולט</h2><p>{!countedTry ? 'זה היה תרגול. השאלה תיספר לרמה 3 ביום שהיא נפתחת.' : 'עם רמז. מחר אפשר לנסות שוב, בציור חדש, בלי רמזים — ולהגיע לרמה 3.'}</p></>)}
        </section>
        <div className="pv3-thumb"><button type="button" className="pv3-main" onClick={onBack}><span>חזרה לפרק</span><IcNext /></button></div>
      </div>
    );
  }

  if (isMaster && !counts && !practice) {
    return (
      <div className="pv3-screen">
        {bar}
        <section className="pv3-endcard is-wait">
          <span className="pv3-endcard-ic is-lock"><IcLock /></span>
          <h2>{waits ? 'מחר אפשר לנסות שוב' : C.l2At ? `שאלת השולט נפתחת ב־${dateHe(masterFrom(state, chapter.id))}` : C.examClean ? 'קודם: כל השיעורים' : 'קודם: כמו במבחן'}</h2>
          <p>{waits ? 'היום כבר ראיתם רמז בשאלה הזו. מחר היא תחכה לכם בציור חדש — ופותרים בלי רמזים.'
            : C.l2At ? 'רמה 3 צריכה יום אחר: חוזרים בעוד יומיים, ופותרים בלי רמזים.'
              : C.examClean ? 'כשכל השיעורים של הפרק גמורים מגיעים לרמה 2, ואחרי יומיים השאלה הזו נפתחת.'
                : 'פותרים את "כמו במבחן" לבד, ואחרי יומיים השאלה הזו נפתחת.'}</p>
        </section>
        <div className="pv3-thumb">
          <button type="button" className="pv3-main is-soft" onClick={() => setPractice(true)}><span>לנסות עכשיו (לא נספר לרמה)</span></button>
          <button type="button" className="pv3-link is-center" onClick={onBack}>חזרה לפרק</button>
        </div>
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
    update((s) => (isMaster ? recordMaster(s, chapter.id, { hints: all.hints + (all.shown ? 1 : 0) }, now) : recordExam(s, chapter.id, { shown: all.shown, ready }, now)));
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
