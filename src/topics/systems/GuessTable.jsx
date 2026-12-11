'use client';
/* "ניחוש בטבלה" (qtypes sy-1-1-a): a chip of tab "תרגול נוסף" in the topic "מערכת משוואות"
   (src/components/MoreTab.jsx; link /topics/systems?sub=תרגול נוסף&type=sy-1-1-a).
   A two-number puzzle with two conditions, solved with a table:
   שלב 1: fill the pairs that meet condition 1 (one box per row, one check for all rows),
   שלב 2: tap the ONE row that also meets condition 2 (its "בדיקה" cell shows the computation).
   Then the banner names the system of equations and its solution.
   Logic: ./guess-table.js. Styles: src/styles/qt-sy-1-1-a.css (classes sgt-*). The engine's look
   (card nw-card, nw-tag, nw-in, Rich) comes from src/topics/new/. Feedback uses the site's shared classes
   (.fb.err, .feedback-warn, .step-card.done, .banner) so mp-runtime plays the sounds and counts the
   answers; each step's line is its .step-label (the stats name the step from it). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-sy-1-1-a.css';
import { Rich, M } from '../new/rich';
import { ROWS, makeDeck, checkRows, checkPick, rowCalc, endLines, cars, bikes } from './guess-table';

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const none = () => Array(ROWS).fill(false);
const blank = () => Array(ROWS).fill('');

export default function GuessTable() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [q, setQ] = useState(() => deck.current());
  const [step, setStep] = useState(0);        // 0 fill the table, 1 pick the row, 2 finished
  const [vals, setVals] = useState(blank);
  const [ok, setOk] = useState(none);         // step 1: rows already right (green, locked)
  const [bad, setBad] = useState(none);       // step 1: rows that were wrong (red until typed again)
  const [msg, setMsg] = useState(null);       // { kind: 'err' | 'warn', text, n }
  const [tries, setTries] = useState(0);      // wrong tries in the current step
  const [shown, setShown] = useState([]);     // steps whose answer was shown
  const [wrong, setWrong] = useState([]);     // step 2: rows picked wrongly
  const [pick, setPick] = useState(null);     // step 2: the right row, once found
  const [count, setCount] = useState(0);
  const inputs = useRef([]);
  const cards = useRef([]);
  const end = useRef(null);
  const top = useRef(null);
  const moved = useRef(false);

  // a new step / the end: bring it into view (not on the first render of a puzzle)
  useEffect(() => {
    if (!moved.current) { moved.current = true; return; }
    const el = step === 2 ? end.current : cards.current[step];
    try { if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
  }, [step]);

  const say = (kind, text) => setMsg((m) => ({ kind, text, n: (m ? m.n : 0) + 1 }));
  function type(i, v) {
    setVals((vs) => vs.map((x, k) => (k === i ? v : x)));
    if (bad[i]) setBad((b) => b.map((x, k) => (k === i ? false : x)));
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function need(el) {
    // some boxes still empty: go to the first one and let it glow (the runtime's own "empty box" look)
    if (!el) return;
    try { el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
    el.classList.remove('mp-need'); void el.offsetWidth; el.classList.add('mp-need');
    setTimeout(() => el.classList.remove('mp-need'), 1400);
  }
  function verify() {
    if (step !== 0) return;
    const res = checkRows(q, vals);
    if (res.empty) {
      // nothing typed at all: the runtime points at the empty box itself
      if (res.empty.length < ROWS) need(inputs.current[res.empty[0]]);
      return;
    }
    if (res.format) {
      say('warn', res.msg);
      const el = inputs.current[res.at];
      if (el) el.focus();
      return;
    }
    setOk(res.rows);
    setBad(res.rows.map((r) => !r));
    if (res.ok) { setMsg(null); setTries(0); setStep(1); return; }
    setTries((n) => n + 1);
    say('err', res.msg);
    // on a computer the first wrong box gets the cursor; on a phone with the site keypad open the keypad
    // closes and the message scrolls into view (it would sit under the keypad, advisor); the student taps a red box
    const el = inputs.current[res.at];
    const kp = document.documentElement.classList.contains('kp-open');
    if (el && fine()) setTimeout(() => { try { el.focus({ preventScroll: true }); el.select(); } catch (e) {} }, 0);
    else if (kp) {
      try { document.activeElement?.blur(); } catch (e) {}
      // after the render: scroll so the message (and "הצגת התשובה" once it shows) end above the keypad
      setTimeout(() => {
        const card = cards.current[0];
        const last = card?.querySelector('.sgt-show-row') || card?.querySelector('.sgt-fb');
        const pad = document.querySelector('.kp');
        if (!last) return;
        const top = pad ? pad.getBoundingClientRect().top : innerHeight;
        const over = last.getBoundingClientRect().bottom + 12 - top;
        if (over > 0) scrollBy({ top: over, behavior: 'smooth' });
        else last.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }, 50);
    }
  }
  function choose(i) {
    if (step !== 1 || wrong.includes(i)) return;
    const res = checkPick(q, i);
    if (res.ok) {
      setPick(i); setMsg(null); setTries(0); setStep(2);
      // a puzzle counts as solved when no answer was shown and at most one row was picked wrongly
      if (!shown.length && wrong.length <= 1) setCount((n) => n + 1);
      return;
    }
    setWrong((w) => [...w, i]);
    setTries((n) => n + 1);
    say('err', res.msg);
  }
  function reveal() {
    setShown((s) => [...s, step]);
    setMsg(null); setTries(0);
    if (step === 0) {
      setVals(q.right.map(String)); setOk(Array(ROWS).fill(true)); setBad(none());
      setStep(1);
    } else if (step === 1) {
      setPick(q.sol); setStep(2);
    }
  }
  function fresh() {
    setQ(deck.current());
    setStep(0); setVals(blank()); setOk(none()); setBad(none()); setMsg(null); setTries(0);
    setShown([]); setWrong([]); setPick(null);
    moved.current = false;
    try {
      const r = top.current && top.current.getBoundingClientRect();
      if (r && r.top < 0) top.current.scrollIntoView({ block: 'start', behavior: 'smooth' });
    } catch (e) {}
  }

  const solved = step === 2 && !shown.length && wrong.length <= 1;
  const stepClass = (s) => `step-card sgt-step${step > s ? (shown.includes(s) ? ' sgt-shown' : ' done') : ''}`;
  const label = (s, text) => (
    <div className="step-label sgt-label">
      <span className="sgt-sn">{step > s && !shown.includes(s) ? <Tick /> : null}שלב {s + 1}:</span> <Rich text={text} />
    </div>
  );
  const feedback = (s) => (step === s && msg
    ? <div key={msg.n} className={msg.kind === 'err' ? 'fb err sgt-fb' : 'feedback-warn sgt-warn'}><Rich text={msg.text} /></div>
    : null);
  const showBtn = (s) => (step === s && tries >= 3
    ? <div className="sgt-show-row"><button type="button" className="btn sgt-show" onClick={reveal}>הצגת התשובה</button></div>
    : null);
  const onKey = (e) => { if (e.key === 'Enter') { e.preventDefault(); verify(); } };
  const pairName = (i) => (q.fam === 'f5' ? `${cars(q.given[i])} ${bikes(q.right[i])}` : `הזוג ${q.given[i]} ו-${q.right[i]}`);

  const calc = (i) => {
    const yes = pick === i, no = wrong.includes(i);
    if (!yes && !no) return null;
    return (
      <span className={`sgt-calc ${yes ? 'is-yes' : 'is-no'}`}>
        <M s={rowCalc(q, i).comp} />
        <Mark yes={yes} />
      </span>
    );
  };
  const table = (
    <div className="sgt-wrap">
      <div className={`sgt-table${q.fam === 'f5' ? ' is-wide' : ''}${step > 0 ? ' is-pick' : ''}`}>
        <div className="sgt-row sgt-head">
          <span className="sgt-c sgt-g">{q.heads[0]}</span>
          <span className="sgt-c sgt-t">{q.heads[1]}</span>
          <span className="sgt-c sgt-k">בדיקה</span>
        </div>
        {q.given.map((g, i) => (step === 0 ? (
          <div className={`sgt-row${ok[i] ? ' is-ok' : ''}`} key={`${q.key}-${i}`}>
            <span className="sgt-c sgt-g"><span className="sgt-n">{g}</span></span>
            <span className="sgt-c sgt-t">
              <input
                {...BOX} ref={(el) => { inputs.current[i] = el; }}
                className={`nw-in sgt-in${ok[i] ? ' ok' : ''}${bad[i] ? ' is-bad' : ''}`}
                value={vals[i]} readOnly={ok[i]} maxLength={6}
                onChange={(e) => type(i, e.target.value)} onKeyDown={onKey}
                aria-label={`${q.heads[1]} בשורה של ${g}`} data-kp-mode="num"
              />
            </span>
            <span className="sgt-c sgt-k" />
          </div>
        ) : (
          <button
            type="button" key={`${q.key}-${i}`}
            className={`sgt-row sgt-pick${pick === i ? ' is-yes' : ''}${wrong.includes(i) ? ' is-no' : ''}`}
            disabled={step !== 1 || wrong.includes(i)} aria-label={pairName(i)}
            onClick={() => choose(i)}
          >
            <span className="sgt-c sgt-g"><span className="sgt-n">{g}</span></span>
            <span className="sgt-c sgt-t"><span className="sgt-n">{q.right[i]}</span></span>
            <span className="sgt-c sgt-k">{calc(i)}</span>
          </button>
        )))}
      </div>
    </div>
  );

  const lines = endLines(q, solved);
  return (
    <>
      <div className="card nw-card sgt-card" ref={top}>
        <div className="nw-top">
          <span className="card-t nw-tag">ניחוש בטבלה</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם חידה אחת' : `פתרתם ${count} חידות`}</span>}
        </div>
        <p className="nw-ask sgt-ask">{q.text}</p>
      </div>

      <div className="sgt-steps">
        <div className={stepClass(0)} ref={(el) => { cards.current[0] = el; }}>
          {label(0, q.step1)}
          {step === 0 && (
            <>
              <div className="sgt-scope" data-kp-scope="">
                {table}
                <div className="sgt-actions">
                  <button type="button" className="btn bp sgt-check" data-kp-ok="" onClick={verify}>בדיקה</button>
                </div>
              </div>
              {feedback(0)}
              {showBtn(0)}
            </>
          )}
        </div>

        {step >= 1 && (
          <div className={stepClass(1)} ref={(el) => { cards.current[1] = el; }}>
            {label(1, q.step2)}
            {table}
            {feedback(1)}
            {showBtn(1)}
          </div>
        )}
      </div>

      {step === 2 && solved && (
        <div className="banner nw-banner sgt-banner" ref={end}>
          <div className="sgt-win">{lines[0]}</div>
          <div className="sgt-lines">
            <p><Rich text={lines[1]} /></p>
            <p><Rich text={lines[2]} /></p>
          </div>
          <button type="button" className="btn bp" onClick={fresh}>חידה חדשה</button>
        </div>
      )}
      {step === 2 && !solved && (
        <div className="card sgt-end" ref={end}>
          <div className="sgt-end-t">{lines[0]}</div>
          <div className="sgt-lines">
            <p><Rich text={lines[1]} /></p>
            <p><Rich text={lines[2]} /></p>
          </div>
          <div className="center sgt-go"><button type="button" className="btn bp" onClick={fresh}>חידה חדשה</button></div>
        </div>
      )}
      {step < 2 && (
        <div className="center nw-skip sgt-skip">
          <button type="button" className="btn nw-other" onClick={fresh}>חידה אחרת</button>
        </div>
      )}
    </>
  );
}

/* small drawn marks (never emoji): a tick in a green disc, a cross in a red one */
function Mark({ yes }) {
  return (
    <svg className={`sgt-mark ${yes ? 'is-yes' : 'is-no'}`} viewBox="0 0 20 20" width="18" height="18" aria-label={yes ? 'מתאים' : 'לא מתאים'} role="img">
      <circle cx="10" cy="10" r="9" />
      {yes
        ? <path d="M6 10.4l2.7 2.7L14.2 7.4" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        : <path d="M7.2 7.2l5.6 5.6M12.8 7.2l-5.6 5.6" fill="none" strokeWidth="2.2" strokeLinecap="round" />}
    </svg>
  );
}
function Tick() {
  return (
    <svg className="sgt-tick" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.2 4.2L19 7" />
    </svg>
  );
}
