'use client';
/* "מצאו את הטעות בפתרון" (qtypes es-4-2-c): a chip of tab "תרגול נוסף" in chapter "4. פתרון משוואות"
   (ChapterHost.jsx's ChapterMore; link ?ch=4. פתרון משוואות&sub=תרגול נוסף&type=mistake).
   A student's solution on a sheet, line by line, the operation written above each line. Two notebook steps:
   1 "מוצאים את השורה השגויה": tap the line whose arithmetic is wrong (a right line tapped = one bad; it is then
     marked as checked and cannot be tapped again), 2 "פותרים נכון": x, typed at once or after solving step by step
     (SolveInSteps); right → the banner. The substitution step is gone and the mistake is in the first, a middle or
     the last step (board #188).
   A step that passes turns .step-card.done (one ok); a wrong try shows fb err (one bad; the same wrong x again is not
   a new try), a format problem feedback-warn (not a try). 3 wrong tries in step 2 → "הצגת הפתרון".
   Step 2 is a keypad scope (data-kp-scope).
   Logic: ./wrongLine.js. Styles: src/styles/qt-es-4-2-c.css (classes wln-*). Brief: design/qtypes-build/
   _night-build/brief-es-4-2-c.md. */
import React, { useEffect, useRef, useState } from 'react';
import { M, Rich } from '../new/rich';
import { deck as makeDeck, checkLine, checkX, TAG, ASK, ASK1, LABELS } from './wrongLine';
import SolveInSteps from '@/components/eqbox/SolveInSteps';
import { answerBox, stepHead } from '@/components/eqbox/solve-steps';
import '@/styles/qt-es-4-2-c.css';

const GUARD_MS = 350;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => { try { return document.documentElement.classList.contains('kp-open'); } catch (e) { return false; } };
const BOX = { type: 'text', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };

function Steps({ steps }) {
  return (
    <div className="nw-sol">
      <div className="nw-sol-t">הפתרון הנכון</div>
      <ol className="nw-steps">{steps.map((s, i) => <li key={i}><span><Rich text={s} /></span></li>)}</ol>
    </div>
  );
}

/* one deck while the page is open: leaving the tab and coming back goes on with it, so the place of the mistake
   stays even and never repeats three times */
let deck = null;
const draw = () => { if (!deck) deck = makeDeck(); return deck(); };

export default function WrongLineTab() {
  const [ex, setEx] = useState(draw);
  const [step, setStep] = useState(1);
  const [checked, setChecked] = useState([]);   // right lines the student tapped
  const [xv, setXv] = useState('');
  const [msg, setMsg] = useState(null);         // { kind: 'err' | 'warn', text, n }
  const [tries, setTries] = useState(0);
  const [won, setWon] = useState(false);
  const [shown, setShown] = useState(false);
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const cardRef = useRef(null);
  const stepRefs = useRef({});
  const box = useRef(null);
  const lastAct = useRef(0);
  const lastBad = useRef('');
  const over = won || shown;

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.wln-line, .wln-go, .wln-new, .wln-other, .wln-show');
      if (!t || !cardRef.current || !cardRef.current.parentNode.contains(t)) return;
      if (performance.now() - lastAct.current < GUARD_MS) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  const say = (kind, text) => setMsg({ kind, text, n: ++seq.current });
  const focus = (select) => {
    setTimeout(() => {
      try {
        const el = box.current;
        if (!el || el.readOnly) return;
        el.focus({ preventScroll: true });
        if (select) el.select();
      } catch (e) {}
    }, 0);
  };
  // keypad open: the step's message and button end above the keypad; closed: a message or a new step born
  // below the screen comes into view (as AgesTab.jsx)
  function lift(which = step) {
    setTimeout(() => {
      try {
        const st = stepRefs.current[which];
        if (!st) return;
        const end = st.querySelector('.wln-act') || st.querySelector('.fb, .feedback-warn') || st;
        const k = document.querySelector('.kp');
        if (k && kpOpen()) {
          const below = end.getBoundingClientRect().bottom + 12 - k.getBoundingClientRect().top;
          const room = (answerBox(st) || st).getBoundingClientRect().top - 70;
          const by = Math.min(below, room);
          if (by > 0) window.scrollBy(0, by);
          return;
        }
        const tb = document.querySelector('.mp-topbar');
        const bar = (tb ? tb.getBoundingClientRect().height : 0) + 8;
        const by = Math.min(end.getBoundingClientRect().bottom - (window.innerHeight - 8), stepHead(st).getBoundingClientRect().top - bar);
        if (by > 1) window.scrollBy(0, by);
      } catch (e) {}
    }, 70);
  }
  function showEnd() {
    setTimeout(() => {
      try {
        const el = cardRef.current && (cardRef.current.parentNode.querySelector('.wln-win .btn.bp') || cardRef.current.parentNode.querySelector('.wln-new'));
        if (!el) return;
        const by = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
        if (by > 1) window.scrollBy(0, by);
      } catch (e) {}
    }, 120);
  }
  const blur = () => { try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {} };

  function tapLine(i) {
    if (over || step !== 1 || checked.includes(i)) return;
    lastAct.current = performance.now();
    const r = checkLine(i, ex);
    if (r.ok) {
      setStep(2); setMsg(null); setTries(0);
      if (fine() || kpOpen()) focus();
      lift(2);
      return;
    }
    setChecked((c) => [...c, i]);
    say('err', r.msg);
    lift(1);
  }
  function verify() {
    if (over || step !== 2) return;
    lastAct.current = performance.now();
    const r = checkX(xv, ex);
    if (r.ok) { setMsg(null); setWon(true); setCount((n) => n + 1); blur(); showEnd(); return; }
    // the same wrong x again: its message as a yellow note, not a new try (the runtime counts a red one again)
    if (r.format || lastBad.current === xv.trim()) say('warn', r.msg);
    else { lastBad.current = xv.trim(); setTries((n) => n + 1); say('err', r.msg); }
    if (fine() || kpOpen()) focus(!r.format);
    lift(2);
  }
  function reveal() {
    lastAct.current = performance.now();
    setShown(true); setMsg(null); blur(); showEnd();
  }
  function fresh() {
    lastAct.current = performance.now();
    setEx(draw()); setStep(1); setChecked([]); setXv(''); lastBad.current = '';
    setMsg(null); setTries(0); setWon(false); setShown(false);
    setTimeout(() => {
      try {
        const p = cardRef.current && cardRef.current.closest('[role="tabpanel"]');
        if (!p) return;
        const y = Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68);
        if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  // plain functions, not components (a component made in render would mount its message again on every key)
  const msgOf = (s) => (msg && step === s && !over
    ? <div key={msg.n} className={msg.kind === 'err' ? 'fb err wln-msg' : 'feedback-warn nw-warn wln-msg'}><Rich text={msg.text} /></div>
    : null);
  const setRef = (s) => (el) => { stepRefs.current[s] = el; };
  const found = step > 1 || over;

  return (
    <>
      <div className={`card nw-card wln-card${over ? ' wln-over' : ''}`} ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">{TAG}</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask">{ASK}</p>

        {/* step 1: the student's sheet */}
        <div className={`step-card wln-step${step > 1 ? ' done' : ''}`} key={`s1-${ex.n}`} ref={setRef(1)}>
          <span className="step-label wln-lbl">{LABELS[1]}</span>
          {!found && <p className="wln-ask">{ASK1}</p>}
          <div className="wln-sheet" role="group" aria-label="הפתרון של התלמיד">
            <div className="wln-row wln-eq"><span className="wln-s"><M s={ex.lines[0].s} /></span></div>
            {ex.lines.slice(1).map((l, j) => {
              const i = j + 1;
              const ok = checked.includes(i);
              const bad = found && i === ex.e;
              const cls = `wln-row wln-line${ok ? ' wln-ok' : ''}${bad ? ' wln-bad' : ''}${found && !bad ? ' wln-rest' : ''}`;
              return (
                <button type="button" key={`${ex.n}-${i}`} className={cls} disabled={found || ok} aria-pressed={bad}
                  onClick={() => tapLine(i)}>
                  <span className="wln-op">
                    <svg className="wln-arr" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1.5v8M2.5 6.5 6 10l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    <Rich text={l.op} />
                  </span>
                  <span className="wln-s"><M s={l.s} /></span>
                  {ok && <span className="wln-tag wln-tag-ok">חשבון נכון</span>}
                  {bad && <span className="wln-tag wln-tag-bad">כאן הטעות</span>}
                </button>
              );
            })}
          </div>
          {msgOf(1)}
        </div>

        {/* step 2: x */}
        {step >= 2 && (
          <div className={`step-card wln-step wln-in${won ? ' wln-won' : ''}`} key={`s2-${ex.n}`} ref={setRef(2)} data-kp-scope="">
            <span className="step-label wln-lbl">{LABELS[2]}</span>
            <p className="wln-ask"><Rich text={ex.ask2} /></p>
            <SolveInSteps key={`${ex.n}-sis`} equation={ex.eq} standard={ex.eq} locked={over} onSolved={(v) => { setXv(v); setMsg(null); }} />
            <div className="wln-xrow" dir="ltr">
              <span className="wln-xl"><M s="x =" /></span>
              <input {...BOX} key={`${ex.n}-x`} ref={box} dir="ltr" inputMode="decimal"
                className={`nw-wk-in wln-x${won ? ' wln-good' : ''}`} value={xv} readOnly={over} maxLength={8}
                aria-label="x" data-kp-mode="num"
                onChange={(e) => { setXv(e.target.value); if (msg && msg.kind === 'warn') setMsg(null); }}
                onKeyDown={(e) => { if (e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat) verify(); }} />
            </div>
            {msgOf(2)}
            {!over && (
              <div className="action-row wln-act">
                <button type="button" className="btn bp wln-go" data-kp-ok="" onClick={verify}>בדיקה</button>
                {tries >= 3 && <button type="button" className="btn nw-show wln-show" onClick={reveal}>הצגת הפתרון</button>}
              </div>
            )}
          </div>
        )}

        {shown && (
          <div className="wln-shown">
            <p><Rich text={ex.win.replace('כל הכבוד! ', '')} /></p>
            <Steps steps={ex.steps} />
          </div>
        )}
      </div>

      {won && (
        <div className="banner nw-banner wln-win">
          <Rich text={ex.win} />
          <p className="wln-fix"><Rich text={ex.fix} /></p>
          <Steps steps={ex.steps} />
          <button type="button" className="btn bp wln-new" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {shown && <div className="center nw-go"><button type="button" className="btn bp nw-new wln-new" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button type="button" className="btn nw-other wln-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
