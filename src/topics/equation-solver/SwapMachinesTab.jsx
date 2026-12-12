'use client';
/* "מכונות מתחלפות" (qtypes es-3-2-d): a chip of tab "תרגול נוסף" in chapter "3. חוק הפילוג"
   (mounted by ./ChapterHost.jsx; link ?ch=3. חוק הפילוג&sub=תרגול נוסף&type=machines).
   Two machines get the same x (0–10: slider, − / +, arrow keys). Machine א adds 4 and then multiplies by 3;
   machine ב multiplies by 3 and then adds [ ]. The student fills the box so both machines give the same output
   at every x (12: the multiplication works on the added number too, which is the whole law). P2 subtracts,
   P3 is the other way round (א multiplies then adds 12, ב adds [ ] then multiplies → 4).
   One grid holds both machines, so the two output windows sit one under the other; the slider is under them
   (as chapter 1's "מכונת הכלל"). On the first two exercises of a page load machine ב's window follows the typed
   number at once (the discovery); later it shows "?" until "בדיקה" (then the checked number's output).
   A win runs x once 0 → 10 and back, both outputs rolling together and equal at every step.
   It looks and talks like the chapter's own practice (src/topics/new/Engine.jsx: nw-card, nw-tag, fb err,
   feedback-warn nw-warn, "הצגת הפתרון" after 3 wrong tries, nw-banner), so mp-runtime plays the sounds and
   counts the answers. The machines, the slider, the message and the buttons share one keypad scope
   (data-kp-scope): a tap on − / + / the slider keeps the site keypad open, its ✓ presses "בדיקה".
   Logic: ./swapMachines.js. Styles: src/styles/qt-es-3-2-d.css (classes swp-*). */
import React, { useEffect, useRef, useState } from 'react';
import { M, Rich } from '../new/rich';
import { X_MIN, X_MAX, TAG, ASK, WIN, RUN_SR, LIVE_N, swapDeck, outA, outB, read, check, ARIA_IN } from './swapMachines';
import '@/styles/qt-es-3-2-d.css';

const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const still = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const kpOpen = () => { try { return document.documentElement.classList.contains('kp-open'); } catch (e) { return false; } };
const clamp = (v) => Math.max(X_MIN, Math.min(X_MAX, v));
const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const AGAIN_MS = 400;   // a second "בדיקה" this soon after a wrong try, nothing changed = the same tap twice
const RUN_WAIT = 300;   // the win's x run starts after the keypad slid away
const RUN_STEP = 90;
// How many exercises of this page load still get the live machine-ב window. Kept outside the component, so
// switching to another chip and back does not hand out two more live exercises (the chip is mounted afresh).
let liveLeft = LIVE_N;
/** a number with a real minus sign */
const num = (v) => (v < 0 ? `−${-v}` : String(v));
const say = (v) => (v < 0 ? `מינוס ${-v}` : String(v));

// a long solution line on a narrow phone may break only before an "=" (as MentalTab.jsx)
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

/* the output window's number rolls in: up when it grew, down when it got smaller ("?" just appears) */
function Roll({ v }) {
  const prev = useRef(v);
  const [turn, setTurn] = useState(null); // { from, dir, n }
  useEffect(() => {
    const p = prev.current;
    prev.current = v;
    if (p === v) return;
    if (p == null || v == null) { setTurn((t) => (t ? { from: null, dir: null, n: t.n + 1 } : t)); return; }
    setTurn((t) => ({ from: p, dir: v > p ? 'up' : 'down', n: (t ? t.n : 0) + 1 }));
  }, [v]);
  const dir = turn && turn.dir ? ` is-${turn.dir}` : '';
  if (v == null) return <span className="swp-roll swp-q" aria-label="עוד לא ידוע">?</span>;
  return (
    <span className="swp-roll" dir="ltr">
      {turn && turn.dir && <span key={`o${turn.n}`} className={`swp-old${dir}`} aria-hidden="true">{num(turn.from)}</span>}
      <span key={`n${turn ? turn.n : 0}`} className={`swp-new${dir}`}>{num(v)}</span>
    </span>
  );
}

const Arrow = () => (
  <span className="swp-arr" aria-hidden="true">
    <svg viewBox="0 0 8 14" width="8" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 2.5l4 4.5-4 4.5" /></svg>
  </span>
);

/* − / slider / + (left to right like the machines), under the two machines. − / + never take the focus from
   the box on a computer; on a phone they sit inside the keypad's scope, so the keypad stays open. */
function Controls({ x, move, touch }) {
  const fill = `calc(14px + (100% - 28px) * ${(x - X_MIN) / (X_MAX - X_MIN)})`;
  const btn = (d, label, path) => (
    <button
      type="button" className="swp-step" aria-label={label}
      disabled={d < 0 ? x <= X_MIN : x >= X_MAX}
      onMouseDown={(e) => e.preventDefault()}
      onPointerDown={touch}
      onClick={() => move(x + d)}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d={path} /></svg>
    </button>
  );
  return (
    <div className="swp-ctl" dir="ltr">
      {btn(-1, 'להקטין את x ב-1', 'M5 12h14')}
      <div className="swp-track">
        <input
          type="range" className="swp-range" dir="ltr" min={X_MIN} max={X_MAX} step="1" value={x}
          aria-label="הערך של x" style={{ '--fill': fill }}
          onPointerDown={touch}
          onChange={(e) => move(+e.target.value)}
        />
        <span className="swp-ticks" aria-hidden="true">
          {Array.from({ length: X_MAX - X_MIN + 1 }, (_, i) => (
            <span key={i} className={`swp-tick${i + X_MIN === x ? ' is-now' : ''}`}>{i === 0 || i === X_MAX - X_MIN ? i + X_MIN : ''}</span>
          ))}
          <span className="swp-xnow"><i className="nw-v">x</i> = {x}</span>
        </span>
      </div>
      {btn(1, 'להגדיל את x ב-1', 'M12 5v14M5 12h14')}
    </div>
  );
}

export default function SwapMachinesTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = swapDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [x, setX] = useState(() => ex.start);
  const [val, setVal] = useState('');
  const [bad, setBad] = useState(false);        // the box red after a wrong try (until typed into)
  const [off, setOff] = useState(false);        // both windows amber after a wrong try (until typed into)
  const [checked, setChecked] = useState(null); // the number of the last wrong try (machine ב's window, from exercise 3)
  const [msg, setMsg] = useState(null);         // { kind: 'err' | 'warn', text, n }
  const [tries, setTries] = useState(0);        // wrong tries (a note is not a try)
  const [won, setWon] = useState(false);
  const [shown, setShown] = useState(false);    // the solution was opened (does not count as solved)
  const [count, setCount] = useState(0);
  const [round, setRound] = useState(0);
  const [running, setRunning] = useState(false); // the win's x run
  const [srWin, setSrWin] = useState(false);    // after the run the live line says it once
  const [liveWin, setLiveWin] = useState(() => liveLeft > 0); // machine ב's window follows the typed number
  const seq = useRef(0);                        // every message is a new element (the page counts each one)
  const boxRef = useRef(null);
  const cardRef = useRef(null);
  const workRef = useRef(null);
  const again = useRef(null);                   // { at, key } of the last wrong try
  const live = useRef({});
  const runT = useRef(null);                    // the one timer of the x run
  const over = won || shown;
  live.current = { val };

  // The same tap twice on "בדיקה" (or the keypad's ✓ twice) after a wrong try: the second press is swallowed
  // before anything sees it. mp-runtime listens to clicks on the document in the capture phase (it would count
  // an unchanged check as one more wrong answer), so the guard sits one level higher, on the window.
  // (The same guard as RectTab.jsx, scoped to this tab's "בדיקה".)
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.swp-go');
      if (!t || !cardRef.current || !cardRef.current.contains(t)) return;
      const g = again.current;
      if (g && performance.now() - g.at < AGAIN_MS && g.key === live.current.val) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);

  // the x run never outlives the tab
  useEffect(() => () => { if (runT.current) clearTimeout(runT.current); }, []);

  // a new exercise: on a computer the cursor waits in the box (on a phone the keypad opens on a tap)
  useEffect(() => {
    if (!round || !fine()) return undefined;
    const t = setTimeout(() => { try { boxRef.current && boxRef.current.focus({ preventScroll: true }); } catch (e) {} }, 60);
    return () => clearTimeout(t);
  }, [round]);

  function stopRun() {
    if (!runT.current) return;
    clearTimeout(runT.current); runT.current = null;
    setRunning(false);
  }
  // the student's own x: a slider / − / + touch stops the run (the student's x wins)
  function move(v) {
    const n = clamp(Math.round(v));
    if (!Number.isFinite(n)) return;
    stopRun(); setSrWin(false);
    setX(n);
  }
  // win: x runs once down to 0, up to 10 and back to the student's x, one step every 90ms
  function startRun(from) {
    if (still()) { setSrWin(true); return; }
    const path = [];
    for (let v = from - 1; v >= X_MIN; v--) path.push(v);
    for (let v = X_MIN + 1; v <= X_MAX; v++) path.push(v);
    for (let v = X_MAX - 1; v >= from; v--) path.push(v);
    let i = 0;
    const tick = () => {
      setX(path[i]); i++;
      if (i < path.length) { runT.current = setTimeout(tick, RUN_STEP); return; }
      runT.current = null; setRunning(false); setSrWin(true);
    };
    if (runT.current) clearTimeout(runT.current);
    setRunning(true);
    runT.current = setTimeout(tick, RUN_WAIT);
  }

  const note = (kind, text) => setMsg({ kind, text, n: ++seq.current });
  function focusBox(select) {
    setTimeout(() => {
      try {
        const el = boxRef.current;
        if (!el || !el.isConnected) return;
        el.focus({ preventScroll: true });
        if (select) el.select();
      } catch (e) {}
    }, 0);
  }

  function type(v) {
    setVal(v);
    if (bad) setBad(false);
    if (off) setOff(false);
    if (checked != null) setChecked(null);
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function verify() {
    if (over) return;
    // Enter twice (or held) after a wrong try, nothing changed: the same press, not one more wrong answer
    const g = again.current;
    if (g && performance.now() - g.at < AGAIN_MS && g.key === val) return;
    const r = check(val, ex);
    if (r.kind === 'empty') { if (msg) setMsg(null); return; }
    if (r.kind === 'warn') {
      note('warn', r.msg);
      if (fine() || kpOpen()) focusBox(true);
      lift();
      return;
    }
    if (r.kind === 'ok') {
      setMsg(null); setBad(false); setOff(false); setChecked(null);
      setWon(true); setCount((n) => n + 1);
      startRun(x);
      clearBar();
      return;
    }
    again.current = { at: performance.now(), key: val };
    setTries((n) => n + 1);
    setBad(true); setOff(true); setChecked(r.v);
    note('err', r.msg);
    if (fine() || kpOpen()) focusBox(true);
    lift();
  }
  function reveal() {
    if (over) return;
    setShown(true); setMsg(null); setBad(false); setOff(false);
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
    clearBar();
  }
  // keypad open: the message (no "הצגת הפתרון" yet) or the buttons (with it) end 12px above the keypad; the box
  // stays ≥ 70px from the top, and when even that leaves them under the keypad, the machines may rise to just
  // under the top bar (on short phones it slides away while typing, Keypad.jsx): the whole stage while there is
  // no "הצגת הפתרון" (the slider stays next to "הזיזו את x"), else machine ב with the slider (machine א may leave).
  // Instant. Keypad closed: a message born below the screen comes into view.
  function lift() {
    setTimeout(() => {
      try {
        const c = workRef.current;
        if (!c) return;
        const withShow = !!c.querySelector('.swp-show');
        const msgEl = c.querySelector('.feedback-warn, .fb.err');
        const end = (withShow ? c.querySelector('.swp-act') : msgEl) || c.querySelector('.swp-act');
        if (!end) return;
        const k = document.querySelector('.kp');
        if (k && kpOpen()) {
          const below = end.getBoundingClientRect().bottom + 12 - k.getBoundingClientRect().top; // > 0: under the keypad
          const box = c.querySelector('.swp-in');
          const names = c.querySelectorAll('.swp-name');
          const anchor = names[withShow ? 1 : 0];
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
  // solved or shown: the keypad closes and the top bar slides back in; the machines must not end up under it
  // (while typing on a short phone the stage sits near the screen top, see lift)
  function clearBar() {
    setTimeout(() => {
      try {
        const st = workRef.current && workRef.current.querySelector('.swp-stage');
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
    if (runT.current) { clearTimeout(runT.current); runT.current = null; }
    const it = deck.current();
    liveLeft = Math.max(0, liveLeft - 1); setLiveWin(liveLeft > 0);
    setEx(it); setX(it.start); setVal(''); setBad(false); setOff(false); setChecked(null);
    setMsg(null); setTries(0); setWon(false); setShown(false); setRunning(false); setSrWin(false);
    again.current = null;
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

  // what machine ב's window shows: solved / shown → the right number's output; exercises 1–2 → the typed number
  // at once; later → "?" until "בדיקה", then the checked number's output (until the box is typed into)
  let bv = null;
  if (over) bv = ex.right;
  else if (liveWin) { const r = read(val); if ('value' in r) bv = r.value; }
  else if (checked != null) bv = checked;
  const A = outA(ex, x);
  const B = bv == null ? null : outB(ex, x, bv);
  const sr = running ? '' : srWin ? RUN_SR
    : `כש-x שווה ${x}, מכונה א מוציאה ${say(A)}${B == null ? '' : ` ומכונה ב מוציאה ${say(B)}`}`;

  const out = (v, which) => {
    const long = v != null && num(v).length >= 4;
    return (
      <span key={`${which}-${ex.n}`} className={`swp-out${long ? ' swp-long' : ''}${off && !over ? ' swp-off' : ''}${won ? ' is-same' : ''}`}>
        <Roll v={v} />
      </span>
    );
  };
  const xIn = (
    <span className="swp-x" aria-hidden="true"><i className="nw-v">x</i><b key={x}>{x}</b></span>
  );
  const op = (s, i) => <span key={i} className="swp-op"><M s={s} /></span>;
  const hole = (
    <span key="hole" className="swp-op swp-hole">
      <span className="swp-sign" aria-hidden="true">{ex.sign}</span>
      {over ? (
        <span className={`swp-num${won ? ' is-ok' : ''}`} aria-label={ARIA_IN(ex)}>{ex.right}</span>
      ) : (
        <input
          {...BOX} key={`${ex.n}-in`} ref={boxRef}
          className={`swp-in${bad ? ' bad' : ''}`}
          value={val} maxLength={3} aria-label={ARIA_IN(ex)} data-kp-mode="num"
          onChange={(e) => type(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) verify(); } }}
        />
      )}
    </span>
  );
  const stages = (chips, withHole) => chips.map((s, i) => (
    <React.Fragment key={i}>
      {withHole && i === ex.hole ? hole : op(s, i)}
      <Arrow />
    </React.Fragment>
  ));

  return (
    <>
      <div className="card nw-card swp-card" ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">{TAG}</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask"><Rich text={ASK} /></p>

        {/* the keypad's scope: the machines with the box, the slider, the message and the buttons, so a tap on
            − / + / the slider keeps the site keypad open and "הצגת הפתרון" works in one tap */}
        <div className="swp-work" data-kp-scope="" ref={workRef}>
          <div className={`swp-stage${won ? ' is-won' : ''}${shown ? ' is-shown' : ''}${running ? ' is-running' : ''}`}>
            <div className="swp-grid" dir="ltr" key={ex.n}>
              <span className="swp-name" dir="rtl">מכונה א</span>
              {xIn}<Arrow />{stages(ex.A, false)}{out(A, 'a')}
              <span className="swp-name swp-name-b" dir="rtl">מכונה ב</span>
              {xIn}<Arrow />{stages(ex.B, true)}{out(B, 'b')}
            </div>
            <Controls x={x} move={move} touch={stopRun} />
            <span className="swp-sr" aria-live="polite">{sr}</span>
          </div>

          {msg && !over && (
            <div key={msg.n} className={msg.kind === 'err' ? 'fb err swp-msg' : 'feedback-warn nw-warn swp-msg'}><Rich text={msg.text} /></div>
          )}

          {!over && (
            <div className="action-row nw-actions swp-act">
              <button type="button" className="btn bp swp-go" data-kp-ok="" disabled={!String(val).trim()} onClick={verify}>בדיקה</button>
              {tries >= 3 && <button type="button" className="btn nw-show swp-show" onClick={reveal}>הצגת הפתרון</button>}
            </div>
          )}
        </div>

        {shown && <Steps steps={ex.steps} />}
      </div>

      {won && (
        <div className="banner nw-banner">
          <Rich text={WIN} />
          <Steps steps={ex.steps} />
          <button type="button" className="btn bp" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {shown && <div className="center nw-go"><button type="button" className="btn bp nw-new" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button type="button" className="btn nw-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
