'use client';
/* Chapter "3. פרמטרי", tab "ז. ביטוי מעורב" (fixes board #202): the student chooses the operation of every step.
   The expression is big, as real math. Under it one button per law (his three: power of a power, product, quotient;
   "חזקה אפס" joins only when the exercise has a bracket to the power 0). A button and not a tap on a tiny exponent: on a
   phone the exponents are too small to hit, and naming the law is what is practised. When a law fits in two places, the
   student taps the place in the expression itself. Then: the new exponent(s) are typed, the expression rewrites itself,
   and the finished step joins the short solution above.
   Every legal order is accepted; a law that does not fit yet gets a yellow explanation (never counted). mp-runtime sees:
   a wrong exponent = one ".fb.err", a finished step = one ".step-card.done", the solved exercise = one ".banner".
   Logic, words, exercises: ./mixed-steps.js. Styles: src/styles/pr-own.css (msx-). */
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { M } from '../new/rich';
import { useClickGuard, topLimit } from './pow-kit';
import { BOX, bringUp, useSay } from './own-kit';
import * as X from './mixed-steps';

const key = (side, i) => `${side}${i}`;

/** the expression; `on` = highlighted factors, `tap` = factors that are buttons now (key → handler) */
function Expr({ x, on = [], tap = {} }) {
  const list = (side) => (x[side].length ? x[side].map((f, i) => {
    const k = key(side, i), dot = i > 0 && !X.joined(x[side][i - 1], f);
    return (
      <React.Fragment key={i}>
        {dot && <span className="msx-dot">·</span>}
        {tap[k] ? <button type="button" className="msx-f is-tap" onClick={tap[k]}><M s={X.fStr(f)} /></button>
          : <span className={`msx-f${on.includes(k) ? ' is-on' : ''}`}><M s={X.fStr(f)} /></span>}
      </React.Fragment>
    );
  }) : <span className="msx-f"><M s="1" /></span>);
  if (!x.den.length) return <span className="msx-line" dir="ltr">{list('num')}</span>;
  return <span className="msx-frac" dir="ltr"><span className="msx-line">{list('num')}</span><span className="msx-line">{list('den')}</span></span>;
}

function Answer({ x, place, name, onOk, onBack }) {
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
  // the tap on the law was the student's own: the number box is ready right away
  useLayoutEffect(() => { focus(0); const t = setTimeout(() => bringUp(wrap.current), 60); return () => clearTimeout(t); }, []);
  const go = () => {
    if (repeat()) return;
    const r = X.check(ss, vals);
    if (r.ok) { onOk(); return; }
    if (r.note) { setBad([]); say('warn', r.note); focus(r.at); return; }
    lastBad.current = vals.join('|');
    setBad(r.bad); say('err', r.msg);
  };
  const box = (i, extra, aria) => (
    <input {...BOX} maxLength={5} value={vals[i]} aria-label={aria} className={`oxk-in ${extra}${bad.length ? (bad[i] ? ' bad' : ' ok') : ''}`}
      onChange={(e) => { const v = e.target.value; setVals((a) => a.map((o, k) => (k === i ? v : o))); setBad([]); say(); }}
      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) go(); } }} />
  );
  return (
    <div className="step-card msx-step" ref={wrap} data-kp-scope="">
      <div className="step-label">{name}</div>
      <div className="msx-row" dir="ltr">
        <span className="msx-part"><M s={X.partStr(x, place)} /><span className="msx-is">=</span></span>
        <span className="msx-new">
          {ss.map((s, i) => (s.v
            ? <span key={i} className="msx-pow"><M s={s.v} />{box(i, 'msx-exp', `המעריך של ${s.v}`)}</span>
            : <React.Fragment key={i}>{box(i, 'msx-num', s.kind === 'zero' ? 'התוצאה' : 'המקדם')}</React.Fragment>))}
        </span>
      </div>
      <div className="oxk-go"><button type="button" className="btn bg oxk-check" data-kp-ok="" onClick={go}>✓ בדוק</button></div>
      {line}
      <div className="center"><button type="button" className="btn msx-back" onClick={onBack}>בחירת פעולה אחרת</button></div>
    </div>
  );
}

export default function MixedSteps() {
  const deck = useRef(null);
  if (!deck.current) deck.current = X.makeDeck();
  const [ex, setEx] = useState(() => deck.current());
  const [x, setX] = useState(ex.x);
  const [steps, setSteps] = useState([]);       // finished: { op, name, s }
  const [op, setOp] = useState(null);           // the chosen law
  const [place, setPlace] = useState(null);     // where it is applied
  const { say, line } = useSay();
  const sol = useRef(null), stage = useRef(null), below = useRef(null), end = useRef(null);

  const laws = X.buttons(ex.x), done = X.isDone(x);
  const nameOf = (o) => laws.find((b) => b.op === o).name;
  const ways = op ? X.places(x, op) : [];
  const choosing = !!op && !place;
  const pick = (o) => {
    const p = X.places(x, o);
    if (!p.length) { say('warn', X.why(x, o)); return; }
    say(); setOp(o); setPlace(p.length === 1 ? p[0] : null);
  };
  const back = () => { setOp(null); setPlace(null); say(); };
  const finish = () => {
    setSteps([...steps, { op, name: nameOf(op), s: `${X.partStr(x, place)} = ${X.resultStr(x, place)}` }]);
    setX(X.apply(x, place)); setOp(null); setPlace(null); say();
  };
  const fresh = () => {
    const n = deck.current();
    setEx(n); setX(n.x); setSteps([]); back();
    setTimeout(() => { try { const c = stage.current.closest('.card'), y = c.getBoundingClientRect().top - topLimit(); if (y < 0) window.scrollBy({ top: y, behavior: 'instant' }); } catch (e) {} }, 40);
  };
  // after a step: the new expression and the laws (or the end) are on screen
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

  const tap = {};
  if (choosing) for (const p of ways) tap[key(...X.tapAt(p))] = () => setPlace(p);
  const on = place ? X.partsOf(place).map(([s, i]) => key(s, i)) : [];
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
          <span className="msx-now" key={`${ex.pat}${steps.length}`} dir="ltr">{steps.length > 0 && <span className="msx-is">=</span>}<Expr x={x} on={on} tap={tap} /></span>
        </div>
        {!done && !place && (
          <div ref={below}>
            {choosing ? (
              <>
                <p className="msx-ask">{X.PICK[op]}</p>
                <div className="center"><button type="button" className="btn msx-back" onClick={back}>בחירת פעולה אחרת</button></div>
              </>
            ) : (
              <>
                <p className="msx-ask">{steps.length ? 'מה הפעולה הבאה?' : 'באיזו פעולה תתחילו?'}</p>
                <div className={`msx-laws n${laws.length}`}>
                  {laws.map((b) => <button type="button" key={b.op} className="btn msx-law" onClick={() => pick(b.op)}><span className="msx-form"><M s={b.form} /></span><span>{b.name}</span></button>)}
                </div>
                {line}
              </>
            )}
          </div>
        )}
        {place && <Answer key={steps.length} x={x} place={place} name={nameOf(op)} onOk={finish} onBack={back} />}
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
