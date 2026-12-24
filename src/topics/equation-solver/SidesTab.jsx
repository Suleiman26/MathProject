'use client';
/* "איפה האגפים נפגשים?" (qtypes es-4-2-e): a chip of tab "תרגול נוסף" in chapter "4. פתרון משוואות"
   (ChapterHost.jsx's ChapterMore; link ?ch=4. פתרון משוואות&sub=תרגול נוסף&type=sides).
   Each side of the equation is a column as tall as its value (two HTML bars, teal = left side, violet = right).
   1 "מנחשים": a typed guess 0…10, NOT a check (its block is not a .step-card, a bad format is feedback-warn).
   2 "בודקים במחוון": an x slider (LTR 0…10, − / + buttons) starts at the guess; the columns follow it; the button
     "בדיקה: כאן הם שווים" checks (equal → .step-card.done = one ok, else fb err = one bad).
   3 "מה קורה מסביב?": the slider stays at x0; one pick of two sides (right → banner, wrong → fb err with the reason;
     the exercise ends either way).
   Logic: ./sides.js. Styles: src/styles/qt-es-4-2-e.css (classes sds-*). Brief: design/qtypes-build/
   _night-build/brief-es-4-2-e.md. */
import React, { useEffect, useRef, useState } from 'react';
import { M, Rich } from '../new/rich';
import { deck as makeDeck, readGuess, checkAt, pickSide, liveLine, val, XMIN, XMAX, TAG, ASK, ASK1, ASK2, LABELS } from './sides';
import '@/styles/qt-es-4-2-e.css';

const GUARD_MS = 350;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => { try { return document.documentElement.classList.contains('kp-open'); } catch (e) { return false; } };
const TICKS = Array.from({ length: XMAX - XMIN + 1 }, (_, i) => XMIN + i);

function Columns({ ex, x, eqNow }) {
  const vals = [val(ex.L, x), val(ex.R, x)];
  // one scale for the whole slider, so a column's height means the same at every x
  const top = Math.max(...TICKS.map((t) => Math.max(val(ex.L, t), val(ex.R, t))), 1);
  return (
    // dir=ltr: the columns stand in the order of the equation, each above its own side's name (board #187)
    <div className={`sds-chart${eqNow ? ' is-eq' : ''}`} dir="ltr" aria-hidden="true">
      {vals.map((v, i) => (
        <div key={i} className={`sds-col sds-c${i}`}>
          <span className="sds-val" dir="ltr">{v}</span>
          <span className="sds-bar" style={{ height: `${Math.max(3, (v / top) * 100)}%` }} />
        </div>
      ))}
      {eqNow && <span className="sds-eqsign">=</span>}
    </div>
  );
}

export default function SidesTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [step, setStep] = useState(1);
  const [guessIn, setGuessIn] = useState('');
  const [guess, setGuess] = useState(null);
  const [x, setX] = useState(0);
  const [msg, setMsg] = useState(null);          // { kind: 'err' | 'warn', text, n }
  const [pick, setPick] = useState(null);        // { i, ok, msg }
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const cardRef = useRef(null);
  const stepRefs = useRef({});
  const boxRef = useRef(null);
  const lastAct = useRef(0);
  const won = !!(pick && pick.ok);
  const over = !!pick;

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.sds-go, .sds-opt, .sds-new, .sds-other');
      if (!t || !cardRef.current || !cardRef.current.parentNode.contains(t)) return;
      if (performance.now() - lastAct.current < GUARD_MS) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  const say = (kind, text) => setMsg({ kind, text, n: ++seq.current });
  function lift(which) {
    setTimeout(() => {
      try {
        const st = stepRefs.current[which];
        if (!st) return;
        const tb = document.querySelector('.mp-topbar');
        const bar = (tb ? tb.getBoundingClientRect().height : 0) + 8;
        const by = Math.min(st.getBoundingClientRect().bottom - (window.innerHeight - 12), st.getBoundingClientRect().top - bar);
        if (by > 1) window.scrollBy({ top: by, behavior: 'smooth' });
      } catch (e) {}
    }, 90);
  }
  const blur = () => { try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {} };

  function go1() {
    if (step !== 1) return;
    lastAct.current = performance.now();
    const r = readGuess(guessIn);
    if (!r.ok) {
      say('warn', r.msg);
      if (fine() || kpOpen()) { try { boxRef.current.focus({ preventScroll: true }); boxRef.current.select(); } catch (e) {} }
      return;
    }
    setGuess(r.v); setX(Math.round(r.v)); setMsg(null); setStep(2); blur(); lift(2);
  }
  function go2() {
    if (step !== 2 || over) return;
    lastAct.current = performance.now();
    const r = checkAt(x, ex);
    if (!r.ok) { say('err', r.msg); return; }
    setMsg(null); setStep(3); lift(3);
  }
  function choose(i) {
    if (step !== 3 || over) return;
    lastAct.current = performance.now();
    const r = pickSide(i, ex);
    setPick({ i, ...r });
    if (r.ok) setCount((n) => n + 1);
    setTimeout(() => {
      try {
        const el = cardRef.current && (cardRef.current.parentNode.querySelector('.sds-win .btn.bp') || cardRef.current.parentNode.querySelector('.sds-new'));
        if (!el) return;
        const by = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
        if (by > 1) window.scrollBy({ top: by, behavior: 'smooth' });
      } catch (e) {}
    }, 120);
  }
  function move(v) {
    if (step !== 2) return;
    const n = Math.max(XMIN, Math.min(XMAX, v));
    setX(n);
    if (msg) setMsg(null);
  }
  function fresh() {
    lastAct.current = performance.now();
    setEx(deck.current()); setStep(1); setGuessIn(''); setGuess(null); setX(0); setMsg(null); setPick(null);
    setTimeout(() => {
      try {
        const p = cardRef.current && cardRef.current.closest('[role="tabpanel"]');
        if (!p) return;
        const y = Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68);
        if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  const xs = step >= 3 ? ex.x0 : x;
  const eqNow = step >= 2 && val(ex.L, xs) === val(ex.R, xs);
  const msgOf = (s) => (msg && step === s && !over
    ? <div key={msg.n} className={msg.kind === 'err' ? 'fb err sds-msg' : 'feedback-warn nw-warn sds-msg'}><Rich text={msg.text} /></div>
    : null);
  const setRef = (s) => (el) => { stepRefs.current[s] = el; };
  const guessLine = guess == null ? '' : guess === ex.x0 ? 'ניחשתם בדיוק!' : `הניחוש שלכם היה [[${guess}]]`;

  return (
    <>
      <div className={`card nw-card sds-card${over ? ' sds-over' : ''}`} ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">{TAG}</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask"><Rich text={ASK} /></p>

        <div className="sds-eq" dir="ltr" key={`eq-${ex.n}`}>
          <span className="sds-side sds-s0"><M s={ex.lt} /></span>
          <span className="sds-eqs">=</span>
          <span className="sds-side sds-s1"><M s={ex.rt} /></span>
        </div>

        {/* 1: the guess (not a check) */}
        <div className={`sds-step${step > 1 ? ' is-past' : ''}`} key={`s1-${ex.n}`} ref={setRef(1)} data-kp-scope="">
          <span className="sds-lbl">{LABELS[1]}</span>
          {step === 1 ? (
            <>
              <p className="sds-ask"><Rich text={ASK1} /></p>
              <div className="sds-grow" dir="ltr">
                <span className="sds-xl"><M s="x =" /></span>
                <input ref={boxRef} type="text" inputMode="numeric" autoComplete="off" dir="ltr" className="nw-wk-in sds-gin"
                  value={guessIn} maxLength={4} aria-label="הניחוש שלכם ל-x" data-kp-mode="num"
                  onChange={(e) => { setGuessIn(e.target.value); if (msg) setMsg(null); }}
                  onKeyDown={(e) => { if (e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat) go1(); }} />
                <button type="button" className="btn bp sds-go" data-kp-ok="" onClick={go1}>ממשיכים למחוון</button>
              </div>
              {msgOf(1)}
            </>
          ) : (
            <p className="sds-past"><Rich text={`הניחוש: [[x = ${guess}]]`} /></p>
          )}
        </div>

        {/* 2: the slider and the columns */}
        {step >= 2 && (
          <div className={`step-card sds-check sds-in${step > 2 ? ' done' : ''}`} key={`s2-${ex.n}`} ref={setRef(2)}>
            <span className="step-label sds-lbl">{LABELS[2]}</span>
            <p className="sds-ask">{step === 2 ? <Rich text={ASK2} /> : <Rich text={ex.win.replace(/^כל הכבוד! /, '')} />}</p>
            <div className="sds-stage">
              <Columns ex={ex} x={xs} eqNow={eqNow} />
              <div className="sds-names" dir="ltr">
                <span className="sds-name sds-s0"><M s={ex.lt} /></span>
                <span className="sds-name sds-s1"><M s={ex.rt} /></span>
              </div>
            </div>
            <p className="sds-live" aria-live="polite"><Rich text={liveLine(xs, ex)} /></p>
            <div className="sds-slide" dir="ltr">
              <button type="button" className="sds-step-btn" aria-label="x פחות 1" disabled={step !== 2 || xs <= XMIN} onClick={() => move(x - 1)}>−</button>
              <div className="sds-track">
                <input type="range" className="sds-range" min={XMIN} max={XMAX} step={1} value={xs} disabled={step !== 2}
                  aria-label="הערך של x" aria-valuetext={`x = ${xs}`}
                  style={{ '--sds-p': `${((xs - XMIN) / (XMAX - XMIN)) * 100}%` }}
                  onChange={(e) => move(Number(e.target.value))} />
                <div className="sds-ticks">{TICKS.map((t) => <span key={t} className={t === xs ? 'on' : ''}>{t}</span>)}</div>
              </div>
              <button type="button" className="sds-step-btn" aria-label="x ועוד 1" disabled={step !== 2 || xs >= XMAX} onClick={() => move(x + 1)}>+</button>
            </div>
            {msgOf(2)}
            {step === 2 && (
              <div className="action-row sds-act">
                <button type="button" className="btn bp sds-go" onClick={go2}>בדיקה: כאן הם שווים</button>
              </div>
            )}
          </div>
        )}

        {/* 3: what happens around x0 (one pick) */}
        {step >= 3 && (
          <div className={`step-card sds-check sds-in${won ? ' sds-won' : ''}`} key={`s3-${ex.n}`} ref={setRef(3)}>
            <span className="step-label sds-lbl">{LABELS[3]}</span>
            <p className="sds-ask"><Rich text={ex.q3} /></p>
            <div className="sds-opts" dir="ltr">
              {ex.opts.map((o, i) => {
                const st = !pick ? '' : i === ex.answer ? ' is-right' : i === pick.i ? ' is-wrong' : ' is-dim';
                return (
                  <button key={i} type="button" className={`sds-opt sds-o${i}${st}`} disabled={over} onClick={() => choose(i)}>
                    <M s={o} />
                  </button>
                );
              })}
            </div>
            {pick && !pick.ok && <div className="fb err sds-msg"><Rich text={pick.msg} /></div>}
          </div>
        )}
      </div>

      {won && (
        <div className="banner nw-banner sds-win">
          <Rich text={ex.win} />
          <p className="sds-why"><Rich text={ex.why} /></p>
          {guessLine && <p className="sds-why"><Rich text={guessLine} /></p>}
          <button type="button" className="btn bp sds-new" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {over && !won && <div className="center nw-go"><button type="button" className="btn bp nw-new sds-new" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button type="button" className="btn nw-other sds-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
