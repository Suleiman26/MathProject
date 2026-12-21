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
import { MorePanel, MORE_LABEL } from '@/components/geo/GeoHost';
import { FULL_MORE } from './more';

/* ── small pieces ─────────────────────────────────────────────────────────── */
const L = ({ children }) => <bdi className="pp-ltr" dir="ltr">{children}</bdi>;
const Fr = ({ n, d }) => <span className="pp-fr" dir="ltr"><span>{n}</span><span>{d}</span></span>;
const V = ({ children }) => <i className="pp-v">{children}</i>;
// "או" inside a left-to-right line: isolated, so the numbers around it keep their places
const Or = () => <bdi dir="rtl" className="pp-or">או</bdi>;
const m = (v) => (v < 0 ? '−' + Math.abs(v) : String(v));

/* ── a small, still graph for the examples (same look as the topic's graph: accent parabola, light grid) ── */
const GREEN = '#16a34a', RED = '#dc2626', VTX = '#f97316', INK = '#1e293b', NUM = '#64748b', GRID = '#e8ebf3';
const YINT = '#9c27b0';
/* The two characters of chapter 9 (board #145): photoreal-styled 3D renders (gpt-image-2, cut out, ~20 KB webp).
   c1/c2 = the two places that touch the slope (back foot and front foot; seat and heels), as fractions of the
   picture: c1 is put on the curve at x = at, and the picture turns so that c2 lands on the curve too, but never
   more than max degrees (a climber that turns too far would lean backwards). Sources: design/board/145/. */
const FIG = {
  climber: { src: '/topics/parabola/climber.webp', w: 292, h: 360, c1: [0.18, 0.99], c2: [0.64, 0.79], max: 26, alt: 'מטפס מזיע עם מקל הליכה' },
  slider: { src: '/topics/parabola/slider.webp', w: 333, h: 300, c1: [0.41, 0.80], c2: [0.91, 0.99], max: 60, alt: 'גולש במורד' },
};
/* points = [{ x, y, label, color, ring }] (ring: a soft halo that marks THE point of the lesson);
   pairs = [{ y, x1, x2, color }]: two matching points with a dotted line and the two equal distances to the mirror;
   mirror = x of the symmetry axis drawn as a mirror; yAxis = colour that highlights the y-axis;
   figures = [{ k: 'climber' | 'slider', at: x on the curve, size: height in units }]; tags = [{ x, y, t, color }] */
export function MiniGraph({ a, b, c, x = [-5, 5], y = [-5, 5], points = [], lines = [], bands = [], pairs = [], mirror, yAxis: yHi, figures = [], tags = [], alt }) {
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
  const gid = 'ppm' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const fmt = (v) => String(+v.toFixed(2)).replace('-', '−');
  return (
    <figure className="pp-mg">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={alt}>
        {mirror != null && (
          <defs>
            <linearGradient id={gid} x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#c7d2fe" stopOpacity="0" />
              <stop offset=".38" stopColor="#c7d2fe" stopOpacity=".55" />
              <stop offset=".5" stopColor="#ffffff" stopOpacity=".95" />
              <stop offset=".62" stopColor="#a5b4fc" stopOpacity=".5" />
              <stop offset="1" stopColor="#a5b4fc" stopOpacity="0" />
            </linearGradient>
          </defs>
        )}
        {bands.map((bd, i) => <rect key={'b' + i} x={X(bd.from)} y={Y(y[1])} width={X(bd.to) - X(bd.from)} height={Y(y[0]) - Y(y[1])} fill={bd.color === 'green' ? GREEN : RED} fillOpacity=".09" />)}
        {xs.map((v) => <line key={'gx' + v} x1={X(v)} x2={X(v)} y1={Y(y[0])} y2={Y(y[1])} stroke={GRID} />)}
        {ys.map((v) => <line key={'gy' + v} x1={X(x[0])} x2={X(x[1])} y1={Y(v)} y2={Y(v)} stroke={GRID} />)}
        {xAxis && <line x1={X(x[0])} x2={X(x[1])} y1={Y(0)} y2={Y(0)} stroke={INK} strokeWidth="1.4" />}
        {yAxis && <line x1={X(0)} x2={X(0)} y1={Y(y[0])} y2={Y(y[1])} stroke={INK} strokeWidth="1.4" />}
        {yAxis && yHi && <line x1={X(0)} x2={X(0)} y1={Y(y[0])} y2={Y(y[1])} stroke={yHi} strokeWidth="3.2" strokeOpacity=".55" strokeLinecap="round" />}
        {mirror != null && <>
          <rect x={X(mirror) - 9} y={Y(y[1])} width="18" height={Y(y[0]) - Y(y[1])} fill={`url(#${gid})`} />
          <line x1={X(mirror)} x2={X(mirror)} y1={Y(y[0])} y2={Y(y[1])} stroke="#6366f1" strokeWidth="1.6" strokeDasharray="5 4" />
        </>}
        {xAxis && xs.filter((v) => v !== 0).map((v) => <text key={'nx' + v} x={X(v)} y={Y(0) + 12} textAnchor="middle" fontSize="9.5" fill={NUM}>{m(v)}</text>)}
        {yAxis && ys.filter((v) => v !== 0).map((v) => <text key={'ny' + v} x={X(0) - 4} y={Y(v) + 3.5} textAnchor="end" fontSize="9.5" fill={NUM}>{m(v)}</text>)}
        {yAxis && <text x={X(0) + 6} y={Y(y[1]) + 9} fontSize="11" fontStyle="italic" fill={INK}>y</text>}
        {xAxis && <text x={X(x[1]) - 3} y={Y(0) - 6} textAnchor="end" fontSize="11" fontStyle="italic" fill={INK}>x</text>}
        {lines.map((ln, i) => <line key={'l' + i} x1={X(ln.from[0])} y1={Y(ln.from[1])} x2={X(ln.to[0])} y2={Y(ln.to[1])} stroke={ln.color || '#16a34a'} strokeWidth="1.8" strokeDasharray="5 4" />)}
        <path d={path(x[0], x[1])} fill="none" stroke="var(--a-600, #4f46e5)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        {bands.map((bd, i) => <path key={'s' + i} d={path(bd.from, bd.to)} fill="none" stroke={bd.color === 'green' ? GREEN : RED} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />)}
        {lines.filter((ln) => ln.label).map((ln, i) => <text key={'lt' + i} x={X(ln.to[0]) + 5} y={Y(y[1]) + 11} fontSize="11" fontWeight="700" fill={ln.color || '#16a34a'} stroke="#fff" strokeWidth="3" paintOrder="stroke" direction="ltr">{ln.label}</text>)}
        {pairs.map((pr, i) => {
          const ym = Y(pr.y) - 7, col = pr.color || VTX;
          return (
            <g key={'pr' + i}>
              <line x1={X(pr.x1)} x2={X(pr.x2)} y1={Y(pr.y)} y2={Y(pr.y)} stroke={col} strokeWidth="1.7" strokeDasharray="2 4" strokeLinecap="round" />
              {mirror != null && [pr.x1, pr.x2].map((xx, k) => (
                <text key={k} x={(X(xx) + X(mirror)) / 2} y={ym} textAnchor="middle" fontSize="10.5" fontWeight="800" fill={col} stroke="#fff" strokeWidth="3" paintOrder="stroke" direction="ltr">{fmt(Math.abs(xx - mirror))}</text>
              ))}
              {[pr.x1, pr.x2].map((xx, k) => <circle key={'c' + k} cx={X(xx)} cy={Y(pr.y)} r="4.4" fill={col} stroke="#fff" strokeWidth="1.6" />)}
            </g>
          );
        })}
        {figures.map((fg, i) => {
          const F = FIG[fg.k], hh = (fg.size || 2) * u, ww = (hh * F.w) / F.h;
          const ax = X(fg.at), ay = Y(f(fg.at));
          const dx = (F.c2[0] - F.c1[0]) * ww, dy = (F.c2[1] - F.c1[1]) * hh, d = Math.hypot(dx, dy);
          let t = fg.at;
          while (t < x[1] + 3 && Math.hypot(X(t) - ax, Y(f(t)) - ay) < d) t += 0.005;   // where c2 meets the curve
          const deg = (r) => (r * 180) / Math.PI;
          const rot = Math.max(-F.max, Math.min(F.max, deg(Math.atan2(Y(f(t)) - ay, X(t) - ax)) - deg(Math.atan2(dy, dx))));
          return <image key={'f' + i} className="pp-fig" href={F.src} x={ax - F.c1[0] * ww} y={ay - F.c1[1] * hh} width={ww} height={hh} transform={`rotate(${rot.toFixed(1)} ${ax.toFixed(1)} ${ay.toFixed(1)})`} preserveAspectRatio="xMidYMid meet"><title>{F.alt}</title></image>;
        })}
        {tags.map((tg, i) => <text key={'t' + i} x={X(tg.x)} y={Y(tg.y)} textAnchor="middle" fontSize="11.5" fontWeight="800" fill={tg.color || INK} stroke="#fff" strokeWidth="3.4" paintOrder="stroke" direction="rtl">{tg.t}</text>)}
        {points.map((p, i) => {
          const dx = p.dx != null ? p.dx : 7, dy = p.dy != null ? p.dy : -7;
          return (
            <g key={'p' + i}>
              {p.ring && <circle className="pp-ring" cx={X(p.x)} cy={Y(p.y)} r="12" fill={p.color || VTX} fillOpacity=".14" stroke={p.color || VTX} strokeOpacity=".5" strokeWidth="1.5" />}
              <circle cx={X(p.x)} cy={Y(p.y)} r={p.ring ? 5.6 : 4.6} fill={p.color || VTX} stroke="#fff" strokeWidth="1.6" />
              {p.label && <text x={X(p.x) + dx} y={Y(p.y) + dy} fontSize={p.ring ? 13 : 11.5} fontWeight={p.ring ? 800 : 700} fill={p.ring ? (p.color || INK) : INK} stroke="#fff" strokeWidth="3.2" paintOrder="stroke" textAnchor={dx < 0 ? 'end' : dx === 0 ? 'middle' : 'start'} direction="ltr">{p.label}</text>}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

/* ── the frame: 1 explanation, 2 worked example, and the heading of 3 (the practice under it is his) ── */
function Teach({ l, explain }) {
  return <>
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
  </>;
}

/* A chapter split into two sub-chapters "הסבר" / "תרגול" (board #146, chapter 11: "split the full investigation into
   explanation and practice; at the end of the explanation a pointer to the practice; the practice is what exists now").
   Tabs look like the other sub-chapter tabs (.sub-tabs.sc-tabs); &sub=הסבר / &sub=תרגול open each (TopicView clicks
   the .sub-tab with that text). His practice is the rest of the card, right after this block: while the explanation
   is open it is only hidden (CSS ".pp-split[data-tab=explain] ~ *"), so a half-done investigation keeps its answers.
   A third tab "תרגול נוסף" (qtypes pp-11-1-*, 2026-12-21) shows FULL_MORE of ./more.jsx; his practice is hidden the same way. */
const SPLIT = [{ k: 'explain', t: 'הסבר' }, { k: 'practice', t: 'תרגול' }];
const SPLIT_MORE = [...SPLIT, { k: 'more', t: MORE_LABEL }];
function Split({ id, l, explain }) {
  const key = 'mp-pp-tab-' + id;
  const [tab, setTab] = React.useState(() => { try { return localStorage.getItem(key) === 'practice' ? 'practice' : 'explain'; } catch (e) { return 'explain'; } });
  const top = React.useRef(null);
  const tabs = id === 'full' && FULL_MORE.length ? SPLIT_MORE : SPLIT;
  const go = (k, scroll) => {
    setTab(k);
    try { localStorage.setItem(key, k); } catch (e) {}
    if (scroll) { try { top.current.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {} }
  };
  return (
    <div className="pp-learn pp-split" data-tab={tab} ref={top}>
      <div className="sub-tabs sc-tabs" role="tablist" aria-label="תת-פרקים">
        {tabs.map((s) => (
          <button key={s.k} type="button" role="tab" aria-selected={tab === s.k} className={`sub-tab ${tab === s.k ? 'active' : ''}`} onClick={() => go(s.k, false)}>{s.t}</button>
        ))}
      </div>
      {tab === 'explain' && (
        <div className="sc-body">
          <Teach l={l} explain={explain} />
          <div className="sc-next"><button type="button" className="sc-next-btn" onClick={() => go('practice', true)}>לתרגול ←</button></div>
        </div>
      )}
      {tab === 'more' && <MorePanel list={FULL_MORE} />}
    </div>
  );
}

export function Learn({ id, explain }) {
  const l = LESSONS[id];
  if (!l) return null;
  if (l.split) return <Split id={id} l={l} explain={explain} />;
  return (
    <div className="pp-learn">
      <Teach l={l} explain={explain} />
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

  /* 3. ציר סימטריה (board #141, Sulaiman: no calculation here, it moved to ch 5 "קודקוד ממשוואה" where the formula
     is used; here: the vertex sits on the axis and the axis works like a mirror).
     Explanation graph y = x² − 4x + 1: vertex (2, −3); pairs (1, −2)/(3, −2), (0, 1)/(4, 1), (−1, 6)/(5, 6)
     (1 − 4 + 1 = −2, 9 − 12 + 1 = −2; 0 − 0 + 1 = 1, 16 − 16 + 1 = 1; 1 + 4 + 1 = 6, 25 − 20 + 1 = 6).
     Example y = x² − 6x + 5: (1, 0), (5, 0) (1 − 6 + 5 = 0, 25 − 30 + 5 = 0), vertex (3, −4) (9 − 18 + 5 = −4),
     check pair (0, 5)/(6, 5) (36 − 36 + 5 = 5). */
  axis: {
    explain: <>
      <p><b>ציר הסימטריה</b> הוא הישר האנכי שעובר דרך הקודקוד. הקודקוד תמיד יושב עליו.</p>
      <p>הציר עובד כמו <b>מראה</b>: מה שיש בצד אחד שלו משתקף בדיוק בצד השני. אם מקפלים את הדף לאורך הציר, שני חצאי הפרבולה נופלים זה על זה.</p>
      <MiniGraph a={1} b={-4} c={1} x={[-2, 6]} y={[-4, 7]} mirror={2}
        pairs={[{ y: -2, x1: 1, x2: 3, color: '#0ea5e9' }, { y: 1, x1: 0, x2: 4, color: '#e91e63' }, { y: 6, x1: -1, x2: 5, color: '#16a34a' }]}
        points={[{ x: 2, y: -3, label: 'קודקוד', dx: 9, dy: 13 }]}
        alt="פרבולה וציר הסימטריה שלה כמו מראה: כל זוג נקודות באותו גובה נמצא באותו מרחק משני צדי הציר" />
      <ul className="pp-list">
        <li>לכל נקודה על הפרבולה יש <b>נקודה תאומה</b> בצד השני של הציר.</li>
        <li>שתי התאומות נמצאות <b>באותו גובה</b>, ו<b>באותו מרחק</b> מהציר.</li>
        <li>לכן הציר עובר בדיוק <b>באמצע</b> בין כל שתי תאומות.</li>
      </ul>
    </>,
    example: {
      q: <>הפרבולה שבגרף עוברת דרך הנקודות <L>(1, 0)</L> ו-<L>(5, 0)</L>. איפה ציר הסימטריה שלה?</>,
      graph: <MiniGraph a={1} b={-6} c={5} x={[-1, 7]} y={[-5, 6]} mirror={3} lines={[{ from: [3, -5], to: [3, 6], color: '#6366f1', label: 'x = 3' }]}
        pairs={[{ y: 0, x1: 1, x2: 5, color: '#e91e63' }, { y: 5, x1: 0, x2: 6, color: '#0ea5e9' }]}
        points={[{ x: 1, y: 0, color: '#e91e63', label: '(1, 0)', dx: 0, dy: 27 }, { x: 5, y: 0, color: '#e91e63', label: '(5, 0)', dx: 0, dy: 27 }, { x: 3, y: -4, label: '(3, −4)', dx: 9, dy: 4 }]}
        alt="פרבולה שעוברת דרך (1, 0) ו-(5, 0), וציר הסימטריה שלה x = 3 באמצע ביניהן" />,
      steps: [
        { t: <>שתי הנקודות נמצאות <b>באותו גובה</b> (<L>y = 0</L>), לכן הן תאומות: כל אחת היא ההשתקפות של השנייה.</> },
        { t: <>המראה נמצאת בדיוק באמצע ביניהן. המרחק מ-<L>1</L> עד <L>5</L> הוא <L>4</L>, וחצי ממנו <L>2</L>:</>, m: <>1 + 2 = 3</> },
        { t: <>ציר הסימטריה הוא הישר <L>x = 3</L>, והקודקוד <L>(3, −4)</L> יושב עליו.</> },
        { t: <>בדיקה: גם <L>(0, 5)</L> ו-<L>(6, 5)</L> על הפרבולה, באותו גובה, ושתיהן במרחק <L>3</L> מהישר <L>x = 3</L>.</> },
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

  /* 5. קודקוד ממשוואה — his own example, unchanged: y = x² − 4x + 1 → (2, −3).
     Board #141: the calculation of the symmetry axis moved here from ch 3 (this is the chapter that uses the formula):
     the vertex sits on the axis, so x = −b/2a is also the axis' equation. */
  vertexEq: {
    explain: <>
      <p><b>איך מוצאים את הקודקוד בלי גרף?</b></p>
      <p>1. ה-<L>x</L> של הקודקוד: <L>x = <Fr n="−b" d="2a" /></L></p>
      <p>2. ה-<L>y</L> של הקודקוד: מציבים את ה-<L>x</L> הזה במשוואה.</p>
      <p>הקודקוד יושב על ציר הסימטריה, ולכן אותו חישוב נותן גם את <b>משוואת ציר הסימטריה</b>:</p>
      <FX>x = <Fr n="−b" d="2a" /></FX>
    </>,
    example: {
      q: <>מהו הקודקוד של <L>y = x² − 4x + 1</L>? (כאן <L>a = 1 , b = −4</L>)</>,
      graph: <MiniGraph a={1} b={-4} c={1} x={[-2, 6]} y={[-4, 4]} lines={[{ from: [2, -4], to: [2, 4], color: '#94a3b8', label: 'x = 2' }]} points={[{ x: 2, y: -3, label: '(2, −3)', dx: 8, dy: 4 }]} alt="פרבולה עם קודקוד בנקודה (2, −3) וציר סימטריה x = 2" />,
      steps: [
        { t: <>ה-<L>x</L> של הקודקוד:</>, m: <>x = <Fr n="−(−4)" d="2·1" /> = <Fr n="4" d="2" /> = 2</> },
        { t: <>מציבים <L>x = 2</L> במשוואה:</>, m: <>y = 2² − 4·2 + 1 = 4 − 8 + 1 = −3</> },
        { t: <>הקודקוד:</>, m: <>(2, −3)</> },
        { t: <>ציר הסימטריה עובר דרך הקודקוד: הישר <L>x = 2</L>.</> },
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
        <li>בוחרים צורה (∪ או ∩), מזיזים את הקודקוד למקום ומרחיבים או מצרים את הפרבולה עד שהיא עוברת דרך הנקודה.</li>
      </ul>
    </>,
    example: {
      q: <>הקודקוד של פרבולה הוא <L>(1, −2)</L>, והנקודה <L>(3, 2)</L> נמצאת עליה. איך משרטטים אותה?</>,
      graph: <MiniGraph a={1} b={-2} c={-1} x={[-3, 5]} y={[-3, 5]} lines={[{ from: [1, -3], to: [1, 5], color: '#94a3b8' }, { from: [-1, 2], to: [3, 2], color: VTX }]} points={[{ x: 1, y: -2, label: '(1, −2)', dx: 8, dy: 4 }, { x: 3, y: 2, color: '#e91e63', label: '(3, 2)', dy: 14 }, { x: -1, y: 2, color: '#e91e63', label: '(−1, 2)', dx: -7, dy: 14 }]} alt="פרבולה דרך הקודקוד (1, −2) והנקודות (3, 2) ו-(−1, 2)" />,
      steps: [
        { t: <>ציר הסימטריה עובר דרך הקודקוד: <L>x = 1</L>.</> },
        { t: <>הנקודה <L>(3, 2)</L> נמצאת <L>2</L> יחידות מימין לציר. השיקוף שלה: <L>2</L> יחידות משמאל לציר, באותו גובה:</>, m: <>1 − 2 = −1 → (−1, 2)</> },
        { t: <>הנקודה <L>(3, 2)</L> מעל הקודקוד, לכן הפרבולה פתוחה כלפי מעלה (∪).</> },
        { t: <>מניחים פרבולה פתוחה כלפי מעלה עם קודקוד ב-<L>(1, −2)</L>, ומרחיבים או מצרים אותה עד שהיא עוברת דרך <L>(3, 2)</L>. אז היא עוברת גם דרך <L>(−1, 2)</L>.</> },
      ],
    },
  },

  /* 7. חיתוך ציר y — y = x² − 4x + 3: y(0) = 3. Board #143: the drawing shows only the y-intercept (no vertex,
     no reflection, no axis of symmetry), highlighted on the y-axis; the text no longer leans on the reflection. */
  yInt: {
    explain: <>
      <p>נקודת החיתוך עם ציר <L>y</L> מתקבלת כאשר <L>x = 0</L>, כלומר <L>y = c</L>.</p>
      <FX>(0, c)</FX>
      <p>למה? כל נקודה על ציר <L>y</L> היא עם <L>x = 0</L>. כשמציבים <L>x = 0</L>, האיברים <L>ax²</L> ו-<L>bx</L> מתאפסים, ונשאר רק <L>c</L>, המספר החופשי.</p>
    </>,
    example: {
      q: <>מהי נקודת החיתוך של <L>y = x² − 4x + 3</L> עם ציר <L>y</L>?</>,
      graph: <MiniGraph a={1} b={-4} c={3} x={[-2, 5]} y={[-2, 6]} yAxis={YINT} points={[{ x: 0, y: 3, color: YINT, ring: true, label: '(0, 3)', dx: 15, dy: 4 }]} alt="פרבולה שחותכת את ציר y בנקודה (0, 3), מודגשת על ציר y" />,
      steps: [
        { t: <>מציבים <L>x = 0</L>:</>, m: <>y = 0² − 4·0 + 3 = 3</> },
        { t: <>נקודת החיתוך עם ציר <L>y</L> היא <L>(0, 3)</L>: בדיוק <L>c</L>, המספר החופשי.</> },
        { t: <>בגרף: הפרבולה פוגשת את ציר <L>y</L> בגובה <L>3</L>.</> },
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
      <MiniGraph a={0.5} b={-2} c={3} x={[-1, 5]} y={[0, 6]} bands={[{ from: -1, to: 2, color: 'red' }, { from: 2, to: 5, color: 'green' }]}
        figures={[{ k: 'slider', at: 0.45 }, { k: 'climber', at: 2.6 }]}
        tags={[{ x: -0.2, y: 0.55, t: 'יורדת', color: RED }, { x: 4.25, y: 0.55, t: 'עולה', color: GREEN }]}
        alt="פרבולה פתוחה למעלה: משמאל לקודקוד היא יורדת, ומישהו גולש עליה במורד; מימין לקודקוד היא עולה, ומטפס מזיע עולה בה עם מקל הליכה" />
      <p>בפרבולה הכיוון מתחלף בקודקוד, ולכן הגבול בין עלייה לירידה הוא ה-<L>x</L> של הקודקוד:</p>
      <ul className="pp-list">
        <li>פתוחה למעלה (∪, <L>a &gt; 0</L>): יורדת משמאל לקודקוד, עולה מימינו.</li>
        <li>פתוחה למטה (∩, <L>a &lt; 0</L>): עולה משמאל לקודקוד, יורדת מימינו.</li>
      </ul>
      <p>כותבים את התחום עם הסימן <L>&lt;</L>: הצד הקטן משמאל לו.</p>
    </>,
    example: {
      q: <>מהם תחומי העלייה והירידה של <L>y = −x² + 4x</L>?</>,
      graph: <MiniGraph a={-1} b={4} c={0} x={[-1, 5]} y={[-2, 6]} bands={[{ from: -1, to: 2, color: 'green' }, { from: 2, to: 5, color: 'red' }]} lines={[{ from: [2, -2], to: [2, 6], color: '#94a3b8' }]}
        figures={[{ k: 'climber', at: 0.85, size: 1.8 }, { k: 'slider', at: 2.75, size: 1.8 }]} points={[{ x: 2, y: 4, label: '(2, 4)', dy: -10, dx: 0 }]}
        alt="פרבולה הפוכה: עולה משמאל ל-x = 2, ומטפס מזיע עולה בה עם מקל הליכה; יורדת מימינו, ומישהו גולש עליה במורד" />,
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
    split: true,             // board #146: two sub-chapters, הסבר and תרגול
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
