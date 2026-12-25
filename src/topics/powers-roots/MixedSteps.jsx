'use client';
/* Chapter "3. פרמטרי", tab "ז. ביטוי מעורב" (fixes board #202, sent back 2026-12-25: "he taps the original expression and
   chooses what to compute there", no list of operations). Every part of the big expression is a button: brackets open at one
   tap; a power (or a number) lights up and waits for the one it is computed with. The dot between two powers and the fraction
   line work too (one tap instead of two), but nothing depends on them. The chosen part stays lit and a box opens under the
   expression with its arrow at that part: the new exponent is typed there, the expression gets shorter, the finished step joins
   the solution above. A tap on another part changes the choice, a tap on the same part (or ✕) lets it go.
   Every legal order is accepted; a part that cannot be computed yet gets a yellow reason (never counted). mp-runtime sees:
   a wrong exponent = one ".fb.err", a finished step = one ".step-card.done", the solved exercise = one ".banner".
   Logic, words, exercises: ./mixed-steps.js. Styles: src/styles/pr-own.css (msx-). */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { M } from '../new/rich';
import { useClickGuard, topLimit } from './pow-kit';
import { BOX, bringUp, useSay } from './own-kit';
import * as X from './mixed-steps';

const key = (side, i) => `${side}${i}`;
const aria = (f) => (f.t === 'n' ? `${f.k}` : f.t === 'p' ? (f.e === 1 ? f.v : `${f.v} בחזקת ${f.e}`) : `סוגריים: ${f.f.map(aria).join(' כפול ')}, הכול בחזקת ${f.n}`);

/** the expression; with `tap` every part is a button (`on` = the lit ones), without it plain math */
function Expr({ x, on = [], tap }) {
  const list = (side) => (x[side].length ? x[side].map((f, i) => {
    const k = key(side, i), dot = i > 0 && !X.joined(x[side][i - 1], f), lit = on.includes(k), both = lit && on.includes(key(side, i - 1));
    return (
      <React.Fragment key={i}>
        {dot && (tap ? <button type="button" className={`msx-dot is-tap${both ? ' is-on' : ''}`} aria-label="כפל" onClick={() => tap.dot(side, i - 1)}>·</button> : <span className="msx-dot">·</span>)}
        {tap ? <button type="button" className={`msx-f is-tap${lit ? ' is-on' : ''}`} aria-pressed={lit} aria-label={aria(f)} onClick={() => tap.factor([side, i])}><M s={X.fStr(f)} /></button>
          : <span className="msx-f"><M s={X.fStr(f)} /></span>}
      </React.Fragment>
    );
  }) : <span className="msx-f is-one"><M s="1" /></span>);
  if (!x.den.length) return <span className="msx-line" dir="ltr">{list('num')}</span>;
  const split = on.some((k) => k.startsWith('num')) && on.some((k) => k.startsWith('den'));
  return (
    <span className={`msx-frac${tap ? ' is-tap' : ''}`} dir="ltr">
      <span className="msx-line">{list('num')}</span>
      {tap ? <button type="button" className={`msx-bar${split ? ' is-on' : ''}`} aria-label="קו השבר: חילוק" onClick={tap.line} /> : <span className="msx-bar" />}
      <span className="msx-line">{list('den')}</span>
    </span>
  );
}

/** the box of the chosen part, right under the expression */
function Answer({ x, place, stage, onOk, onClose }) {
  const ss = X.slots(x, place);
  const [vals, setVals] = useState(() => ss.map(() => ''));
  const [bad, setBad] = useState([]);
  const { msg, say, line } = useSay();
  const wrap = useRef(null), lastBad = useRef(null);
  const repeat = () => lastBad.current !== null && lastBad.current === vals.join('|') && !!msg;
  const rules = useRef([]);
  rules.current = [['.oxk-check', repeat]];
  useClickGuard(wrap, rules);
  const focus = (i) => { const el = wrap.current && wrap.current.querySelectorAll('input')[i]; if (el) el.focus({ preventScroll: true }); };
  useLayoutEffect(() => {
    // the arrow points at the middle of the lit part
    const lit = [...stage.current.querySelectorAll('.msx-f.is-on')].map((e) => e.getBoundingClientRect()), w = wrap.current.getBoundingClientRect();
    if (lit.length) {
      const mid = (Math.min(...lit.map((r) => r.left)) + Math.max(...lit.map((r) => r.right))) / 2 - w.left;
      wrap.current.style.setProperty('--msx-x', `${Math.max(24, Math.min(w.width - 24, mid))}px`);
    }
    // the tap was the student's own: the number box is ready right away
    focus(0);
    const t = [60, 420].map((ms) => setTimeout(() => bringUp(wrap.current, stage.current), ms));   // again when the keypad has slid in
    return () => t.forEach(clearTimeout);
  }, []);
  const go = () => {
    if (repeat()) return;
    const r = X.check(ss, vals);
    if (r.ok) { onOk(); return; }
    if (r.note) { setBad([]); say('warn', r.note); focus(r.at); return; }
    lastBad.current = vals.join('|');
    setBad(r.bad); say('err', r.msg);
  };
  const box = (i, extra, label) => (
    <input {...BOX} maxLength={5} value={vals[i]} aria-label={label} className={`oxk-in ${extra}${bad.length ? (bad[i] ? ' bad' : ' ok') : ''}`}
      onChange={(e) => { const v = e.target.value; setVals((a) => a.map((o, k) => (k === i ? v : o))); setBad([]); say(); }}
      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) go(); } else if (e.key === 'Escape') onClose(); }} />
  );
  return (
    <div className="msx-call" ref={wrap} data-kp-scope="">
      <div className="msx-row" dir="ltr">
        <span className="msx-part"><M s={X.partStr(x, place)} /><span className="msx-is">=</span></span>
        <span className="msx-new">
          {ss.map((s, i) => (s.v
            ? <span key={i} className="msx-pow"><M s={s.v} />{box(i, 'msx-exp', `המעריך של ${s.v}`)}</span>
            : <React.Fragment key={i}>{box(i, 'msx-num', s.kind === 'zero' || ss.length === 1 ? 'התוצאה' : 'המקדם')}</React.Fragment>))}
        </span>
      </div>
      <div className="msx-go">
        <button type="button" className="btn bg oxk-check" data-kp-ok="" onClick={go}>✓ בדוק</button>
        <button type="button" className="btn msx-x" aria-label="ביטול הבחירה" onClick={onClose}>✕</button>
      </div>
      {line}
    </div>
  );
}

const MIN_FS = 17;
export default function MixedSteps() {
  const deck = useRef(null);
  if (!deck.current) deck.current = X.makeDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [x, setX] = useState(ex.x);
  const [steps, setSteps] = useState([]);       // finished: { op, name, s }
  const [sel, setSel] = useState(null);         // a lit part that waits for its partner: { at, ask }
  const [place, setPlace] = useState(null);     // what is computed now
  const { msg, say, line } = useSay();
  const sol = useRef(null), stage = useRef(null), now = useRef(null), below = useRef(null), end = useRef(null);

  const done = X.isDone(x);
  const drop = () => { setSel(null); setPlace(null); say(); };
  const take = (r) => {
    setPlace(r.place || null);
    setSel(r.sel ? { at: r.sel, ask: r.ask || X.askNext(x[r.sel[0]][r.sel[1]]) } : null);
    if (r.note) say('warn', r.note); else say();
  };
  const tap = done ? null : {
    factor: (at) => {
      // a tap on the part that is open now closes it; on any other part it is a fresh choice
      if (place && X.partsOf(place).some((p) => X.sameAt(p, at))) { drop(); return; }
      take(X.tapFactor(x, place ? null : sel && sel.at, at));
    },
    dot: (side, i) => take(X.tapDot(x, side, i)),
    line: () => take(X.tapLine(x)),
  };
  const finish = () => {
    setSteps([...steps, { op: place.op, name: X.nameOf(x, place), s: `${X.partStr(x, place)} = ${X.resultStr(x, place)}` }]);
    setX(X.apply(x, place)); drop();
  };
  const fresh = () => {
    const n = deck.current();
    setEx(n); setX(n.x); setSteps([]); drop();
    setTimeout(() => { try { const c = stage.current.closest('.card'), y = c.getBoundingClientRect().top - topLimit(); if (y < 0) window.scrollBy({ top: y, behavior: 'instant' }); } catch (e) {} }, 40);
  };
  // the expression always fits its frame: long ones get smaller type
  useLayoutEffect(() => {
    const box = stage.current, el = now.current;
    if (!box || !el) return undefined;
    const fit = () => {
      el.style.fontSize = '';
      const cs = getComputedStyle(box), room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      let fs = parseFloat(getComputedStyle(el).fontSize);
      while (el.offsetWidth > room && fs > MIN_FS) { fs -= 1; el.style.fontSize = `${fs}px`; }
    };
    fit();
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit);
    if (ro) ro.observe(box);
    return () => ro && ro.disconnect();
  }, [x]);
  // after a step: the new expression (or the end) is on screen
  useEffect(() => {
    if (!steps.length) return undefined;
    const t = setTimeout(() => {
      const last = done ? end.current : below.current;
      bringUp(last, stage.current);
      // room left on the screen (the keypad has just closed): show the finished steps above as well
      const hid = topLimit() - (sol.current ? sol.current.getBoundingClientRect().top : 0), room = window.innerHeight - 12 - (last ? last.getBoundingClientRect().bottom : 0);
      if (hid > 0 && room > 0) window.scrollBy({ top: -Math.min(hid, room), behavior: 'instant' });
    }, 260);
    return () => clearTimeout(t);
  }, [steps.length, done]);

  const on = place ? X.partsOf(place).map(([s, i]) => key(s, i)) : sel ? [key(...sel.at)] : [];
  const other = done && steps.length > 1 ? X.otherStart(ex.x, steps[0].op) : '';

  return (
    <div className="pk oxk msx" data-mp-keep="">
      <div className="card">
        <div className="card-t">חוקי חזקות — פרמטרי</div>
        {steps.length > 0 && (
          <div className="msx-sol" ref={sol}>
            <div className="msx-first"><Expr x={ex.x} /></div>
            {steps.map((s, i) => (
              <div key={i} className="step-card done msx-done"><span className="step-label">{s.name}</span><M s={s.s} /></div>
            ))}
          </div>
        )}
        <div className={`eq-box msx-stage${done ? ' is-done' : ''}`} ref={stage}>
          <span className="msx-now" ref={now} key={`${ex.pat}${steps.length}`} dir="ltr">{steps.length > 0 && <span className="msx-is">=</span>}<Expr x={x} on={on} tap={tap} /></span>
        </div>
        {!done && !place && (
          <div ref={below}>
            {!msg && <p className={`msx-ask${sel ? ' is-next' : ''}`} aria-live="polite">{sel ? sel.ask : X.ASK}</p>}
            {line}
          </div>
        )}
        {place && <Answer key={`${steps.length}${on.join()}`} x={x} place={place} stage={stage} onOk={finish} onClose={drop} />}
      </div>
      {done ? (
        <div className="banner" ref={end}>✅ כל הכבוד!
          {other && <p className="msx-other">{other}</p>}
          <div className="oxk-next"><button type="button" className="btn oxk-new" onClick={fresh}>ביטוי חדש ↺</button></div>
        </div>
      ) : <div className="center oxk-next"><button type="button" className="btn bp" onClick={fresh}>ביטוי חדש ↺</button></div>}
    </div>
  );
}
