'use client';
/* Explanation → worked example for every chapter of the quadratic-function topic (fixes board #138,
   Sulaiman 2026-12-05: "in the sub-chapters with no explanation add an explanation and an example; update
   the design like the latest chapters: inequalities, solids, proofs"). Each chapter shows
   1 הסבר → 2 דוגמה פתורה → 3 practice (his existing exercises), the layout of solids (board #129).
   The explanations he already wrote are kept word for word; the new examples were checked by hand
   (every number is written next to its check in the comments). Styles: src/styles/topic-fixes.css
   ("parabola lessons"). */
import React from 'react';
import { Root } from '@/components/Root';

/* ── small pieces ─────────────────────────────────────────────────────────── */
const L = ({ children }) => <bdi className="pp-ltr" dir="ltr">{children}</bdi>;
const Fr = ({ n, d }) => <span className="pp-fr" dir="ltr"><span>{n}</span><span>{d}</span></span>;
const V = ({ children }) => <i className="pp-v">{children}</i>;
// "או" inside a left-to-right line: isolated, so the numbers around it keep their places
const Or = () => <bdi dir="rtl" className="pp-or">או</bdi>;
const m = (v) => (v < 0 ? '−' + Math.abs(v) : String(v));

/* ── a small, still graph for the examples (same look as the topic's graph: accent parabola, light grid) ── */
const GREEN = '#16a34a', RED = '#dc2626', VTX = '#f97316', INK = '#1e293b', NUM = '#64748b', GRID = '#e8ebf3';
export function MiniGraph({ a, b, c, x = [-5, 5], y = [-5, 5], points = [], lines = [], bands = [], alt }) {
  const u = Math.min(32, 300 / (x[1] - x[0])), pad = 16;
  const W = (x[1] - x[0]) * u + pad * 2, H = (y[1] - y[0]) * u + pad * 2;
  const X = (v) => pad + (v - x[0]) * u, Y = (v) => pad + (y[1] - v) * u;
  const f = (t) => a * t * t + b * t + c;
  const path = (from, to) => {
    let d = '', on = false;
    for (let i = 0; i <= 300; i++) {
      const t = from + ((to - from) * i) / 300, v = f(t);
      if (v < y[0] - 0.2 || v > y[1] + 0.2) { on = false; continue; }
      d += `${on ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(Math.max(y[0], Math.min(y[1], v))).toFixed(1)}`; on = true;
    }
    return d;
  };
  const xs = [], ys = [];
  for (let v = x[0]; v <= x[1]; v++) xs.push(v);
  for (let v = y[0]; v <= y[1]; v++) ys.push(v);
  const yAxis = x[0] <= 0 && x[1] >= 0, xAxis = y[0] <= 0 && y[1] >= 0;
  return (
    <figure className="pp-mg">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={alt}>
        {bands.map((bd, i) => <rect key={'b' + i} x={X(bd.from)} y={Y(y[1])} width={X(bd.to) - X(bd.from)} height={Y(y[0]) - Y(y[1])} fill={bd.color === 'green' ? GREEN : RED} fillOpacity=".09" />)}
        {xs.map((v) => <line key={'gx' + v} x1={X(v)} x2={X(v)} y1={Y(y[0])} y2={Y(y[1])} stroke={GRID} />)}
        {ys.map((v) => <line key={'gy' + v} x1={X(x[0])} x2={X(x[1])} y1={Y(v)} y2={Y(v)} stroke={GRID} />)}
        {xAxis && <line x1={X(x[0])} x2={X(x[1])} y1={Y(0)} y2={Y(0)} stroke={INK} strokeWidth="1.4" />}
        {yAxis && <line x1={X(0)} x2={X(0)} y1={Y(y[0])} y2={Y(y[1])} stroke={INK} strokeWidth="1.4" />}
        {xAxis && xs.filter((v) => v !== 0).map((v) => <text key={'nx' + v} x={X(v)} y={Y(0) + 12} textAnchor="middle" fontSize="9.5" fill={NUM}>{m(v)}</text>)}
        {yAxis && ys.filter((v) => v !== 0).map((v) => <text key={'ny' + v} x={X(0) - 4} y={Y(v) + 3.5} textAnchor="end" fontSize="9.5" fill={NUM}>{m(v)}</text>)}
        {yAxis && <text x={X(0) + 6} y={Y(y[1]) + 9} fontSize="11" fontStyle="italic" fill={INK}>y</text>}
        {xAxis && <text x={X(x[1]) - 3} y={Y(0) - 6} textAnchor="end" fontSize="11" fontStyle="italic" fill={INK}>x</text>}
        {lines.map((ln, i) => <line key={'l' + i} x1={X(ln.from[0])} y1={Y(ln.from[1])} x2={X(ln.to[0])} y2={Y(ln.to[1])} stroke={ln.color || '#16a34a'} strokeWidth="1.8" strokeDasharray="5 4" />)}
        <path d={path(x[0], x[1])} fill="none" stroke="var(--a-600, #4f46e5)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        {bands.map((bd, i) => <path key={'s' + i} d={path(bd.from, bd.to)} fill="none" stroke={bd.color === 'green' ? GREEN : RED} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />)}
        {lines.filter((ln) => ln.label).map((ln, i) => <text key={'lt' + i} x={X(ln.to[0]) + 5} y={Y(y[1]) + 11} fontSize="11" fontWeight="700" fill={ln.color || '#16a34a'} stroke="#fff" strokeWidth="3" paintOrder="stroke" direction="ltr">{ln.label}</text>)}
        {points.map((p, i) => {
          const dx = p.dx != null ? p.dx : 7, dy = p.dy != null ? p.dy : -7;
          return (
            <g key={'p' + i}>
              <circle cx={X(p.x)} cy={Y(p.y)} r="4.6" fill={p.color || VTX} stroke="#fff" strokeWidth="1.6" />
              {p.label && <text x={X(p.x) + dx} y={Y(p.y) + dy} fontSize="11.5" fontWeight="700" fill={INK} stroke="#fff" strokeWidth="3.2" paintOrder="stroke" textAnchor={dx < 0 ? 'end' : dx === 0 ? 'middle' : 'start'} direction="ltr">{p.label}</text>}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

/* ── the frame: 1 explanation, 2 worked example, and the heading of 3 (the practice under it is his) ── */
export function Learn({ id, explain }) {
  const l = LESSONS[id];
  if (!l) return null;
  return (
    <div className="pp-learn">
      <section className="sc-sec">
        <h3 className="sc-h"><span className="sc-n">1</span>הסבר</h3>
        <div className="sc-explain pp-explain">{explain || l.explain}</div>
      </section>
      <section className="sc-sec">
        <h3 className="sc-h"><span className="sc-n">2</span>דוגמה פתורה</h3>
        <div className="pp-example">
          <p className="pp-ex-q">{l.example.q}</p>
          {l.example.graph}
          <ol className="pp-steps">
            {l.example.steps.map((s, i) => (
              <li key={i}>
                <div className="pp-step-t">{s.t}</div>
                {/* a long calculation is given as lines (an array): each line stays whole */}
                {s.m && <div className="pp-step-m" dir="ltr">{(Array.isArray(s.m) ? s.m : [s.m]).map((ln, k) => <div className="pp-step-ln" key={k}>{ln}</div>)}</div>}
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="sc-sec pp-practice-sec">
        <h3 className="sc-h"><span className="sc-n">3</span>{l.practice || 'עכשיו תורכם — תרגול'}</h3>
      </section>
    </div>
  );
}

/* ── the lessons, chapter by chapter ──────────────────────────────────────── */
const FX = ({ children }) => <div className="pp-fx" dir="ltr">{children}</div>;   // a centred formula

export const LESSONS = {
  /* 1. השפעת מקדמים — his explanation (QuadIntro) is the explanation; the example reads a, b, c off one function */
  coef: {
    explain: null,           // Topic.jsx passes his <QuadIntro /> as the explanation
    example: {
      q: <>מה אפשר לדעת על הפרבולה <L>y = −2x² + 4x + 1</L> עוד לפני שמשרטטים אותה?</>,
      // y(0) = 1; x_v = −4 / (2·(−2)) = 1; y(1) = −2 + 4 + 1 = 3
      graph: <MiniGraph a={-2} b={4} c={1} x={[-3, 4]} y={[-4, 4]} points={[{ x: 0, y: 1, label: '(0, 1)', dx: -7, dy: -6 }, { x: 1, y: 3, label: '(1, 3)', dy: -8 }]} alt="פרבולה הפוכה עם קודקוד בנקודה (1, 3) שחותכת את ציר y ב-(0, 1)" />,
      steps: [
        { t: <>מזהים את המקדמים:</>, m: <>a = −2 , b = 4 , c = 1</> },
        { t: <><L>a</L> שלילי, לכן הפרבולה פתוחה כלפי מטה (∩).</> },
        { t: <><L>|a| = 2</L>, גדול מ-<L>1</L>, לכן הפרבולה צרה יותר מ-<L>y = x²</L>.</> },
        { t: <><L>c = 1</L>, לכן הפרבולה חותכת את ציר <L>y</L> בנקודה <L>(0, 1)</L>.</> },
        { t: <><L>b ≠ 0</L>, לכן הקודקוד לא על ציר <L>y</L>:</>, m: [<>x = <Fr n="−4" d="2·(−2)" /> = 1</>, <>y = −2 + 4 + 1 = 3</>] },
      ],
    },
    practice: 'עכשיו תורכם — גלו בעצמכם',
  },

  /* 3. ציר סימטריה — y = x² − 6x + 5: x = 6/2 = 3; roots 1 and 5 (1 − 6 + 5 = 0, 25 − 30 + 5 = 0), vertex (3, −4) */
  axis: {
    explain: <>
      <p>ציר הסימטריה הוא הישר האנכי העובר דרך הקודקוד. הוא מחלק את הפרבולה לשני חצאים שווים.</p>
      <FX>x = <Fr n="−b" d="2a" /></FX>
      <p>כל שתי נקודות של הפרבולה שנמצאות <b>באותו גובה</b> נמצאות באותו מרחק מהציר, אחת מכל צד שלו.</p>
    </>,
    example: {
      q: <>מהו ציר הסימטריה של הפרבולה <L>y = x² − 6x + 5</L>?</>,
      graph: <MiniGraph a={1} b={-6} c={5} x={[-1, 7]} y={[-5, 5]} lines={[{ from: [3, -5], to: [3, 5], label: 'x = 3' }]} points={[{ x: 1, y: 0, label: '(1, 0)', dx: -7, dy: -7 }, { x: 5, y: 0, label: '(5, 0)', dy: -7 }, { x: 3, y: -4, label: '(3, −4)', dx: 8, dy: 4 }]} alt="פרבולה עם ציר סימטריה x = 3" />,
      steps: [
        { t: <>מזהים: <L>a = 1</L>, <L>b = −6</L>.</> },
        { t: <>מציבים בנוסחה:</>, m: <>x = <Fr n="−(−6)" d="2·1" /> = <Fr n="6" d="2" /> = 3</> },
        { t: <>ציר הסימטריה הוא הישר <L>x = 3</L>.</> },
        { t: <>בדיקה: הנקודות <L>(1, 0)</L> ו-<L>(5, 0)</L> על הפרבולה, ושתיהן במרחק <L>2</L> מהישר <L>x = 3</L>.</> },
      ],
    },
  },

  /* 4. קודקוד מגרף — y = −x² − 2x + 3: vertex x = −1, y = −1 + 2 + 3 = 4; roots −3 and 1 */
  vertexGraph: {
    explain: <>
      <p><b>הקודקוד</b> הוא הנקודה שבה הפרבולה ״מסתובבת״: הנקודה הכי נמוכה כשהפרבולה פתוחה למעלה, או הכי גבוהה כשהיא פתוחה למטה. ציר הסימטריה עובר דרכו.</p>
      <p>כדי לקרוא אותו מהגרף: יורדים ממנו לציר <L>x</L> (זה ה-<L>x</L> שלו) ופונים לציר <L>y</L> (זה ה-<L>y</L> שלו).</p>
    </>,
    example: {
      q: <>מהו הקודקוד של הפרבולה שבגרף?</>,
      graph: <MiniGraph a={-1} b={-2} c={3} x={[-5, 3]} y={[-3, 5]} lines={[{ from: [-1, 4], to: [-1, 0], color: VTX }, { from: [-1, 4], to: [0, 4], color: VTX }]} points={[{ x: -1, y: 4 }]} alt="פרבולה הפוכה שהקודקוד שלה בנקודה (−1, 4)" />,
      steps: [
        { t: <>הפרבולה פתוחה כלפי מטה, לכן הקודקוד הוא הנקודה <b>הגבוהה</b> ביותר שלה.</> },
        { t: <>יורדים מהקודקוד ישר לציר <L>x</L>: מגיעים ל-<L>x = −1</L>.</> },
        { t: <>פונים מהקודקוד ישר לציר <L>y</L>: מגיעים ל-<L>y = 4</L>.</> },
        { t: <>הקודקוד:</>, m: <>(−1, 4)</> },
      ],
    },
  },

  /* 5. קודקוד ממשוואה — his own example, unchanged: y = x² − 4x + 1 → (2, −3) */
  vertexEq: {
    explain: <>
      <p><b>איך מוצאים את הקודקוד בלי גרף?</b></p>
      <p>1. ה-<L>x</L> של הקודקוד: <L>x = <Fr n="−b" d="2a" /></L></p>
      <p>2. ה-<L>y</L> של הקודקוד: מציבים את ה-<L>x</L> הזה במשוואה.</p>
    </>,
    example: {
      q: <>מהו הקודקוד של <L>y = x² − 4x + 1</L>? (כאן <L>a = 1 , b = −4</L>)</>,
      graph: <MiniGraph a={1} b={-4} c={1} x={[-2, 6]} y={[-4, 4]} points={[{ x: 2, y: -3, label: '(2, −3)', dx: 8, dy: 4 }]} alt="פרבולה עם קודקוד בנקודה (2, −3)" />,
      steps: [
        { t: <>ה-<L>x</L> של הקודקוד:</>, m: <>x = <Fr n="−(−4)" d="2·1" /> = <Fr n="4" d="2" /> = 2</> },
        { t: <>מציבים <L>x = 2</L> במשוואה:</>, m: <>y = 2² − 4·2 + 1 = 4 − 8 + 1 = −3</> },
        { t: <>הקודקוד:</>, m: <>(2, −3)</> },
      ],
    },
  },

  /* 6. שרטוט חופשי — vertex (1, −2), point (3, 2): mirror (−1, 2); y = (x − 1)² − 2 = x² − 2x − 1 */
  sketch: {
    explain: <>
      <p>פרבולה סימטרית סביב הקודקוד. לכן מספיק לדעת את <b>הקודקוד</b> ועוד <b>נקודה אחת</b>:</p>
      <ul className="pp-list">
        <li>השיקוף של הנקודה מעבר לציר הסימטריה הוא נקודה שלישית על הפרבולה: באותו גובה, באותו מרחק מהציר, בצד השני.</li>
        <li>אם הנקודה מעל הקודקוד, הפרבולה פתוחה כלפי מעלה (∪). אם היא מתחתיו, כלפי מטה (∩).</li>
        <li>משרטטים קו חלק ומעוגל דרך שלוש הנקודות, בלי פינה בקודקוד.</li>
      </ul>
    </>,
    example: {
      q: <>הקודקוד של פרבולה הוא <L>(1, −2)</L>, והנקודה <L>(3, 2)</L> נמצאת עליה. איך משרטטים אותה?</>,
      graph: <MiniGraph a={1} b={-2} c={-1} x={[-3, 5]} y={[-3, 5]} lines={[{ from: [1, -3], to: [1, 5], color: '#94a3b8' }, { from: [-1, 2], to: [3, 2], color: VTX }]} points={[{ x: 1, y: -2, label: '(1, −2)', dx: 8, dy: 4 }, { x: 3, y: 2, color: '#e91e63', label: '(3, 2)', dy: 14 }, { x: -1, y: 2, color: '#e91e63', label: '(−1, 2)', dx: -7, dy: 14 }]} alt="פרבולה דרך הקודקוד (1, −2) והנקודות (3, 2) ו-(−1, 2)" />,
      steps: [
        { t: <>ציר הסימטריה עובר דרך הקודקוד: <L>x = 1</L>.</> },
        { t: <>הנקודה <L>(3, 2)</L> נמצאת <L>2</L> יחידות מימין לציר. השיקוף שלה: <L>2</L> יחידות משמאל לציר, באותו גובה:</>, m: <>1 − 2 = −1 → (−1, 2)</> },
        { t: <>הנקודה <L>(3, 2)</L> מעל הקודקוד, לכן הפרבולה פתוחה כלפי מעלה (∪).</> },
        { t: <>מעבירים קו חלק דרך <L>(−1, 2)</L>, <L>(1, −2)</L> ו-<L>(3, 2)</L>.</> },
      ],
    },
  },

  /* 7. חיתוך ציר y — y = x² − 4x + 3: y(0) = 3; vertex x = 4/2 = 2, y = 4 − 8 + 3 = −1; mirror of (0, 3) over x = 2 is (4, 3) */
  yInt: {
    explain: <>
      <p>נקודת החיתוך עם ציר <L>y</L> מתקבלת כאשר <L>x = 0</L>, כלומר <L>y = c</L>.</p>
      <FX>(0, c)</FX>
      <p>עם הקודקוד ונקודת החיתוך אפשר כבר לשרטט: השיקוף של נקודת החיתוך מעבר לציר הסימטריה נותן נקודה שלישית.</p>
    </>,
    example: {
      q: <>מהי נקודת החיתוך של <L>y = x² − 4x + 3</L> עם ציר <L>y</L>?</>,
      graph: <MiniGraph a={1} b={-4} c={3} x={[-1, 5]} y={[-2, 5]} lines={[{ from: [2, -2], to: [2, 5], color: '#94a3b8' }]} points={[{ x: 0, y: 3, color: '#9c27b0', label: '(0, 3)', dx: 7, dy: 4 }, { x: 2, y: -1, label: '(2, −1)', dx: 8, dy: 4 }, { x: 4, y: 3, color: '#9c27b0', label: '(4, 3)', dx: -7, dy: 4 }]} alt="פרבולה שחותכת את ציר y בנקודה (0, 3)" />,
      steps: [
        { t: <>מציבים <L>x = 0</L>:</>, m: <>y = 0² − 4·0 + 3 = 3</> },
        { t: <>נקודת החיתוך עם ציר <L>y</L> היא <L>(0, 3)</L>: בדיוק <L>c</L>, המספר החופשי.</> },
        { t: <>לשרטוט: הקודקוד הוא <L>(2, −1)</L>, והשיקוף של <L>(0, 3)</L> מעבר לישר <L>x = 2</L> הוא <L>(4, 3)</L>.</> },
      ],
    },
  },

  /* 8. שורשים — y = x² − 2x − 3: Δ = 4 + 12 = 16, √16 = 4, x = (2 ± 4)/2 → 3, −1 */
  roots: {
    explain: <>
      <p>נמצא את נקודות החיתוך עם ציר <L>x</L> על ידי פתרון <L><b>ax² + bx + c = 0</b></L> בעזרת נוסחת השורשים:</p>
      <FX>x = <Fr n={<>−b ± <Root>b² − 4ac</Root></>} d="2a" /></FX>
      <p>המספר שמתחת לשורש, <L>Δ = b² − 4ac</L>, אומר כמה נקודות חיתוך יש:</p>
      <ul className="pp-list">
        <li><L>Δ &gt; 0</L>: שתי נקודות חיתוך.</li>
        <li><L>Δ = 0</L>: נקודה אחת (הקודקוד על ציר <L>x</L>).</li>
        <li><L>Δ &lt; 0</L>: אין נקודות חיתוך.</li>
      </ul>
    </>,
    example: {
      q: <>מהן נקודות החיתוך של <L>y = x² − 2x − 3</L> עם ציר <L>x</L>?</>,
      graph: <MiniGraph a={1} b={-2} c={-3} x={[-3, 5]} y={[-5, 4]} points={[{ x: -1, y: 0, color: '#e11d63', label: '(−1, 0)', dx: -7, dy: -7 }, { x: 3, y: 0, color: '#e11d63', label: '(3, 0)', dy: -7 }]} alt="פרבולה שחותכת את ציר x בנקודות (−1, 0) ו-(3, 0)" />,
      steps: [
        { t: <>מזהים את המקדמים:</>, m: <>a = 1 , b = −2 , c = −3</> },
        { t: <>מחשבים את <L>Δ</L>:</>, m: [<>Δ = (−2)² − 4·1·(−3)</>, <>= 4 + 12 = 16</>] },
        { t: <>מציבים בנוסחה:</>, m: <>x = <Fr n={<>2 ± <Root>16</Root></>} d="2·1" /> = <Fr n="2 ± 4" d="2" /></> },
        { t: <>שני הפתרונות:</>, m: [<>x₁ = <Fr n="2 + 4" d="2" /> = 3</>, <>x₂ = <Fr n="2 − 4" d="2" /> = −1</>] },
        { t: <>נקודות החיתוך עם ציר <L>x</L>: <L>(3, 0)</L> ו-<L>(−1, 0)</L>.</> },
      ],
    },
  },

  /* 9. עלייה/ירידה — y = −x² + 4x: vertex x = −4/(2·(−1)) = 2, y = −4 + 8 = 4; ∩ → rises x < 2, falls 2 < x */
  mono: {
    explain: <>
      <p>קוראים את הגרף <b>משמאל לימין</b>, כמו שקוראים מספרים על ציר <L>x</L>. הפונקציה <b>עולה</b> כשהגרף עולה, ו<b>יורדת</b> כשהגרף יורד.</p>
      <p>בפרבולה הכיוון מתחלף בקודקוד, ולכן הגבול בין עלייה לירידה הוא ה-<L>x</L> של הקודקוד:</p>
      <ul className="pp-list">
        <li>פתוחה למעלה (∪, <L>a &gt; 0</L>): יורדת משמאל לקודקוד, עולה מימינו.</li>
        <li>פתוחה למטה (∩, <L>a &lt; 0</L>): עולה משמאל לקודקוד, יורדת מימינו.</li>
      </ul>
      <p>כותבים את התחום עם הסימן <L>&lt;</L>: הצד הקטן משמאל לו.</p>
    </>,
    example: {
      q: <>מהם תחומי העלייה והירידה של <L>y = −x² + 4x</L>?</>,
      graph: <MiniGraph a={-1} b={4} c={0} x={[-1, 5]} y={[-2, 5]} bands={[{ from: -1, to: 2, color: 'green' }, { from: 2, to: 5, color: 'red' }]} lines={[{ from: [2, -2], to: [2, 5], color: '#94a3b8' }]} points={[{ x: 2, y: 4, label: '(2, 4)', dy: -9, dx: 0 }]} alt="פרבולה הפוכה: עולה משמאל ל-x = 2 ויורדת מימינו" />,
      steps: [
        { t: <>ה-<L>x</L> של הקודקוד:</>, m: <>x = <Fr n="−4" d="2·(−1)" /> = 2</> },
        { t: <><L>a = −1</L> שלילי, לכן הפרבולה פתוחה כלפי מטה (∩).</> },
        { t: <>משמאל לקודקוד הגרף עולה (ירוק). הפונקציה <b>עולה</b> כאשר:</>, m: <>x &lt; 2</> },
        { t: <>מימין לקודקוד הגרף יורד (אדום). הפונקציה <b>יורדת</b> כאשר:</>, m: <>2 &lt; x</> },
      ],
    },
  },

  /* 10. חיוביות/שליליות — y = x² − 2x − 3: roots −1, 3; ∪ → negative between, positive outside */
  sign: {
    explain: <>
      <p>הפונקציה <b>חיובית</b> כשהגרף <b>מעל</b> ציר <L>x</L> <L>(y &gt; 0)</L>, ו<b>שלילית</b> כשהגרף <b>מתחת</b> לציר <L>x</L> <L>(y &lt; 0)</L>.</p>
      <p>הגרף עובר מצד לצד של הציר רק בנקודות החיתוך עם ציר <L>x</L>, ולכן הן הגבולות של התחומים.</p>
      <ul className="pp-list">
        <li>פתוחה למעלה (∪) עם שתי נקודות חיתוך: שלילית <b>בין</b> נקודות החיתוך, חיובית מחוץ להן.</li>
        <li>פתוחה למטה (∩): להפך, חיובית בין נקודות החיתוך ושלילית מחוץ להן.</li>
      </ul>
    </>,
    example: {
      q: <>מתי הפונקציה <L>y = x² − 2x − 3</L> חיובית ומתי שלילית?</>,
      graph: <MiniGraph a={1} b={-2} c={-3} x={[-3, 5]} y={[-5, 4]} bands={[{ from: -3, to: -1, color: 'green' }, { from: -1, to: 3, color: 'red' }, { from: 3, to: 5, color: 'green' }]} points={[{ x: -1, y: 0, color: '#e11d63', label: '−1', dx: -6, dy: 14 }, { x: 3, y: 0, color: '#e11d63', label: '3', dx: 6, dy: 14 }]} alt="פרבולה שמתחת לציר x בין −1 ל-3 ומעליו מחוץ לתחום הזה" />,
      steps: [
        { t: <>נקודות החיתוך עם ציר <L>x</L> (מהפרק הקודם): <L>x = −1</L> ו-<L>x = 3</L>.</> },
        { t: <><L>a = 1</L> חיובי: הפרבולה פתוחה למעלה, ולכן בין נקודות החיתוך היא מתחת לציר.</> },
        { t: <>הפונקציה <b>שלילית</b> (אדום) כאשר:</>, m: <>−1 &lt; x &lt; 3</> },
        { t: <>הפונקציה <b>חיובית</b> (ירוק) כאשר:</>, m: <>x &lt; −1 <Or /> 3 &lt; x</> },
      ],
    },
  },

  /* 11. חקירה מלאה — y = −x² + 2x + 3: y(0) = 3; Δ = 4 + 12 = 16, x = (−2 ± 4)/(−2) → −1, 3;
     vertex x = −2/(−2) = 1, y = −1 + 2 + 3 = 4; ∩ → positive −1 < x < 3, rises x < 1 */
  full: {
    explain: <>
      <p>בחקירה מלאה עוברים על כל מה שלמדנו, לפי הסדר, על פונקציה אחת. כל שלב נשען על השלבים שלפניו:</p>
      <ol className="pp-olist">
        <li><b>חיתוך עם ציר <L>y</L>:</b> מציבים <L>x = 0</L>.</li>
        <li><b>חיתוך עם ציר <L>x</L>:</b> פותרים <L>ax² + bx + c = 0</L> בנוסחת השורשים.</li>
        <li><b>קודקוד:</b> <L>x = <Fr n="−b" d="2a" /></L>, ואז מציבים כדי למצוא את <L>y</L>.</li>
        <li><b>שרטוט:</b> דרך כל הנקודות שמצאנו.</li>
        <li><b>חיוביות ושליליות:</b> לפי נקודות החיתוך עם ציר <L>x</L>.</li>
        <li><b>עלייה וירידה:</b> לפי ה-<L>x</L> של הקודקוד.</li>
      </ol>
    </>,
    example: {
      q: <>חקירה מלאה של <L>y = −x² + 2x + 3</L></>,
      graph: <MiniGraph a={-1} b={2} c={3} x={[-3, 5]} y={[-4, 5]} lines={[{ from: [1, -4], to: [1, 5], color: '#94a3b8' }]} points={[{ x: 0, y: 3, color: '#9c27b0', label: '(0, 3)', dx: -7, dy: -6 }, { x: -1, y: 0, color: '#e11d63', label: '(−1, 0)', dx: -7, dy: 14 }, { x: 3, y: 0, color: '#e11d63', label: '(3, 0)', dx: 7, dy: 14 }, { x: 1, y: 4, label: '(1, 4)', dx: 8, dy: -6 }]} alt="פרבולה הפוכה עם קודקוד (1, 4), חותכת את ציר x ב-(−1, 0) וב-(3, 0) ואת ציר y ב-(0, 3)" />,
      steps: [
        { t: <>חיתוך עם ציר <L>y</L>:</>, m: <>x = 0 → y = 3 → (0, 3)</> },
        { t: <>חיתוך עם ציר <L>x</L>: <L>Δ = 2² − 4·(−1)·3 = 16</L></>, m: [<>x = <Fr n={<>−2 ± <Root>16</Root></>} d="2·(−1)" /> = <Fr n="−2 ± 4" d="−2" /></>, <>x₁ = −1 , x₂ = 3</>] },
        { t: <>קודקוד:</>, m: [<>x = <Fr n="−2" d="2·(−1)" /> = 1</>, <>y = −1 + 2 + 3 = 4</>, <>(1, 4)</>] },
        { t: <>שרטוט: פרבולה פתוחה כלפי מטה (∩) דרך כל הנקודות האלה.</> },
        { t: <>פתוחה למטה, לכן <b>חיובית</b> בין נקודות החיתוך:</>, m: <>−1 &lt; x &lt; 3</> },
        { t: <>ו<b>שלילית</b> מחוץ להן:</>, m: <>x &lt; −1 <Or /> 3 &lt; x</> },
        { t: <><b>עולה</b> משמאל לקודקוד:</>, m: <>x &lt; 1</> },
        { t: <>ו<b>יורדת</b> מימינו:</>, m: <>1 &lt; x</> },
      ],
    },
  },
};
