'use client';
/* Explanation → worked example for the intersection topic (fixes board #148, Sulaiman 2026-12-05: "add an
   explanation about the intersection point between two functions in general, then add a worked example of
   the calculation in every sub-chapter"). Chapters 1 and 2 show 1 הסבר → 2 דוגמה פתורה → 3 practice (his
   exercises), the same layout as the quadratic-function lessons (board #138). Chapter 3 (two parabolas)
   comes from the "חדש" module and already has its own explanation with two worked examples.
   Every number in the examples is checked by hand in the comments. Styles: src/styles/topic-fixes.css
   ("Fixes board #148"). */
import React from 'react';
import { Root } from '@/components/Root';

/* ── small pieces ─────────────────────────────────────────────────────────── */
const L = ({ children }) => <bdi className="ix-ltr" dir="ltr">{children}</bdi>;
const Fr = ({ n, d }) => <span className="ix-fr" dir="ltr"><span>{n}</span><span>{d}</span></span>;
const FX = ({ children }) => <div className="ix-fx" dir="ltr">{children}</div>;   // a centred formula
const m = (v) => (v < 0 ? '−' + Math.abs(v) : String(v));

/* ── a small, still graph: the same colours as the practice graph below it (blue / red, green point) ──
   Also the end graph of two "תרגול נוסף" types (qtypes ix-1-1-c, ix-3-2-a; ./more-ui.jsx): `uy` = px of one y unit
   (default: the same as x), `ty` = step of the y numbers and lines, `bands` = x ranges [from, to] lit behind the graph;
   `edge` = the numbers and the letters x, y stand outside the window, so no graph runs over them; a point without
   `label` is only a dot. */
export const BLUE = '#2563eb', RED = '#dc2626', PT = '#16a34a', INK = '#1e293b', NUM = '#64748b', GRID = '#e8ebf3';
export function MiniGraph({ funcs, x, y, points = [], guides = false, alt, uy = null, ty = 1, bands = [], edge = false }) {
  const clip = 'ixc' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const u = Math.min(32, 300 / (x[1] - x[0])), pad = 16, w = uy || u, padL = edge ? 28 : pad;
  const W = (x[1] - x[0]) * u + padL + pad, H = (y[1] - y[0]) * w + pad * 2;
  const X = (v) => padL + (v - x[0]) * u, Y = (v) => pad + (y[1] - v) * w;
  const path = (f) => {
    let d = '', on = false;
    for (let i = 0; i <= 400; i++) {
      const t = x[0] + ((x[1] - x[0]) * i) / 400, v = f(t);
      // drawn a little past the window and cut exactly at its edge by the clip below
      if (v < y[0] - 3 || v > y[1] + 3) { on = false; continue; }
      d += `${on ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(v).toFixed(1)}`; on = true;
    }
    return d;
  };
  const xs = [], ys = [];
  for (let v = x[0]; v <= x[1]; v++) xs.push(v);
  for (let v = y[0]; v <= y[1]; v += ty) ys.push(v);
  return (
    <figure className="ix-mg">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={alt}>
        <defs><clipPath id={clip}><rect x={X(x[0])} y={Y(y[1])} width={X(x[1]) - X(x[0])} height={Y(y[0]) - Y(y[1])} /></clipPath></defs>
        {bands.map((b, i) => <rect key={'b' + i} x={X(b[0])} y={Y(y[1])} width={X(b[1]) - X(b[0])} height={Y(y[0]) - Y(y[1])} fill={PT} opacity=".16" />)}
        {xs.map((v) => <line key={'gx' + v} x1={X(v)} x2={X(v)} y1={Y(y[0])} y2={Y(y[1])} stroke={GRID} />)}
        {ys.map((v) => <line key={'gy' + v} x1={X(x[0])} x2={X(x[1])} y1={Y(v)} y2={Y(v)} stroke={GRID} />)}
        <line x1={X(x[0])} x2={X(x[1])} y1={Y(0)} y2={Y(0)} stroke={INK} strokeWidth="1.4" />
        <line x1={X(0)} x2={X(0)} y1={Y(y[0])} y2={Y(y[1])} stroke={INK} strokeWidth="1.4" />
        {xs.filter((v) => edge || v !== 0).map((v) => <text key={'nx' + v} x={X(v)} y={Y(edge ? y[0] : 0) + 12} textAnchor="middle" fontSize="9.5" fill={NUM}>{m(v)}</text>)}
        {ys.filter((v) => edge || v !== 0).map((v) => <text key={'ny' + v} x={X(edge ? x[0] : 0) - 4} y={Y(v) + 3.5} textAnchor="end" fontSize="9.5" fill={NUM}>{m(v)}</text>)}
        <text x={X(0) + (edge ? -3 : 6)} y={Y(y[1]) + (edge ? -5 : 9)} fontSize="11" fontStyle="italic" fill={INK}>y</text>
        <text x={X(x[1]) + (edge ? 13 : -3)} y={Y(0) + (edge ? 4 : -6)} textAnchor="end" fontSize="11" fontStyle="italic" fill={INK}>x</text>
        {/* dashed guides from the point to both axes: the same x and the same y for both graphs */}
        {guides && points.map((p, i) => (
          <g key={'g' + i} stroke={PT} strokeWidth="1.6" strokeDasharray="4 4">
            <line x1={X(p.x)} y1={Y(p.y)} x2={X(p.x)} y2={Y(0)} />
            <line x1={X(p.x)} y1={Y(p.y)} x2={X(0)} y2={Y(p.y)} />
          </g>
        ))}
        {funcs.map((fn, i) => <path key={'f' + i} d={path(fn.f)} clipPath={`url(#${clip})`} fill="none" stroke={fn.color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />)}
        {points.map((p, i) => {
          const dx = p.dx != null ? p.dx : 8, dy = p.dy != null ? p.dy : -8;
          return (
            <g key={'p' + i}>
              <circle cx={X(p.x)} cy={Y(p.y)} r="5.2" fill={PT} stroke="#fff" strokeWidth="1.8" />
              {p.label && <text x={X(p.x) + dx} y={Y(p.y) + dy} fontSize="12" fontWeight="700" fill={PT} stroke="#fff" strokeWidth="3.4" paintOrder="stroke" textAnchor={dx < 0 ? 'end' : dx === 0 ? 'middle' : 'start'} direction="ltr">{p.label}</text>}
            </g>
          );
        })}
      </svg>
      <figcaption className="ix-legend">
        {funcs.map((fn, i) => <span key={i} className="ix-chip" dir="ltr" style={{ '--c': fn.color }}>{fn.label}</span>)}
      </figcaption>
    </figure>
  );
}

/* ── the frame: 1 explanation, 2 worked example, and the heading of 3 (the practice under it is his) ── */
export function Learn({ id }) {
  const l = LESSONS[id];
  if (!l) return null;
  return (
    <div className="ix-learn">
      <section className="sc-sec">
        <h3 className="sc-h"><span className="sc-n">1</span>{l.title || 'הסבר'}</h3>
        <div className="sc-explain ix-explain">{l.explain}</div>
      </section>
      <section className="sc-sec">
        <h3 className="sc-h"><span className="sc-n">2</span>דוגמה פתורה</h3>
        <div className="ix-example">
          <p className="ix-ex-q">{l.example.q}</p>
          {l.example.graph}
          <ol className="ix-steps">
            {l.example.steps.map((s, i) => (
              <li key={i}>
                <div className="ix-step-t">{s.t}</div>
                {/* a calculation given as lines (an array): each line stays whole */}
                {s.m && <div className="ix-step-m" dir="ltr">{(Array.isArray(s.m) ? s.m : [s.m]).map((ln, k) => <div className="ix-step-ln" key={k}>{ln}</div>)}</div>}
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="sc-sec ix-practice-sec">
        <h3 className="sc-h"><span className="sc-n">3</span>עכשיו תורכם — תרגול</h3>
      </section>
    </div>
  );
}

/* ── the lessons ──────────────────────────────────────────────────────────── */
const LESSONS = {
  /* 1. ישר–ישר. The general explanation (what an intersection point is) opens the topic.
     Explanation graph: y = x + 1 and y = −x + 3 → x + 1 = −x + 3 → 2x = 2 → x = 1, y = 1 + 1 = 2 → (1, 2).
     Example: y = 2x − 1 and y = −x + 5 → 2x + x = 5 + 1 → 3x = 6 → x = 2;
     y = 2·2 − 1 = 3, check −2 + 5 = 3 → (2, 3). */
  ll: {
    title: 'הסבר: מהי נקודת חיתוך?',
    explain: <>
      <p><b>נקודת חיתוך</b> של שני גרפים היא נקודה שנמצאת <b>על שני הגרפים</b>. בנקודה הזאת לשתי הפונקציות יש אותו <L>x</L> ואותו <L>y</L>.</p>
      <MiniGraph
        funcs={[{ f: (t) => t + 1, color: BLUE, label: 'y = x + 1' }, { f: (t) => -t + 3, color: RED, label: 'y = −x + 3' }]}
        x={[-3, 5]} y={[-2, 6]} guides
        points={[{ x: 1, y: 2, label: '(1, 2)', dx: 0, dy: -17 }]}
        alt="שני ישרים שנחתכים בנקודה (1, 2); קווים מקווקווים יורדים ממנה לציר x בנקודה 1 ולציר y בנקודה 2" />
      <p>שני הישרים נפגשים בנקודה <L>(1, 2)</L>: כאשר <L>x = 1</L>, שתי הפונקציות נותנות <L>y = 2</L>.</p>
      <p>כיוון שבנקודת החיתוך ה-<L>y</L> של שתי הפונקציות <b>שווה</b>, אפשר <b>להשוות</b> בין שני הביטויים. מקבלים משוואה עם נעלם אחד, <L>x</L>. כך מוצאים נקודת חיתוך:</p>
      <ol className="ix-olist">
        <li>משווים בין שני הביטויים: ביטוי = ביטוי.</li>
        <li>פותרים את המשוואה ומוצאים את <L>x</L>.</li>
        <li>מציבים את <L>x</L> באחת הפונקציות ומוצאים את <L>y</L>.</li>
        <li>כותבים את הנקודה <L>(x, y)</L>.</li>
      </ol>
      <p className="ix-note">שני ישרים: אם המשוואה נותנת <b>סתירה</b> (כמו <L>3 = 5</L>), הישרים מקבילים ואין נקודת חיתוך. אם היא נותנת <b>זהות</b> (כמו <L>2 = 2</L>), הישרים זהים ויש אינסוף נקודות חיתוך.</p>
    </>,
    example: {
      q: <>מצאו את נקודת החיתוך של הישרים <L>y = 2x − 1</L> ו-<L>y = −x + 5</L>.</>,
      graph: <MiniGraph
        funcs={[{ f: (t) => 2 * t - 1, color: BLUE, label: 'y = 2x − 1' }, { f: (t) => -t + 5, color: RED, label: 'y = −x + 5' }]}
        x={[-2, 6]} y={[-2, 6]}
        points={[{ x: 2, y: 3, label: '(2, 3)', dx: 10, dy: 4 }]}
        alt="הישרים y = 2x − 1 ו-y = −x + 5 נחתכים בנקודה (2, 3)" />,
      steps: [
        { t: <>בנקודת החיתוך ערכי <L>y</L> שווים, לכן משווים בין שני הביטויים:</>, m: <>2x − 1 = −x + 5</> },
        { t: <>מעבירים את איברי <L>x</L> לאגף שמאל ואת המספרים לאגף ימין:</>, m: [<>2x + x = 5 + 1</>, <>3x = 6</>] },
        { t: <>מחלקים את שני האגפים ב-<L>3</L>:</>, m: <>x = <Fr n="6" d="3" /> = 2</> },
        { t: <>מציבים <L>x = 2</L> באחת הפונקציות, למשל <L>y = 2x − 1</L>:</>, m: <>y = 2·2 − 1 = 4 − 1 = 3</> },
        { t: <>בדיקה בפונקציה השנייה, <L>y = −x + 5</L>:</>, m: <>y = −2 + 5 = 3 ✓</> },
        { t: <>נקודת החיתוך:</>, m: <>(2, 3)</> },
      ],
    },
  },

  /* 2. ישר–פרבולה. Example: y = x² − 2x − 1 and y = x + 3 → x² − 3x − 4 = 0; a = 1, b = −3, c = −4;
     Δ = 9 + 16 = 25; x = (3 ± 5)/2 → 4, −1. Line: y = 7, 2. Parabola check: 16 − 8 − 1 = 7, 1 + 2 − 1 = 2.
     → (4, 7) and (−1, 2). */
  lp: {
    explain: <>
      <p>מוצאים את נקודות החיתוך של ישר ופרבולה <b>באותה דרך</b>: משווים בין שני הביטויים. הפעם מתקבלת <b>משוואה ריבועית</b>, כי בביטוי של הפרבולה יש <L>x²</L>.</p>
      <ol className="ix-olist">
        <li>משווים: הביטוי של הפרבולה = הביטוי של הישר.</li>
        <li>מעבירים הכול לאגף אחד ומסדרים לצורה <L>ax² + bx + c = 0</L>.</li>
        <li>פותרים בנוסחת השורשים ומוצאים את ערכי <L>x</L>:
          <FX>x = <Fr n={<>−b ± <Root>b² − 4ac</Root></>} d="2a" /></FX></li>
        <li>מציבים כל <L>x</L> באחת הפונקציות (בישר החישוב קל יותר) ומוצאים את <L>y</L>.</li>
      </ol>
      <p>מספר הפתרונות הוא מספר נקודות החיתוך. <L>Δ = b² − 4ac</L> אומר כמה יש:</p>
      <ul className="ix-list">
        <li><L>Δ &gt; 0</L>: שתי נקודות חיתוך. הישר חותך את הפרבולה.</li>
        <li><L>Δ = 0</L>: נקודה אחת. הישר <b>משיק</b> לפרבולה, נוגע בה בלי לחתוך.</li>
        <li><L>Δ &lt; 0</L>: אין נקודות חיתוך. הישר והפרבולה לא נפגשים.</li>
      </ul>
    </>,
    example: {
      q: <>מצאו את נקודות החיתוך של הפרבולה <L>y = x² − 2x − 1</L> והישר <L>y = x + 3</L>.</>,
      graph: <MiniGraph
        funcs={[{ f: (t) => t * t - 2 * t - 1, color: BLUE, label: 'y = x² − 2x − 1' }, { f: (t) => t + 3, color: RED, label: 'y = x + 3' }]}
        x={[-3, 6]} y={[-3, 8]}
        points={[{ x: -1, y: 2, label: '(−1, 2)', dx: -9, dy: -4 }, { x: 4, y: 7, label: '(4, 7)', dx: 9, dy: 13 }]}
        alt="הפרבולה y = x² − 2x − 1 והישר y = x + 3 נחתכים בנקודות (−1, 2) ו-(4, 7)" />,
      steps: [
        { t: <>משווים בין שני הביטויים:</>, m: <>x² − 2x − 1 = x + 3</> },
        { t: <>מעבירים הכול לאגף שמאל ומכנסים איברים דומים:</>, m: [<>x² − 2x − x − 1 − 3 = 0</>, <>x² − 3x − 4 = 0</>] },
        { t: <>מזהים את המקדמים:</>, m: <>a = 1 , b = −3 , c = −4</> },
        { t: <>מחשבים את <L>Δ</L>. הוא חיובי, לכן יש שתי נקודות חיתוך:</>, m: [<>Δ = (−3)² − 4·1·(−4)</>, <>= 9 + 16 = 25</>] },
        { t: <>מציבים בנוסחת השורשים:</>, m: [<>x = <Fr n={<>3 ± <Root>25</Root></>} d="2·1" /> = <Fr n="3 ± 5" d="2" /></>, <>x₁ = <Fr n="3 + 5" d="2" /> = 4</>, <>x₂ = <Fr n="3 − 5" d="2" /> = −1</>] },
        { t: <>מציבים את <L>x₁ = 4</L> ואת <L>x₂ = −1</L> בישר <L>y = x + 3</L>:</>, m: [<>y₁ = 4 + 3 = 7</>, <>y₂ = −1 + 3 = 2</>] },
        { t: <>בדיקה בפרבולה:</>, m: [<>4² − 2·4 − 1 = 16 − 8 − 1 = 7 ✓</>, <>(−1)² − 2·(−1) − 1 = 1 + 2 − 1 = 2 ✓</>] },
        { t: <>נקודות החיתוך: <L>(4, 7)</L> ו-<L>(−1, 2)</L>.</> },
      ],
    },
  },
};
