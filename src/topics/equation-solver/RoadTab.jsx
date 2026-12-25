'use client';
/* "המפגש על הכביש" (qtypes es-5-2-e): a chip of tab "תרגול נוסף" in chapter "5. שאלות מילוליות"
   (mounted by ./ChapterHost.jsx; link ?ch=5. שאלות מילוליות&sub=תרגול נוסף&type=road).
   1 "מנחשים": a typed guess (NOT a check: its block is not a .step-card; a bad format is feedback-warn).
   2 "מזיזים את הזמן" (a time slider in half hours moves the two movers on an SVG road; a readout says how far
   each went and the gap; not a check; "ממשיכים לזמן המדויק" goes on, the slider stays live) and 3 "הזמן המדויק" (typed, a check: right → banner, wrong →
   fb err; 3 wrong tries → "הצגת הפתרון"). After the win the road shows the exact meeting time.
   Step 3 may also be solved: the student writes the equation in t and solves it step by step (SolveInSteps, the same
   wish as board #190); the time is then written into the answer box.
   Road: A starts at the right end (RTL reading), B at the left; each mover's travelled part is painted in its
   colour under the road; place names sit under those, never on a line.
   Logic: ./road.js. Styles: src/styles/qt-es-5-2-e.css (classes rd-*). Brief: design/qtypes-build/
   _night-build/brief-es-5-2-e.md. */
import React, { useEffect, useRef, useState } from 'react';
import { M, Rich } from '../new/rich';
import { num } from '../new/core.js';
import { deck as makeDeck, readGuess, checkT, checkEqT, at, STEP, TAG, ASK, ASK1, ASK2, ASK3, ASK_EQ, LABELS } from './road';
import SolveInSteps from '@/components/eqbox/SolveInSteps';
import { answerBox, stepHead } from '@/components/eqbox/solve-steps';
import '@/styles/qt-es-5-2-e.css';

const GUARD_MS = 350;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => { try { return document.documentElement.classList.contains('kp-open'); } catch (e) { return false; } };
const X0 = 26, X1 = 294;   // the road's ends in the drawing (viewBox 320 wide)

function Steps({ steps }) {
  return (
    <div className="nw-sol">
      <div className="nw-sol-t">דרך הפתרון</div>
      <ol className="nw-steps">{steps.map((s, i) => <li key={i}><span><Rich text={s} /></span></li>)}</ol>
    </div>
  );
}

/* a mover, drawn around (0, 0), facing right; flip = facing left */
function Mover({ icon, x, y, flip, cls }) {
  const t = `translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}`;
  if (icon === 'p') {
    return (
      <g className={`rd-mv ${cls}`} transform={`translate(${x} ${y})`}>
        <circle r="11" className="rd-body" />
        <circle cy="-3.6" r="3.3" className="rd-person" />
        <path d="M-6 6.2 q0-6.2 6-6.2 q6 0 6 6.2 z" className="rd-person" />
      </g>
    );
  }
  if (icon === 'car') {
    return (
      <g className={`rd-mv ${cls}`} transform={t}>
        <path className="rd-body" d="M-15 3 v-5 q0-3 3-3 h4 l5-5 h10 q2 0 3.5 2 l4 3 q4 0.5 5 3 v5 z" />
        <path className="rd-glass" d="M-6.5 -5.5 l3.5-3.5 h5 v3.5 z M4 -9 h2.5 q1 0 2 1.2 l2.6 2.3 h-7.1 z" />
        <circle cx="-8" cy="4" r="3.3" className="rd-wheel" /><circle cx="9" cy="4" r="3.3" className="rd-wheel" />
      </g>
    );
  }
  // truck / bus: a long box with a cab
  return (
    <g className={`rd-mv ${cls}`} transform={t}>
      {icon === 'bus'
        ? <><rect className="rd-body" x="-18" y="-11" width="36" height="15" rx="3.5" />
          <path className="rd-glass" d="M-14 -8 h6 v5 h-6 z M-5 -8 h6 v5 h-6 z M4 -8 h6 v5 h-6 z M12.5 -8 h3 v7 h-3 z" /></>
        : <><rect className="rd-body" x="-18" y="-12" width="24" height="16" rx="2" />
          <path className="rd-body" d="M7 4 v-12 h6 q2 0 3 2 l2.5 4 v6 z" />
          <path className="rd-glass" d="M9.5 -6.5 h3.2 l2.2 3.6 h-5.4 z" /></>}
      <circle cx="-11" cy="4.5" r="3.3" className="rd-wheel" /><circle cx="11" cy="4.5" r="3.3" className="rd-wheel" />
    </g>
  );
}

function Road({ ex, t }) {
  const p = at(t, ex);
  const k = (X1 - X0) / ex.D;
  const ax = X1 - p.d1 * k, bx = X0 + p.d2 * k;
  return (
    <svg className={`rd-svg${p.met ? ' is-met' : ''}`} viewBox="0 0 320 118" role="img"
      aria-label={`אחרי ${num(t)} שעות: ${ex.A.n} ${num(p.d1)} ק״מ, ${ex.B.n} ${num(p.d2)} ק״מ`}>
      <rect x={X0 - 10} y="40" width={X1 - X0 + 20} height="34" rx="9" className="rd-asphalt" />
      <line x1={X0} x2={X1} y1="57" y2="57" className="rd-mid" />
      {/* the travelled parts, under the road (two rows: after they pass, the parts overlap) */}
      <line x1={X1} x2={ax} y1="83" y2="83" className="rd-trail rd-a" />
      <line x1={X0} x2={bx} y1="91" y2="91" className="rd-trail rd-b" />
      <circle cx={X1} cy="57" r="4.5" className="rd-end" /><circle cx={X0} cy="57" r="4.5" className="rd-end" />
      <text x={X1 + 6} y="111" textAnchor="end" className="rd-place">{ex.ends[0]}</text>
      <text x={X0 - 6} y="111" textAnchor="start" className="rd-place">{ex.ends[1]}</text>
      <Mover icon={ex.B.icon} x={bx} y="66" cls="rd-b" />
      <Mover icon={ex.A.icon} x={ax} y="49" flip cls="rd-a" />
    </svg>
  );
}

export default function RoadTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [step, setStep] = useState(1);     // 1 guess, 2 slider, 3 slider + exact time
  const [guessIn, setGuessIn] = useState('');
  const [guess, setGuess] = useState(null);
  const [t, setT] = useState(0);
  const [tv, setTv] = useState('');
  const [msg, setMsg] = useState(null);    // { kind, text, n, at: 1 | 3 }
  const [tries, setTries] = useState(0);
  const [won, setWon] = useState(false);
  const [shown, setShown] = useState(false);
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const cardRef = useRef(null);
  const s2Ref = useRef(null);
  const s3Ref = useRef(null);
  const boxes = useRef({});
  const lastAct = useRef(0);
  const lastBad = useRef('');
  const over = won || shown;

  useEffect(() => {
    const guard = (e) => {
      const el = e.target && e.target.closest && e.target.closest('.rd-go, .rd-new, .rd-other, .rd-show');
      if (!el || !cardRef.current || !cardRef.current.parentNode.contains(el)) return;
      if (performance.now() - lastAct.current < GUARD_MS) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  const say = (kind, text, where) => setMsg({ kind, text, n: ++seq.current, at: where });
  const focus = (key, select) => setTimeout(() => {
    try { const el = boxes.current[key]; if (!el || el.readOnly) return; el.focus({ preventScroll: true }); if (select) el.select(); } catch (e) {}
  }, 0);
  const blur = () => { try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {} };
  function lift(el, smooth = true) {
    setTimeout(() => {
      try {
        if (!el) return;
        const k = document.querySelector('.kp');
        if (k && kpOpen()) {
          const end = el.querySelector('.rd-act') || el;
          const below = end.getBoundingClientRect().bottom + 12 - k.getBoundingClientRect().top;
          const room = (answerBox(el) || el).getBoundingClientRect().top - 70;
          const by = Math.min(below, room);
          if (by > 0) window.scrollBy(0, by);
          return;
        }
        const tb = document.querySelector('.mp-topbar');
        const bar = (tb ? tb.getBoundingClientRect().height : 0) + 8;
        const r = el.getBoundingClientRect();
        const by = Math.min(r.bottom - (window.innerHeight - 12), stepHead(el).getBoundingClientRect().top - bar);
        if (by > 1) window.scrollBy({ top: by, behavior: smooth ? 'smooth' : 'auto' });
      } catch (e) {}
    }, 90);
  }
  function showEnd() {
    setTimeout(() => {
      try {
        const el = cardRef.current && (cardRef.current.parentNode.querySelector('.rd-win .btn.bp') || cardRef.current.parentNode.querySelector('.rd-new'));
        if (!el) return;
        const by = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
        if (by > 1) window.scrollBy(0, by);
      } catch (e) {}
    }, 120);
  }

  function go1() {
    if (step !== 1) return;
    lastAct.current = performance.now();
    const r = readGuess(guessIn, ex);
    if (!r.ok) { say('warn', r.msg, 1); if (fine() || kpOpen()) focus('g', true); return; }
    setGuess(r.v); setT(r.start); setMsg(null); setStep(2); blur(); lift(s2Ref.current);
  }
  function go3() {
    if (step !== 3 || over) return;
    lastAct.current = performance.now();
    const r = checkT(tv, ex);
    if (r.ok) { setMsg(null); setWon(true); setT(ex.t0); setCount((n) => n + 1); blur(); showEnd(); return; }
    // the same wrong answer again: its message as a yellow note, not a new try (the runtime counts a red one again)
    if (r.format || lastBad.current === tv.trim()) say('warn', r.msg, 3);
    else { lastBad.current = tv.trim(); setTries((n) => n + 1); say('err', r.msg, 3); }
    if (fine() || kpOpen()) focus('t', !r.format);
    lift(s3Ref.current, false);
  }
  function go2() {
    if (step !== 2) return;
    lastAct.current = performance.now();
    setStep(3); if (fine()) focus('t'); lift(s3Ref.current);
  }
  function reveal() { lastAct.current = performance.now(); setShown(true); setT(ex.t0); setMsg(null); blur(); showEnd(); }
  function slide(v) {
    if (step < 2 || over) return;
    setT(Math.max(0, Math.min(ex.tMax, Math.round(v / STEP) * STEP)));
  }
  function fresh() {
    lastAct.current = performance.now();
    setEx(deck.current()); setStep(1); setGuessIn(''); setGuess(null); setT(0); setTv(''); setMsg(null); setTries(0); setWon(false); setShown(false); lastBad.current = '';
    setTimeout(() => {
      try {
        const p = cardRef.current && cardRef.current.closest('[role="tabpanel"]');
        if (!p) return;
        const y = Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68);
        if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  const msgOf = (where) => (msg && msg.at === where && !over
    ? <div key={msg.n} className={msg.kind === 'err' ? 'fb err rd-msg' : 'feedback-warn nw-warn rd-msg'}><Rich text={msg.text} /></div>
    : null);
  const p = at(t, ex);
  const gapLine = p.met ? 'נפגשו!' : p.past ? 'עברו זה את זה' : `ביניהם [[${num(p.gap)}]] ק״מ`;
  const ticks = Array.from({ length: ex.tMax + 1 }, (_, i) => i);
  const guessLine = guess == null ? '' : Math.abs(guess - ex.t0) < 1e-9 ? 'ניחשתם בדיוק!' : `הניחוש שלכם היה [[${num(guess)}]] שעות`;

  return (
    <>
      <div className={`card nw-card rd-card${over ? ' rd-over' : ''}`} ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">{TAG}</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask">{ASK}</p>

        <div className="rd-story" key={`st-${ex.n}`}>
          {ex.story.map((s, i) => <p key={i} className={i ? 'rd-q' : 'rd-set'}><Rich text={s} /></p>)}
        </div>

        {/* 1: the guess (not a check) */}
        <div className="rd-step" key={`s1-${ex.n}`} data-kp-scope="">
          <span className="rd-lbl">{LABELS[1]}</span>
          {step === 1 ? (
            <>
              <p className="rd-ask">{ASK1}</p>
              <div className="rd-row">
                <input type="text" inputMode="decimal" autoComplete="off" dir="ltr" className="nw-wk-in rd-gin"
                  ref={(el) => { boxes.current.g = el; }} value={guessIn} maxLength={6} aria-label="הניחוש שלכם בשעות" data-kp-mode="num"
                  onChange={(e) => { setGuessIn(e.target.value); if (msg) setMsg(null); }}
                  onKeyDown={(e) => { if (e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat) go1(); }} />
                <span className="rd-unit">שעות</span>
                <button type="button" className="btn bp rd-go" data-kp-ok="" onClick={go1}>ממשיכים לכביש</button>
              </div>
              {msgOf(1)}
            </>
          ) : <p className="rd-past"><Rich text={`הניחוש: [[${num(guess)}]] שעות`} /></p>}
        </div>

        {step >= 2 && (
          <>
            {/* 2: the slider (not a check) */}
            <div className="rd-step rd-in" key={`s2-${ex.n}`} ref={s2Ref}>
              <span className="rd-lbl">{LABELS[2]}</span>
              {!over && <p className="rd-ask">{ASK2}</p>}
              <div className="rd-stage">
                <Road ex={ex} t={t} />
                <div className="rd-read">
                  <span className="rd-r rd-a">{ex.A.n} {ex.A.f ? 'עברה' : 'עבר'} <span className="rd-km"><Rich text={`[[${num(p.d1)}]] ק״מ`} /></span></span>
                  <span className={`rd-r rd-gap${p.met ? ' is-met' : ''}`}><Rich text={gapLine} /></span>
                  <span className="rd-r rd-b">{ex.B.n} {ex.B.f ? 'עברה' : 'עבר'} <span className="rd-km"><Rich text={`[[${num(p.d2)}]] ק״מ`} /></span></span>
                </div>
              </div>
              <div className="rd-time"><Rich text={`הזמן: [[${num(t)}]] שעות`} /></div>
              <div className="rd-slide" dir="ltr">
                <button type="button" className="rd-sbtn" aria-label="חצי שעה פחות" disabled={over || t <= 0} onClick={() => slide(t - STEP)}>−</button>
                <div className="rd-track">
                  <input type="range" className="rd-range" min={0} max={ex.tMax} step={over ? 0.25 : STEP} value={t} disabled={over}
                    aria-label="הזמן בשעות" aria-valuetext={`${num(t)} שעות`} style={{ '--rd-p': `${(t / ex.tMax) * 100}%` }}
                    onChange={(e) => slide(Number(e.target.value))} />
                  <div className="rd-ticks">{ticks.map((h) => <span key={h} style={{ left: `${(h / ex.tMax) * 100}%` }}>{h}</span>)}</div>
                </div>
                <button type="button" className="rd-sbtn" aria-label="חצי שעה יותר" disabled={over || t >= ex.tMax} onClick={() => slide(t + STEP)}>+</button>
              </div>
            </div>

            {step === 2 && (
              <div className="rd-act rd-on">
                <button type="button" className="btn bp rd-go" onClick={go2}>ממשיכים לזמן המדויק</button>
              </div>
            )}
          </>
        )}

        {step >= 3 && (
          <>
            {/* 3: the exact time (the check) */}
            <div className={`step-card rd-check rd-in${won ? ' rd-won' : ''}`} key={`s3-${ex.n}`} ref={s3Ref} data-kp-scope="">
              <span className="step-label rd-lbl">{LABELS[3]}</span>
              <p className="rd-ask"><Rich text={ASK3} /></p>
              <SolveInSteps key={`${ex.n}-sis`} standard={ex.eq} locked={over} onSolved={(v) => { setTv(v); setMsg(null); }}
                write={{ ask: ASK_EQ, check: (s) => checkEqT(s, ex), letter: 't', extras: '× ÷' }} />
              <div className="rd-row" dir="ltr">
                <span className="rd-tl" dir="ltr"><M s="t =" /></span>
                <input type="text" inputMode="decimal" autoComplete="off" dir="ltr" className={`nw-wk-in rd-tin${won ? ' ok' : ''}`}
                  ref={(el) => { boxes.current.t = el; }} value={tv} readOnly={over} maxLength={8} aria-label="הזמן המדויק בשעות" data-kp-mode="num"
                  onChange={(e) => { setTv(e.target.value); if (msg && msg.kind === 'warn') setMsg(null); }}
                  onKeyDown={(e) => { if (e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat) go3(); }} />
                <span className="rd-unit">שעות</span>
              </div>
              {msgOf(3)}
              {!over && (
                <div className="action-row rd-act">
                  <button type="button" className="btn bp rd-go" data-kp-ok="" onClick={go3}>בדיקה</button>
                  {tries >= 3 && <button type="button" className="btn nw-show rd-show" onClick={reveal}>הצגת הפתרון</button>}
                </div>
              )}
            </div>
          </>
        )}

        {shown && <Steps steps={ex.steps} />}
      </div>

      {won && (
        <div className="banner nw-banner rd-win">
          <Rich text={ex.win} />
          {guessLine && <p className="rd-gl"><Rich text={guessLine} /></p>}
          <Steps steps={ex.steps} />
          <button type="button" className="btn bp rd-new" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {shown && <div className="center nw-go"><button type="button" className="btn bp nw-new rd-new" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button type="button" className="btn nw-other rd-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
