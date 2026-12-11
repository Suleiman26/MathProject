'use client';
/* "פסים" (qtypes es-1-2-f, "פסים לסיפור"): a chip of tab "תרגול נוסף" in chapter "1. ביטוי אלגברי"
   (src/components/MoreTab.jsx; link ?ch=1. ביטוי אלגברי&sub=תרגול נוסף&type=bars).
   A comparison story. Two bars on one start line: A's bar is one piece x, B's bar is built by the
   student from the tray [x] [n] [−n] (tap a piece to add it, tap a piece in the bar to remove it).
   Step by step: 1. build B's bar, 2. pick the expression that fits it, 3. the slider wakes up:
   one number question at a given x. One scale for both bars, true to scale; B's bar never shows
   its number, and its full expression only after step 2.
   Logic: ./bars.js. Styles: src/styles/bars.css (classes bm-*), plus CheckTab's ox-* step cards and
   the chapter's wx-*. Feedback uses the site's shared classes (.fb.err, .feedback-warn,
   .step-card.done, .choice-btn, .banner) so mp-runtime plays the sounds and nudges an empty "בדיקה". */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Ex } from './WordsChapter';
import { barsDeck, tray, rightBar, scaleOf, canAdd, removeAt, sayBar, checkBar, checkOption, checkValue } from './bars';
import '@/styles/bars.css';

const BOX = { type: 'text', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false };
const fine = () => { try { return window.matchMedia('(pointer: fine)').matches; } catch (e) { return false; } };
const STEP = ['1', '2', '3'];
const INSIDE = 30;     // a label narrower than this sits above its piece, with a hairline
const LIFT = 28;       // one row of labels above a bar (a lifted label is a 28px-high tap target)
const APART = 32;      // two lifted labels closer than this go in two rows (each is at least 32px wide)
const PILL = 42;       // a cut's label sits inside it on a white pill only when the pill fits
let tryId = 0;         // every wrong try draws a new message element
const END = 6;         // a little air after the longest bar

/* math that may hold "=" ("x=150"): one left-to-right run */
function M({ s }) {
  const sides = String(s).split('=');
  if (sides.length === 1) return <Ex s={s} />;
  return (
    <span dir="ltr" className="wx-ex ox-eq">
      {sides.map((p, i) => <React.Fragment key={i}>{i > 0 && <span className="wx-op">=</span>}<Ex s={p.trim()} /></React.Fragment>)}
    </span>
  );
}
/* Hebrew text with [[math]] inside */
function T({ text }) {
  return String(text).split(/(\[\[.*?\]\])/).map((seg, i) =>
    seg.startsWith('[[') ? <M key={i} s={seg.slice(2, -2)} /> : <React.Fragment key={i}>{seg}</React.Fragment>);
}
const minus = (n) => `−${n}`;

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

/* ── One bar ────────────────────────────────────────────────────────────────
   pieces laid from the start line (right), a cut lies hatched over the end; labels sit in their own
   layer (inside the piece, or above it with a hairline when the piece is narrow). */
function layout(bar, s, x, u) {
  const w = (q) => (q === 'x' ? x : s.n) * u;
  const pos = [];
  let at = 0;
  bar.forEach((q, i) => { if (q !== 'm') { pos.push({ i, q, from: at, w: w(q) }); at += w(q); } });
  const ext = at;
  const cuts = [];
  let back = ext;
  bar.forEach((q, i) => { if (q === 'm') { const cw = s.n * u; back -= cw; cuts.push({ i, q, from: back, w: cw }); } });
  const solid = Math.max(0, back);
  // labels: a positive piece shows its label over its uncut part
  const labs = [];
  for (const p of pos) {
    const vis = Math.min(p.from + p.w, solid) - p.from;
    if (vis <= 0.5) continue;
    labs.push({ key: p.i, text: p.q === 'x' ? 'x' : String(s.n), math: p.q === 'x', c: p.from + vis / 2, fits: vis >= INSIDE, kind: p.q });
  }
  for (const c of cuts) labs.push({ key: c.i, text: minus(s.n), c: c.from + c.w / 2, fits: c.w >= PILL, kind: 'm' });
  // labels above: a second row when two would touch
  const last = [-1e9, -1e9];
  let rows = 0;
  labs.filter((l) => !l.fits).sort((a, b) => a.c - b.c).forEach((l) => {
    let r = last.findIndex((c) => l.c - c >= APART);
    if (r < 0) r = 0;
    l.row = r; last[r] = l.c; rows = Math.max(rows, r + 1);
  });
  return { pos, cuts, labs, ext, solid, rows };
}

function Bar({ who, bar, s, x, u, live, onRemove, tag, shake, empty, isB }) {
  const L = layout(bar, s, x, u);
  // room for labels above: the most rows the bar needs anywhere on the slider, so dragging never moves
  // the page under the finger (B keeps one row, so adding a piece never shifts it either)
  let rows = Math.max(L.rows, isB ? 1 : 0);
  for (let v = s.lo; v <= s.hi && rows < 2; v++) rows = Math.max(rows, layout(bar, s, v, u).rows);
  const pad = rows ? LIFT * rows + 2 : 6;
  const say = (q) => (q === 'x' ? 'x' : q === 'p' ? String(s.n) : minus(s.n));
  return (
    <div className="bm-row" style={{ '--pad': `${pad}px` }}>
      <span className="bm-name">{who}</span>
      <div className="bm-track">
        <div className={`bm-bar${shake ? ' is-shake' : ''}`} style={{ width: Math.max(L.ext, 0) }}>
          {L.pos.map((p) => {
            const cls = `bm-pc ${p.q === 'x' ? 'is-x' : 'is-n'}`;
            return live
              ? <button key={p.i} type="button" className={cls} style={{ width: p.w }} aria-label={`להסיר ${say(p.q)}`} onClick={() => onRemove(p.i)} />
              : <span key={p.i} className={cls} style={{ width: p.w }} />;
          })}
          {L.cuts.map((c) => (live
            ? <button key={c.i} type="button" className="bm-cut" style={{ insetInlineStart: c.from, width: c.w }} aria-label={`להסיר ${minus(s.n)}`} onClick={() => onRemove(c.i)} />
            : <span key={c.i} className="bm-cut" style={{ insetInlineStart: c.from, width: c.w }} />))}
        </div>
        {empty && !bar.length && <div className="bm-empty" aria-hidden="true">?</div>}
        <div className="bm-labs">
          {L.labs.map((l) => {
            const cls = `bm-lab is-${l.kind}${l.fits ? '' : ' is-up'}`;
            const style = { insetInlineStart: l.c, ...(l.fits ? {} : { '--row': l.row }) };
            const body = l.math ? <i className="wx-x">x</i> : <span dir="ltr">{l.text}</span>;
            // a narrow piece is hard to hit: its lifted label removes it too (the piece stays the focusable one)
            return live && !l.fits
              ? <button key={l.key} type="button" className={cls} style={style} tabIndex={-1} aria-label={`להסיר ${l.text}`} onClick={() => onRemove(l.key)}>{body}</button>
              : <span key={l.key} className={cls} style={style} aria-hidden="true">{body}</span>;
          })}
        </div>
        {tag
          ? <div className={`bm-tag${isB ? ' is-b' : ''}`} style={{ width: Math.max(L.solid, 0) }}><M s={tag} /></div>
          : <div className="bm-tag is-empty" aria-hidden="true" />}
      </div>
    </div>
  );
}

/* ── The tab ─────────────────────────────────────────────────────────────── */
export default function BarsTab() {
  const deck = useRef(null);
  if (!deck.current) deck.current = barsDeck();
  const [s, setS] = useState(() => deck.current());
  const [step, setStep] = useState(0);            // 0 build, 1 expression, 2 number, 3 finished
  const [bar, setBar] = useState([]);             // B's pieces, in the order they were added
  const [x, setX] = useState(s.x0);               // the slider
  const [drag, setDrag] = useState(false);
  const [pick, setPick] = useState(null);         // step 2: the option last pressed
  const [val, setVal] = useState('');             // step 3's box
  const [msg, setMsg] = useState(null);           // { kind: 'err' | 'warn', text } of the current step
  const [note, setNote] = useState('');           // the tray's "the bar is full" line
  const [shake, setShake] = useState(false);
  const [tries, setTries] = useState(0);
  const [shown, setShown] = useState([]);
  const [count, setCount] = useState(0);
  const [said, setSaid] = useState('');           // the live line for screen readers
  const track = useRef(null);
  const cards = useRef([]);
  const input = useRef(null);
  const first = useRef(true);
  const shakeT = useRef(0);
  const cardEl = useRef(null);
  const fbEl = useRef(null);
  const showEl = useRef(null);
  const W = useWidth(track);

  const done = (k) => step > k;
  const finished = step === 3;
  const anyShown = shown.length > 0;
  const u = W > 0 ? scaleOf(s, Math.max(0, W - END)) : 0;
  const A = s.A.n, B = s.B.n;

  useEffect(() => () => clearTimeout(shakeT.current), []);
  // a new message must be seen: without the site keypad, bring it into view; with the keypad open
  // (step 3), lift the message (and "הצגת התשובה") above the keypad, but never push the answer box
  // under the top bar. Instant scroll there (a smooth scroll fights the keypad on iPhone).
  useEffect(() => {
    const el = fbEl.current;
    if (!msg || !el) return;
    const root = document.documentElement;
    const kp = root.classList.contains('kp-open') && document.querySelector('.kp');
    if (!kp) {
      if (el.getBoundingClientRect().bottom > window.innerHeight - 8) { try { el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} }
      return;
    }
    const raf = requestAnimationFrame(() => {
      try {
        const last = showEl.current || el;
        const bottom = Math.max(el.getBoundingClientRect().bottom, last.getBoundingClientRect().bottom);
        const over = bottom - (kp.getBoundingClientRect().top - 8);
        if (over <= 0) return;
        const box = input.current ? input.current.getBoundingClientRect().top : el.getBoundingClientRect().top;
        const by = Math.min(over, Math.max(0, box - 70));
        if (by > 0) window.scrollBy({ top: by, behavior: 'instant' });
      } catch (e) {}
    });
    return () => cancelAnimationFrame(raf);
  }, [msg]);
  // a new step: bring it into view, and on a computer put the cursor in its box
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (finished) return;
    const c = cards.current[step];
    try { if (c) c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
    if (step === 2 && input.current && fine()) setTimeout(() => { try { input.current.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }, [step, s]); // eslint-disable-line react-hooks/exhaustive-deps

  function say(next) { setSaid(sayBar(next, s)); }
  function add(q) {
    if (step !== 0) return;
    const r = canAdd(s, bar, q, x);
    if (!r.ok) {
      setNote(r.msg);
      setShake(false); clearTimeout(shakeT.current);
      requestAnimationFrame(() => { setShake(true); shakeT.current = setTimeout(() => setShake(false), 420); });
      return;
    }
    const next = [...bar, q];
    setBar(next); say(next); setNote('');
    if (msg) setMsg(null);
  }
  function remove(i) {
    if (step !== 0) return;
    const next = removeAt(s, bar, i);
    setBar(next); say(next); setNote('');
    if (msg) setMsg(null);
  }
  function clear() {
    if (step !== 0 || !bar.length) return;
    setBar([]); say([]); setNote(''); setMsg(null);
  }
  function advance() {
    setMsg(null); setTries(0); setNote('');
    const next = step + 1;
    setStep(next);
    if (next === 3 && !anyShown) setCount((c) => c + 1);
  }
  function verifyBar() {
    if (step !== 0) return;
    setNote('');
    const r = checkBar(bar, s);
    if (r.ok) { advance(); return; }
    if (r.warn) { setMsg({ kind: 'warn', text: r.msg, id: ++tryId }); return; }
    setTries((t) => t + 1);
    setMsg({ kind: 'err', text: r.msg, id: ++tryId });
  }
  function choose(i) {
    if (step !== 1) return;
    setPick(i);
    const r = checkOption(s, i);
    if (r.ok) { advance(); return; }
    setTries((t) => t + 1);
    setMsg({ kind: 'err', text: r.msg, id: ++tryId });
  }
  function verifyValue() {
    if (step !== 2) return;
    if (!val.trim()) return;                     // nothing typed: the runtime points at the empty box
    const r = checkValue(val, s);
    if (r.ok) { advance(); return; }
    if (r.format) { setMsg({ kind: 'warn', text: r.msg, id: ++tryId }); if (input.current) input.current.focus(); return; }
    setTries((t) => t + 1);
    setMsg({ kind: 'err', text: r.msg, id: ++tryId });
  }
  function reveal() {
    if (step === 0) { const b = rightBar(s); setBar(b); say(b); }
    if (step === 1) setPick(s.opts.findIndex((o) => o.ok));
    if (step === 2) setVal(String(s.ans));
    setShown((sh) => [...sh, step]);
    setMsg(null); setTries(0); setNote('');
    setStep(step + 1);
  }
  function fresh() {
    const e = deck.current();
    setS(e); setStep(0); setBar([]); setX(e.x0); setPick(null); setVal(''); setMsg(null); setNote('');
    setTries(0); setShown([]); setSaid('');
    first.current = true;
    // the new story's card just under the top bar (the top of the page is the chapter list)
    requestAnimationFrame(() => {
      try { const y = cardEl.current.getBoundingClientRect().top + window.scrollY - 68; window.scrollTo({ top: Math.max(0, y), behavior: 'instant' }); } catch (err) {}
    });
  }

  const feedback = (k) => (step === k && msg
    ? <div key={msg.id} ref={fbEl} className={msg.kind === 'err' ? 'fb err' : 'feedback-warn wx-warn'}><T text={msg.text} /></div>
    : null);
  const showBtn = (k) => (step === k && tries >= 3
    ? <button ref={showEl} className="btn wx-show ox-show" onClick={reveal}>הצגת התשובה</button>
    : null);
  const stepClass = (k) => `step-card ox-step bm-step${done(k) ? (shown.includes(k) ? ' ox-shown' : ' done') : ''}`;
  const head = (k, title, tail) => (
    <div className="ox-head">
      <span className="ox-n" aria-hidden="true">{done(k) && !shown.includes(k) ? <Tick /> : STEP[k]}</span>
      <span className="ox-t"><T text={title} /></span>
      {tail ? <span className="ox-tail">{tail}</span> : null}
    </div>
  );
  const exprShown = step >= 2;          // B's expression appears on the bar after step 2
  const awake = step >= 2;              // the slider wakes up in step 3

  return (
    <>
      <div className="card wx-card bm-card" ref={cardEl}>
        <div className="wx-top">
          <span className="card-t wx-tag">פסים לסיפור</span>
          {count > 0 && <span className="wx-count">{count === 1 ? 'פתרתם סיפור אחד' : `פתרתם ${count} סיפורים`}</span>}
        </div>
        <p className="wx-story"><T text={s.text} /></p>

        <div className={`bm-fig${drag ? ' is-drag' : ''}`} role="group" aria-label={`הפסים של ${A} ושל ${B}`}>
          <div className="bm-row bm-measure" aria-hidden="true"><span className="bm-name" /><div className="bm-track" ref={track} /></div>
          {u > 0 && (
            <>
              <Bar who={A} bar={['x']} s={s} x={x} u={u} tag={`x=${x}`} />
              <Bar who={B} bar={bar} s={s} x={x} u={u} live={step === 0} onRemove={remove} shake={shake} empty isB
                tag={exprShown ? s.expr : null} />
            </>
          )}
          <p className="bm-sr" aria-live="polite">{said}</p>
        </div>

        <div className={`bm-slide${awake ? ' is-awake' : ''}`} dir="ltr">
          <span className="bm-slide-x" aria-hidden="true"><i className="wx-x">x</i></span>
          <span className="bm-slide-end" aria-hidden="true">{s.lo}</span>
          <input
            type="range" dir="ltr" className="bm-range" min={s.lo} max={s.hi} step={1} value={x} disabled={!awake}
            aria-label={`הערך של x, ${s.unit}`} aria-valuetext={`x שווה ${x}`}
            style={{ '--fill': `${((x - s.lo) / (s.hi - s.lo)) * 100}%` }}
            onChange={(e) => setX(Number(e.target.value))}
            onPointerDown={() => setDrag(true)} onPointerUp={() => setDrag(false)} onPointerCancel={() => setDrag(false)} onBlur={() => setDrag(false)}
          />
          <span className="bm-slide-end" aria-hidden="true">{s.hi}</span>
        </div>
      </div>

      <div className="ox-steps">
        {/* 1. build B's bar */}
        <div className={stepClass(0)} ref={(el) => { cards.current[0] = el; }}>
          {head(0, `הפס של ${B}`)}
          {!done(0) && (
            <>
              <p className="ox-q">בנו את הפס של {B}: לחצו על חלק כדי להוסיף אותו לפס. לחיצה על חלק שכבר בפס מסירה אותו.</p>
              <div className="bm-tray" role="group" aria-label="חלקים לפס">
                {tray(s).map((t) => (
                  <button key={t.p} type="button" className={`bm-chip is-${t.p}`} onClick={() => add(t.p)}
                    aria-label={t.p === 'x' ? 'להוסיף x' : t.p === 'p' ? `להוסיף ${t.n}` : `להוריד ${t.n}`}>
                    <span className="bm-swatch" aria-hidden="true" />
                    {t.p === 'x' ? <i className="wx-x">x</i> : <span dir="ltr">{t.p === 'm' ? minus(t.n) : t.n}</span>}
                  </button>
                ))}
              </div>
              <p className="bm-note" aria-live="polite">{note}</p>
              <div className="ans-row ox-row bm-row-check" data-kp-scope="">
                <button className="btn bp ox-check" data-kp-ok="" onClick={verifyBar}>בדיקה</button>
                <button type="button" className="btn bm-clear" onClick={clear} disabled={!bar.length}>לנקות את הפס</button>
              </div>
              {feedback(0)}
              {showBtn(0)}
            </>
          )}
        </div>

        {/* 2. the expression */}
        {step >= 1 && (
          <div className={stepClass(1)} ref={(el) => { cards.current[1] = el; }}>
            {head(1, 'הביטוי', done(1) ? <Ex s={s.expr} /> : null)}
            {!done(1) && (
              <>
                <p className="ox-q">איזה ביטוי מתאים לפס של {B}?</p>
                <div className="choice-row bm-choices">
                  {s.opts.map((o, i) => (
                    <button key={o.e} className={`choice-btn${pick === i ? (o.ok ? ' correct' : ' wrong') : ''}`} onClick={() => choose(i)}>
                      <Ex s={o.e} />
                    </button>
                  ))}
                </div>
                {feedback(1)}
                {showBtn(1)}
              </>
            )}
          </div>
        )}

        {/* 3. the slider wakes up: one number */}
        {step >= 2 && (
          <div className={stepClass(2)} ref={(el) => { cards.current[2] = el; }}>
            {head(2, `כש-[[x]] משתנה`, done(2) ? <Val v={s.ans} unit={s.unit} /> : null)}
            {!done(2) && (
              <>
                <p className="bm-hint"><T text="גררו את העיגול שעל הקו: כש-[[x]] משתנה, שני הפסים משתנים יחד." /></p>
                <p className="ox-q">{s.ask}</p>
                <div className="ans-row ox-row" data-kp-scope="">
                  <span className="ox-field">
                    <input
                      {...BOX} ref={input}
                      className="ox-in ox-num" value={val} maxLength={12}
                      onChange={(e) => { setVal(e.target.value); if (msg && msg.kind === 'warn') setMsg(null); }}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); verifyValue(); } }}
                      placeholder="מספר" aria-label={s.ask} data-kp-mode="num"
                    />
                    <span className="ox-unit">{s.unit}</span>
                  </span>
                  <button className="btn bp ox-check" data-kp-ok="" onClick={verifyValue}>בדיקה</button>
                </div>
                {feedback(2)}
                {showBtn(2)}
              </>
            )}
          </div>
        )}
      </div>

      {finished && !anyShown && (
        <div className="banner wx-banner bm-banner">
          כל הכבוד! הפס והביטוי מתאימים לסיפור
          <p className="bm-why"><T text={`[[x]] יכול להשתנות, אבל הקשר בין ${A} ל${B} נשאר אותו קשר: [[${s.expr}]].`} /></p>
          <button className="btn bp" onClick={fresh}>סיפור חדש</button>
        </div>
      )}
      {finished && anyShown && (
        <div className="card ox-end">
          <div className="wx-answer">
            <div className="wx-answer-t">התשובה</div>
            <div className="wx-line"><span>הפס של {B}</span><b><Ex s={s.expr} /></b></div>
            <div className="wx-line"><span><T text={`כש-[[x=${s.x3}]]`} /></span><b><Val v={s.ans} unit={s.unit} /></b></div>
            <p><T text={`[[x]] יכול להשתנות, אבל הקשר בין ${A} ל${B} נשאר אותו קשר: [[${s.expr}]].`} /></p>
          </div>
          <div className="center wx-go"><button className="btn bp wx-new" onClick={fresh}>סיפור חדש</button></div>
        </div>
      )}
      {!finished && (
        <div className="center wx-skip">
          <button className="btn wx-other" onClick={fresh}>סיפור אחר</button>
        </div>
      )}
    </>
  );
}

/* a value with its unit */
function Val({ v, unit }) {
  return <span className="ox-v"><Ex s={String(v)} /><span className="ox-u"> {unit}</span></span>;
}
function Tick() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.2 4.2L19 7" />
    </svg>
  );
}
