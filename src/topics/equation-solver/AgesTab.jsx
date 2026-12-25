'use client';
/* "גילים: עכשיו ובעוד כמה שנים" (qtypes es-5-2-b): a chip of tab "תרגול נוסף" in chapter "5. שאלות מילוליות"
   (mounted by ./ChapterHost.jsx; link ?ch=5. שאלות מילוליות&sub=תרגול נוסף&type=ages).
   An ages story where time passes, in three notebook steps; each appears when the one above is done:
   1 "ממלאים את הטבלה": each age now (given) and in x years / x years ago (two typed expressions),
   2 "כותבים משוואה": the equation from the table, 3 "פותרים את המשוואה": x.
   Typed answers are checked by VALUE (./ages.js → ./words.js, ../new/work.js). A step that passes turns
   .step-card.done (one ok); a wrong try shows fb err (one bad), a format problem feedback-warn (not a try); x right
   draws the banner (one win). 3 wrong tries in a step → "הצגת הפתרון". Each step is its own keypad scope
   (data-kp-scope): the keypad's ✓ presses that step's "בדיקה". The table and inputs use the chapter's own
   work-table look (nw-wk-*, src/topics/new/engine-css.js, as WordWork.jsx).
   Step 3: the student may also solve their own equation step by step (SolveInSteps, board #190); x is then written
   into the answer box.
   Logic: ./ages.js. Styles: src/styles/qt-es-5-2-b.css (classes agt-*). Brief: design/qtypes-build/
   _night-build/brief-es-5-2-b.md. */
import React, { useEffect, useRef, useState } from 'react';
import { M, Rich } from '../new/rich';
import { deck as makeDeck, checkTable, checkEq, checkX, TAG, LABELS, ASK } from './ages';
import SolveInSteps from '@/components/eqbox/SolveInSteps';
import { answerBox, stepHead } from '@/components/eqbox/solve-steps';
import '@/styles/qt-es-5-2-b.css';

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

export default function AgesTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = makeDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [step, setStep] = useState(1);
  const [cells, setCells] = useState(['', '']);
  const [lock, setLock] = useState([false, false]);
  const [bad, setBad] = useState([false, false]);
  const [eq, setEq] = useState('');
  const [xv, setXv] = useState('');
  const [msg, setMsg] = useState(null);       // { kind: 'err' | 'warn', text, n }
  const [tries, setTries] = useState(0);      // wrong tries in the current step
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
      const t = e.target && e.target.closest && e.target.closest('.agt-go, .agt-new, .agt-other, .agt-show');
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

  // keypad open: the current step's message and button end above the keypad, its first box stays ≥ 70px from
  // the top. Keypad closed: a message or a new step born below the screen comes into view.
  function lift(which = step) {
    setTimeout(() => {
      try {
        const st = stepRefs.current[which];
        if (!st) return;
        const end = st.querySelector('.agt-act') || st.querySelector('.fb, .feedback-warn') || st;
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
        const el = cardRef.current && (cardRef.current.parentNode.querySelector('.agt-win .btn.bp') || cardRef.current.parentNode.querySelector('.agt-new'));
        if (!el) return;
        const r = el.getBoundingClientRect();
        const by = r.bottom - (window.innerHeight - 12);
        if (by > 1) window.scrollBy(0, by);
      } catch (e) {}
    }, 120);
  }
  const blur = () => { try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {} };

  function next(s) {
    setStep(s); setMsg(null); setTries(0);
    if (fine() || kpOpen()) focus(s === 2 ? 'eq' : 'x');
    lift(s);
  }
  // the same wrong answer again: its message as a yellow note, not a new try (the runtime counts a red one again)
  function wrong(text, key) {
    if (lastBad.current === key) { say('warn', text); return; }
    lastBad.current = key; setTries((n) => n + 1); say('err', text);
  }

  function verify1() {
    const r = checkTable(cells, ex);
    if (r.format) {
      say('warn', r.msg);
      if (r.at != null && (fine() || kpOpen())) focus(`c${r.at}`, true);
      lift(1); return;
    }
    if (r.ok) { setLock([true, true]); setBad([false, false]); next(2); return; }
    setLock(r.cells.map((c) => c === true));
    setBad(r.cells.map((c) => c === false));
    wrong(r.msg, `1|${cells.join('|')}`);
    if (fine() || kpOpen()) focus(`c${r.at}`, true);
    lift(1);
  }
  function verify2() {
    const r = checkEq(eq, ex);
    if (r.ok) { next(3); return; }
    if (r.format) say('warn', r.msg); else wrong(r.msg, `2|${eq.trim()}`);
    if (fine() || kpOpen()) focus('eq', !r.format);
    lift(2);
  }
  function verify3() {
    const r = checkX(xv, ex);
    if (r.ok) {
      setMsg(null); setWon(true); setCount((n) => n + 1); blur(); showEnd(); return;
    }
    if (r.format) say('warn', r.msg); else wrong(r.msg, `3|${xv.trim()}`);
    if (fine() || kpOpen()) focus('x', !r.format);
    lift(3);
  }
  function verify(s) {
    if (over || s !== step) return;
    lastAct.current = performance.now();
    if (s === 1) verify1(); else if (s === 2) verify2(); else verify3();
  }
  function onEnter(e, s, cell) {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if (e.repeat) return;
    // the first table box with the second still empty: move on instead of checking
    if (s === 1 && cell === 0 && !String(cells[1]).trim() && !lock[1]) { focus('c1'); return; }
    verify(s);
  }
  function reveal() {
    lastAct.current = performance.now();
    setShown(true); setMsg(null); blur(); showEnd();
  }
  function fresh() {
    lastAct.current = performance.now();
    setEx(deck.current()); setStep(1); setCells(['', '']); setLock([false, false]); setBad([false, false]);
    setEq(''); setXv(''); setMsg(null); setTries(0); setWon(false); setShown(false); lastBad.current = '';
    setTimeout(() => {
      try {
        const p = cardRef.current && cardRef.current.closest('[role="tabpanel"]');
        if (!p) return;
        const y = Math.max(0, p.getBoundingClientRect().top + window.scrollY - 68);
        if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' });
      } catch (e) {}
    }, 80);
  }

  // plain functions (not components): a component made inside render would mount its message again on every
  // keystroke, and mp-runtime would count every new fb err as one more wrong answer
  const msgOf = (s) => (msg && step === s && !over
    ? <div key={msg.n} className={msg.kind === 'err' ? 'fb err agt-msg' : 'feedback-warn nw-warn agt-msg'}><Rich text={msg.text} /></div>
    : null);
  const actOf = (s) => (step === s && !over ? (
    <div className="action-row agt-act">
      <button type="button" className="btn bp agt-go" data-kp-ok="" onClick={() => verify(s)}>בדיקה</button>
      {tries >= 3 && <button type="button" className="btn nw-show agt-show" onClick={reveal}>הצגת הפתרון</button>}
    </div>
  ) : null);
  const setRef = (s) => (el) => { stepRefs.current[s] = el; };
  const people = [ex.O, ex.Y];
  const now = [ex.A, ex.B];
  const ro = (s) => over || step !== s;

  return (
    <>
      <div className={`card nw-card agt-card${over ? ' agt-over' : ''}`} ref={cardRef}>
        <div className="nw-top">
          <span className="card-t nw-tag">{TAG}</span>
          {count > 0 && <span className="nw-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="nw-ask">{ASK}</p>

        <div className="agt-story" key={`st-${ex.n}`}>
          {ex.story.map((s, i) => <p key={i} className={i ? 'agt-q' : 'agt-set'}><Rich text={s} /></p>)}
        </div>

        {/* step 1: the table */}
        <div className={`step-card agt-step${step > 1 ? ' done' : ''}`} key={`s1-${ex.n}`} ref={setRef(1)} data-kp-scope="">
          <span className="step-label agt-lbl">{LABELS[1]}</span>
          <p className="agt-ask"><Rich text={ex.ask1} /></p>
          <div className="nw-wk-tablewrap">
            <table className="nw-wk-table agt-table">
              <thead><tr><th />{ex.head.map((h) => <th key={h}><Rich text={h} /></th>)}</tr></thead>
              <tbody>
                {people.map((p, i) => (
                  <tr key={p.n} className={lock[i] && step === 1 ? 'ok' : bad[i] && step === 1 ? 'bad' : ''}>
                    <th scope="row">{p.n}</th>
                    <td className="agt-now"><M s={String(now[i])} /></td>
                    <td>
                      <input {...BOX} key={`${ex.n}-c${i}`} ref={(el) => { boxes.current[`c${i}`] = el; }}
                        dir="ltr" className={`nw-wk-cell agt-cell${lock[i] ? ' ok' : ''}`} value={cells[i]}
                        readOnly={lock[i] || ro(1)} maxLength={16} placeholder="…"
                        aria-label={`הגיל של ${p.n} ${ex.kind === 'past' ? 'לפני x שנים' : 'בעוד x שנים'}`}
                        data-kp-mode="math" data-kp-extras="× ÷"
                        onChange={(e) => { const v = e.target.value; setCells((o) => o.map((c, j) => (j === i ? v : c))); if (bad[i]) setBad((o) => o.map((b, j) => (j === i ? false : b))); if (msg && msg.kind === 'warn') setMsg(null); }}
                        onKeyDown={(e) => onEnter(e, 1, i)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {msgOf(1)}
          {actOf(1)}
        </div>

        {/* step 2: the equation */}
        {step >= 2 && (
          <div className={`step-card agt-step agt-in${step > 2 ? ' done' : ''}`} key={`s2-${ex.n}`} ref={setRef(2)} data-kp-scope="">
            <span className="step-label agt-lbl">{LABELS[2]}</span>
            <p className="agt-ask"><Rich text={ex.ask2} /></p>
            <div className="nw-wk-eqrow">
              <input {...BOX} key={`${ex.n}-eq`} ref={(el) => { boxes.current.eq = el; }} dir="ltr"
                className={`nw-wk-in agt-eq${step > 2 ? ' ok' : ''}`} value={eq} readOnly={ro(2)} maxLength={60}
                placeholder="… = …" aria-label="המשוואה" data-kp-mode="math" data-kp-extras="× ÷"
                onChange={(e) => { setEq(e.target.value); if (msg && msg.kind === 'warn') setMsg(null); }}
                onKeyDown={(e) => onEnter(e, 2)} />
            </div>
            {msgOf(2)}
            {actOf(2)}
          </div>
        )}

        {/* step 3: x */}
        {step >= 3 && (
          <div className={`step-card agt-step agt-in${won ? ' agt-won' : ''}`} key={`s3-${ex.n}`} ref={setRef(3)} data-kp-scope="">
            <span className="step-label agt-lbl">{LABELS[3]}</span>
            <p className="agt-ask"><Rich text={ex.ask3} /></p>
            <SolveInSteps key={`${ex.n}-sis`} equation={eq} standard={ex.eq} locked={over} onSolved={(v) => { setXv(v); setMsg(null); }} />
            <div className="agt-xrow" dir="ltr">
              <span className="agt-xl"><M s="x =" /></span>
              <input {...BOX} key={`${ex.n}-x`} ref={(el) => { boxes.current.x = el; }} dir="ltr" inputMode="decimal"
                className={`nw-wk-in agt-x${won ? ' ok' : ''}`} value={xv} readOnly={ro(3)} maxLength={8}
                aria-label="x" data-kp-mode="num"
                onChange={(e) => { setXv(e.target.value); if (msg && msg.kind === 'warn') setMsg(null); }}
                onKeyDown={(e) => onEnter(e, 3)} />
            </div>
            {msgOf(3)}
            {actOf(3)}
          </div>
        )}

        {shown && <Steps steps={ex.steps} />}
      </div>

      {won && (
        <div className="banner nw-banner agt-win">
          <Rich text={ex.win} />
          <Steps steps={ex.steps} />
          <button type="button" className="btn bp agt-new" onClick={fresh}>תרגיל חדש</button>
        </div>
      )}
      {shown && <div className="center nw-go"><button type="button" className="btn bp nw-new agt-new" onClick={fresh}>תרגיל חדש</button></div>}
      {!over && <div className="center nw-skip"><button type="button" className="btn nw-other agt-other" onClick={fresh}>תרגיל אחר</button></div>}
    </>
  );
}
