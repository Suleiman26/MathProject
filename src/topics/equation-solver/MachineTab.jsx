'use client';
/* "מכונת הכלל" (qtypes es-1-2-e, "מכונת הכלל הנסתר"): the third chip of tab "תרגול נוסף" in chapter
   "1. ביטוי אלגברי" (src/components/MoreTab.jsx; link ?ch=1. ביטוי אלגברי&sub=תרגול נוסף&type=machine).
   A machine takes x (a whole number 0–10) and gives a number by a secret rule. The student changes x
   (slider, − / +, arrow keys), every x tried goes into the table "מה כבר ניסיתם", then step by step:
   1. by how much the output changes when x goes up by 1, 2. the rule, checked by value (any equivalent form).
   Before the rule is found or shown, the rule and its numbers are nowhere in the page.
   Logic: ./machine.js. Styles: src/styles/qt-machine.css (classes mc-*), plus CheckTab's ox-* step cards
   and the chapter's wx-*. Feedback uses the site's shared classes (.fb.err, .feedback-warn, .step-card.done,
   .banner) so mp-runtime plays the sounds and nudges an empty "בדיקה". */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-machine.css';
import { Ex } from './WordsChapter';
import {
  X_MIN, X_MAX, INTRO, ASK_RULE, machineDeck, outAt, askRate, rateFact, explain, checkRate, checkRule,
} from './machine';

/* math that may hold "=" ("x=4"): one left-to-right run */
function M({ s }) {
  const sides = String(s).split('=');
  if (sides.length === 1) return <Ex s={s} />;
  return (
    <span dir="ltr" className="wx-ex ox-eq">
      {sides.map((p, i) => <React.Fragment key={i}>{i > 0 && <span className="wx-op">=</span>}<Ex s={p.trim()} /></React.Fragment>)}
    </span>
  );
}
/* Hebrew text with [[math]] inside. A prefix glued to the math ("כש-", "ש-", "ב-") never breaks away from it. */
function T({ text }) {
  const segs = String(text).split(/(\[\[.*?\]\])/);
  return segs.map((seg, i) => {
    if (seg.startsWith('[[')) {
      const glue = i > 0 ? (segs[i - 1].match(/(\S+-)$/) || [])[1] : null;
      const m = <M s={seg.slice(2, -2)} />;
      return glue ? <span key={i} className="mc-nw">{glue}{m}</span> : <React.Fragment key={i}>{m}</React.Fragment>;
    }
    const next = segs[i + 1];
    const cut = next && next.startsWith('[[') ? (seg.match(/(\S+-)$/) || [])[1] : null;
    return <React.Fragment key={i}>{cut ? seg.slice(0, -cut.length) : seg}</React.Fragment>;
  });
}
/** a number with a real minus sign */
const num = (v) => (v < 0 ? `−${-v}` : String(v));

const BOX = { type: 'text', dir: 'ltr', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const clamp = (v) => Math.max(X_MIN, Math.min(X_MAX, v));

/* ── The output window: the new number rolls in (up when it grew, down when it got smaller) ── */
function Roll({ v }) {
  const prev = useRef(v);
  const [turn, setTurn] = useState(null); // { from, dir, n }
  useEffect(() => {
    if (prev.current === v) return;
    setTurn((t) => ({ from: prev.current, dir: v > prev.current ? 'up' : 'down', n: (t ? t.n : 0) + 1 }));
    prev.current = v;
  }, [v]);
  const dir = turn ? ` is-${turn.dir}` : '';
  return (
    <span className="mc-roll" dir="ltr">
      {turn && <span key={`o${turn.n}`} className={`mc-old${dir}`} aria-hidden="true">{num(turn.from)}</span>}
      <span key={`n${turn ? turn.n : 0}`} className={`mc-new${turn ? dir : ''}`}>{num(v)}</span>
    </span>
  );
}

function Gear() {
  return (
    <svg className="mc-gear" viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
      <path fill="currentColor" d="M27.6 4.5l1 5.3a15 15 0 0 1 4.2 2.4l5.1-1.8 3.6 6.2-4.1 3.5a15 15 0 0 1 0 4.8l4.1 3.5-3.6 6.2-5.1-1.8a15 15 0 0 1-4.2 2.4l-1 5.3h-7.2l-1-5.3a15 15 0 0 1-4.2-2.4l-5.1 1.8-3.6-6.2 4.1-3.5a15 15 0 0 1 0-4.8l-4.1-3.5 3.6-6.2 5.1 1.8a15 15 0 0 1 4.2-2.4l1-5.3zM24 17a7 7 0 1 0 0 14 7 7 0 0 0 0-14z" />
    </svg>
  );
}

/* ── The machine: what goes in → the machine → what comes out, left to right like the slider and the table ── */
function Machine({ mc, x, open, glow }) {
  const out = outAt(mc, x);
  return (
    <div className={`mc-device${open ? ' is-open' : ''}`} dir="ltr">
      <div className="mc-port mc-in-port">
        <span className="mc-lbl">נכנס</span>
        <span className="mc-in" dir="ltr"><i className="wx-x">x</i><span className="mc-eq">=</span><span key={x} className="mc-x">{x}</span></span>
      </div>
      <span className="mc-pipe" aria-hidden="true"><span key={`a${x}`} className="mc-dot" /></span>
      <div className={`mc-box${glow ? ' is-glow' : ''}`}>
        <span className="mc-lights" aria-hidden="true"><i /><i /><i /></span>
        {open ? (
          <span className="mc-rule"><Ex s={mc.rule} /></span>
        ) : (
          <span className="mc-secret">
            <span key={x} className="mc-turn"><Gear /></span>
            <span className="mc-q" aria-hidden="true">?</span>
          </span>
        )}
        <span className="mc-name">{open ? 'הכלל' : 'כלל סודי'}</span>
      </div>
      <span className="mc-pipe" aria-hidden="true"><span key={`b${x}`} className="mc-dot is-late" /></span>
      <div className="mc-port mc-out-port">
        <span className="mc-lbl">יוצא</span>
        <span className="mc-out"><Roll v={out} /></span>
      </div>
      <span className="mc-sr" aria-live="polite">{`כש-x שווה ${x}, המכונה מוציאה ${num(out)}`}</span>
    </div>
  );
}

/* − / slider / + (left to right like the slider). data-mc-hold: pressing them keeps the answer box and
   the phone keypad as they are (see the listener in MachineTab). */
function Controls({ x, set, mini }) {
  const fill = `calc(14px + (100% - 28px) * ${(x - X_MIN) / (X_MAX - X_MIN)})`;
  const btn = (d, label, path) => (
    <button
      type="button" className="mc-step-btn" data-mc-hold="" aria-label={label}
      disabled={d < 0 ? x <= X_MIN : x >= X_MAX}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => set(x + d)}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d={path} /></svg>
    </button>
  );
  if (mini) {
    return (
      <div className="mc-mini" dir="ltr">
        {btn(-1, 'להקטין את x ב-1', 'M5 12h14')}
        <span className="mc-mini-v"><i className="wx-x">x</i><span className="mc-eq">=</span>{x}</span>
        {btn(1, 'להגדיל את x ב-1', 'M12 5v14M5 12h14')}
      </div>
    );
  }
  return (
    <div className="mc-ctl" dir="ltr">
      {btn(-1, 'להקטין את x ב-1', 'M5 12h14')}
      <div className="mc-track">
        <input
          type="range" className="mc-range" data-mc-hold="" dir="ltr" min={X_MIN} max={X_MAX} step="1" value={x}
          aria-label="הערך של x" style={{ '--fill': fill }}
          onChange={(e) => set(+e.target.value)}
        />
        <span className="mc-ticks" aria-hidden="true">
          {Array.from({ length: X_MAX - X_MIN + 1 }, (_, i) => (
            <span key={i} className={`mc-tick${i + X_MIN === x ? ' is-now' : ''}`}>{(i % 5 === 0) ? i + X_MIN : ''}</span>
          ))}
        </span>
      </div>
      {btn(1, 'להגדיל את x ב-1', 'M12 5v14M5 12h14')}
    </div>
  );
}

/* the table of what was tried: one column per x, sorted by x */
function Log({ mc, log, x }) {
  const xs = [...log].sort((a, b) => a - b);
  return (
    <div className="mc-log">
      <div className="mc-log-t">מה כבר ניסיתם</div>
      <div className="mc-grid" dir="ltr" role="table" aria-label="מה כבר ניסיתם">
        <div className="mc-col mc-head" role="row">
          <span role="rowheader"><i className="wx-x">x</i></span>
          <span role="rowheader">יוצא</span>
        </div>
        {xs.map((v) => (
          <div key={v} className={`mc-col${v === x ? ' is-now' : ''}`} role="row">
            <span role="cell">{v}</span>
            <span role="cell">{num(outAt(mc, v))}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── The tab ─────────────────────────────────────────────────────────────── */
export default function MachineTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = machineDeck();
  const [mc, setMc] = useState(() => deck.current());
  const [x, setX] = useState(mc.start);
  const [log, setLog] = useState([mc.start]);    // every x tried (the table)
  const [step, setStep] = useState(0);            // 0 the rate, 1 the rule, 2 finished
  const [vals, setVals] = useState(['', '']);
  const [msg, setMsg] = useState(null);           // { kind: 'err' | 'warn', text } of the current step
  const [tries, setTries] = useState(0);          // wrong tries in the current step
  const [shown, setShown] = useState([]);         // steps whose answer was shown
  const [count, setCount] = useState(0);
  const [glow, setGlow] = useState(false);        // the machine lights up for a moment when the rule is found
  const root = useRef(null);
  const inputs = useRef([]);
  const cards = useRef([]);
  const end = useRef(null);
  const first = useRef(true);

  const done = (s) => step > s;
  const finished = step === 2;
  const anyShown = shown.length > 0;

  function set(v) {
    const n = clamp(Math.round(v));
    if (!Number.isFinite(n)) return;
    setX(n);
    setLog((l) => (l.includes(n) ? l : [...l, n]));
  }

  // The − / + buttons and the slider are not part of the answer: pressing them must not take the cursor
  // out of the answer box or close the phone keypad (it closes on a tap outside the box's own row).
  useEffect(() => {
    const onDown = (e) => {
      const el = e.target && e.target.closest ? e.target.closest('[data-mc-hold]') : null;
      if (!el || !root.current || !root.current.contains(el)) return;
      if (el.tagName === 'BUTTON') e.preventDefault();
      if (document.querySelector('.kp:not(.kp-ghost)')) e.stopPropagation();
    };
    window.addEventListener('pointerdown', onDown, true);
    return () => window.removeEventListener('pointerdown', onDown, true);
  }, []);

  // a new step: bring it into view, and on a computer put the cursor in its box
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (finished) {
      const b = end.current;
      try { if (b) b.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
      return;
    }
    const c = cards.current[step];
    try { if (c) c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
    const inp = inputs.current[step];
    if (inp && fine()) setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }, [step, mc]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!glow) return undefined;
    const t = setTimeout(() => setGlow(false), 1800);
    return () => clearTimeout(t);
  }, [glow]);

  function type(i, v) {
    setVals((vs) => vs.map((s, k) => (k === i ? v : s)));
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function advance() {
    setMsg(null); setTries(0);
    const next = step + 1;
    setStep(next);
    if (next === 2) { setGlow(true); if (!anyShown) setCount((n) => n + 1); }
  }
  function verify() {
    if (finished) return;
    const v = vals[step];
    if (!v.trim()) return;                       // nothing typed: the runtime points at the empty box
    const res = step === 0 ? checkRate(v, mc, x, log) : checkRule(v, mc, x);
    if (res.ok) { advance(); return; }
    if (res.format) {
      setMsg({ kind: 'warn', text: res.msg });
      if (inputs.current[step]) inputs.current[step].focus();
      return;
    }
    setTries((n) => n + 1);
    setMsg({ kind: 'err', text: res.msg });
  }
  function reveal() {
    const value = step === 0 ? String(mc.m) : mc.rule;
    setVals((vs) => vs.map((s, k) => (k === step ? value : s)));
    setShown((s) => [...s, step]);
    setMsg(null); setTries(0); // no success glow when the answer was shown (advisor)
    setStep(step + 1);
  }
  function fresh() {
    const m = deck.current();
    setMc(m); setX(m.start); setLog([m.start]); setStep(0); setVals(['', '']); setMsg(null); setTries(0); setShown([]); setGlow(false);
    first.current = true;
    // the new exercise on screen: its card just under the top bar (scrolling to the page top hid it on phones, advisor)
    setTimeout(() => { try { const p = document.querySelector('#root [role="tabpanel"]'); const y = p ? p.getBoundingClientRect().top + window.scrollY - 68 : 0; window.scrollTo({ top: Math.max(0, y), behavior: 'instant' }); } catch (err) {} }, 80);
  }

  const feedback = (s) => (step === s && msg
    ? <div className={msg.kind === 'err' ? 'fb err' : 'feedback-warn wx-warn'}><T text={msg.text} /></div>
    : null);
  const showBtn = (s) => (step === s && tries >= 3
    ? <button className="btn wx-show ox-show" onClick={reveal}>הצגת התשובה</button>
    : null);
  const stepClass = (s) => `step-card ox-step mc-stepcard${done(s) ? (shown.includes(s) ? ' ox-shown' : ' done') : ''}`;
  const head = (s, title, tail) => (
    <div className="ox-head">
      <span className="ox-n" aria-hidden="true">{done(s) && !shown.includes(s) ? <Tick /> : s + 1}</span>
      <span className="ox-t">{title}</span>
      {tail ? <span className="ox-tail">{tail}</span> : null}
    </div>
  );
  // the compact readout in the open step: with the phone keypad up, the machine may be out of view
  const mini = (
    <div className="mc-mini-row" dir="ltr">
      <Controls x={x} set={set} mini />
      <span className="mc-arrow" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h13M13 7l5 5-5 5" /></svg>
      </span>
      <span className="mc-mini-out"><span className="mc-lbl">יוצא</span><span key={x} className="mc-x">{num(outAt(mc, x))}</span></span>
    </div>
  );
  const ruleShown = shown.includes(1) ? mc.rule : vals[1];
  const sign = mc.rate < 0 ? '−' : '+';

  return (
    <div ref={root} className="mc">
      <div className="card wx-card mc-card">
        <div className="wx-top">
          <span className="card-t wx-tag">מכונת הכלל הנסתר</span>
          {count > 0 && <span className="wx-count">{count === 1 ? 'גיליתם כלל אחד' : `גיליתם ${count} כללים`}</span>}
        </div>
        <p className="mc-intro"><T text={INTRO} /></p>
        <Machine mc={mc} x={x} open={finished} glow={glow} />
        <Controls x={x} set={set} />
        {step > 0 && <p className="mc-fact"><span className="mc-fact-i" aria-hidden="true">{sign}</span>{rateFact(mc)}</p>}
        <Log mc={mc} log={log} x={x} />
      </div>

      <div className="ox-steps">
        <div className={stepClass(0)} ref={(el) => { cards.current[0] = el; }}>
          {head(0, mc.rate < 0 ? 'כמה המכונה מורידה בכל צעד' : 'כמה המכונה מוסיפה בכל צעד',
            done(0) ? <span className="mc-rate" dir="ltr">{mc.rate < 0 ? mc.m : `${sign}${mc.m}`}</span> : null)}
          {!done(0) && (
            <>
              {mini}
              <p className="ox-q"><T text={askRate(mc)} /></p>
              <div className="ans-row ox-row" data-kp-scope="">
                <span className="ox-field">
                  <input
                    {...BOX} ref={(el) => { inputs.current[0] = el; }}
                    className="ox-in ox-num" value={vals[0]} maxLength={12}
                    onChange={(e) => type(0, e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); verify(); } }}
                    placeholder="מספר" aria-label={askRate(mc).replace(/\[\[|\]\]/g, '')} data-kp-mode="num"
                  />
                </span>
                <button className="btn bp ox-check" data-kp-ok="" onClick={verify}>בדיקה</button>
              </div>
              {feedback(0)}
              {showBtn(0)}
            </>
          )}
        </div>

        {step >= 1 && (
          <div className={stepClass(1)} ref={(el) => { cards.current[1] = el; }}>
            {head(1, 'הכלל של המכונה', done(1) ? <Ex s={ruleShown} /> : null)}
            {!done(1) && (
              <>
                {mini}
                <p className="ox-q"><T text={ASK_RULE} /></p>
                <div className="ans-row ox-row" data-kp-scope="">
                  <input
                    {...BOX} ref={(el) => { inputs.current[1] = el; }}
                    className="ox-in ox-expr-in" value={vals[1]} maxLength={30}
                    onChange={(e) => type(1, e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); verify(); } }}
                    placeholder="ביטוי עם x" aria-label="הכלל של המכונה"
                    data-kp-mode="math" data-kp-extras="× ÷"
                  />
                  <button className="btn bp ox-check" data-kp-ok="" onClick={verify}>בדיקה</button>
                </div>
                {feedback(1)}
                {!msg && <p className="ox-tip"><T text="כדי לבדוק את עצמכם: הציבו בכלל שלכם את המספרים שבטבלה, וראו אם יוצא מה שהמכונה הוציאה." /></p>}
                {showBtn(1)}
              </>
            )}
          </div>
        )}
      </div>

      {finished && !anyShown && (
        <div className="banner wx-banner mc-banner" ref={end}>
          כל הכבוד! גיליתם את הכלל
          <div className="wx-lines">
            <div className="wx-line"><span>הכלל</span><b><Ex s={mc.rule} /></b></div>
          </div>
          <p className="mc-why"><T text={explain(mc)} /></p>
          <button className="btn bp" onClick={fresh}>מכונה חדשה</button>
        </div>
      )}
      {finished && anyShown && (
        <div className="card ox-end" ref={end}>
          <div className="wx-answer">
            <div className="wx-answer-t">התשובה</div>
            <div className="wx-line"><span>הכלל</span><b><Ex s={mc.rule} /></b></div>
            <p><T text={explain(mc)} /></p>
          </div>
          <div className="center wx-go"><button className="btn bp wx-new" onClick={fresh}>מכונה חדשה</button></div>
        </div>
      )}
      {!finished && (
        <div className="center wx-skip">
          <button className="btn wx-other" onClick={fresh}>מכונה אחרת</button>
        </div>
      )}
    </div>
  );
}

function Tick() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.2 4.2L19 7" />
    </svg>
  );
}
