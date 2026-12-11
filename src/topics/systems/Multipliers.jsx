'use client';
/* "מצאו את המכפילים" (qtypes sy-1-2-e): a chip of tab "תרגול נוסף" in the topic "מערכת משוואות"
   (src/components/MoreTab.jsx; link /topics/systems?sub=תרגול נוסף&type=sy-1-2-e).
   שלב 1: a − ×n + stepper next to each equation and a switch מחברים / מחסרים. The multiplied rows and the line
          under the rule (first ± second) update at once; the step ends by itself when one unknown is gone.
          Live notes (wrong operation, one-sided multiplying), a hint after 10 changes, "הצגת המכפילים" after 20.
   שלב 2: solve from the student's own line (x and y boxes, the site keypad on phones).
   The card counts only without "הצגת המכפילים" and without "הצגת התשובה".
   Logic: ./find-multipliers.js. Styles: src/styles/qt-sy-1-2-e.css (classes smm-*). The engine's look (nw-card,
   nw-tag, nw-in, nw-sol, Rich) comes from src/topics/new/. Feedback uses the site's shared classes (.fb.err,
   .feedback-warn, .step-card.done, .banner) so mp-runtime plays the sounds and counts the answers; each step's
   line is its fixed .step-label (the stats name the step from it). The notes, the hint and "why" carry no
   feedback class (no sound, not counted). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-sy-1-2-e.css';
import { Rich, M } from '../new/rich';
import {
  MMAX, ORD, makeDeck, route, combine, matches, rowTexts, resultTexts, notes, hint, why, solveAsk, checkSolve, steps, eqStr,
} from './find-multipliers';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const kpOpen = () => { try { return document.documentElement.classList.contains('kp-open'); } catch (e) { return false; } };
const keep = (e) => e.preventDefault(); // a tap on a control never moves the focus (MachineTab.jsx)

/** The system: the two equations stacked and aligned on "=". */
function Sys({ s }) {
  return (
    <div className="smm-sys" dir="ltr" role="group" aria-label="מערכת המשוואות">
      {[s.e1, s.e2].map((e, i) => {
        const t = rowTexts(e);
        return (
          <div className="smm-line" key={i}>
            <span className="smm-l"><M s={t.x} /><M s={t.y} /></span>
            <M s="=" />
            <span className="smm-r"><M s={t.c} /></span>
          </div>
        );
      })}
    </div>
  );
}

function Steps({ list }) {
  return (
    <div className="nw-sol smm-sol">
      <div className="nw-sol-t">דרך הפתרון</div>
      <ol className="nw-steps">{list.map((t, i) => <li key={i}><span><Rich text={t} /></span></li>)}</ol>
    </div>
  );
}

function Tick() {
  return (
    <svg className="smm-tick" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.2 4.2L19 7" />
    </svg>
  );
}

const MINUS = 'M5 12h14', PLUS = 'M12 5v14M5 12h14';

export default function Multipliers() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [card, setCard] = useState(() => deck.current());
  const [mult, setMult] = useState([1, 1]);           // the two multipliers
  const [op, setOp] = useState(1);                     // 1 = מחברים, −1 = מחסרים (always first minus second)
  const [changes, setChanges] = useState(0);           // stepper taps + switch taps
  const [run, setRun] = useState(null);                // { row, n }: stepper changes in a row on one row
  const [fin, setFin] = useState(null);                // step 1 over: { r: route, shown: "הצגת המכפילים" used }
  const [xv, setXv] = useState('');
  const [yv, setYv] = useState('');
  const [lock, setLock] = useState({ x: false, y: false });
  const [msg, setMsg] = useState(null);                // { kind: 'err' | 'warn', text, n }
  const [tries, setTries] = useState(0);
  const [won2, setWon2] = useState(false);
  const [shown, setShown] = useState(false);           // "הצגת התשובה" was used
  const [count, setCount] = useState(0);
  const top = useRef(null);
  const step2 = useRef(null);
  const step1 = useRef(null);
  const whyRef = useRef(null);
  const end = useRef(null);
  const xBox = useRef(null);
  const yBox = useRef(null);

  const [m1, m2] = mult;
  const line = combine(card, m1, m2, op);
  const hit = matches(card, m1, m2);
  const note = fin ? null : notes(card, { m1, m2, op, run });
  const over = won2 || shown;
  const solved = won2 && fin && !fin.shown && !shown;
  const r = fin ? fin.r : null;

  // step 2 opens: keep "why" under the top bar if step 2 starts below the screen; a computer gets the cursor in x
  useEffect(() => {
    if (!fin) return undefined;
    const t = setTimeout(() => {
      try {
        const el = step2.current;
        if (el && el.getBoundingClientRect().top > innerHeight - 140) {
          const w = whyRef.current;
          const by = Math.min((w ? w.getBoundingClientRect().top : el.getBoundingClientRect().top) - 84, el.getBoundingClientRect().top - 84);
          if (by > 0) window.scrollBy({ top: by, behavior: fine() ? 'smooth' : 'auto' });
        }
        if (fine() && xBox.current) xBox.current.focus({ preventScroll: true });
      } catch (e) {}
    }, 120);
    return () => clearTimeout(t);
  }, [fin, card.key]);

  // the end (banner / answer card): into view
  useEffect(() => {
    if (!over) return undefined;
    const t = setTimeout(() => { try { end.current && end.current.scrollIntoView({ block: 'nearest', behavior: fine() ? 'smooth' : 'auto' }); } catch (e) {} }, 60);
    return () => clearTimeout(t);
  }, [over]);

  // a new note, the hint or "הצגת המכפילים" born below the screen: bring it in (just enough, never the page top)
  const liveKey = fin ? '' : `${note || ''}|${changes >= 10}|${changes >= 20}`;
  useEffect(() => {
    if (!liveKey || liveKey === '|false|false') return undefined;
    const t = setTimeout(() => {
      try {
        const c = step1.current;
        const all = c ? c.querySelectorAll('.smm-note, .smm-hint, .smm-more') : [];
        const last = all[all.length - 1];
        if (last && last.getBoundingClientRect().bottom > innerHeight - 8) last.scrollIntoView({ block: 'nearest', behavior: fine() ? 'smooth' : 'auto' });
      } catch (e) {}
    }, 60);
    return () => clearTimeout(t);
  }, [liveKey]);

  /* ── step 1 ── */
  function settle(mm, o) {
    const got = route(card, mm[0], mm[1], o);
    if (got) setFin({ r: got, shown: false });
  }
  function bump(i, d) {
    if (fin) return;
    const v = Math.min(MMAX, Math.max(1, mult[i] + d));
    if (v === mult[i]) return;
    const next = mult.map((x, k) => (k === i ? v : x));
    setMult(next);
    setChanges((n) => n + 1);
    setRun((old) => (old && old.row === i ? { row: i, n: old.n + 1 } : { row: i, n: 1 }));
    settle(next, op);
  }
  function flip(o) {
    if (fin || o === op) return;
    setOp(o);
    setChanges((n) => n + 1);
    settle(mult, o);
  }
  function showMult() {
    const mr = card.main;
    setMult([mr.m1, mr.m2]); setOp(mr.op); setFin({ r: mr, shown: true });
  }

  /* ── step 2 ── */
  const say = (kind, text) => setMsg((old) => ({ kind, text, n: (old ? old.n : 0) + 1 }));
  function type(which, v) {
    (which === 'x' ? setXv : setYv)(v);
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  // keypad open: the message (and "הצגת התשובה") end above the keypad, the x box stays ≥ 70px from the top.
  // Instant, not smooth (Keypad.jsx: no smooth scroll on iPhone). Pattern of TwoLettersTab.jsx.
  // Keypad closed: a message below the screen comes into view (nearest).
  function lift() {
    setTimeout(() => {
      try {
        const c = step2.current;
        if (!c) return;
        const k = document.querySelector('.kp');
        if (!k || !kpOpen()) {
          const m = c.querySelector('.smm-fb, .smm-warn');
          if (m && m.getBoundingClientRect().bottom > innerHeight) m.scrollIntoView({ block: 'nearest', behavior: fine() ? 'smooth' : 'auto' });
          return;
        }
        const last = c.querySelector('.smm-fb, .smm-warn') || c.querySelector('.smm-actions');
        if (!last) return;
        const overBy = last.getBoundingClientRect().bottom + 12 - k.getBoundingClientRect().top;
        const room = xBox.current ? xBox.current.getBoundingClientRect().top - 70 : overBy;
        const by = Math.min(overBy, room);
        if (by > 0) window.scrollBy(0, by);
      } catch (e) {}
    }, 60);
  }
  const boxOf = (w) => (w === 'x' ? xBox.current : yBox.current);
  function verify() {
    if (over || !r) return;
    const res = checkSolve(card, r, xv, yv);
    if (res.empty) { if (msg) setMsg(null); return; }   // nothing typed: the page points at the empty box itself
    if (res.warn) {
      say('warn', res.msg);
      const el = boxOf(res.at);
      if (el && (fine() || kpOpen()) && !el.readOnly) { try { el.focus({ preventScroll: true }); } catch (e) {} }
      lift();
      return;
    }
    if (res.ok) {
      setMsg(null); setLock({ x: true, y: true }); setWon2(true);
      if (!fin.shown) setCount((n) => n + 1);
      return;
    }
    setTries((n) => n + 1);
    if (res.lock) setLock((l) => ({ ...l, [res.lock]: true }));
    say('err', res.msg);
    if (fine()) {
      const el = res.lock === 'x' ? yBox.current : xBox.current;
      setTimeout(() => { try { el && el.focus({ preventScroll: true }); el && el.select(); } catch (e) {} }, 0);
    } else if (res.lock && kpOpen()) {
      // the box that just locked may be the keypad's box: move to the open one, so the keypad stays
      const el = res.lock === 'x' ? yBox.current : xBox.current;
      try { el && el.focus({ preventScroll: true }); } catch (e) {}
    }
    lift();
  }
  function reveal() {
    setXv(String(card.x0)); setYv(String(card.y0));
    setShown(true); setMsg(null);
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
  }
  function fresh() {
    setCard(deck.current());
    setMult([1, 1]); setOp(1); setChanges(0); setRun(null); setFin(null);
    setXv(''); setYv(''); setLock({ x: false, y: false });
    setMsg(null); setTries(0); setWon2(false); setShown(false);
    // the new card comes up to just under the top bar (never to the page top)
    setTimeout(() => {
      try {
        const p = top.current && (top.current.closest('[role="tabpanel"]') || top.current);
        if (!p) return;
        const y = p.getBoundingClientRect().top + window.scrollY - 68;
        window.scrollTo({ top: Math.max(0, y), behavior: fine() ? 'smooth' : 'auto' });
      } catch (e) {}
    }, 80);
  }

  const label = (n, text, done) => (
    <div className="step-label smm-label">
      <span className="smm-sn">{done ? <Tick /> : null}שלב {n}:</span> {text}
    </div>
  );
  const onKey = (e) => { if (e.key === 'Enter') { e.preventDefault(); verify(); } };
  const step1Class = `step-card smm-step${fin ? (fin.shown ? ' smm-shown' : ' done') : ''}`;
  const step2Class = `step-card smm-step smm-solve${won2 ? ' done' : shown ? ' smm-shown' : ''}`;

  /* one cell of the bench; the value is its key, so a change rolls in */
  const cell = (col, text, extra = '') => (
    <span className={`smm-cell smm-c-${col}${extra}`}>
      <M key={text} s={text} className="smm-v" />
    </span>
  );
  const stepper = (i) => {
    const m = mult[i], ord = ORD[i];
    const btn = (d, aria, path) => (
      <button type="button" className="smm-sb" aria-label={aria} disabled={!!fin || (d < 0 ? m <= 1 : m >= MMAX)}
        onMouseDown={keep} onClick={() => bump(i, d)}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d={path} /></svg>
      </button>
    );
    return (
      <div className={`smm-mult${m > 1 ? ' is-on' : ''}`} role="group" aria-label={`המכפיל של המשוואה ${ord}`}>
        {btn(-1, `להקטין את המכפיל של המשוואה ${ord}`, MINUS)}
        <span className="smm-mv" aria-live="polite"><span className="smm-x">×</span><span key={m} className="smm-n">{m}</span></span>
        {btn(1, `להגדיל את המכפיל של המשוואה ${ord}`, PLUS)}
      </div>
    );
  };
  const row = (i) => {
    const e = i === 0 ? card.e1 : card.e2, m = mult[i];
    const t = rowTexts(e.map((v) => v * m));
    return (
      <React.Fragment key={`r${i}`}>
        <div className="smm-ctl">{stepper(i)}</div>
        <span className="smm-cell smm-c-op" aria-hidden="true" />
        {cell('x', t.x, hit[0] ? ' is-match' : '')}
        {cell('y', t.y, hit[1] ? ' is-match' : '')}
        {cell('eq', '=')}
        {cell('c', t.c)}
      </React.Fragment>
    );
  };
  const rt = resultTexts(line);
  const done1 = !!fin;

  return (
    <>
      <div className="card nw-card smm-card" ref={top}>
        <div className="nw-top">
          <span className="card-t nw-tag">מצאו את המכפילים</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask smm-ask">כפלו כל משוואה במספר מתאים, כך שאחרי חיבור או חיסור יישאר נעלם אחד בלבד. אחר כך פתרו את המערכת.</p>
        <Sys s={card} />
      </div>

      <div className="smm-steps" key={card.key}>
        <div className={step1Class} ref={step1}>
          {label(1, 'מכפילים', fin && !fin.shown)}
          <div className={`smm-bench${done1 ? ' is-done' : ''}`} dir="ltr">
            {row(0)}
            {row(1)}
            <div className="smm-opbox" dir="rtl">
              <div className="smm-op" role="group" aria-label="חיבור או חיסור של המשוואות">
                {[[1, 'מחברים'], [-1, 'מחסרים']].map(([o, t]) => (
                  <button key={o} type="button" className={`smm-ob${op === o ? ' is-on' : ''}`} aria-pressed={op === o}
                    disabled={done1} onMouseDown={keep} onClick={() => flip(o)}>{t}</button>
                ))}
              </div>
              <div className="smm-cap" aria-hidden={op !== -1}>{op === -1 ? 'הראשונה פחות השנייה' : ' '}</div>
            </div>
            <div className="smm-rule" aria-hidden="true" />
            <span className={`smm-cell smm-c-op smm-sign${done1 ? ' is-fade' : ''}`} aria-label={op === 1 ? 'חיבור' : 'חיסור'}>{op === 1 ? '+' : '−'}</span>
            {cell('x', rt.x, ` smm-res${line[0] === 0 ? (done1 ? ' is-gone' : ' is-zero') : done1 ? ' is-ok' : ''}`)}
            {cell('y', rt.y, ` smm-res${line[1] === 0 ? (done1 ? ' is-gone' : ' is-zero') : done1 ? ' is-ok' : ''}`)}
            {cell('eq', '=', ` smm-res${done1 ? ' is-ok' : ''}`)}
            {cell('c', rt.c, ` smm-res${done1 ? ' is-ok' : ''}`)}
          </div>
          <div className="smm-live" aria-live="polite">
            {note && <div className="smm-note" key={note}><Rich text={note} /></div>}
          </div>
          {!fin && changes >= 10 && <p className="smm-hint"><Rich text={hint(card)} /></p>}
          {!fin && changes >= 20 && (
            <div className="center smm-more"><button type="button" className="btn smm-show" onClick={showMult}>הצגת המכפילים</button></div>
          )}
          {fin && <div className="smm-why" ref={whyRef}><Rich text={why(card, fin.r)} /></div>}
        </div>

        {fin && (
          <div className={step2Class} ref={step2}>
            {label(2, 'פתרון', won2)}
            <p className="smm-do"><Rich text={solveAsk(r)} /></p>
            <div className="smm-scope" data-kp-scope="">
              <div className="smm-xy" dir="ltr">
                {['x', 'y'].map((w) => (
                  <span className="nw-grp smm-grp" dir="ltr" key={w}>
                    <M s={`${w} =`} />
                    <input
                      {...BOX} ref={w === 'x' ? xBox : yBox} value={w === 'x' ? xv : yv} maxLength={5}
                      className={`nw-in smm-in${lock[w] || won2 ? ' ok' : ''}`}
                      readOnly={lock[w] || over}
                      onChange={(e) => type(w, e.target.value)} onKeyDown={onKey}
                      aria-label={`הערך של ${w}`} data-kp-mode="num"
                    />
                  </span>
                ))}
              </div>
              {!over && (
                <div className="smm-actions">
                  <button type="button" className="btn bp smm-check" data-kp-ok="" onClick={verify}>בדיקה</button>
                  {tries >= 3 && <button type="button" className="btn smm-show" onClick={reveal}>הצגת התשובה</button>}
                </div>
              )}
            </div>
            {msg && !over && (
              <div key={msg.n} className={msg.kind === 'err' ? 'fb err smm-fb' : 'feedback-warn smm-warn'}><Rich text={msg.text} /></div>
            )}
          </div>
        )}
      </div>

      {/* The banner holds only its line; the steps sit in their own block right under it. mp-runtime skips a new
          block with more than 40 elements, so a banner born with the steps inside never sent "win" (measured). */}
      {solved && (
        <div className="banner nw-banner smm-banner" ref={end}>
          <div className="smm-win">כל הכבוד! מצאתם מכפילים ופתרתם נכון.</div>
        </div>
      )}
      {solved && (
        <div className="card smm-after">
          <Steps list={steps(card, r)} />
          <div className="center smm-go"><button type="button" className="btn bp" onClick={fresh}>תרגיל חדש</button></div>
        </div>
      )}
      {over && !solved && (
        <div className="card smm-end" ref={end}>
          {won2 && <div className="smm-end-t">פתרתם נכון. את המכפילים ראיתם בעזרה, ולכן התרגיל לא נספר.</div>}
          {/* after "הצגת התשובה" the steps end with the answer, so it is not written twice (as sy-1-1-c) */}
          <Steps list={steps(card, r)} />
          <div className="center smm-go"><button type="button" className="btn bp" onClick={fresh}>תרגיל חדש</button></div>
        </div>
      )}
      {!over && (
        <div className="center nw-skip smm-skip">
          <button type="button" className="btn nw-other" onClick={fresh}>תרגיל אחר</button>
        </div>
      )}
    </>
  );
}
