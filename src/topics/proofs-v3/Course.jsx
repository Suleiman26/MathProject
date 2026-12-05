'use client';
/* Proofs v3: a grade's page. Two layers only: chapter → lesson. The chapter list (Ministry order, the month it is
   taught, "בכיתה עכשיו" on this month's chapter, one badge per chapter: מכיר/ה → מוכיח/ה לבד → שולט/ת, the lessons
   done); the open chapter lists its lessons with ✓, then "כמו במבחן" and the later-day "שאלת שולט"; one "ממשיכים"
   button under the thumb. A chapter not built yet says "בקרוב" and cannot be opened. No locks.
   A chapter without an exam (`exam: null` — grade 8 chapter 1 "מה זו הוכחה", an introduction) has no levels: its card
   shows the ring until every lesson is done, then a calm "הושלם" pill; it lists no "כמו במבחן" / "שאלת שולט", and when
   it is done "ממשיכים" goes on to the next chapter.
   The lesson / exam screens open in place (the phone's back button returns here). */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Lesson from './Lesson.jsx';
import Exam from './Exam.jsx';
import TheoremSheet from './TheoremSheet.jsx';
import { GRADES, BUILT, R, olderChapters, memoryOf } from './content/index.js';
import { useProgress, nowISO, nowOverridden } from './state.js';
import { chapterKey } from './chapter-names.js';
import { badgeOf, BADGES, doneCount, lessonDone, nextLesson, masterOpen, masterFrom, chapterOf, needsRefresh, recordMemory, openChapterOf, continueTarget } from './model/progress.js';
import { IcBack, IcBook, IcCheck, IcNext, IcLock, IcDown, TriSign, MathText } from './ui.jsx';

const dateHe = (iso) => { try { return new Date(iso).toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' }); } catch { return iso.slice(0, 10); } };

function Ring({ part }) {
  const r = 9, c = 2 * Math.PI * r;
  return (
    <svg className="pv3-ring" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r={r} className="pv3-ring-bg" />
      {part > 0 && <circle cx="12" cy="12" r={r} className="pv3-ring-fg" strokeDasharray={`${c * Math.min(1, part)} ${c}`} transform="rotate(-90 12 12)" />}
    </svg>
  );
}

export default function Course({ grade }) {
  const G = GRADES[grade];
  const progress = useProgress();
  const { state, update, ready } = progress;
  const [now] = useState(() => (typeof window === 'undefined' ? new Date().toISOString() : nowISO()));
  const month = new Date(now).getMonth() + 1;
  const built = G.chapters.filter((c) => !c.soon);
  const inClass = G.chapters.find((c) => !c.soon && (c.months || []).includes(month)) || null;
  const [openCh, setOpenCh] = useState(() => (inClass || built[0] || {}).id || null);
  // a link with ?ch=<"n. name"> (the admin's בקרת תוכן) opens that chapter; else a returning student's chapter opens
  // (and "ממשיכים" follows it), not this month's or the first
  const linked = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const q = new URLSearchParams(window.location.search).get('ch');
    return (q && built.find((c) => chapterKey(c) === q.replace(/\s+/g, ' ').trim())) || null;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (ready) setOpenCh(linked ? linked.id : openChapterOf(state, built, inClass)); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  // a chapter opened by a tap or by the link scrolls to the top of the screen (its lessons come into view); the
  // first paint of the page does not scroll
  const scrollTo = React.useRef(linked ? linked.id : null);   // the chapter id to scroll to once it is the open one
  useEffect(() => {
    if (!ready || !openCh || scrollTo.current !== openCh) return;
    scrollTo.current = null;
    const c = built.find((x) => x.id === openCh);
    const t = setTimeout(() => { const el = c && document.querySelector(`[data-mp-key="${chapterKey(c)}"]`); if (el) el.scrollIntoView({ block: 'start' }); }, 250);
    return () => clearTimeout(t);
  }, [ready, openCh]); // eslint-disable-line react-hooks/exhaustive-deps
  const [view, setView] = useState({ screen: 'course' });         // { screen:'course'|'lesson'|'exam'|'master', ch, lesson }
  const [sheet, setSheet] = useState(null);                       // { focus }

  // the lesson / exam screens are entries in the browser history: back returns to the course
  useEffect(() => {
    try { window.history.scrollRestoration = 'manual'; } catch { /* old browsers */ }
    const pop = (e) => { const v = e.state && e.state.pv3; setView(v || { screen: 'course' }); setSheet(null); try { window.scrollTo(0, 0); } catch { /* old */ } };
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, []);
  const open = useCallback((v) => {
    try { window.history.pushState({ pv3: v }, ''); } catch { /* sandboxed */ }
    setView(v);
    try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch { window.scrollTo(0, 0); }
  }, []);
  const back = useCallback(() => {
    if (window.history.state && window.history.state.pv3) window.history.back();
    else setView({ screen: 'course' });
    try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch { window.scrollTo(0, 0); }
  }, []);
  // inside a lesson the site's top bar steps aside (the lesson bar does its job)
  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('pv3-focus', view.screen !== 'course');
    return () => html.classList.remove('pv3-focus');
  }, [view.screen]);

  const ch = view.ch ? BUILT.find((c) => c.id === view.ch) : null;
  const sheetChapters = useMemo(() => {
    const cur = ch || BUILT.find((c) => c.id === openCh) || built[0];
    if (!cur) return [];
    return [cur, ...olderChapters(cur.grade, cur).reverse()];
  }, [ch, openCh, built]);
  // "בחנו את עצמכם": the chapter's own memory questions; a chapter with none (grade 9 "חזרה") uses those of its cards
  const memoryAll = useMemo(() => {
    const c = sheetChapters[0];
    if (!c) return [];
    if (c.memory && c.memory.length) return c.memory;
    return [...new Set(c.cards || [])].flatMap((id) => memoryOf(id));
  }, [sheetChapters]);
  const tools = (focus) => setSheet({ focus: focus || null });
  const sheetEl = sheet && sheetChapters.length > 0 && (
    <TheoremSheet chapters={sheetChapters} R={R} focusId={sheet.focus} memory={memoryAll}
      onMemory={(card, right) => update((s) => recordMemory(s, card, right, now))} onClose={() => setSheet(null)} />
  );

  if (view.screen === 'lesson' && ch) {
    const lesson = ch.lessons.find((l) => l.id === view.lesson);
    const idx = ch.lessons.indexOf(lesson), nxt = ch.lessons[idx + 1] || null;
    return (
      <div className="pv3 pv3-in">
        <Lesson key={`${ch.id}/${lesson.id}`} chapter={ch} lesson={lesson} R={R} progress={progress} now={now} onBack={back} onTools={tools}
          nextLesson={nxt} onNext={() => { setView({ screen: 'lesson', ch: ch.id, lesson: nxt.id }); try { window.history.replaceState({ pv3: { screen: 'lesson', ch: ch.id, lesson: nxt.id } }, ''); } catch { /* sandboxed */ } }} />
        {sheetEl}
      </div>
    );
  }
  if ((view.screen === 'exam' || view.screen === 'master') && ch) {
    return (
      <div className="pv3 pv3-in">
        <Exam key={view.screen} chapter={ch} kind={view.screen} R={R} progress={progress} now={now} onBack={back} onTools={tools} />
        {sheetEl}
      </div>
    );
  }

  // the "ממשיכים" button: the open chapter's next lesson, else its exam, then its master question (a chapter with no
  // exam: the next chapter's lesson) — model/progress.js continueTarget
  const cur = built.find((c) => c.id === openCh) || inClass || built[0];
  const nl = cur && ready ? nextLesson(state, cur) : cur ? cur.lessons[0] : null;
  const tgt = cur ? (ready ? continueTarget(state, built, cur.id, now) : { ch: cur.id, screen: 'lesson', lesson: cur.lessons[0] && cur.lessons[0].id }) : null;
  const tCh = tgt && built.find((c) => c.id === tgt.ch), tL = tgt && tgt.lesson && tCh ? tCh.lessons.find((l) => l.id === tgt.lesson) : null;
  const cont = !tgt || !tCh ? null
    : tgt.screen === 'lesson' && tL ? { label: tCh.id === cur.id ? `ממשיכים · שיעור ${tL.n}` : `ממשיכים · פרק ${tCh.n}`, sub: tCh.id === cur.id ? tL.name : tCh.name, go: () => { setOpenCh(tCh.id); open({ screen: 'lesson', ch: tCh.id, lesson: tL.id }); } }
      : tgt.screen === 'exam' ? { label: 'ממשיכים', sub: 'כמו במבחן', go: () => open({ screen: 'exam', ch: tCh.id }) }
        : tgt.screen === 'master' ? { label: 'ממשיכים', sub: 'שאלת שולט', go: () => open({ screen: 'master', ch: tCh.id }) } : null;

  return (
    <div className="pv3 pv3-course">
      <header className="pv3-head">
        <span className="pv3-head-ic"><TriSign /></span>
        <div className="pv3-head-t"><h1>הוכחות</h1><p>גיאומטריה · כיתה {grade === 8 ? 'ח׳' : 'ט׳'}</p></div>
        {built.length > 0 && <button type="button" className="pv3-box is-word" onClick={() => tools(null)}><IcBook /><span>המשפטים</span></button>}
      </header>
      {nowOverridden() && <p className="pv3-now-note">מצב בדיקה: היום הוא {dateHe(now)} (מתוך הכתובת)</p>}
      {G.building && (
        <section className="pv3-building">
          <h2>הפרקים של כיתה ט׳ בבנייה</h2>
          <p>אותם מסכים כמו בכיתה ח׳. בכיתה ט׳ כל שאלה על צורה מתחילה ב: משתמשים בצורה, או מוכיחים את הצורה? הפרקים יעלו אחד אחד, לפי הסדר שבו לומדים אותם בכיתה.</p>
        </section>
      )}
      <ol className="pv3-chapters">
        {G.chapters.map((c) => {
          if (c.soon) {
            return (
              <li key={c.id} className="pv3-ch is-soon" aria-disabled="true">
                <div className="pv3-ch-h">
                  <span className="pv3-ch-n">{c.n}</span>
                  <span className="pv3-ch-t"><b><MathText s={c.name} /></b><span>{c.when}</span></span>
                  <span className="pv3-soon">בקרוב</span>
                </div>
              </li>
            );
          }
          const isOpen = openCh === c.id, lv = ready ? badgeOf(state, c) : 0, dn = ready ? doneCount(state, c) : 0;
          const refresh = ready && needsRefresh(state, c, (c.theorems || []).map((t) => t.id));
          const C = chapterOf(state, c.id);
          const mOpen = masterOpen(state, c.id, now);
          return (
            <li key={c.id} className={`pv3-ch${isOpen ? ' is-open' : ''}${inClass && inClass.id === c.id ? ' is-now' : ''}`}>
              <button type="button" className="pv3-ch-h" data-mp-key={chapterKey(c)} aria-expanded={isOpen} onClick={() => { scrollTo.current = isOpen ? null : c.id; setOpenCh(isOpen ? null : c.id); }}>
                <span className="pv3-ch-n">{c.n}</span>
                <span className="pv3-ch-t">
                  <b><MathText s={c.name} /></b>
                  <span>{inClass && inClass.id === c.id ? <em className="pv3-nowtag">בכיתה עכשיו</em> : c.when}{` · ${dn}/${c.lessons.length} שיעורים`}</span>
                  {lv > 0 && c.exam && <span className={`pv3-badge is-l${lv}`}>רמה {lv} · {BADGES[lv].he}</span>}
                  {lv > 0 && !c.exam && <span className="pv3-badge is-done"><IcCheck />הושלם</span>}
                </span>
                {lv === 0 && <Ring part={dn / c.lessons.length} />}
                <IcDown className="pv3-ic pv3-ch-go" />
              </button>
              {refresh && <p className="pv3-refresh">כדאי לרענן: אחת משאלות הזיכרון לא הצליחה. פתחו את המשפטים ונסו "בחנו את עצמכם".</p>}
              {isOpen && (
                <div className="pv3-lessons">
                  {c.lessons.map((l) => {
                    const ok = ready && lessonDone(state, c.id, l.id);
                    return (
                      <button key={l.id} type="button" className={`pv3-lesson${ok ? ' is-done' : ''}${nl && cur && cur.id === c.id && nl.id === l.id ? ' is-next' : ''}`} onClick={() => open({ screen: 'lesson', ch: c.id, lesson: l.id })}>
                        <span className="pv3-lesson-n" aria-hidden="true">{ok ? <IcCheck /> : l.n}</span>
                        <span className="pv3-lesson-t"><MathText s={l.name} /></span>
                        {ok && <span className="pv3-sr">הושלם</span>}
                      </button>
                    );
                  })}
                  {c.exam && <>
                  <button type="button" className={`pv3-lesson is-exam${C.examClean ? ' is-done' : ''}`} onClick={() => open({ screen: 'exam', ch: c.id })}>
                    <span className="pv3-lesson-n" aria-hidden="true">{C.examClean ? <IcCheck /> : c.lessons.length + 1}</span>
                    <span className="pv3-lesson-t">כמו במבחן<small>שאלה בשני סעיפים, לבד</small></span>
                  </button>
                  <button type="button" className={`pv3-lesson is-master${C.masterClean ? ' is-done' : ''}`} onClick={() => open({ screen: 'master', ch: c.id })}>
                    <span className="pv3-lesson-n" aria-hidden="true">{C.masterClean ? <IcCheck /> : mOpen ? c.lessons.length + 2 : <IcLock />}</span>
                    <span className="pv3-lesson-t">שאלת שולט<small>{C.masterClean ? 'רמה 3' : !C.l2At ? (C.examClean ? 'אחרי כל השיעורים' : 'אחרי "כמו במבחן"') : mOpen ? 'פתוחה עכשיו · בלי רמזים' : `נפתחת ב־${dateHe(masterFrom(state, c.id))}`}</small></span>
                  </button>
                  </>}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {cont && <div className="pv3-thumb is-course"><button type="button" className="pv3-main" onClick={cont.go}><span className="pv3-main-t"><b>{cont.label}</b><small>{cont.sub}</small></span><IcNext /></button></div>}
      {sheetEl}
    </div>
  );
}
export { IcBack };
