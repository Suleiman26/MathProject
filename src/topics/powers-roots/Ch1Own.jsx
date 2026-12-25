'use client';
/* Chapter "1. הבנת חזקות", tabs "א. זיהוי בסיס ומעריך" (BaseExp, fixes board #195: two plain labelled answers, no x^□ shape to copy into)
   and "ב. חישוב חזקה" (CalcPow, #197: only "4² = ?", always with a drawing of small squares). Mounted by Topic.jsx.
   Logic, words and hints: ./ch1-own.js. Styles: src/styles/pr-own.css (c1o-). */
import React, { useRef, useState } from 'react';
import { M } from '../new/rich';
import { useClickGuard } from './pow-kit';
import { BOX, useSay } from './own-kit';
import { nextBase, askBase, checkBase, nextCalc, checkCalc, product, squares } from './ch1-own';

const Tiles = ({ base, exp }) => (
  <span className={`c1o-tiles${exp > 5 ? ' is-long' : ''}`} dir="ltr">
    {Array.from({ length: exp }, (_, i) => <React.Fragment key={i}>{i > 0 && <span className="c1o-dot">·</span>}<span className="c1o-tile">{base}</span></React.Fragment>)}
  </span>
);

/** typed answers + check: empty → yellow, not counted; the same wrong answer again → nothing new is counted */
function useTyped(count, check, onOk) {
  const [vals, setVals] = useState(() => Array(count).fill(''));
  const [bad, setBad] = useState([]);
  const { msg, say, line } = useSay();
  const wrap = useRef(null), lastBad = useRef(null);
  const repeat = () => lastBad.current !== null && lastBad.current === vals.join('|') && !!msg;
  const rules = useRef([]);
  rules.current = [['.oxk-check', repeat]];
  useClickGuard(wrap, rules);
  const go = () => {
    if (repeat()) return;
    const r = check(vals);
    if (r.ok) { say(); onOk(); return; }
    if (r.note) {
      setBad([]); say('warn', r.note);
      const el = wrap.current && wrap.current.querySelectorAll('input')[r.at || 0];
      if (el) el.focus({ preventScroll: true });
      return;
    }
    lastBad.current = vals.join('|');
    setBad(r.bad || [true]); say('err', r.msg);
  };
  const box = (i, props) => (
    <input {...BOX} maxLength={6} value={vals[i]} className={`oxk-in${bad.length ? (bad[i] ? ' bad' : ' ok') : ''}`}
      onChange={(e) => { const v = e.target.value; setVals((a) => a.map((x, k) => (k === i ? v : x))); setBad([]); say(); }}
      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) go(); } }} {...props} />
  );
  return { wrap, box, go, line };
}
const Again = ({ done, onClick }) => (done
  ? <div className="banner">✅ כל הכבוד!<div className="oxk-next"><button type="button" className="btn oxk-new" onClick={onClick}>תרגיל חדש ↺</button></div></div>
  : <div className="center oxk-next"><button type="button" className="btn bp" onClick={onClick}>תרגיל חדש ↺</button></div>);

function BaseStep({ ex, onOk }) {
  const { wrap, box, go, line } = useTyped(2, (v) => checkBase(ex, v[0], v[1]), onOk);
  return (
    <div ref={wrap} data-kp-scope="">
      <div className="c1o-two">
        <label className="c1o-ans"><span>הבסיס</span>{box(0)}</label>
        <label className="c1o-ans"><span>המעריך</span>{box(1)}</label>
      </div>
      <div className="oxk-go"><button type="button" className="btn bg oxk-check" data-kp-ok="" onClick={go}>✓ בדוק</button></div>
      {line}
    </div>
  );
}
export function BaseExp() {
  const [ex, setEx] = useState(() => nextBase(null));
  const [done, setDone] = useState(false);
  const [n, setN] = useState(0);
  const fresh = () => { setEx(nextBase(ex)); setDone(false); setN(n + 1); };
  const { form, base, exp } = ex;
  return (
    <div className="pk oxk" data-mp-keep="">
      <div className="card">
        <div className="card-t">זיהוי בסיס ומעריך</div>
        <div className="eq-box c1o-q" key={n}>
          {form === 'pow' ? <M s={`${base}^{${exp}}`} /> : form === 'prod' ? <Tiles base={base} exp={exp} /> : <span dir="rtl">{base} בחזקת {exp}</span>}
        </div>
        <div className={`step-card ${done ? 'done' : ''}`}>
          <div className="step-label">{askBase(ex)}</div>
          {!done ? <BaseStep key={n} ex={ex} onOk={() => setDone(true)} />
            : <div className="oxk-solved"><p>הבסיס {base}, המעריך {exp}</p><p><M s={`${base}^{${exp}} = ${product(ex)}`} /></p></div>}
        </div>
      </div>
      <Again done={done} onClick={fresh} />
    </div>
  );
}

function Squares({ base, exp }) {
  const { w, h, cells } = squares(base, exp);
  // small drawings keep a comfortable square size; wide ones fill the card
  return (
    <svg className="c1o-sq" viewBox={`0 0 ${w} ${h}`} style={{ width: Math.min(300, w * 2) }} role="img" aria-label={`ציור של ${base} בחזקת ${exp} ריבועים קטנים`}>
      {cells.map(([x, y], i) => <rect key={i} x={x} y={y} width="10" height="10" rx="1.6" />)}
    </svg>
  );
}
function CalcStep({ ex, onOk }) {
  const { wrap, box, go, line } = useTyped(1, (v) => checkCalc(ex, v[0]), onOk);
  return (
    <div ref={wrap} data-kp-scope="">
      <div className="c1o-row" dir="ltr"><Tiles base={ex.base} exp={ex.exp} /><span className="c1o-eq">={box(0, { 'aria-label': 'התוצאה', placeholder: '?' })}</span></div>
      <div className="oxk-go"><button type="button" className="btn bg oxk-check" data-kp-ok="" onClick={go}>✓ בדוק</button></div>
      {line}
    </div>
  );
}
export function CalcPow() {
  const [ex, setEx] = useState(() => nextCalc(null));
  const [done, setDone] = useState(false);
  const [n, setN] = useState(0);
  const fresh = () => { setEx(nextCalc(ex)); setDone(false); setN(n + 1); };
  const { base, exp, ans } = ex, pow = `${base}^{${exp}}`;
  return (
    <div className="pk oxk" data-mp-keep="">
      <div className="card">
        <div className="card-t">הבנת חזקות</div>
        <div className="eq-box c1o-q" key={n}><M s={`${pow} =`} />&nbsp;?</div>
        <figure className="c1o-fig"><Squares base={base} exp={exp} /><figcaption>בציור יש <M s={pow} /> ריבועים קטנים</figcaption></figure>
        <div className={`step-card ${done ? 'done' : ''}`}>
          <div className="step-label">חשבו את הכפל החוזר</div>
          {!done ? <CalcStep key={n} ex={ex} onOk={() => setDone(true)} />
            : <div className="oxk-solved"><p><M s={`${pow} = ${product(ex)} = ${ans}`} /></p></div>}
        </div>
      </div>
      <Again done={done} onClick={fresh} />
    </div>
  );
}
