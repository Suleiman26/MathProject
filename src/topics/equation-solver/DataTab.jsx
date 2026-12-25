'use client';
/* "חבילת הגלישה" (qtypes es-5-2-c): a chip of tab "תרגול נוסף" in chapter "5. שאלות מילוליות"
   (mounted by ./ChapterHost.jsx; link ?ch=5. שאלות מילוליות&sub=תרגול נוסף&type=data).
   A phone data-plan story with a small data meter (the package, what is used). Two notebook steps; the second
   appears when the first is done: 1 "כותבים משוואה" (typed, checked by VALUE), 2 "פותרים את המשוואה" (x).
   A step that passes turns .step-card.done (one ok); a wrong try shows fb err (one bad), a format problem
   feedback-warn (not a try); x right draws the banner (one win) and the meter fills to the answer. 3 wrong tries
   in a step → "הצגת הפתרון". Each step is its own keypad scope (data-kp-scope).
   Step 2: the student may also solve their own equation step by step (SolveInSteps, board #191); x is then written
   into the answer box.
   Logic: ./dataPlan.js. Styles: src/styles/qt-es-5-2-c.css (classes dpl-*). Brief: design/qtypes-build/
   _night-build/brief-es-5-2-c.md. */
import React, { useEffect, useRef, useState } from 'react';
import { M, Rich } from '../new/rich';
import { num } from '../new/core.js';
import { deck as makeDeck, checkEq, checkX, TAG, LABELS, ASK, ASK2 } from './dataPlan';
import SolveInSteps from '@/components/eqbox/SolveInSteps';
import { answerBox, stepHead } from '@/components/eqbox/solve-steps';
import '@/styles/qt-es-5-2-c.css';

const GUARD_MS = 350;
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => { try { return document.documentElement.classList.contains('kp-open'); } catch (e) { return false; } };
const BOX = { type: 'text', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };

function Steps({ steps }) {
  return (
    <div className="nw-sol">
      <div className="nw-sol-t">דרך הפתרון</div>
      <ol className="nw-steps">{steps.map((s, i) => <li key={i}><span><Rich text={s} /></span></li>)}</ol>
    </div>
  );
}

/* the phone's data meter: used out of the package, or what is left of it when the story tells that (after the win: after x0 days) */
function Meter({ ex, end }) {
  const now = ex.kind === 'now', word = now ? 'נשארו' : 'נוצלו';
  const v = now ? (end ? ex.L : ex.S) : (end ? ex.W : ex.U);
  const pct = Math.min(100, (v / ex.P) * 100);
  return (
    <div className={`dpl-meter${end ? ' is-end' : ''}`}>
      <div className="dpl-mtop">
        <span className="dpl-mt">{end ? <Rich text={`אחרי [[${ex.x0}]] ימים`} /> : 'עכשיו'}</span>
        <span className="dpl-mv"><Rich text={`${word} [[${num(v)}]] מתוך [[${ex.P}]] ג׳יגה`} /></span>
      </div>
      <div className="dpl-bar" dir="ltr" role="img" aria-label={`${word} ${num(v)} מתוך ${ex.P} ג׳יגה`}>
        <span className="dpl-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function DataTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [step, setStep] = useState(1);
  const [eq, setEq] = useState('');
  const [xv, setXv] = useState('');
  const [msg, setMsg] = useState(null);       // { kind: 'err' | 'warn', text, n }
  const [tries, setTries] = useState(0);
  const [won, setWon] = useState(false);
  const [shown, setShown] = useState(false);
  const [count, setCount] = useState(0);
  const seq = useRef(0);
  const cardRef = useRef(null);
  const stepRefs = useRef({});
  const boxes = useRef({});
  const lastAct = useRef(0);
  const lastBad = useRef('');
  const over = won || shown;

  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.dpl-go, .dpl-new, .dpl-other, .dpl-show');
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
  function lift(which = step) {
    setTimeout(() => {
      try {
        const st = stepRefs.current[which];
        if (!st) return;
        const end = st.querySelector('.dpl-act') || st;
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
        const el = cardRef.current && (cardRef.current.parentNode.querySelector('.dpl-win .btn.bp') || cardRef.current.parentNode.querySelector('.dpl-new'));
        if (!el) return;
        const by = el.getBoundingClientRect().bottom - (window.innerHeight - 12);
        if (by > 1) window.scrollBy(0, by);
      } catch (e) {}
    }, 120);
  }
  const blur = () => { try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {} };
  // the same wrong answer again: its message as a yellow note, not a new try (the runtime counts a red one again)
  function wrong(text, key) {
    if (lastBad.current === key) { say('warn', text); return; }
    lastBad.current = key; setTries((n) => n + 1); say('err', text);
  }

  function verify(s) {
    if (over || s !== step) return;
    lastAct.current = performance.now();
    if (s === 1) {
      const r = checkEq(eq, ex);
      if (r.ok) { setStep(2); setMsg(null); setTries(0); if (fine() || kpOpen()) focus('x'); lift(2); return; }
      if (r.format) say('warn', r.msg); else wrong(r.msg, `1|${eq.trim()}`);
      if (fine() || kpOpen()) focus('eq', !r.format);
      lift(1); return;
    }
    const r = checkX(xv, ex);
    if (r.ok) { setMsg(null); setWon(true); setCount((n) => n + 1); blur(); showEnd(); return; }
    if (r.format) say('warn', r.msg); else wrong(r.msg, `2|${xv.trim()}`);
    if (fine() || kpOpen()) focus('x', !r.format);
    lift(2);
  }
  function onEnter(e, s) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if (e.repeat) return;
    verify(s);
  }
  function reveal() { lastAct.current = performance.now(); setShown(true); setMsg(null); blur(); showEnd(); }
  function fresh() {
    lastAct.current = performance.now();
    setEx(deck.current()); setStep(1); setEq(''); setXv(''); setMsg(null); setTries(0); setWon(false); setShown(false); lastBad.current = '';
    setTimeout(() => {
      try {
        const p = cardRef.current && cardRef.current.closest('[role="tabpanel"]');
        if (!p) return;
        const y = Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68);
        if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  // plain functions (not components): a component made inside render would mount its message again on every keystroke
  const msgOf = (s) => (msg && step === s && !over
    ? <div key={msg.n} className={msg.kind === 'err' ? 'fb err dpl-msg' : 'feedback-warn nw-warn dpl-msg'}><Rich text={msg.text} /></div>
    : null);
  const actOf = (s) => (step === s && !over ? (
    <div className="action-row dpl-act">
      <button type="button" className="btn bp dpl-go" data-kp-ok="" onClick={() => verify(s)}>בדיקה</button>
      {tries >= 3 && <button type="button" className="btn nw-show dpl-show" onClick={reveal}>הצגת הפתרון</button>}
    </div>
  ) : null);
  const setRef = (s) => (el) => { stepRefs.current[s] = el; };
  const ro = (s) => over || step !== s;

  return (
    <>
      <div className={`card nw-card dpl-card${over ? ' dpl-over' : ''}`} ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">{TAG}</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask"><Rich text={ASK} /></p>

        <div className="dpl-story" key={`st-${ex.n}`}>
          {ex.story.map((s, i) => <p key={i} className={i ? 'dpl-q' : 'dpl-set'}><Rich text={s} /></p>)}
          <Meter ex={ex} end={won} />
        </div>

        <div className={`step-card dpl-step${step > 1 ? ' done' : ''}`} key={`s1-${ex.n}`} ref={setRef(1)} data-kp-scope="">
          <span className="step-label dpl-lbl">{LABELS[1]}</span>
          <p className="dpl-ask"><Rich text={ex.ask1} /></p>
          <div className="nw-wk-eqrow">
            <input {...BOX} key={`${ex.n}-eq`} ref={(el) => { boxes.current.eq = el; }} dir="ltr"
              className={`nw-wk-in dpl-eq${step > 1 ? ' ok' : ''}`} value={eq} readOnly={ro(1)} maxLength={60}
              placeholder="… = …" aria-label="המשוואה" data-kp-mode="math" data-kp-extras="× ÷"
              onChange={(e) => { setEq(e.target.value); if (msg && msg.kind === 'warn') setMsg(null); }}
              onKeyDown={(e) => onEnter(e, 1)} />
          </div>
          {msgOf(1)}
          {actOf(1)}
        </div>

        {step >= 2 && (
          <div className={`step-card dpl-step dpl-in${won ? ' dpl-won' : ''}`} key={`s2-${ex.n}`} ref={setRef(2)} data-kp-scope="">
            <span className="step-label dpl-lbl">{LABELS[2]}</span>
            <p className="dpl-ask"><Rich text={ASK2} /></p>
            <SolveInSteps key={`${ex.n}-sis`} equation={eq} standard={ex.eq} locked={over} onSolved={(v) => { setXv(v); setMsg(null); }} />
            <div className="dpl-xrow" dir="ltr">
              <span className="dpl-xl"><M s="x =" /></span>
              <input {...BOX} key={`${ex.n}-x`} ref={(el) => { boxes.current.x = el; }} dir="ltr" inputMode="decimal"
                className={`nw-wk-in dpl-x${won ? ' ok' : ''}`} value={xv} readOnly={ro(2)} maxLength={8}
                aria-label="x" data-kp-mode="num"
                onChange={(e) => { setXv(e.target.value); if (msg && msg.kind === 'warn') setMsg(null); }}
                onKeyDown={(e) => onEnter(e, 2)} />
              <span className="dpl-unit">ימים</span>
            </div>
            {msgOf(2)}
            {actOf(2)}
          </div>
        )}

        {shown && <Steps steps={ex.steps} />}
      </div>

      {won && (
        <div className="banner nw-banner dpl-win">
          <Rich text={ex.win} />
          <Steps steps={ex.steps} />
          <button type="button" className="btn bp dpl-new" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {shown && <div className="center nw-go"><button type="button" className="btn bp nw-new dpl-new" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button type="button" className="btn nw-other dpl-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
