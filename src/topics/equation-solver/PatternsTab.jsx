'use client';
/* "גפרורים" (qtypes es-1-2-c, "חוקיות בגפרורים"): the second chip of tab "תרגול נוסף" in chapter
   "1. ביטוי אלגברי" (src/components/MoreTab.jsx; link ?ch=1. ביטוי אלגברי&sub=תרגול נוסף&type=matchsticks).
   Stages 1–3 of a matchstick pattern are drawn (no numbers). Step by step:
   א. how many sticks for the next shape (stage 4) → stage 4 is drawn, its new sticks lit for a moment,
   ב. how many for a far stage, ג. an expression in n, checked by value (any equivalent form).
   Logic: ./patterns.js. Styles: src/styles/topic-fixes.css (classes mx-*, plus CheckTab's ox-* step
   cards and the chapter's wx-*). Feedback uses the site's shared classes (.fb.err, .feedback-warn,
   .step-card.done, .banner) so mp-runtime plays the sounds and nudges an empty "בדיקה". */
import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Ex, Rich } from './WordsChapter';
import {
  V, patternDeck, askNext, askFar, askRule, intro, factLine, titleN, checkNext, checkFar, checkRule,
} from './patterns';

const T = ({ text }) => <Rich text={text} v={V} />;
const BOX = { type: 'text', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const STEP = ['א', 'ב', 'ג'];
/** long typed expressions get a smaller size so they never touch the card's edge on a phone */
const exprSize = (e) => { const w = e.replace(/\s/g, '').length + (e.match(/[-+−]/g) || []).length; return w > 18 ? ' is-xlong' : w > 12 ? ' is-long' : ''; };

/* ── The drawing ──────────────────────────────────────────────────────────
   One scale for all four stages, so the growth is real. Wide screens: the stages side by side
   (stage 1 on the right); phones: one under the other. Inside a stage the shapes start on the
   right and grow to the left, the same way in every stage. */
const UMAX = 52, GAP = 14, PAD = 10;

function useWidth(ref) {
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const read = () => setW(el.clientWidth);
    read();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

function Stick({ s, U, w, hMax, sw, head, part }) {
  const [a, b, c, d] = s;
  // stick units → pixels: x mirrored (shapes grow to the left), y up
  let x1 = PAD + (w - a) * U, y1 = PAD + (hMax - b) * U, x2 = PAD + (w - c) * U, y2 = PAD + (hMax - d) * U;
  // the head sits on the higher end (on a level stick: the end further along the row)
  if (b > d + 1e-9 || (Math.abs(b - d) < 1e-9 && a > c)) { [x1, y1, x2, y2] = [x2, y2, x1, y1]; }
  const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
  const g = Math.max(3, U * 0.1); // a small gap at every joint, like real sticks lying on a table
  const p = [x1 + ux * g, y1 + uy * g, x2 - ux * g, y2 - uy * g];
  if (part === 'head') {
    // the head sits on the stick's end, a little wider than the stick
    const ang = (Math.atan2(uy, ux) * 180) / Math.PI, cx = p[2] - ux * sw * 0.8, cy = p[3] - uy * sw * 0.8;
    return <ellipse className="mx-head" cx={cx} cy={cy} rx={sw * 1.05} ry={sw * 0.74} transform={`rotate(${ang} ${cx} ${cy})`} fill={`url(#${head})`} />;
  }
  return (
    <>
      <line className="mx-edge" x1={p[0]} y1={p[1]} x2={p[2]} y2={p[3]} strokeWidth={sw + 1.6} />
      <line className="mx-wood" x1={p[0]} y1={p[1]} x2={p[2]} y2={p[3]} strokeWidth={sw} />
    </>
  );
}

function Stage({ fam, n, U, hMax, lit, glow }) {
  const uid = useId().replace(/:/g, '');
  const head = `mx-h${uid}`;
  const { w } = fam.size(n);
  const all = fam.sticks(n);
  const old = lit ? fam.sticks(n - 1).length : all.length; // stage n = stage n-1 + the new sticks at the end
  const sw = Math.max(3.2, Math.min(5, U * 0.11));
  const W = w * U + 2 * PAD, H = hMax * U + 2 * PAD;
  const draw = (list, part) => list.map((s, i) => <Stick key={i} s={s} U={U} w={w} hMax={hMax} sw={sw} head={head} part={part} />);
  return (
    <svg className="mx-svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs>
        <radialGradient id={head} cx="38%" cy="35%" r="70%">
          <stop offset="0" stopColor="#f87171" />
          <stop offset=".55" stopColor="#c2410c" />
          <stop offset="1" stopColor="#7c2d12" />
        </radialGradient>
      </defs>
      <g>{draw(all.slice(0, old), 'body')}{draw(all.slice(0, old), 'head')}</g>
      {lit && <g className={`mx-new${glow ? ' is-glow' : ''}`}>{draw(all.slice(old), 'body')}{draw(all.slice(old), 'head')}</g>}
    </svg>
  );
}

function Board({ fam, open }) {
  const box = useRef(null);
  const W = useWidth(box);
  // the new sticks of stage 4 stay in the accent colour for a moment (a timed class, not an animation,
  // so it also shows when the device asks for less motion)
  const [glow, setGlow] = useState(false);
  useEffect(() => {
    if (!open) return undefined;
    setGlow(true);
    const t = setTimeout(() => setGlow(false), 1800);
    return () => clearTimeout(t);
  }, [open]);
  const sizes = [1, 2, 3, 4].map((n) => fam.size(n));
  const hMax = Math.max(...sizes.map((s) => s.h));
  const sumW = sizes.reduce((t, s) => t + s.w, 0);
  const uRow = (W - 3 * GAP - 8 * PAD) / sumW;
  const row = W >= 520 && uRow >= 30;
  const U = Math.max(10, Math.min(UMAX, row ? uRow : (W - 2 * PAD) / sizes[3].w));
  const label = (n) => <figcaption className="mx-cap">שלב {n}</figcaption>;
  return (
    <div className={`mx-board${row ? ' is-row' : ' is-col'}`} ref={box} role="img"
      aria-label={`ציורים של שלבים 1 עד ${open ? 4 : 3}: בכל שלב יש עוד ${fam.byStage ? 'טור של ריבועים' : fam.one}`}>
      {W > 0 && [1, 2, 3].map((n) => (
        <figure className="mx-stage" key={n}>
          <Stage fam={fam} n={n} U={U} hMax={hMax} />
          {label(n)}
        </figure>
      ))}
      {W > 0 && (open ? (
        <figure className="mx-stage mx-four" key="4">
          <Stage fam={fam} n={4} U={U} hMax={hMax} lit glow={glow} />
          {label(4)}
        </figure>
      ) : (
        <figure className="mx-stage mx-ghost" key="g">
          <div className="mx-slot" style={{ width: sizes[3].w * U + 2 * PAD, height: hMax * U + 2 * PAD }}><span>?</span></div>
          {label(4)}
        </figure>
      ))}
    </div>
  );
}

/* ── The tab ─────────────────────────────────────────────────────────────── */
export default function PatternsTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = patternDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [step, setStep] = useState(0);            // 0 stage 4, 1 far stage, 2 expression, 3 finished
  const [vals, setVals] = useState(['', '', '']);
  const [msg, setMsg] = useState(null);           // { kind: 'err' | 'warn', text } of the current step
  const [tries, setTries] = useState(0);          // wrong tries in the current step
  const [shown, setShown] = useState([]);         // steps whose answer was shown
  const [count, setCount] = useState(0);
  const [round, setRound] = useState(0);          // a new exercise = a fresh drawing
  const [hold, setHold] = useState(false);        // after step א: a moment to look at stage 4 before step ב
  const holdT = useRef(0);
  const inputs = useRef([]);
  const cards = useRef([]);
  const board = useRef(null);
  const first = useRef(true);

  const f = ex.fam;
  const done = (s) => step > s;
  const finished = step === 3;
  const anyShown = shown.length > 0;

  // After step א, stage 4 is drawn and step ב waits a moment (longer than the phone keypad's re-open
  // window, so the keypad does not push the new drawing away): first look, then go on.
  useEffect(() => () => clearTimeout(holdT.current), []);
  useEffect(() => {
    if (step !== 1) return;
    const four = board.current && board.current.querySelector('.mx-four');
    if (!four) return;
    const r = four.getBoundingClientRect();
    if (r.top < 80 || r.bottom > window.innerHeight - 40) { try { four.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {} }
  }, [step]);
  // a new step: bring it into view, and on a computer put the cursor in its box
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (finished || hold) return;
    const c = cards.current[step];
    try { if (c) c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
    const inp = inputs.current[step];
    if (inp && fine()) setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }, [step, ex, hold]); // eslint-disable-line react-hooks/exhaustive-deps

  function type(i, v) {
    setVals((vs) => vs.map((x, k) => (k === i ? v : x)));
    if (msg && msg.kind === 'warn') setMsg(null);
  }
  function pause() { setHold(true); clearTimeout(holdT.current); holdT.current = setTimeout(() => setHold(false), 1300); }
  function advance() {
    setMsg(null); setTries(0);
    const next = step + 1;
    if (next === 1) pause();
    setStep(next);
    if (next === 3 && !anyShown) setCount((n) => n + 1);
  }
  function verify() {
    if (finished) return;
    const v = vals[step];
    if (!v.trim()) return;                       // nothing typed: the runtime points at the empty box
    const res = step === 0 ? checkNext(v, ex, tries) : step === 1 ? checkFar(v, ex, tries) : checkRule(v, ex);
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
    const value = step === 0 ? String(ex.next) : step === 1 ? String(ex.farVal) : ex.rule;
    setVals((vs) => vs.map((x, k) => (k === step ? value : x)));
    setShown((s) => [...s, step]);
    setMsg(null); setTries(0);
    if (step === 0) pause();
    setStep(step + 1);
  }
  function fresh() {
    const e = deck.current();
    clearTimeout(holdT.current); setHold(false);
    setEx(e); setStep(0); setVals(['', '', '']); setMsg(null); setTries(0); setShown([]); setRound((n) => n + 1);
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
  const stepClass = (s) => `step-card ox-step mx-step${done(s) ? (shown.includes(s) ? ' ox-shown' : ' done') : ''}`;
  const head = (s, title, tail) => (
    <div className="ox-head">
      <span className="ox-n" aria-hidden="true">{done(s) && !shown.includes(s) ? <Tick /> : STEP[s]}</span>
      <span className="ox-t"><T text={title} /></span>
      {tail ? <span className="ox-tail">{tail}</span> : null}
    </div>
  );
  const numberStep = (s, title, ask, value) => (
    <div className={stepClass(s)} ref={(el) => { cards.current[s] = el; }}>
      {head(s, title, done(s) ? <Sticks v={value} /> : null)}
      {!done(s) && (
        <>
          <p className="ox-q"><T text={ask} /></p>
          <div className="ans-row ox-row" data-kp-scope="">
            <span className="ox-field">
              <input
                {...BOX} ref={(el) => { inputs.current[s] = el; }}
                className="ox-in ox-num" value={vals[s]} maxLength={12}
                onChange={(e) => type(s, e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); verify(); } }}
                placeholder="מספר" aria-label={ask} data-kp-mode="num"
              />
              <span className="ox-unit">גפרורים</span>
            </span>
            <button className="btn bp ox-check" data-kp-ok="" onClick={verify}>בדיקה</button>
          </div>
          {feedback(s)}
          {showBtn(s)}
        </>
      )}
    </div>
  );
  const typed = shown.includes(2) ? ex.rule : vals[2];

  return (
    <>
      <div className="card wx-card mx-card">
        <div className="wx-top">
          <span className="card-t wx-tag">חוקיות בגפרורים</span>
          {count > 0 && <span className="wx-count">{count === 1 ? 'פתרתם תרגיל אחד' : `פתרתם ${count} תרגילים`}</span>}
        </div>
        <p className="mx-intro">{intro(f)}</p>
        <div ref={board}><Board key={round} fam={f} open={step > 0} /></div>
        {step > 0 && <p className="mx-fact"><Plus />{factLine(f)}</p>}
      </div>

      <div className="ox-steps">
        {numberStep(0, titleN(f, 4), askNext(f), ex.next)}

        {step >= 1 && !hold && numberStep(1, titleN(f, ex.far), askFar(f, ex.far), ex.farVal)}

        {step >= 2 && (
          <div className={stepClass(2)} ref={(el) => { cards.current[2] = el; }}>
            {head(2, titleN(f, '[[n]]'), done(2) ? <span className={`mx-typed${exprSize(typed)}`}><Ex s={typed} v={V} /></span> : null)}
            {!done(2) && (
              <>
                <p className="ox-q"><T text={askRule(f)} /></p>
                <div className="ans-row ox-row" data-kp-scope="">
                  <input
                    {...BOX} ref={(el) => { inputs.current[2] = el; }}
                    className="ox-in ox-expr-in" value={vals[2]} maxLength={30}
                    onChange={(e) => type(2, e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); verify(); } }}
                    placeholder="ביטוי עם n" aria-label="ביטוי למספר הגפרורים"
                    data-kp-mode="math" data-kp-extras="× ÷" data-kp-var="n"
                  />
                  <button className="btn bp ox-check" data-kp-ok="" onClick={verify}>בדיקה</button>
                </div>
                {feedback(2)}
                {!msg && <p className="ox-tip"><T text={`כדי לבדוק את עצמכם: הציבו [[n]] שווה 4 בביטוי שלכם. צריך לצאת ${ex.next}.`} /></p>}
                {showBtn(2)}
              </>
            )}
          </div>
        )}
      </div>

      {finished && !anyShown && (
        <div className="banner wx-banner mx-banner">
          כל הכבוד! מצאתם את החוקיות
          <Lines ex={ex} />
          <button className="btn bp" onClick={fresh}>חוקיות חדשה</button>
        </div>
      )}
      {finished && anyShown && (
        <div className="card ox-end">
          <div className="wx-answer">
            <div className="wx-answer-t">התשובה</div>
            <Lines ex={ex} plain />
          </div>
          <div className="center wx-go"><button className="btn bp wx-new" onClick={fresh}>חוקיות חדשה</button></div>
        </div>
      )}
      {!finished && (
        <div className="center wx-skip">
          <button className="btn wx-other" onClick={fresh}>חוקיות אחרת</button>
        </div>
      )}
    </>
  );
}

function Lines({ ex, plain }) {
  const f = ex.fam;
  const body = (
    <>
      <div className="wx-line"><span>{titleN(f, 4)}</span><b><Sticks v={ex.next} /></b></div>
      <div className="wx-line"><span>{titleN(f, ex.far)}</span><b><Sticks v={ex.farVal} /></b></div>
      <div className="wx-line"><span><T text={titleN(f, '[[n]]')} /></span><b><Ex s={ex.rule} v={V} /></b></div>
    </>
  );
  return plain ? body : <div className="wx-lines">{body}</div>;
}

/* a number of sticks: "13 גפרורים" */
function Sticks({ v }) {
  return <span className="ox-v mx-v"><Ex s={String(v)} /><span className="ox-u"> גפרורים</span></span>;
}

function Tick() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.2 4.2L19 7" />
    </svg>
  );
}
function Plus() {
  return (
    <svg className="mx-plus" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
