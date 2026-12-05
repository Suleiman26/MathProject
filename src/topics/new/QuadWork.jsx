'use client';
/* A quadratic inequality, step by step (fixes board #118, Sulaiman: "before the student writes the range,
   positive or negative, ask them to mark it on the graph; only then ask them to write it").
   algebra: 1. the roots  2. the parabola's shape  3. mark the range on the sketch  4. write it
   graph:   1. mark the range on the given graph  2. write it
   Logic (checked by node): ./quad-work.js. Wrong steps use the site's answer classes (fb err,
   choice-btn wrong) like the other step-by-step chapters; a finished step shows as .step-done.
   data-kp-scope / data-kp-ok: the phone keypad's ✓ presses this step's own check button. */
import React, { useState } from 'react';
import { parseNum } from './core';
import { checkRoots, checkMark, checkWrite, shapeOf, strictOf, SIGNS, PARTS } from './quad-work';
import { M, Rich } from './rich';
import { INK, MUTED, LINE } from './figs-kit';

const BLUE = '#2563eb', PICK = '#16a34a', ROOT = '#ea580c';
const SHOW = { '<': '<', '<=': '≤', '>': '>', '>=': '≥' };
const n = (v) => (v < 0 ? '−' + Math.abs(v) : String(v));

const WHERE = {
  '<': 'שלילי (הפרבולה מתחת לציר ה-[[x]])',
  '<=': 'שלילי או שווה ל-[[0]] (הפרבולה מתחת לציר ה-[[x]] או עליו)',
  '>': 'חיובי (הפרבולה מעל ציר ה-[[x]])',
  '>=': 'חיובי או שווה ל-[[0]] (הפרבולה מעל ציר ה-[[x]] או עליו)',
};

/* ── the graph to mark on ─────────────────────────────────────────────────── */
/* graph mode: the given grid with numbers. algebra: a sketch through the roots (not to scale in y). */
function frame(quad) {
  const { A, r1, r2 } = quad;
  if (quad.mode === 'graph') {
    const [x0, x1] = quad.x, [y0, y1] = quad.y;
    const u = Math.min(30, 320 / (x1 - x0)), pad = 18;
    return { x0, x1, y0, y1, ux: u, uy: u, pad, grid: true, pts: quad.pts };
  }
  const m = Math.max(1.5, (r2 - r1) * 0.5), x0 = r1 - m, x1 = r2 + m;
  const depth = Math.abs(A * ((r2 - r1) / 2) ** 2);
  const g = (x) => (A * (x - r1) * (x - r2)) / depth;
  const [y0, y1] = A > 0 ? [-1.3, 1.9] : [-1.9, 1.3];
  const pts = [];
  for (let i = 0; i <= 240; i++) { const x = x0 + ((x1 - x0) * i) / 240; pts.push([x, g(x)]); }
  return { x0, x1, y0, y1, ux: 304 / (x1 - x0), uy: 68, pad: 18, grid: false, pts };
}
function QiGraph({ quad, mark, onPart, onRoot, active }) {
  const f = frame(quad), { r1, r2, A } = quad;
  const W = (f.x1 - f.x0) * f.ux + f.pad * 2, H = (f.y1 - f.y0) * f.uy + f.pad * 2;
  const X = (x) => f.pad + (x - f.x0) * f.ux, Y = (y) => f.pad + (f.y1 - y) * f.uy;
  const inside = ([, y]) => y >= f.y0 && y <= f.y1;
  const path = (pts) => { let d = '', on = false; pts.forEach((p) => { if (!inside(p)) { on = false; return; } d += `${on ? 'L' : 'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`; on = true; }); return d; };
  const span = { left: [f.x0, r1], mid: [r1, r2], right: [r2, f.x1] };
  const picked = (p) => mark.parts.includes(p);
  const label = { left: `משמאל ל-${n(r1)}`, mid: `בין ${n(r1)} ל-${n(r2)}`, right: `מימין ל-${n(r2)}` };
  const xs = [], ys = [];
  if (f.grid) { for (let v = f.x0; v <= f.x1; v++) xs.push(v); for (let v = f.y0; v <= f.y1; v++) ys.push(v); }
  const every = (f.x1 - f.x0) > 14 || (f.y1 - f.y0) > 14 ? 2 : 1;
  const yAxis = f.x0 <= 0 && f.x1 >= 0;
  /* sketch: each root's number sits under the axis, on the side where the parabola is above it */
  const outsideUp = A > 0;
  const rootLbl = (r, isFirst) => { const dx = (isFirst ? -1 : 1) * (outsideUp ? 1 : -1) * 10; return { x: X(r) + dx, anchor: dx < 0 ? 'end' : 'start' }; };
  return (
    <svg className="nw-fig nw-qi-graph" viewBox={`0 0 ${W} ${H}`} role="group" aria-label="הגרף של הפרבולה. לחצו על חלקי ציר ה-x כדי לסמן את התחום">
      {xs.map((v) => <line key={'x' + v} x1={X(v)} x2={X(v)} y1={Y(f.y0)} y2={Y(f.y1)} stroke={LINE} strokeWidth="1" />)}
      {ys.map((v) => <line key={'y' + v} x1={X(f.x0)} x2={X(f.x1)} y1={Y(v)} y2={Y(v)} stroke={LINE} strokeWidth="1" />)}
      {PARTS.map((p) => picked(p) && <rect key={'t' + p} x={X(span[p][0])} y={Y(f.y1)} width={X(span[p][1]) - X(span[p][0])} height={Y(f.y0) - Y(f.y1)} fill={PICK} fillOpacity="0.08" />)}
      <line x1={X(f.x0)} x2={X(f.x1)} y1={Y(0)} y2={Y(0)} stroke={INK} strokeWidth="1.5" />
      {yAxis && <line x1={X(0)} x2={X(0)} y1={Y(f.y0)} y2={Y(f.y1)} stroke={INK} strokeWidth="1.5" />}
      {f.grid && xs.filter((v) => v !== 0 && v % every === 0).map((v) => <text key={'tx' + v} x={X(v)} y={Y(0) + 19} textAnchor="middle" fontSize="10" fill={MUTED} stroke="#fff" strokeWidth="3" paintOrder="stroke">{v}</text>)}
      {f.grid && yAxis && ys.filter((v) => v !== 0 && v % every === 0).map((v) => <text key={'ty' + v} x={X(0) - 4} y={Y(v) + 3} textAnchor="end" fontSize="10" fill={MUTED}>{v}</text>)}
      {yAxis && <text x={X(0) + 7} y={Y(f.y1) + 4} fontSize="12" fontStyle="italic" fill={INK}>y</text>}
      <text x={X(f.x1) - 2} y={Y(0) - 7} textAnchor="end" fontSize="12" fontStyle="italic" fill={INK}>x</text>
      <path d={path(f.pts)} fill="none" stroke={BLUE} strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
      {/* the marked parts: the axis piece as a band, the parabola above / below it in the same colour */}
      {PARTS.map((p) => picked(p) && (
        <g key={'m' + p}>
          <path d={path(f.pts.filter(([x]) => x >= span[p][0] && x <= span[p][1]))} fill="none" stroke={PICK} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <line x1={X(span[p][0])} x2={X(span[p][1])} y1={Y(0)} y2={Y(0)} stroke={PICK} strokeWidth="6" strokeLinecap="round" />
        </g>
      ))}
      {!f.grid && [r1, r2].map((r, i) => { const l = rootLbl(r, i === 0); return <text key={'rl' + i} x={l.x} y={Y(0) + 17} textAnchor={l.anchor} fontSize="14" fontWeight="700" fill={INK} stroke="#fff" strokeWidth="3" paintOrder="stroke">{n(r)}</text>; })}
      {active && PARTS.map((p) => (
        <rect key={'h' + p} className="nw-qi-hit" x={X(span[p][0])} y={Y(f.y1)} width={X(span[p][1]) - X(span[p][0])} height={Y(f.y0) - Y(f.y1)}
          role="button" aria-pressed={picked(p)} aria-label={label[p]} tabIndex={0}
          onClick={() => onPart(p)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPart(p); } }} />
      ))}
      {[['r1', r1], ['r2', r2]].map(([k, r]) => (
        <g key={k}>
          <circle cx={X(r)} cy={Y(0)} r="6.5" fill={mark.filled[k] ? ROOT : '#fff'} stroke={ROOT} strokeWidth="2.5" />
          {active && <circle className="nw-qi-hit" cx={X(r)} cy={Y(0)} r="17" role="button" aria-pressed={!!mark.filled[k]}
            aria-label={`נקודת החיתוך ${n(r)}: ${mark.filled[k] ? 'כלולה' : 'לא כלולה'}`} tabIndex={0}
            onClick={() => onRoot(k)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onRoot(k); } }} />}
        </g>
      ))}
    </svg>
  );
}

/* tiny pictures for the shape question */
const Smile = ({ up }) => (
  <svg className="nw-qi-ico" viewBox="0 0 28 20" aria-hidden="true"><path d={up ? 'M3 3 Q14 30 25 3' : 'M3 17 Q14 -10 25 17'} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
);

function Done({ children }) { return <div className="nw-qi-done step-done"><span aria-hidden="true">✓</span><span className="nw-qi-tt">{children}</span></div>; }
function Warn({ text }) { return <div className="feedback-warn nw-warn"><Rich text={text} /></div>; }
function Err({ text }) { return <div className="fb err"><Rich text={text} /></div>; }
const BOX = { type: 'text', inputMode: 'numeric', autoComplete: 'off', autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false, maxLength: 6, dir: 'ltr' };

export default function QuadWork({ quad, locked, onWin, onMiss }) {
  const alg = quad.mode === 'algebra';
  const STAGES = alg ? ['roots', 'shape', 'mark', 'write'] : ['mark', 'write'];
  const [stage, setStage] = useState(STAGES[0]);
  const at = STAGES.indexOf(stage), past = (s) => STAGES.indexOf(s) < at || stage === 'done';
  const num = (s) => STAGES.indexOf(s) + 1;
  const next = () => setStage(STAGES[at + 1] || 'done');

  const [roots, setRoots] = useState(['', '']);
  const [rMsg, setRMsg] = useState(null);
  const [rootOk, setRootOk] = useState([false, false]);
  const [shapeBad, setShapeBad] = useState([]);
  const [mark, setMark] = useState({ parts: [], filled: { r1: false, r2: false } });
  const [mMsg, setMMsg] = useState(null);
  const [w, setW] = useState({ shape: null, a: '', b: '', s1: null, s2: null });
  const [wMsg, setWMsg] = useState(null);
  const miss = () => onMiss && onMiss();

  const { A, r1, r2, op } = quad;
  const shape = shapeOf(A, op), strict = strictOf(op);
  const above = op.startsWith('>');

  function checkR() {
    const r = checkRoots(quad, roots[0], roots[1], parseNum);
    setRootOk(roots.map((v) => { const x = parseNum(v); return x !== null && (x === r1 || x === r2) && roots.filter((u) => parseNum(u) === x).length === 1; }));
    if (r === 'ok') { setRMsg(null); next(); return; }
    if (r === 'missing') { setRMsg({ warn: 'כתבו את שני השורשים.' }); return; }
    if (r === 'format') { setRMsg({ warn: 'כותבים כאן מספר בלבד.' }); return; }
    setRMsg({ err: `בדקו שוב: השורשים הם הערכים של [[x]] שבהם [[${quad.expr} = 0]].` }); miss();
  }
  function pickShape(up) {
    if (up === A > 0) { next(); return; }
    setShapeBad((b) => [...b, up]); miss();
  }
  function togglePart(p) { setMark((m) => ({ ...m, parts: m.parts.includes(p) ? m.parts.filter((x) => x !== p) : [...m.parts, p] })); setMMsg(null); }
  function toggleRoot(k) { setMark((m) => ({ ...m, filled: { ...m.filled, [k]: !m.filled[k] } })); setMMsg(null); }
  function checkM() {
    const r = checkMark(quad, mark);
    if (r === 'ok') { setMMsg(null); next(); return; }
    if (r === 'empty') { setMMsg({ warn: 'לחצו על חלק אחד או יותר של הגרף כדי לסמן אותו.' }); return; }
    if (r === 'parts') setMMsg({ err: `בדקו בגרף: איפה הפרבולה ${above ? 'מעל ציר' : 'מתחת לציר'} ה-[[x]]? סמנו רק את החלקים האלה.` });
    else setMMsg({ err: strict
      ? `הסימן הוא [[${op}]], בלי שווה. בנקודות החיתוך הביטוי שווה ל-[[0]], ולכן הן לא כלולות: עיגול ריק.`
      : `הסימן הוא [[${op}]], כולל שווה. בנקודות החיתוך הביטוי שווה ל-[[0]], ולכן הן כלולות: לחצו עליהן כדי למלא אותן.` });
    miss();
  }
  /* a box whose number was checked and is right is shown green (the site colours every box of a wrong step red otherwise) */
  const [right, setRight] = useState({});
  const setWk = (k, v) => { setW((o) => ({ ...o, [k]: v })); setWMsg(null); if (k === 'a' || k === 'b') setRight((o) => ({ ...o, [k]: false })); };
  function checkW() {
    const r = checkWrite(quad, w, parseNum);
    if (r !== 'missing' && r !== 'format' && r !== 'order') setRight({ a: parseNum(w.a) === r1, b: parseNum(w.b) === r2 });
    if (r === 'ok') { setWMsg(null); setStage('done'); onWin(); return; }
    if (r === 'missing') { setWMsg({ warn: w.shape ? 'השלימו את שני המספרים ובחרו את שני הסימנים.' : 'בחרו קודם את צורת התשובה.' }); return; }
    if (r === 'format') { setWMsg({ warn: 'בתיבות כותבים מספרים בלבד.' }); return; }
    const msg = {
      shape: `בגרף סימנתם ${shape === 'in' ? 'את החלק שבין נקודות החיתוך' : 'את שני החלקים שמשני צדי נקודות החיתוך'}. בחרו את צורת התשובה שמתאימה לזה.`,
      order: 'המספר הקטן נכתב משמאל, והגדול מימין.',
      numbers: alg ? 'בדקו את המספרים: הם השורשים שמצאתם.' : 'בדקו את המספרים: הם נקודות החיתוך של הגרף עם ציר ה-[[x]].',
      signs: strict ? `הסימן באי-השוויון הוא [[${op}]], בלי שווה: השורשים לא כלולים, לכן כותבים [[<]] או [[>]].` : `הסימן באי-השוויון הוא [[${op}]], כולל שווה: השורשים כלולים, לכן כותבים [[<=]] או [[>=]].`,
    }[r];
    setWMsg({ err: msg }); miss();
  }

  const box = (k) => <input {...BOX} className={`nw-in nw-qi-n${right[k] ? ' ok' : ''}`} value={w[k]} readOnly={locked || stage === 'done'} aria-label="מספר"
    onChange={(e) => setWk(k, e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); checkW(); } }} />;
  const signs = (k, opts) => (
    <span className="nw-qi-signs" role="group" aria-label="בחירת סימן">
      {opts.map((s) => <button key={s} type="button" className={`nw-qi-s${w[k] === s ? ' on' : ''}`} aria-pressed={w[k] === s} disabled={locked || stage === 'done'} onClick={() => setWk(k, s)}>{SHOW[s]}</button>)}
    </span>
  );
  const xv = <span className="nw-qi-x">x</span>;
  const Msg = ({ m }) => (!m || locked ? null : m.warn ? <Warn text={m.warn} /> : <Err text={m.err} />);

  return (
    <div className="nw-qi">
      {/* 1. the roots */}
      {alg && (past('roots') ? <Done>השורשים: <M s={`x_1 = ${r1}`} />, <M s={`x_2 = ${r2}`} /></Done> : (
        <div className="nw-qi-step" data-kp-scope="">
          <div className="nw-qi-t"><span className="nw-qi-num">{num('roots')}</span><span className="nw-qi-tt"><Rich text={`מוצאים את השורשים: פותרים [[${quad.expr} = 0]]`} /></span></div>
          <div className="nw-qi-row" dir="ltr">
            {[0, 1].map((i) => (
              <span className="nw-qi-root" key={i}><M s={`x_${i + 1} =`} />
                <input {...BOX} className={`nw-in${rootOk[i] ? ' ok' : ''}`} value={roots[i]} readOnly={locked} aria-label={`שורש ${i + 1}`}
                  onChange={(e) => { const v = [...roots]; v[i] = e.target.value; setRoots(v); setRMsg(null); setRootOk((o) => o.map((ok, j) => (j === i ? false : ok))); }}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); checkR(); } }} />
              </span>
            ))}
          </div>
          {!locked && <div className="nw-qi-act"><button type="button" className="btn bp nw-qi-go" data-kp-ok="" onClick={checkR}>בדיקה</button></div>}
          <Msg m={rMsg} />
        </div>
      ))}

      {/* 2. the shape of the parabola */}
      {alg && past('roots') && (past('shape') ? <Done>{A > 0 ? 'המקדם של x² חיובי: פרבולה ישרה (מחייכת)' : 'המקדם של x² שלילי: פרבולה הפוכה (עצובה)'}</Done> : (
        <div className="nw-qi-step">
          <div className="nw-qi-t"><span className="nw-qi-num">{num('shape')}</span><span className="nw-qi-tt"><Rich text="איך נראית הפרבולה? הסתכלו על המקדם של [[x^2]]." /></span></div>
          <div className="choice-row">
            {[[true, 'ישרה (מחייכת)'], [false, 'הפוכה (עצובה)']].map(([up, t]) => (
              <button key={t} type="button" className={`choice-btn nw-qi-shape${shapeBad.includes(up) ? ' wrong' : ''}`} disabled={locked || shapeBad.includes(up)} onClick={() => pickShape(up)}>
                <Smile up={up} />{t}
              </button>
            ))}
          </div>
          {shapeBad.length > 0 && !locked && <Err text="מקדם חיובי של [[x^2]] נותן פרבולה ישרה (מחייכת), ומקדם שלילי נותן פרבולה הפוכה (עצובה)." />}
        </div>
      ))}

      {/* 3. mark the range on the graph */}
      {past('shape') || !alg ? (
        <div className={`nw-qi-step${stage === 'mark' ? '' : ' is-past'}`}>
          {stage === 'mark' && (
            <div className="nw-qi-t"><span className="nw-qi-num">{num('mark')}</span>
              <span className="nw-qi-tt"><Rich text={alg ? `סמנו על הסקיצה את התחום שבו הביטוי ${WHERE[op]}.` : `סמנו על הגרף את התחום שבו [[f(x) ${op} 0]], כלומר איפה הגרף ${above ? 'מעל ציר' : 'מתחת לציר'} ה-[[x]].`} /></span>
            </div>
          )}
          <div className="nw-figbox"><QiGraph quad={quad} mark={mark} active={stage === 'mark' && !locked} onPart={togglePart} onRoot={toggleRoot} /></div>
          {stage === 'mark' && <p className="nw-qi-help">לוחצים על חלקי הגרף שרוצים לסמן. לחיצה על נקודת חיתוך ממלאת אותה (נקודה מלאה = כלולה בתחום).</p>}
          {stage === 'mark' && !locked && <div className="nw-qi-act"><button type="button" className="btn bp nw-qi-go" onClick={checkM}>בדיקה</button></div>}
          {stage === 'mark' && <Msg m={mMsg} />}
          {past('mark') && <Done>סימנתם את התחום על הגרף</Done>}
        </div>
      ) : null}

      {/* 4. write it */}
      {past('mark') && (
        <div className="nw-qi-step" data-kp-scope="">
          <div className="nw-qi-t"><span className="nw-qi-num">{num('write')}</span><span>עכשיו כתבו את התחום שסימנתם.</span></div>
          <div className="nw-qi-modes" role="group" aria-label="צורת התשובה">
            {[['in', '[[a < x < b]]'], ['out', '[[x < a]] או [[x > b]]']].map(([k, t]) => (
              <button key={k} type="button" className={`nw-wk-chip nw-qi-mode${w.shape === k ? ' on' : ''}`} aria-pressed={w.shape === k} disabled={locked || stage === 'done'}
                onClick={() => { setW((o) => ({ ...o, shape: k, s1: null, s2: null })); setWMsg(null); }}><Rich text={t} /></button>
            ))}
          </div>
          {w.shape === 'in' && <div className="nw-qi-row nw-qi-ans" dir="ltr">{box('a')}{signs('s1', SIGNS.in[0])}{xv}{signs('s2', SIGNS.in[1])}{box('b')}</div>}
          {w.shape === 'out' && (
            <div className="nw-qi-or">
              <div className="nw-qi-row nw-qi-ans" dir="ltr">{xv}{signs('s1', SIGNS.out[0])}{box('a')}</div>
              <span className="nw-qi-orw">או</span>
              <div className="nw-qi-row nw-qi-ans" dir="ltr">{xv}{signs('s2', SIGNS.out[1])}{box('b')}</div>
            </div>
          )}
          {stage === 'write' && !locked && <div className="nw-qi-act"><button type="button" className="btn bp nw-qi-go" data-kp-ok="" onClick={checkW}>בדיקה</button></div>}
          {stage === 'write' && <Msg m={wMsg} />}
        </div>
      )}
    </div>
  );
}
