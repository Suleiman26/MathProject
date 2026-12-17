'use client';
/* "מצאו את הטעות בפתרון" (qtypes es-4-2-c): a chip of tab "תרגול נוסף" in chapter "4. פתרון משוואות"
   (ChapterHost.jsx's ChapterMore; link ?ch=4. פתרון משוואות&sub=תרגול נוסף&type=mistake).
   A student's solution on a sheet, line by line, the operation written above each line. Three notebook steps,
   each appears when the one above is done:
   1 "מוצאים את השורה השגויה": tap the line whose arithmetic is wrong (a right line tapped = one bad; it is then
     marked as checked and cannot be tapped again), 2 "פותרים נכון": x, 3 "בודקים בהצבה": what both sides equal.
   A step that passes turns .step-card.done (one ok); a wrong try shows fb err (one bad), a format problem
   feedback-warn (not a try); step 3 right draws the banner. 3 wrong tries in step 2 or 3 → "הצגת הפתרון".
   Steps 2 and 3 are keypad scopes (data-kp-scope).
   Logic: ./wrongLine.js. Styles: src/styles/qt-es-4-2-c.css (classes wln-*). Brief: design/qtypes-build/
   _night-build/brief-es-4-2-c.md. */
import React, { useEffect, useRef, useState } from 'react';
import { M, Rich } from '../new/rich';
import { deck as makeDeck, checkLine, checkX, checkV, TAG, ASK, ASKS, LABELS } from './wrongLine';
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

export default function WrongLineTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [step, setStep] = useState(1);
  const [checked, setChecked] = useState([]);   // right lines the student tapped
  const [xv, setXv] = useState('');
  const [vv, setVv] = useState('');
  const [msg, setMsg] = useState(null);         // { kind: 'err' | 'warn', text, n }
  const [tries, setTries] = useState(0);
  const [won, setWon] = useState(false);
  const [shown, setShown] = useState(false);
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const cardRef = useRef(null);
  const stepRefs = useRef({});
  const boxes = useRef({});
  const lastAct = useRef(0);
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
  const focus = (key, select) => {
    setTimeout(() => {
      try {
        const el = boxes.current[key];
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
          const box = st.querySelector('input');
          const room = (box ? box.getBoundingClientRect().top : st.getBoundingClientRect().top) - 70;
          const by = Math.min(below, room);
          if (by > 0) window.scrollBy(0, by);
          return;
        }
        const tb = document.querySelector('.mp-topbar');
        const bar = (tb ? tb.getBoundingClientRect().height : 0) + 8;
        const by = Math.min(end.getBoundingClientRect().bottom - (window.innerHeight - 8), st.getBoundingClientRect().top - bar);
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

  function next(s) {
    setStep(s); setMsg(null); setTries(0);
    if (fine() || kpOpen()) focus(s === 2 ? 'x' : 'v');
    lift(s);
  }
  function wrong(text) { setTries((n) => n + 1); say('err', text); }

  function tapLine(i) {
    if (over || step !== 1 || checked.includes(i)) return;
    lastAct.current = performance.now();
    const r = checkLine(i, ex);
    if (r.ok) { next(2); return; }
    setChecked((c) => [...c, i]);
    say('err', r.msg);
    lift(1);
  }
  function verify(s) {
    if (over || s !== step) return;
    lastAct.current = performance.now();
    if (s === 2) {
      const r = checkX(xv, ex);
      if (r.ok) { next(3); return; }
      if (r.format) say('warn', r.msg); else wrong(r.msg);
      if (fine() || kpOpen()) focus('x', !r.format);
      lift(2);
      return;
    }
    const r = checkV(vv, ex);
    if (r.ok) { setMsg(null); setWon(true); setCount((n) => n + 1); blur(); showEnd(); return; }
    if (r.format) say('warn', r.msg); else wrong(r.msg);
    if (fine() || kpOpen()) focus('v', !r.format);
    lift(3);
  }
  function onEnter(e, s) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if (e.repeat) return;
    verify(s);
  }
  function reveal() {
    lastAct.current = performance.now();
    setShown(true); setMsg(null); blur(); showEnd();
  }
  function fresh() {
    lastAct.current = performance.now();
    setEx(deck.current()); setStep(1); setChecked([]); setXv(''); setVv('');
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
  const actOf = (s) => (step === s && !over ? (
    <div className="action-row wln-act">
      <button type="button" className="btn bp wln-go" data-kp-ok="" onClick={() => verify(s)}>בדיקה</button>
      {tries >= 3 && <button type="button" className="btn nw-show wln-show" onClick={reveal}>הצגת הפתרון</button>}
    </div>
  ) : null);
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
          {!found && <p className="wln-ask">{ASKS[1]}</p>}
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
                  {ok && <span className="wln-tag wln-tag-ok">נכונה</span>}
                  {bad && <span className="wln-tag wln-tag-bad">כאן הטעות</span>}
                </button>
              );
            })}
          </div>
          {msgOf(1)}
        </div>

        {/* step 2: x */}
        {step >= 2 && (
          <div className={`step-card wln-step wln-in${step > 2 ? ' done' : ''}`} key={`s2-${ex.n}`} ref={setRef(2)} data-kp-scope="">
            <span className="step-label wln-lbl">{LABELS[2]}</span>
            <p className="wln-ask">{ASKS[2]}</p>
            <div className="wln-xrow" dir="ltr">
              <span className="wln-xl"><M s="x =" /></span>
              <input {...BOX} key={`${ex.n}-x`} ref={(el) => { boxes.current.x = el; }} dir="ltr" inputMode="decimal"
                className={`nw-wk-in wln-x${step > 2 ? ' wln-good' : ''}`} value={xv} readOnly={over || step !== 2} maxLength={8}
                aria-label="x" data-kp-mode="num"
                onChange={(e) => { setXv(e.target.value); if (msg && msg.kind === 'warn') setMsg(null); }}
                onKeyDown={(e) => onEnter(e, 2)} />
            </div>
            {msgOf(2)}
            {actOf(2)}
          </div>
        )}

        {/* step 3: substitution */}
        {step >= 3 && (
          <div className={`step-card wln-step wln-in${won ? ' wln-won' : ''}`} key={`s3-${ex.n}`} ref={setRef(3)} data-kp-scope="">
            <span className="step-label wln-lbl">{LABELS[3]}</span>
            <p className="wln-ask"><Rich text={ex.ask3} /></p>
            <div className="wln-xrow wln-vrow" dir="rtl">
              <span className="wln-vl">בכל אגף יוצא</span>
              <input {...BOX} key={`${ex.n}-v`} ref={(el) => { boxes.current.v = el; }} dir="ltr" inputMode="decimal"
                className={`nw-wk-in wln-x${won ? ' wln-good' : ''}`} value={vv} readOnly={over || step !== 3} maxLength={8}
                aria-label="כמה יוצא בכל אגף" data-kp-mode="num"
                onChange={(e) => { setVv(e.target.value); if (msg && msg.kind === 'warn') setMsg(null); }}
                onKeyDown={(e) => onEnter(e, 3)} />
            </div>
            {msgOf(3)}
            {actOf(3)}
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
          <p className="wln-fix"><Rich text={ex.check} /></p>
          <Steps steps={ex.steps} />
          <button type="button" className="btn bp wln-new" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {shown && <div className="center nw-go"><button type="button" className="btn bp nw-new wln-new" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button type="button" className="btn nw-other wln-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
