'use client';
/* "הוציאו גורם משותף" (qtypes es-3-2-a): the chip of tab "תרגול נוסף" in chapter "3. חוק הפילוג"
   (mounted by ./ChapterHost.jsx; link ?ch=3. חוק הפילוג&sub=תרגול נוסף&type=factor).
   An expression is shown ("6x + 15 =") next to the template ?(?x + ?); the student types the largest
   common factor and the two numbers inside the brackets. No ready-made choices.
   After a wrong try every right box turns green and locks, every other box turns red; the message always
   speaks about a box that is not green. A smaller common factor with a matching inside is a note, not a try.
   It looks and talks like the chapter's own practice (src/topics/new/Engine.jsx: nw-card, nw-tag, fb err,
   feedback-warn nw-warn, "הצגת הפתרון" after 3 wrong tries, nw-banner), so mp-runtime plays the sounds and
   counts the answers. The boxes, their message and the buttons share one keypad scope (data-kp-scope): the
   keypad's ✓ presses "בדיקה", or moves to the next empty box while "בדיקה" waits (disabled).
   Logic: ./factor.js. Styles: src/styles/qt-es-3-2-a.css (classes gcf-*). */
import React, { useEffect, useRef, useState } from 'react';
import { M, Rich } from '../new/rich';
import { factorDeck, check, ready, order, ASK, emptyLetter } from './factor';
import '@/styles/qt-es-3-2-a.css';

const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const kpOpen = () => { try { return document.documentElement.classList.contains('kp-open'); } catch (e) { return false; } };
const NONE = { K: false, X: false, N: false };
const EMPTY = { K: '', X: '', N: '' };

function Steps({ steps }) {
  return (
    <div className="nw-sol">
      <div className="nw-sol-t">דרך הפתרון</div>
      <ol className="nw-steps">{steps.map((s, i) => <li key={i}><span><Rich text={s} /></span></li>)}</ol>
    </div>
  );
}

export default function FactorTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = factorDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [vals, setVals] = useState(EMPTY);
  const [lock, setLock] = useState(NONE);    // green, read-only boxes (equal to their right number)
  const [bad, setBad] = useState(NONE);      // red boxes after a wrong try (until typed into)
  const [last, setLast] = useState(null);    // the box the student was in last (never cleared on blur)
  const [msg, setMsg] = useState(null);      // { kind: 'err' | 'warn', text, n }
  const [tries, setTries] = useState(0);     // wrong tries (a note is not a try)
  const [won, setWon] = useState(false);
  const [shown, setShown] = useState(false); // the solution was opened (does not count as solved)
  const [count, setCount] = useState(0);
  const [round, setRound] = useState(0);
  const seq = useRef(0);                     // every message is a new element (the page counts each one)
  const boxes = useRef({});
  const cardRef = useRef(null);
  const workRef = useRef(null);
  const over = won || shown;
  const ord = order(ex);
  const L = ex.L;
  const right = { K: ex.k, X: ex.m, N: ex.n };

  // a new exercise: on a computer the cursor waits in the first box (on a phone the keypad opens on a tap)
  useEffect(() => {
    if (!round || !fine()) return undefined;
    const t = setTimeout(() => { try { boxes.current.K && boxes.current.K.focus({ preventScroll: true }); } catch (e) {} }, 60);
    return () => clearTimeout(t);
  }, [round]);

  const say = (kind, text) => setMsg({ kind, text, n: ++seq.current });
  const focusBox = (b, select) => {
    setTimeout(() => {
      try {
        const el = boxes.current[b];
        if (!el || el.readOnly) return;
        el.focus({ preventScroll: true });
        if (select) el.select();
      } catch (e) {}
    }, 0);
  };

  function type(b, v) {
    setVals((o) => ({ ...o, [b]: v }));
    if (bad[b]) setBad((o) => ({ ...o, [b]: false }));
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function verify(from) {
    if (over) return;
    const rd = ready(vals, from);
    if (!rd) return;
    if (rd === 'letter') {             // only the box before the letter is empty, and the student is in it
      say('warn', emptyLetter(L));
      if (fine() || kpOpen()) focusBox('X');
      lift();
      return;
    }
    const r = check(vals, ex);
    if (r.kind === 'partial') return;
    if (r.kind === 'ok') {
      setMsg(null); setLock({ K: true, X: true, N: true }); setBad(NONE); setWon(true); setCount((n) => n + 1);
      clearBar();
      return;
    }
    if (r.kind === 'warn') {
      say('warn', r.msg);
      if (fine() || kpOpen()) focusBox(r.at, true);
      lift();
      return;
    }
    setTries((n) => n + 1);
    setLock(r.lock);
    setBad({ K: !r.lock.K, X: !r.lock.X, N: !r.lock.N });
    say('err', r.msg);
    // the first box that is not green (screen order): on a computer always; on a phone only while the site
    // keypad is open (the box that just locked may be the keypad's own: the keypad follows the focus)
    const open = ord.find((b) => !r.lock[b]);
    if (open && (fine() || kpOpen())) focusBox(open, true);
    lift();
  }
  // Enter: all filled (or the empty letter box itself) → check; else the next empty box in screen order
  function enter(b) {
    if (ready(vals, b)) { verify(b); return; }
    const i = ord.indexOf(b);
    for (let s = 1; s <= ord.length; s++) {
      const nb = ord[(i + s) % ord.length];
      if (!String(vals[nb]).trim() && !lock[nb]) { focusBox(nb); return; }
    }
  }
  // keypad open: the message (and "הצגת הפתרון") end above the keypad, the boxes stay ≥ 70px from the top
  // (instant, as TwoLettersTab.jsx). Keypad closed: a message born below the screen comes into view.
  function lift() {
    setTimeout(() => {
      try {
        const c = workRef.current;
        if (!c) return;
        const end = c.querySelector('.nw-actions') || c.querySelector('.feedback-warn, .fb.err');
        if (!end) return;
        const k = document.querySelector('.kp');
        if (k && kpOpen()) {
          const below = end.getBoundingClientRect().bottom + 12 - k.getBoundingClientRect().top;
          const box = c.querySelector('.gcf-in');
          const top = box ? box.getBoundingClientRect().top : below + 70;
          let room = top - 70;
          // "הצגת הפתרון" must end above the keypad too: when a long message leaves no room for it, the boxes
          // may rise to just under the top bar (on short phones the bar slides away while typing, Keypad.jsx)
          if (below > room && c.querySelector('.gcf-show')) {
            const tb = document.querySelector('.mp-topbar');
            const tr = tb && tb.getBoundingClientRect();
            const limit = (tr && tr.height && tr.bottom > 0 ? tr.bottom : 0) + 12;
            room = Math.max(room, top - limit);
          }
          const by = Math.min(below, room);
          if (by > 0) window.scrollBy(0, by);
          return;
        }
        if (end.getBoundingClientRect().bottom > window.innerHeight - 8) {
          end.scrollIntoView({ block: 'nearest', behavior: fine() && !still() ? 'smooth' : 'auto' });
        }
      } catch (e) {}
    }, 60);
  }
  function reveal() {
    setShown(true); setMsg(null);
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
    clearBar();
  }
  // solved or shown: the keypad closes and the top bar slides back in; the exercise line must not end up
  // under it (while typing on a short phone the boxes sit near the screen top, see lift)
  function clearBar() {
    setTimeout(() => {
      try {
        const st = workRef.current && workRef.current.querySelector('.gcf-stage');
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
    setEx(deck.current()); setVals(EMPTY); setLock(NONE); setBad(NONE); setLast(null);
    setMsg(null); setTries(0); setWon(false); setShown(false);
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

  const LABEL = { K: 'המספר שלפני הסוגריים', X: `המספר שלפני ${L}`, N: 'המספר החופשי שבסוגריים' };
  const kp = { 'data-kp-mode': 'num' };
  const box = (b) => {
    if (over) return <span className={`gcf-num${won ? ' is-ok' : ''}`} aria-label={LABEL[b]}>{right[b]}</span>;
    return (
      <input
        key={`${ex.n0}-${b}`} ref={(el) => { boxes.current[b] = el; }}
        type="text" dir="ltr" className={`gcf-in${lock[b] ? ' ok' : bad[b] ? ' bad' : ''}`}
        value={vals[b]} readOnly={lock[b]}
        onFocus={() => setLast(b)}
        onChange={(e) => type(b, e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); enter(b); } }}
        maxLength={3} aria-label={LABEL[b]}
        autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
        {...kp}
      />
    );
  };
  const sign = <span className="gcf-op"><M s={ex.s < 0 ? '-' : '+'} /></span>;
  const letter = <span className="gcf-l"><M s={L} /></span>;
  const can = !!ready(vals, last);

  return (
    <>
      <div className="card nw-card gcf-card" ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">הוציאו גורם משותף</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask">{ASK}</p>

        {/* the keypad's scope: the boxes, their message and the buttons, so "הצגת הפתרון" works in one tap
            with the site keypad open (a tap outside the scope closes the keypad and is swallowed) */}
        <div className="gcf-work" data-kp-scope="" ref={workRef}>
          <div className={`gcf-stage${won ? ' is-won' : ''}${shown ? ' is-shown' : ''}`}>
            <div className="gcf-eq" dir="ltr" key={ex.n0}>
              <span className="gcf-expr"><M s={`${ex.expr} =`} /></span>
              <span className="gcf-tpl">
                {box('K')}
                <span className="gcf-br" aria-hidden="true">(</span>
                {ex.first === 'L'
                  ? <>{box('X')}{letter}{sign}{box('N')}</>
                  : <>{box('N')}{sign}{box('X')}{letter}</>}
                <span className="gcf-br" aria-hidden="true">)</span>
              </span>
            </div>
          </div>

          {msg && !over && <div key={msg.n} className={msg.kind === 'err' ? 'fb err' : 'feedback-warn nw-warn'}><Rich text={msg.text} /></div>}

          {!over && (
            <div className="action-row nw-actions gcf-act">
              <button type="button" className="btn bp gcf-go" data-kp-ok="" disabled={!can} onClick={() => verify(last)}>בדיקה</button>
              {tries >= 3 && <button type="button" className="btn nw-show gcf-show" onClick={reveal}>הצגת הפתרון</button>}
            </div>
          )}
        </div>

        {shown && <Steps steps={ex.steps} />}
      </div>

      {won && (
        <div className="banner nw-banner">
          כל הכבוד! תשובה נכונה
          <Steps steps={ex.steps} />
          <button type="button" className="btn bp" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {shown && <div className="center nw-go"><button type="button" className="btn bp nw-new" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button type="button" className="btn nw-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
