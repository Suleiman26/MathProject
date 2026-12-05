'use client';
/* Pieces for the quadratic-function practice (chapters 5 and 8; logic in ./practice.js):
   - VertexYError / PointError: what went wrong in "y of the vertex" and "write the vertex" (board #147)
   - RootsAnswer: after the formula is filled in, the site shows only the immediate simplification
     (x = (−b ± √Δ) / 2a with numbers) and the student finishes the calculation (board #144)
   - RootsResult: the crossing points with the x axis, written as points
   Styles: src/styles/topic-fixes.css ("quadratic practice 5 / 6 / 8"). */
import React, { useState } from 'react';
import { Root } from '@/components/Root';
import { m, rootsCheck } from './practice';

const L = ({ children }) => <bdi dir="ltr">{children}</bdi>;

// ── ch.5 ────────────────────────────────────────────────────────────────────
export function VertexYError({ res, x, a, b, c }) {
  if (!res || res.code === 'ok') return null;
  const say = {
    invalid: <>יש להזין מספר.</>,
    'sq-sign': <>שימו לב לחזקה: <L>({m(x)})² = {x * x}</L>. מספר שלילי בריבוע יוצא חיובי, לכן מציבים את <L>x</L> בתוך סוגריים.</>,
    'a-in': <>סדר הפעולות: קודם מעלים בריבוע את <L>x</L>, ורק אחר כך כופלים ב-<L>a = {m(a)}</L>.</>,
    'sq-2x': <><L>x²</L> פירושו <L>x · x</L>, ולא <L>2 · x</L>.</>,
    'bx-sign': <>בדקו את הסימן של האיבר <L>b · x</L> (<L>b = {m(b)}</L>): מינוס כפול מינוס יוצא פלוס, ומינוס כפול פלוס יוצא מינוס.</>,
    'no-c': <>שכחתם את המספר החופשי שבסוף המשוואה (<L>c = {m(c)}</L>).</>,
    err: <>לא נכון. הציבו <L>x = {m(x)}</L> בכל מקום שיש <L>x</L> במשוואה, וחשבו לפי סדר הפעולות: קודם חזקה, אחר כך כפל, ובסוף חיבור וחיסור.</>,
  }[res.code];
  return <div className="msg-error">{say}</div>;
}

export function PointError({ res }) {
  if (!res || res.code === 'ok') return null;
  const say = {
    invalid: <>כתבו שני מספרים: קודם <L>x</L>, אחריו <L>y</L>.</>,
    swap: <>הסדר הפוך: בנקודה כותבים קודם את <L>x</L> ואחר כך את <L>y</L>.</>,
    x: <>ה-<L>x</L> של הקודקוד לא נכון. מצאתם אותו בשלב א׳.</>,
    y: <>ה-<L>y</L> של הקודקוד לא נכון. מצאתם אותו בשלב ב׳.</>,
    both: <>הנקודה לא נכונה: הקודקוד הוא <L>(x , y)</L>, עם ה-<L>x</L> משלב א׳ וה-<L>y</L> משלב ב׳.</>,
  }[res.code];
  return <div className="msg-error">{say}</div>;
}

// ── ch.8 ────────────────────────────────────────────────────────────────────
const Frac = ({ n, d }) => <span className="pp-frac"><span className="pp-num">{n}</span><span className="pp-den">{d}</span></span>;
const CalcIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="3" fill="currentColor" fillOpacity=".1" /><path d="M8.5 7.5h7" /><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01" strokeWidth="2.4" /></svg>
);
const sqrtText = (d) => { const s = Math.sqrt(d); return Number.isInteger(s) ? String(s) : '≈ ' + (+s.toFixed(2)); };

function slipSay(slip, a, b, d) {
  const den = 2 * a < 0 ? `(${m(2 * a)})` : m(2 * a);
  return {
    'no-div': <>שכחתם לחלק: את כל המונה מחלקים ב-<L>{den}</L>.</>,
    'no-sqrt': <>מתחת לשורש יש <L>{d}</L>. צריך את השורש שלו, ולא את <L>{d}</L> עצמו.</>,
    'part-div': <>מחלקים ב-<L>{den}</L> את כל המונה, לא רק חלק ממנו. חשבו קודם את המונה, ואז חלקו.</>,
    sign: <>בדקו את הסימנים: במונה <L>{m(-b)}</L>, ובמכנה <L>{den}</L>.{2 * a < 0 && <> חלוקה במספר שלילי הופכת את הסימן.</>}</>,
    err: d === 0
      ? <>לא נכון. <L>√0 = 0</L>, ולכן נשאר לחלק את <L>{m(-b)}</L> ב-<L>{den}</L>.</>
      : <>לא נכון. חשבו כל פתרון בנפרד: פעם עם <L>+</L> ופעם עם <L>−</L>, ובסוף חלקו ב-<L>{den}</L>.</>,
  }[slip || 'err'];
}

export function RootsAnswer({ a, b, c, onDone }) {
  const [t1, setT1] = useState('');
  const [t2, setT2] = useState('');
  const [none, setNone] = useState(false);
  const [res, setRes] = useState(null);
  const d = b * b - 4 * a * c;
  const ok = !!res && res.code === 'ok';
  const edit = (f) => (e) => { f(e.target.value); setRes(null); setNone(false); };
  const check = () => {
    if (ok) return;
    const r = rootsCheck(a, b, c, t1, t2, none);
    setRes(r);
    if (r.code === 'ok' && onDone) onDone(r.roots);
  };
  const say = !res || ok ? null : {
    empty: <>כתבו את הפתרונות בתיבות, או בחרו ״אין פתרון״.</>,
    invalid: <>יש להזין מספרים.</>,
    'not-none': <>יש פתרון: המספר מתחת לשורש, <L>{m(d)}</L>, אינו שלילי, ולכן אפשר להוציא ממנו שורש.</>,
    neg: <>המספר מתחת לשורש, <L>{m(d)}</L>, שלילי. למספר שלילי אין שורש. מה זה אומר על הפתרונות?</>,
    'one-only': <>חסר פתרון: מחשבים פעם אחת עם <L>+</L> ופעם אחת עם <L>−</L>.</>,
    twice: <>כתבתם את אותו פתרון פעמיים. חשבו פעם עם <L>+</L> ופעם עם <L>−</L>.</>,
    'one-wrong': <>פתרון אחד נכון. בשני: {slipSay(res.slip, a, b, d)}</>,
    wrong: slipSay(res.slip, a, b, d),
  }[res.code];
  const s = d >= 0 ? Math.sqrt(d) : 0;
  const sq = Number.isInteger(s) ? String(s) : null;

  return (
    <div className="pp-rs">
      <div className="pp-rs-h">אחרי הפישוט:</div>
      <div className="pp-template pp-rs-simp" dir="ltr">
        <span className="pp-x">x₁,₂ =</span>
        <Frac n={<>{m(-b)} ± <Root>{m(d)}</Root></>} d={m(2 * a)} />
      </div>

      <div className="pp-rs-h pp-rs-task">
        <span>השלימו את החישוב ומצאו את הפתרונות.</span>
        <button type="button" className="pp-rs-calc" onClick={() => window.dispatchEvent(new Event('mp:calc'))}><CalcIcon />מחשבון</button>
      </div>
      <div className={'pp-rs-xs' + (none ? ' is-off' : '')} dir="ltr">
        <label className="pp-rs-x"><span>x₁ =</span>
          <input value={t1} disabled={ok} aria-label="הפתרון הראשון" placeholder="?" onChange={edit(setT1)} onKeyDown={(e) => e.key === 'Enter' && check()} /></label>
        <label className="pp-rs-x"><span>x₂ =</span>
          <input value={t2} disabled={ok} aria-label="הפתרון השני" placeholder="?" onChange={edit(setT2)} onKeyDown={(e) => e.key === 'Enter' && check()} /></label>
      </div>
      <div className="pp-rs-or">
        <span aria-hidden="true">או</span>
        <button type="button" className={'pp-rs-none' + (none ? ' on' : '')} aria-pressed={none} disabled={ok}
          onClick={() => { if (!none) { setT1(''); setT2(''); } setNone((v) => !v); setRes(null); }}>
          <span className="pp-rs-tick" aria-hidden="true" />אין פתרון
        </button>
      </div>
      {!ok && <button type="button" className="btn pp-rs-go" onClick={check}>בדוק</button>}
      {say && <div className="msg-error">{say}</div>}

      {ok && <div className="pp-calc" dir="ltr">
        {d > 0 && <>
          <div>x₁ = <Frac n={<>{m(-b)} + {sq || <Root>{d}</Root>}</>} d={m(2 * a)} /> = <b>{m(res.roots[0])}</b></div>
          <div>x₂ = <Frac n={<>{m(-b)} − {sq || <Root>{d}</Root>}</>} d={m(2 * a)} /> = <b>{m(res.roots[1])}</b></div>
          {!sq && <div className="pp-calc-he" dir="rtl"><L>√{d} {sqrtText(d)}</L></div>}
        </>}
        {d === 0 && <div className="pp-calc-he" dir="rtl"><L>√0 = 0</L>, ולכן יש פתרון אחד: <L>x = <Frac n={m(-b)} d={m(2 * a)} /> = <b>{m(res.roots[0])}</b></L></div>}
        {d < 0 && <div className="pp-calc-he" dir="rtl">נכון! <L>Δ = {m(d)}</L> שלילי, ולמספר שלילי אין שורש: <b>אין פתרון</b>.</div>}
      </div>}
    </div>
  );
}

export function RootsResult({ roots }) {
  const rs = [...roots].sort((p, q) => p - q);
  const pt = (r) => <L>({m(r)}, 0)</L>;
  if (!rs.length) return <div className="msg-info">אין חיתוך עם ציר <L>x</L>: הפרבולה כולה מעל הציר או מתחתיו.</div>;
  if (rs.length === 1) return <div className="msg-success">נקודת חיתוך אחת עם ציר <L>x</L>: {pt(rs[0])}. הקודקוד נוגע בציר.</div>;
  return <div className="msg-success">נקודות החיתוך עם ציר <L>x</L>: {pt(rs[0])} <span style={{ whiteSpace: 'nowrap' }}>ו-{pt(rs[1])}</span></div>;
}
