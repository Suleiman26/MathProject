'use client';
/* Pieces for the quadratic-function practice (chapters 5 and 8; logic in ./practice.js):
   - VertexYError / PointError: what went wrong in "y of the vertex" and "write the vertex" (board #147)
   - RootsAnswer: after the formula is filled in, the site shows only the immediate simplification
     (x = (−b ± √Δ) / 2a with numbers); the student says how many solutions there are (2 / 1 / 0, from Δ),
     then finishes the calculation (board #144)
   - RootsGraph: the parabola in a window fitted to it (a, b, c go up to 40)
   - RootsResult: the crossing points with the x axis, written as points
   Styles: src/styles/topic-fixes.css ("quadratic practice 5 / 6 / 8"). */
import React, { useState } from 'react';
import { Root } from '@/components/Root';
import { m, rootsCheck, rootsOf, rootsCount, countCheck, isShort } from './practice';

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
/** "= 3" for an exact value, "≈ 1.41" for a rounded one */
const eq = (r) => (isShort(r) ? '=' : '≈');

function slipSay(slip, a, b, d) {
  const den = 2 * a < 0 ? `(${m(2 * a)})` : m(2 * a);
  return {
    'no-div': <>שכחתם לחלק: את כל המונה מחלקים ב-<L>{den}</L>.</>,
    'no-sqrt': <>מתחת לשורש יש <L>{d}</L>. צריך את השורש שלו, ולא את <L>{d}</L> עצמו.</>,
    'part-div': <>מחלקים ב-<L>{den}</L> את כל המונה, לא רק חלק ממנו. חשבו קודם את המונה, ואז חלקו.</>,
    sign: <>בדקו את הסימנים: במונה <L>{m(-b)}</L>, ובמכנה <L>{den}</L>.{2 * a < 0 && <> חלוקה במספר שלילי הופכת את הסימן.</>}</>,
    round: <>כמעט! בדקו את העיגול: משאירים 2 ספרות אחרי הנקודה, ומעגלים לפי הספרה השלישית (<L>1.414 ≈ 1.41</L>, <L>1.416 ≈ 1.42</L>).</>,
    err: d === 0
      ? <>לא נכון. <L>√0 = 0</L>, ולכן נשאר לחלק את <L>{m(-b)}</L> ב-<L>{den}</L>.</>
      : <>לא נכון. חשבו כל פתרון בנפרד: פעם עם <L>+</L> ופעם עם <L>−</L>, ובסוף חלקו ב-<L>{den}</L>.</>,
  }[slip || 'err'];
}

/* "how many solutions?" — three choices, each with a small picture of what it means on the graph
   (∪ crossing the x axis twice, touching it, missing it) */
const COUNTS = [
  { n: 2, label: 'שני פתרונות', vy: 9 },
  { n: 1, label: 'פתרון אחד', vy: 0 },
  { n: 0, label: 'אין פתרון', vy: -7 },
];
const K = 0.04;
const CountIcon = ({ vy }) => {
  // a ∪ in a 60 × 34 box; the x axis is at y = 22 (svg y grows down); the vertex is vy below the axis
  const base = 22 + vy, pts = [];
  for (let x = 2; x <= 58; x += 2) pts.push(`${x},${(base - K * (x - 30) ** 2).toFixed(1)}`);
  const w = vy > 0 ? Math.sqrt(vy / K) : 0;
  return (
    <svg viewBox="0 0 60 34" aria-hidden="true">
      <line x1="2" x2="58" y1="22" y2="22" className="pp-cnt-axis" />
      <polyline points={pts.join(' ')} className="pp-cnt-curve" />
      {vy > 0 && <><circle cx={30 - w} cy="22" r="2.6" className="pp-cnt-dot" /><circle cx={30 + w} cy="22" r="2.6" className="pp-cnt-dot" /></>}
      {vy === 0 && <circle cx="30" cy="22" r="2.6" className="pp-cnt-dot" />}
    </svg>
  );
};

function countSay(res) {
  const { n, want, d } = res;
  const D = <L>{m(d)}</L>;
  if (want === 2) return n === 1
    ? <>מתחת לשורש יש {D}, ולא <L>0</L>. כשמוסיפים את <L>√{d}</L> וכשמחסירים אותו מקבלים שני מספרים שונים.</>
    : <>המספר מתחת לשורש, {D}, חיובי, ולכן אפשר להוציא ממנו שורש. אין פתרון רק כשהמספר מתחת לשורש שלילי.</>;
  if (want === 1) return n === 2
    ? <>מתחת לשורש יש <L>0</L>, ו-<L>√0 = 0</L>. להוסיף <L>0</L> או להחסיר <L>0</L> נותן אותו מספר, ולכן אין שני פתרונות שונים.</>
    : <>מתחת לשורש יש <L>0</L>, ולא מספר שלילי. <L>√0 = 0</L>, ולכן יש פתרון.</>;
  return <>המספר מתחת לשורש, {D}, שלילי. אין מספר שבריבוע נותן מספר שלילי, ולכן אי אפשר להוציא ממנו שורש.</>;
}

export function RootsAnswer({ a, b, c, onDone }) {
  const [pick, setPick] = useState(null);     // the count the student chose
  const [cres, setCres] = useState(null);     // its check
  const [t1, setT1] = useState('');
  const [t2, setT2] = useState('');
  const [res, setRes] = useState(null);
  const d = b * b - 4 * a * c;
  const counted = !!cres && cres.code === 'ok';
  const want = rootsCount(a, b, c);
  const ok = counted && (want === 0 || (!!res && res.code === 'ok'));
  const edit = (f) => (e) => { f(e.target.value); setRes(null); };

  const choose = (n) => {
    if (counted) return;
    const r = countCheck(a, b, c, n);
    setPick(n); setCres(r);
    if (r.code === 'ok' && n === 0 && onDone) onDone([]);
  };
  const check = () => {
    if (ok) return;
    const r = rootsCheck(a, b, c, t1, t2);
    setRes(r);
    if (r.code === 'ok' && onDone) onDone(r.roots);
  };
  const say = !res || res.code === 'ok' ? null : {
    empty: want === 1 ? <>כתבו את הפתרון בתיבה.</> : <>כתבו את שני הפתרונות בתיבות.</>,
    invalid: <>יש להזין מספרים.</>,
    'one-only': <>חסר פתרון: מחשבים פעם אחת עם <L>+</L> ופעם אחת עם <L>−</L>.</>,
    twice: <>כתבתם את אותו פתרון פעמיים. חשבו פעם עם <L>+</L> ופעם עם <L>−</L>.</>,
    close: <>שני הפתרונות קרובים מאוד, ובספרה אחת אחרי הנקודה הם יוצאים אותו מספר. כתבו אותם עם 2 ספרות אחרי הנקודה.</>,
    'one-wrong': <>פתרון אחד נכון. בשני: {slipSay(res.slip, a, b, d)}</>,
    wrong: slipSay(res.slip, a, b, d),
  }[res.code];
  const s = d >= 0 ? Math.sqrt(d) : 0;
  const sq = Number.isInteger(s) ? String(s) : null;
  const rs = ok ? rootsOf(a, b, c) : [];
  const box = (v, set, label, ph) => (
    <input value={v} disabled={ok} aria-label={label} placeholder={ph} inputMode="decimal"
      onChange={edit(set)} onKeyDown={(e) => e.key === 'Enter' && check()} />
  );

  return (
    <div className="pp-rs">
      <div className="pp-rs-h">אחרי הפישוט:</div>
      <div className="pp-template pp-rs-simp" dir="ltr">
        <span className="pp-x">x₁,₂ =</span>
        <Frac n={<>{m(-b)} ± <Root>{m(d)}</Root></>} d={m(2 * a)} />
      </div>

      {/* board #144 (Sulaiman 2026-12-06): first the student decides how many solutions, from the number under the root */}
      <div className="pp-cnt-q">
        <div className="pp-rs-h">כמה פתרונות יש?</div>
        <div className="pp-say">הסתכלו על המספר שמתחת לשורש (<L>Δ</L>).</div>
      </div>
      <div className={'pp-cnt' + (counted ? ' is-done' : '')} role="radiogroup" aria-label="כמה פתרונות יש?">
        {COUNTS.map(({ n, label, vy }) => {
          const st = pick === n ? (counted ? ' is-ok' : cres ? ' is-bad' : '') : '';
          return (
            <button key={n} type="button" role="radio" aria-checked={pick === n} disabled={counted && pick !== n}
              className={'pp-cnt-o' + st} onClick={() => choose(n)}>
              <CountIcon vy={vy} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
      {cres && !counted && <div className="msg-error pp-cnt-why" key={pick}>
        {countSay(cres)}
        <span className="pp-cnt-rule" dir="rtl">
          <span><L>Δ &gt; 0</L> שני פתרונות</span><span><L>Δ = 0</L> פתרון אחד</span><span><L>Δ &lt; 0</L> אין פתרון</span>
        </span>
      </div>}

      {counted && want > 0 && <div className="pp-rs-go-in">
        <div className="pp-rs-h pp-rs-task">
          <span>{want === 2 ? 'השלימו את החישוב ומצאו את שני הפתרונות.' : 'השלימו את החישוב ומצאו את הפתרון.'}</span>
          <button type="button" className="pp-rs-calc" onClick={() => window.dispatchEvent(new Event('mp:calc'))}><CalcIcon />מחשבון</button>
        </div>
        <div className="pp-rs-round">אם התוצאה אינה מספר שלם, עגלו ל-2 ספרות אחרי הנקודה.</div>
        <div className="pp-rs-xs" dir="ltr">
          {want === 2 ? <>
            <label className="pp-rs-x"><span>x₁ =</span>{box(t1, setT1, 'הפתרון הראשון', '?')}</label>
            <label className="pp-rs-x"><span>x₂ =</span>{box(t2, setT2, 'הפתרון השני', '?')}</label>
          </> : <label className="pp-rs-x"><span>x =</span>{box(t1, setT1, 'הפתרון', '?')}</label>}
        </div>
        {!ok && <button type="button" className="btn pp-rs-go" onClick={check}>בדוק</button>}
        {say && <div className="msg-error">{say}</div>}
      </div>}

      {ok && <div className="pp-calc" dir="ltr">
        {d > 0 && <>
          <div>x₁ = <Frac n={<>{m(-b)} + {sq || <Root>{d}</Root>}</>} d={m(2 * a)} /> {eq(rs[0])} <b>{m(rs[0])}</b></div>
          <div>x₂ = <Frac n={<>{m(-b)} − {sq || <Root>{d}</Root>}</>} d={m(2 * a)} /> {eq(rs[1])} <b>{m(rs[1])}</b></div>
          {!sq && <div className="pp-calc-he" dir="rtl"><L>√{d} ≈ {+s.toFixed(2)}</L></div>}
        </>}
        {d === 0 && <div className="pp-calc-he" dir="rtl"><L>√0 = 0</L>, ולכן יש פתרון אחד: <L>x = <Frac n={m(-b)} d={m(2 * a)} /> {eq(rs[0])} <b>{m(rs[0])}</b></L></div>}
        {d < 0 && <div className="pp-calc-he" dir="rtl">נכון! <L>Δ = {m(d)}</L> שלילי, ולמספר שלילי אין שורש: <b>אין פתרון</b>.</div>}
      </div>}
    </div>
  );
}

/* ch.8 graph: a, b, c up to 40 send the parabola far outside the topic's ±8 grid, so this one fits its
   window to the function (the roots, the vertex and the y axis), each axis with its own scale */
const nice = (span) => {
  const raw = span / 5, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p;
  return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
};
const tickText = (v) => m(+v.toFixed(6));

export function RootsGraph({ a, b, c, roots }) {
  const f = (x) => a * x * x + b * x + c;
  const vx = -b / (2 * a), vy = f(vx);
  const reach = Math.sqrt(Math.max(Math.abs(vy), 1) / Math.abs(a));
  let lo = Math.min(0, vx - reach, ...roots), hi = Math.max(0, vx + reach, ...roots);
  if (hi - lo < 2) { const mid = (lo + hi) / 2; lo = mid - 1; hi = mid + 1; }
  const px = (hi - lo) * 0.12; lo -= px; hi += px;
  let ylo = Math.min(0, vy, f(lo), f(hi)), yhi = Math.max(0, vy, f(lo), f(hi));
  const py = (yhi - ylo) * 0.08; ylo -= py; yhi += py;
  // room on both sides of the x axis, so its numbers never sit on the curve (Δ = 0: the vertex is on the axis)
  const ys = yhi - ylo; ylo = Math.min(ylo, -0.13 * ys); yhi = Math.max(yhi, 0.13 * ys);

  const W = 340, H = 230, L0 = 10, R0 = 10, T0 = 10, B0 = 10;
  const X = (x) => L0 + ((x - lo) / (hi - lo)) * (W - L0 - R0);
  const Y = (y) => T0 + ((yhi - y) / (yhi - ylo)) * (H - T0 - B0);
  const sx = nice(hi - lo), sy = nice(yhi - ylo);
  const ticks = (from, to, st) => { const out = []; for (let v = Math.ceil(from / st) * st; v <= to + 1e-9; v += st) if (Math.abs(v) > st / 2) out.push(v); return out; };
  // no number under a root dot, or where the axis names x / y stand
  const vtxLow = Math.abs(Y(vy) - Y(0)) < 22;
  const up = a > 0 ? -1 : 1;                           // root labels go to the side away from the vertex
  const labX = (r) => Math.min(W - R0 - 30, Math.max(L0 + 30, X(r)));
  const ticksBelow = Y(0) <= H - 26, sameSide = ticksBelow === (up > 0);
  const xt = ticks(lo, hi, sx).filter((v) => X(v) < W - R0 - 18 && X(v) > L0 + 8 && !(vtxLow && Math.abs(X(v) - X(vx)) < 14)
    && roots.every((r) => Math.abs(X(v) - X(r)) > 17 && !(sameSide && Math.abs(X(v) - labX(r)) < 42)));
  const yt = ticks(ylo, yhi, sy).filter((v) => Y(v) > T0 + 18 && Y(v) < H - B0 - 6);
  let d = '';
  for (let i = 0; i <= 160; i++) { const x = lo + ((hi - lo) * i) / 160; d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); }
  const rs = [...roots].sort((p, q) => p - q);
  const near = rs.length === 2 && X(rs[1]) - X(rs[0]) < 64;

  return (
    <figure className="pp-rg">
      <svg viewBox={`0 0 ${W} ${H}`} direction="ltr" role="img" aria-label={rs.length ? 'גרף הפרבולה ונקודות החיתוך שלה עם ציר x' : 'גרף הפרבולה: היא לא חותכת את ציר x'}>
        {xt.map((v) => <line key={'gx' + v} x1={X(v)} x2={X(v)} y1={T0} y2={H - B0} className="pp-rg-grid" />)}
        {yt.map((v) => <line key={'gy' + v} x1={L0} x2={W - R0} y1={Y(v)} y2={Y(v)} className="pp-rg-grid" />)}
        <line x1={L0} x2={W - R0} y1={Y(0)} y2={Y(0)} className="pp-rg-axis" />
        <line x1={X(0)} x2={X(0)} y1={T0} y2={H - B0} className="pp-rg-axis" />
        {xt.map((v) => <text key={'tx' + v} x={X(v)} y={Y(0) + (ticksBelow ? 13 : -6)} textAnchor="middle" className="pp-rg-num">{tickText(v)}</text>)}
        {yt.map((v) => <text key={'ty' + v} x={X(0) + (X(0) < 40 ? 5 : -5)} y={Y(v) + 3.5} textAnchor={X(0) < 40 ? 'start' : 'end'} className="pp-rg-num">{tickText(v)}</text>)}
        {/* the axis name goes on the side away from the root labels */}
        <text x={W - R0 - 2} y={Y(0) + ((a > 0 ? Y(0) < H - 24 : Y(0) < 24) ? 14 : -6)} textAnchor="end" className="pp-rg-name">x</text>
        <text x={X(0) + 6} y={T0 + 10} className="pp-rg-name">y</text>
        <path d={d} className="pp-rg-curve" />
        <circle cx={X(vx)} cy={Y(vy)} r="3.6" className="pp-rg-vtx" />
        {rs.map((r, i) => {
          const ly = Y(0) + up * (near && i ? 30 : 14) + (up > 0 ? 5 : 0);
          return (
            <g key={'r' + i}>
              <circle cx={X(r)} cy={Y(0)} r="5" className="pp-rg-root" />
              <text x={labX(r)} y={ly} textAnchor="middle" className="pp-rg-lab" direction="ltr">({m(r)}, 0)</text>
            </g>
          );
        })}
      </svg>
      <figcaption>לכל ציר קנה מידה משלו, כדי שכל הפרבולה תיראה.</figcaption>
    </figure>
  );
}

export function RootsResult({ roots }) {
  const rs = [...roots].sort((p, q) => p - q);
  const pt = (r) => <L>({m(r)}, 0)</L>;
  if (!rs.length) return <div className="msg-info">אין חיתוך עם ציר <L>x</L>: הפרבולה כולה מעל הציר או מתחתיו.</div>;
  if (rs.length === 1) return <div className="msg-success">נקודת חיתוך אחת עם ציר <L>x</L>: {pt(rs[0])}. הקודקוד נוגע בציר.</div>;
  return <div className="msg-success">נקודות החיתוך עם ציר <L>x</L>: {pt(rs[0])} <span style={{ whiteSpace: 'nowrap' }}>ו-{pt(rs[1])}</span></div>;
}
