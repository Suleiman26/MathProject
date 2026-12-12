'use client';
/* "חשבון בראש" (qtypes es-3-1-b): a chip of tab "תרגול נוסף" in chapter "3. חוק הפילוג"
   (mounted by ./ChapterHost.jsx; link ?ch=3. חוק הפילוג&sub=תרגול נוסף&type=mental).
   A multiplication that is easy with the distributive law, written as a notebook chain in one panel:
       7 · 98
       = 7 · 100 − 7 · [ ]     step 1: the split (the small part or the round part)
       = [ ]                   step 2: the result (700 − 14 stays in the head)
   Each "=" line is its own step-card with a fixed .step-label, so mp-runtime names the step in the stats; the
   one message slot sits inside the current step-card. A right step keeps no box: the number + a tick
   (step-card done); "הצגת התשובה" (after 3 wrong tries in that step) writes the number in plain ink
   (mm-shown, not done) and opens the next step.
   It looks and talks like the chapter's own practice (src/topics/new/Engine.jsx: nw-card, nw-tag, fb err,
   feedback-warn nw-warn, step-card done, nw-banner), so mp-runtime plays the sounds, counts the answers and
   nudges an empty "בדיקה". The panel and the buttons share one keypad scope (data-kp-scope): the keypad's ✓
   presses "בדיקה", and after a right step 1 the keypad moves to the step-2 box by itself.
   Logic: ./mental.js. Styles: src/styles/qt-es-3-1-b.css (classes mm-*). */
import React, { useEffect, useRef, useState } from 'react';
import { M, Rich } from '../new/rich';
import { mentalDeck, check1, check2, TAG, ASK, LABELS, ARIA, WIN, FIN } from './mental';
import '@/styles/qt-es-3-1-b.css';

const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const kpOpen = () => { try { return document.documentElement.classList.contains('kp-open'); } catch (e) { return false; } };
const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false, 'data-kp-mode': 'num' };
const NO = { 1: 0, 2: 0 };

// a long solution line ("7 · (100 − 2) = 7 · 100 − 7 · 2") on a narrow phone may break only before an "=":
// inside the math every other space is a no-break space (never "3 ·" at a line's end or "−" alone at its start)
const NB = '\u00a0';
const tidy = (s) => String(s).replace(/\[\[(.*?)\]\]/g, (m, x) => `[[${x.split(' = ').map((p) => p.replace(/ /g, NB)).join(` =${NB}`)}]]`);

function Steps({ steps }) {
  return (
    <div className="nw-sol">
      <div className="nw-sol-t">דרך הפתרון</div>
      <ol className="nw-steps">{steps.map((s, i) => <li key={i}><span><Rich text={tidy(s)} /></span></li>)}</ol>
    </div>
  );
}

const Tick = () => (
  <svg className="mm-tick" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false">
    <path d="M4.5 10.5l3.6 3.6L15.5 6.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function MentalTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = mentalDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [res, setRes] = useState({ 1: null, 2: null });  // step → null | 'done' | 'shown'
  const [vals, setVals] = useState({ 1: '', 2: '' });
  const [msg, setMsg] = useState(null);                  // { kind: 'err' | 'warn', text, n, step }
  const [tries, setTries] = useState(NO);                // wrong tries per step (a note is not a try)
  const [count, setCount] = useState(0);
  const [round, setRound] = useState(0);
  const seq = useRef(0);                                 // every message is a new element (the page counts each one)
  const boxes = useRef({});
  const cardRef = useRef(null);
  const workRef = useRef(null);
  const step = res[1] ? 2 : 1;                           // the open step
  const over = !!res[2];
  const anyShown = res[1] === 'shown' || res[2] === 'shown';
  const won = res[2] === 'done' && !anyShown;

  // a new exercise: on a computer the cursor waits in the step-1 box (on a phone the keypad opens on a tap)
  useEffect(() => {
    if (!round || !fine()) return undefined;
    const t = setTimeout(() => { try { boxes.current[1] && boxes.current[1].focus({ preventScroll: true }); } catch (e) {} }, 60);
    return () => clearTimeout(t);
  }, [round]);

  // step 2 appears (step 1 right or shown): on a computer the cursor moves into its box; on a phone the site
  // keypad moves on by itself after a right step 1. After "הצגת התשובה" the step-1 box vanishes with no
  // feedback, so with the keypad open the step-2 box is focused here (else the keypad would close).
  // Then step 2 and "בדיקה" come into view (above the keypad when it is open).
  useEffect(() => {
    if (!res[1]) return undefined;
    const kp = kpOpen();
    if (fine() || (kp && res[1] === 'shown')) focusBox(2);
    const t = setTimeout(() => {
      if (kpOpen()) { lift(); return; }
      try {
        const el = workRef.current && workRef.current.querySelector('.mm-act');
        if (el && el.getBoundingClientRect().bottom > window.innerHeight - 8) el.scrollIntoView({ block: 'nearest', behavior: still() ? 'auto' : 'smooth' });
      } catch (e) {}
    }, kp ? 320 : 60);
    return () => clearTimeout(t);
  }, [res[1]]); // eslint-disable-line react-hooks/exhaustive-deps

  const say = (kind, text) => setMsg({ kind, text, n: ++seq.current, step });
  function focusBox(s) {
    setTimeout(() => {
      try { const el = boxes.current[s]; if (el && el.isConnected) el.focus({ preventScroll: true }); } catch (e) {}
    }, 0);
  }

  function type(s, v) {
    setVals((o) => ({ ...o, [s]: v }));
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function verify() {
    if (over) return;
    const s = step;
    const r = s === 1 ? check1(vals[1], ex) : check2(vals[2], ex);
    if (r.kind === 'empty') { if (msg) setMsg(null); return; } // nothing typed: the page points at the empty box
    if (r.kind === 'ok') {
      setMsg(null);
      setRes((o) => ({ ...o, [s]: 'done' }));
      if (s === 2 && res[1] === 'done') setCount((n) => n + 1);
      if (s === 2) clearBar();
      return;
    }
    if (r.kind === 'warn') {
      say('warn', r.msg);
      if (fine() || kpOpen()) focusBox(s);
      lift();
      return;
    }
    setTries((o) => ({ ...o, [s]: o[s] + 1 }));
    say('err', r.msg);
    if (fine()) focusBox(s);
    lift();
  }
  function reveal() {
    if (over) return;
    const s = step;
    setMsg(null);
    setRes((o) => ({ ...o, [s]: 'shown' }));
    if (s === 2) { try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {} clearBar(); }
  }
  // the exercise is over: the keypad closes and the top bar slides back in; the panel (the exercise line on
  // top) must not end up under it (while typing on a phone the box sits near the screen top, see lift)
  function clearBar() {
    setTimeout(() => {
      try {
        const pad = workRef.current && workRef.current.querySelector('.mm-pad');
        if (!pad) return;
        const tb = document.querySelector('.mp-topbar');
        const limit = (tb ? tb.getBoundingClientRect().height : 0) + 12;
        const t = pad.getBoundingClientRect().top;
        if (t < limit) window.scrollBy(0, t - limit);
      } catch (e) {}
    }, 80);
  }
  // keypad open: the message, "בדיקה" and "הצגת התשובה" end above the keypad, the open box stays ≥ 70px from
  // the top (instant, as TwoLettersTab.jsx). Keypad closed: a message born below the screen comes into view.
  function lift() {
    setTimeout(() => {
      try {
        const c = workRef.current;
        if (!c) return;
        const end = c.querySelector('.mm-act') || c.querySelector('.feedback-warn, .fb.err');
        if (!end) return;
        const k = document.querySelector('.kp');
        if (k && kpOpen()) {
          const below = end.getBoundingClientRect().bottom + 12 - k.getBoundingClientRect().top; // > 0: under the keypad
          const box = c.querySelector('.mm-in');
          const top = box ? box.getBoundingClientRect().top : 70 + Math.max(0, below);
          let by = 0;
          if (below > 0) {
            // down: the box stays ≥ 70px from the top; when even that leaves the buttons under the keypad, the
            // box may rise to just under the top bar (on short phones it slides away while typing, Keypad.jsx)
            const tb = document.querySelector('.mp-topbar');
            const tr = tb && tb.getBoundingClientRect();
            const limit = (tr && tr.height && tr.bottom > 0 ? tr.bottom : 0) + 12;
            by = Math.min(below, Math.max(top - 70, top - limit));
          } else if (top < 70) {
            by = Math.max(top - 70, below);   // up: the keypad's own scroll left the box too high, room below
          }
          if (Math.abs(by) >= 1) window.scrollBy(0, by);
          return;
        }
        if (end.getBoundingClientRect().bottom > window.innerHeight - 8) {
          end.scrollIntoView({ block: 'nearest', behavior: fine() && !still() ? 'smooth' : 'auto' });
        }
      } catch (e) {}
    }, 60);
  }
  // a new exercise: its card just under the top bar (never the page top)
  function fresh() {
    setEx(deck.current()); setRes({ 1: null, 2: null }); setVals({ 1: '', 2: '' }); setMsg(null); setTries(NO);
    setRound((n) => n + 1);
    setTimeout(() => {
      try {
        const p = cardRef.current && cardRef.current.closest('[role="tabpanel"]');
        if (!p) return;
        const y = Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68);
        if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  const right = { 1: ex.right1, 2: ex.P };
  // the answer place of a step: the box while it is open, else the number (a tick when the student solved it)
  const slot = (s) => {
    if (res[s]) return <span className="mm-num">{right[s]}</span>;
    return (
      <input
        {...BOX} key={`${ex.no}-${s}`} ref={(el) => { boxes.current[s] = el; }}
        className={`mm-in mm-in${s}`} value={vals[s]} maxLength={s === 1 ? 4 : 5} aria-label={ARIA[s]}
        onChange={(e) => type(s, e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); verify(); } }}
      />
    );
  };
  const stepClass = (s) => `step-card mm-step${res[s] === 'done' ? ' done' : ''}${res[s] === 'shown' ? ' mm-shown' : ''}`;
  const message = (s) => msg && msg.step === s && !over && (
    <div key={msg.n} className={msg.kind === 'err' ? 'fb err mm-msg' : 'feedback-warn nw-warn mm-msg'}><Rich text={msg.text} /></div>
  );

  return (
    <>
      <div className="card nw-card mm-card" ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">{TAG}</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask">{ASK}</p>

        {/* the keypad's scope: the panel, its messages and the buttons, so "הצגת התשובה" works in one tap
            with the site keypad open (a tap outside the scope closes the keypad and is swallowed) */}
        <div className="mm-work" data-kp-scope="" ref={workRef}>
          <div className={`mm-pad${won ? ' is-won' : ''}`}>
            <div className="mm-col" key={ex.no}>
              <div className="mm-l0" dir="ltr"><M s={ex.ex} /></div>

              <div className={stepClass(1)}>
                <span className="step-label mm-lbl">{LABELS[1]}</span>
                <div className="mm-line" dir="ltr">
                  <M s={ex.pre1} />
                  {slot(1)}
                  {ex.post1 && <M s={ex.post1} />}
                  {res[1] === 'done' && <Tick />}
                </div>
                {message(1)}
              </div>

              {res[1] && (
                <div className={stepClass(2)}>
                  <span className="step-label mm-lbl">{LABELS[2]}</span>
                  <div className="mm-line" dir="ltr">
                    <M s="=" />
                    {slot(2)}
                    {res[2] === 'done' && <Tick />}
                  </div>
                  {message(2)}
                  {res[2] === 'done' && res[1] === 'shown' && <p className="mm-fin">{FIN}</p>}
                </div>
              )}
            </div>
          </div>

          {!over && (
            <div className="action-row nw-actions mm-act">
              <button type="button" className="btn bp mm-go" data-kp-ok="" onClick={verify}>בדיקה</button>
              {tries[step] >= 3 && <button type="button" className="btn nw-show mm-show" onClick={reveal}>הצגת התשובה</button>}
            </div>
          )}
        </div>

        {over && anyShown && <Steps steps={ex.steps} />}
      </div>

      {won && (
        <div className="banner nw-banner">
          {WIN}
          <Steps steps={ex.steps} />
          <button type="button" className="btn bp" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {over && anyShown && <div className="center nw-go"><button type="button" className="btn bp nw-new" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button type="button" className="btn nw-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
