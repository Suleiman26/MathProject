'use client';
/* "מלבן מחולק" (qtypes es-3-1-a): a chip of tab "תרגול נוסף" in chapter "3. חוק הפילוג"
   (mounted by ./ChapterHost.jsx; link ?ch=3. חוק הפילוג&sub=תרגול נוסף&type=rectangle).
   A rectangle, width 3 and length x + 4, cut by a line into the x part and the number part:
       step 1: the student writes the area of each part inside it ([3x] and [12]);
       step 2: the area of the whole rectangle next to the printed "3(x + 4) =" ([3x + 12]).
   Each step is a step-card with a fixed .step-label, so mp-runtime names the step in the stats; the one message
   slot, the boxes and the buttons of a step share one keypad scope (data-kp-scope): the keypad's ✓ presses
   "בדיקה", or moves to the next empty box while "בדיקה" waits (disabled). After a wrong try in step 1 every right
   box turns green and locks, every other box turns red; the message speaks about the first box that is not green.
   A right step keeps no box: each area sits in its part (step-card done); "הצגת התשובה" (after 3 wrong tries in
   that step) writes the areas in plain ink (rct-shown, not done) and opens the next step.
   It looks and talks like the chapter's own practice (src/topics/new/Engine.jsx: nw-card, nw-tag, fb err,
   feedback-warn nw-warn, step-card done, nw-banner), so mp-runtime plays the sounds and counts the answers.
   Logic: ./rect.js. Styles: src/styles/qt-es-3-1-a.css (classes rct-*). */
import React, { useEffect, useRef, useState } from 'react';
import { M, Rich } from '../new/rich';
import { rectDeck, check1, check2, numShare, TAG, LABELS, Q2, REMIND, WIN, FIN, ARIA_W, ariaPart } from './rect';
import '@/styles/qt-es-3-1-a.css';

const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const kpOpen = () => { try { return document.documentElement.classList.contains('kp-open'); } catch (e) { return false; } };
const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const EMPTY = { X: '', N: '', W: '' };
const NONE = { X: false, N: false, W: false };
const NO = { 1: 0, 2: 0 };
const AGAIN_MS = 400;   // a second "בדיקה" this soon after a wrong try, nothing changed = the same tap twice

// a long solution line on a narrow phone may break only before an "=" (as MentalTab.jsx)
const NB = ' ';
const tidy = (s) => String(s).replace(/\[\[(.*?)\]\]/g, (m, x) => `[[${x.split(' = ').map((p) => p.replace(/ /g, NB)).join(` =${NB}`)}]]`);

function Steps({ steps }) {
  return (
    <div className="nw-sol">
      <div className="nw-sol-t">דרך הפתרון</div>
      <ol className="nw-steps">{steps.map((s, i) => <li key={i}><span><Rich text={tidy(s)} /></span></li>)}</ol>
    </div>
  );
}

export default function RectTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = rectDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [res, setRes] = useState({ 1: null, 2: null });  // step → null | 'done' | 'shown'
  const [vals, setVals] = useState(EMPTY);
  const [lock, setLock] = useState(NONE);                 // green, read-only boxes of step 1
  const [bad, setBad] = useState(NONE);                   // red boxes after a wrong try (until typed into)
  const [msg, setMsg] = useState(null);                   // { kind: 'err' | 'warn', text, n, step }
  const [tries, setTries] = useState(NO);                 // wrong tries per step (a note is not a try)
  const [count, setCount] = useState(0);
  const [round, setRound] = useState(0);
  const seq = useRef(0);                                  // every message is a new element (the page counts each one)
  const boxes = useRef({});
  const cardRef = useRef(null);
  const s1Ref = useRef(null);
  const s2Ref = useRef(null);
  const again = useRef(null);                             // { at, key } of the last wrong try
  const live = useRef({});
  const step = res[1] ? 2 : 1;                            // the open step
  const over = !!res[2];
  const anyShown = res[1] === 'shown' || res[2] === 'shown';
  const won = res[2] === 'done' && !anyShown;
  const valKey = (s, v) => (s === 1 ? `1|${v.X}|${v.N}` : `2|${v.W}`);
  live.current = { step, vals, over };

  // The same tap twice on "בדיקה" (or the keypad's ✓ twice) after a wrong try: the second press is swallowed
  // before anything sees it. mp-runtime listens to clicks on the document in the capture phase (it would count
  // an unchanged check as one more wrong answer), so the guard sits one level higher, on the window.
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.rct-go');
      if (!t || !cardRef.current || !cardRef.current.contains(t)) return;
      const g = again.current, L = live.current;
      if (g && performance.now() - g.at < AGAIN_MS && g.key === valKey(L.step, L.vals)) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  // a new exercise: on a computer the cursor waits in the first box on screen (on a phone the keypad opens on a tap)
  useEffect(() => {
    if (!round || !fine()) return undefined;
    const t = setTimeout(() => { try { const b = boxes.current[ex.order[0]]; if (b) b.focus({ preventScroll: true }); } catch (e) {} }, 60);
    return () => clearTimeout(t);
  }, [round]); // eslint-disable-line react-hooks/exhaustive-deps

  // step 2 appears (step 1 right or shown): on a computer the cursor moves into its box; on a phone the site
  // keypad moves on by itself after a right step 1. After "הצגת התשובה" the step-1 boxes vanish with no
  // feedback, so with the keypad open the step-2 box is focused here (else the keypad would close).
  // Then step 2 and its "בדיקה" come into view (above the keypad when it is open).
  useEffect(() => {
    if (!res[1]) return undefined;
    const kp = kpOpen();
    if (fine() || (kp && res[1] === 'shown')) focusBox('W');
    const t = setTimeout(() => {
      if (kpOpen()) { lift(); return; }
      try {
        const el = s2Ref.current && s2Ref.current.querySelector('.rct-act');
        if (el && el.getBoundingClientRect().bottom > window.innerHeight - 8) el.scrollIntoView({ block: 'nearest', behavior: still() ? 'auto' : 'smooth' });
      } catch (e) {}
    }, kp ? 320 : 60);
    return () => clearTimeout(t);
  }, [res[1]]); // eslint-disable-line react-hooks/exhaustive-deps

  const say = (kind, text) => setMsg({ kind, text, n: ++seq.current, step });
  function focusBox(b, select) {
    setTimeout(() => {
      try {
        const el = boxes.current[b];
        if (!el || !el.isConnected || el.readOnly) return;
        el.focus({ preventScroll: true });
        if (select) el.select();
      } catch (e) {}
    }, 0);
  }

  function type(b, v) {
    setVals((o) => ({ ...o, [b]: v }));
    if (bad[b]) setBad((o) => ({ ...o, [b]: false }));
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  const filled = (s) => (s === 1 ? ['X', 'N'].every((b) => String(vals[b]).trim()) : !!String(vals.W).trim());

  function verify() {
    if (over) return;
    const s = step;
    // Enter twice (or held) after a wrong try, nothing changed: the same press, not one more wrong answer
    const g = again.current;
    if (g && performance.now() - g.at < AGAIN_MS && g.key === valKey(s, vals)) return;
    if (s === 1) {
      const r = check1(vals, ex);
      if (r.kind === 'partial') return;
      if (r.kind === 'ok') {
        setMsg(null); setLock({ X: true, N: true, W: false }); setBad(NONE);
        setRes((o) => ({ ...o, 1: 'done' }));
        return;
      }
      if (r.kind === 'warn') {
        say('warn', r.msg);
        if (fine() || kpOpen()) focusBox(r.at, true);
        lift();
        return;
      }
      again.current = { at: performance.now(), key: valKey(1, vals) };
      setTries((o) => ({ ...o, 1: o[1] + 1 }));
      setLock({ ...r.lock, W: false });
      setBad({ X: !r.lock.X, N: !r.lock.N, W: false });
      say('err', r.msg);
      // the first box that is not green (screen order): on a computer always; on a phone only while the site
      // keypad is open (the box that just locked may be the keypad's own: the keypad follows the focus)
      const open = ex.order.find((b) => !r.lock[b]);
      if (open && (fine() || kpOpen())) focusBox(open, true);
      lift();
      return;
    }
    const r = check2(vals.W, ex);
    if (r.kind === 'empty') { if (msg) setMsg(null); return; }
    if (r.kind === 'ok') {
      setMsg(null); setBad(NONE);
      setRes((o) => ({ ...o, 2: 'done' }));
      if (res[1] === 'done') setCount((n) => n + 1);
      clearBar();
      return;
    }
    if (r.kind === 'warn') {
      say('warn', r.msg);
      if (fine() || kpOpen()) focusBox('W', true);
      lift();
      return;
    }
    again.current = { at: performance.now(), key: valKey(2, vals) };
    setTries((o) => ({ ...o, 2: o[2] + 1 }));
    setBad({ X: false, N: false, W: true });
    say('err', r.msg);
    if (fine() || kpOpen()) focusBox('W', true);
    lift();
  }
  // Enter: every box of the step filled → check; else the next empty box of the step in screen order
  function enter(b) {
    if (step === 2) { verify(); return; }
    if (filled(1)) { verify(); return; }
    const ord = ex.order, i = ord.indexOf(b);
    for (let k = 1; k <= ord.length; k++) {
      const nb = ord[(i + k) % ord.length];
      if (!String(vals[nb]).trim() && !lock[nb]) { focusBox(nb); return; }
    }
  }
  function reveal() {
    if (over) return;
    const s = step;
    setMsg(null); setBad(NONE);
    setRes((o) => ({ ...o, [s]: 'shown' }));
    if (s === 2) { try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {} clearBar(); }
  }
  // keypad open: the message, "בדיקה" and "הצגת התשובה" of the open step end above the keypad; the box stays
  // ≥ 70px from the top, and when even that leaves the buttons under the keypad, the step's drawing / line may
  // rise to just under the top bar (on short phones it slides away while typing, Keypad.jsx). Instant.
  // Keypad closed: a message born below the screen comes into view.
  function lift() {
    setTimeout(() => {
      try {
        const c = (live.current.step === 2 ? s2Ref : s1Ref).current;
        if (!c) return;
        const end = c.querySelector('.rct-act') || c.querySelector('.feedback-warn, .fb.err');
        if (!end) return;
        const k = document.querySelector('.kp');
        if (k && kpOpen()) {
          const below = end.getBoundingClientRect().bottom + 12 - k.getBoundingClientRect().top; // > 0: under the keypad
          const ae = document.activeElement;
          const box = ae && c.contains(ae) && ae.matches('.rct-in') ? ae : c.querySelector('.rct-in');
          const anchor = c.querySelector('.rct-stage, .rct-line');
          const top = box ? box.getBoundingClientRect().top : 70 + Math.max(0, below);
          let by = 0;
          if (below > 0) {
            const tb = document.querySelector('.mp-topbar');
            const tr = tb && tb.getBoundingClientRect();
            const limit = (tr && tr.height && tr.bottom > 0 ? tr.bottom : 0) + 8;
            const room = Math.max(top - 70, anchor ? anchor.getBoundingClientRect().top - limit : top - 70);
            by = Math.min(below, room);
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
  // the exercise is over: the keypad closes and the top bar slides back in; the drawing (step 1 on top) must
  // not end up under it (while typing on a phone the steps sit near the screen top, see lift)
  function clearBar() {
    setTimeout(() => {
      try {
        const st = s1Ref.current;
        if (!st) return;
        const tb = document.querySelector('.mp-topbar');
        const limit = (tb ? tb.getBoundingClientRect().height : 0) + 12;
        const t = st.getBoundingClientRect().top;
        if (t < limit) window.scrollBy(0, t - limit);
      } catch (e) {}
    }, 80);
  }
  // a new exercise: its card just under the top bar (never the page top)
  function fresh() {
    setEx(deck.current()); setRes({ 1: null, 2: null }); setVals(EMPTY); setLock(NONE); setBad(NONE);
    setMsg(null); setTries(NO); again.current = null;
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

  const RIGHT = { X: ex.ax, N: String(ex.AN), W: ex.whole };
  const MODE = { X: 'math', N: 'num', W: 'math' };
  const MAX = { X: 6, N: 3, W: 14 };
  const ARIA = { X: ariaPart(ex.lx), N: ariaPart(ex.a), W: ARIA_W };
  // the answer place: the box while its step is open, else the area (green when the student solved it)
  const slot = (b) => {
    const s = b === 'W' ? 2 : 1;
    if (res[s]) return <span className={`rct-area rct-area-${b}`} aria-label={ARIA[b]}><M s={RIGHT[b]} /></span>;
    return (
      <input
        {...BOX} key={`${ex.n}-${b}`} ref={(el) => { boxes.current[b] = el; }}
        className={`rct-in rct-in${b.toLowerCase()}${lock[b] ? ' ok' : bad[b] ? ' bad' : ''}`}
        value={vals[b]} readOnly={!!lock[b]} maxLength={MAX[b]} aria-label={ARIA[b]} data-kp-mode={MODE[b]}
        onChange={(e) => type(b, e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) enter(b); } }}
      />
    );
  };
  const stepClass = (s) => `step-card rct-step rct-step${s}${res[s] === 'done' ? ' done' : ''}${res[s] === 'shown' ? ' rct-shown' : ''}`;
  const message = (s) => msg && msg.step === s && !over && (
    <div key={msg.n} className={msg.kind === 'err' ? 'fb err rct-msg' : 'feedback-warn nw-warn rct-msg'}><Rich text={msg.text} /></div>
  );
  const actions = (s) => !res[s] && (
    <div className="action-row nw-actions rct-act">
      <button type="button" className="btn bp rct-go" data-kp-ok="" disabled={!filled(s)} onClick={verify}>בדיקה</button>
      {tries[s] >= 3 && <button type="button" className="btn nw-show rct-show" onClick={reveal}>הצגת התשובה</button>}
    </div>
  );
  // the two parts in screen order: R3 puts the number part on the left (its length "3 + x" reads that way)
  const part = (b) => (b === 'X'
    ? <div key="X" className="rct-part rct-px">{slot('X')}</div>
    : <div key="N" className="rct-part rct-pn" style={{ '--f': numShare(ex.a) }}>{slot('N')}</div>);
  const dim = (b) => (
    <div key={b} className={`rct-dim ${b === 'X' ? 'rct-dx' : 'rct-dn'}`} style={b === 'N' ? { '--f': numShare(ex.a) } : undefined}>
      <span className="rct-dl"><M s={b === 'X' ? ex.lx : String(ex.a)} /></span>
    </div>
  );

  return (
    <>
      <div className="card nw-card rct-card" ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">{TAG}</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask"><Rich text={ex.ask} /></p>

        <div className={stepClass(1)} key={`s1-${ex.n}`} ref={s1Ref}>
          <span className="step-label rct-lbl">{LABELS[1]}</span>
          {/* the keypad's scope: the drawing with its boxes, the message and the buttons of this step, so
              "הצגת התשובה" works in one tap with the site keypad open */}
          <div className="rct-work" data-kp-scope="">
            {!res[1] && <p className="rct-remind">{REMIND}</p>}
            <div className="rct-stage">
              <div className="rct-fig" dir="ltr" role="group" aria-label={ex.fig} key={ex.n}>
                <div className="rct-top" aria-hidden="true">{ex.order.map(dim)}</div>
                <div className="rct-side" aria-hidden="true"><span className="rct-dl"><M s={String(ex.k)} /></span></div>
                <div className="rct-rect">{ex.order.map(part)}</div>
              </div>
            </div>
            {message(1)}
            {actions(1)}
          </div>
        </div>

        {res[1] && (
          <div className={stepClass(2)} key={`s2-${ex.n}`} ref={s2Ref}>
            <span className="step-label rct-lbl">{LABELS[2]}</span>
            <div className="rct-work" data-kp-scope="">
              <p className="rct-q">{Q2}</p>
              <p className="rct-recap"><Rich text={ex.recap} /></p>
              {!res[2] && <p className="rct-remind">{REMIND}</p>}
              <div className="rct-line" dir="ltr">
                <span className="rct-pre"><M s={ex.line2} /></span>
                {slot('W')}
              </div>
              {message(2)}
              {res[2] === 'done' && res[1] === 'shown' && <p className="rct-fin">{FIN}</p>}
              {actions(2)}
            </div>
          </div>
        )}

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
