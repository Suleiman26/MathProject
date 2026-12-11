'use client';
/* ═══════════════════════════════════════════════════════════════════════════
   Linear function ch.6 › "משוואה וגרף" (fixes board #149, Sulaiman 2026-12-10)
   Two exercise types, one after the other:
     PickGraph  a line equation + 4 small graphs: tap the graph of that line (a wrong tap says what that graph shows)
     DrawLine   a line equation + empty axes: mark two points of the line, the line is drawn through them.
                Help: "find another point on the line" — choose x and work out y, or choose y and solve the
                equation in the shared EqBox.
   Uses the topic's own drawing parts (Grid, DotPoint, LineSeg, Task, M, Pt…), passed in as `kit`, so it looks
   like every other exercise of the topic. Styles: src/styles/topic-fixes.css, prefix lgp-.
   ═══════════════════════════════════════════════════════════════════════════ */
import React, { useState } from 'react';
import EqBox from '@/components/eqbox/EqBox';
import { lineText } from './LinePlay';

const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const rndNZ = (a, b) => { let v; do v = rnd(a, b); while (v === 0); return v; };
const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const nf = (v) => (v < 0 ? '−' + (-v) : String(v));
const par = (v) => (v < 0 ? `(${nf(v)})` : nf(v));
const LTR = { direction: 'ltr', unicodeBidi: 'bidi-override' };
const LETTERS = ['א', 'ב', 'ג', 'ד'];
const HALO = { stroke: '#f8fbfd', strokeWidth: 3, strokeLinejoin: 'round', paintOrder: 'stroke' };   // numbers stay readable where the line crosses them

/* ── a small graph, −5…5 ─────────────────────────────────────────────── */
const MW = 170, MP = 10, MR = 5, MC = (MW - 2 * MP) / (2 * MR);
const ms = (x, y) => [MP + (x + MR) * MC, MP + (MR - y) * MC];
function MiniGraph({ m, b, color = '#0d9488' }) {
  const lines = [];
  for (let v = -MR; v <= MR; v++) {
    if (!v) continue;
    const [x] = ms(v, 0), [, y] = ms(0, v);
    lines.push(<line key={'v' + v} x1={x} y1={MP} x2={x} y2={MW - MP} stroke="#dbe3ec" strokeWidth={0.8} />);
    lines.push(<line key={'h' + v} x1={MP} y1={y} x2={MW - MP} y2={y} stroke="#dbe3ec" strokeWidth={0.8} />);
  }
  const [ox, oy] = ms(0, 0);
  const ticks = [];   // improve2: a tick on the axes at every unit, so b and the steps can be counted
  for (let v = -MR + 1; v < MR; v++) {
    if (!v) continue;
    const [x] = ms(v, 0), [, y] = ms(0, v);
    ticks.push(<line key={'tx' + v} x1={x} y1={oy - 2.5} x2={x} y2={oy + 2.5} stroke="#134e4a" strokeWidth={1.2} />);
    ticks.push(<line key={'ty' + v} x1={ox - 2.5} y1={y} x2={ox + 2.5} y2={y} stroke="#134e4a" strokeWidth={1.2} />);
  }
  const nums = [];
  for (const v of [-4, -2, 2, 4]) {
    const [x] = ms(v, 0), [, y] = ms(0, v);
    // improve2: 9 → 12.5 (the numbers were under 7 px on a phone)
    nums.push(<text key={'nx' + v} x={x} y={oy + 14} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#475569" style={LTR} {...HALO}>{nf(v)}</text>);
    nums.push(<text key={'ny' + v} x={ox - 4} y={y + 4.5} textAnchor="end" fontSize="12.5" fontWeight="700" fill="#475569" style={LTR} {...HALO}>{nf(v)}</text>);
  }
  const pts = [];
  for (const x of [-MR, MR]) { const y = m * x + b; if (y >= -MR && y <= MR) pts.push([x, y]); }
  for (const y of [-MR, MR]) { const x = (y - b) / m; if (x > -MR && x < MR) pts.push([x, y]); }
  const [p, q] = pts.length >= 2 ? [ms(...pts[0]), ms(...pts[1])] : [null, null];
  return (
    <svg viewBox={`0 0 ${MW} ${MW}`} className="lgp-mini" aria-hidden="true">
      <rect x={0} y={0} width={MW} height={MW} rx={10} fill="#f8fbfd" />
      {lines}
      <line x1={MP} y1={oy} x2={MW - MP} y2={oy} stroke="#134e4a" strokeWidth={1.4} />
      <line x1={ox} y1={MP} x2={ox} y2={MW - MP} stroke="#134e4a" strokeWidth={1.4} />
      <text x={MW - MP - 1} y={oy - 5} textAnchor="end" fontSize="13" fontStyle="italic" fontWeight="700" fill="#134e4a" fontFamily="'Times New Roman', Georgia, serif" {...HALO}>x</text>
      <text x={ox + 5} y={MP + 10} fontSize="13" fontStyle="italic" fontWeight="700" fill="#134e4a" fontFamily="'Times New Roman', Georgia, serif" {...HALO}>y</text>
      {ticks}
      {p && <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={3} strokeLinecap="round" />}
      {nums}
    </svg>
  );
}

/* ── (a) pick the graph ───────────────────────────────────────────────── */
function genPick() {
  const m = rndNZ(-3, 3), b = rnd(-4, 4);
  const key = (o) => `${o.m},${o.b}`;
  const ok = (o) => o.m !== 0 && Math.abs(o.m) <= 3 && Math.abs(o.b) <= 4;
  const seen = new Set([key({ m, b })]);
  const out = [];
  const add = (o) => { if (out.length < 3 && ok(o) && !seen.has(key(o))) { seen.add(key(o)); out.push(o); } };
  add({ m: -m, b });                                   // the sign of m
  if (b !== 0) add({ m, b: -b }); else add({ m, b: b + (Math.random() < 0.5 ? 2 : -2) });   // the sign of b
  if (b !== 0 && Math.random() < 0.6) add({ m: b, b: m });                                   // m and b swapped
  for (const o of shuffle([{ m: m + 1, b }, { m: m - 1, b }, { m, b: b + 2 }, { m, b: b - 2 }, { m: -m, b: -b }, { m: m * 2, b }])) add(o);
  return { m, b, opts: shuffle([{ m, b, right: true }, ...out]) };
}
function whyNot(o, q) {
  if (o.b !== q.b) return <>בגרף הזה הישר חותך את ציר <M2>y</M2> בנקודה <M2>(0, {nf(o.b)})</M2>, אבל לפי המשוואה <M2>b = {nf(q.b)}</M2>.</>;
  if (Math.sign(o.m) !== Math.sign(q.m)) return <>בגרף הזה הישר {o.m > 0 ? 'עולה' : 'יורד'}, אבל <M2>m = {nf(q.m)}</M2> {q.m > 0 ? 'חיובי, אז הישר עולה' : 'שלילי, אז הישר יורד'}.</>;
  return <>בגרף הזה בכל צעד של 1 ימינה הישר {o.m > 0 ? 'עולה' : 'יורד'} {Math.abs(o.m)}, אבל <M2>m = {nf(q.m)}</M2>.</>;
}
const M2 = ({ children }) => <span className="lf-m" dir="ltr">{children}</span>;
const Nb = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;   // math + its comma never split over two lines

function PickGraph({ kit, onNext }) {
  const { Task } = kit;
  const [q, setQ] = useState(genPick);
  const [picked, setPicked] = useState({});           // index → 'ok' | 'bad'
  const [fb, setFb] = useState(null);
  const done = Object.values(picked).includes('ok');
  function tap(i) {
    if (done || picked[i]) return;
    const o = q.opts[i];
    setPicked((p) => ({ ...p, [i]: o.right ? 'ok' : 'bad' }));
    setFb(o.right
      ? { type: 'ok', msg: <>נכון! <M2>b = {nf(q.b)}</M2>: הישר חותך את ציר <M2>y</M2> בנקודה <M2>(0, {nf(q.b)})</M2>, ו-<M2>m = {nf(q.m)}</M2>: הישר {q.m > 0 ? 'עולה' : 'יורד'}.</> }
      : { type: 'err', msg: <>לא זה. {whyNot(o, q)} נסו גרף אחר.</> });
  }
  function next() { setQ(genPick()); setPicked({}); setFb(null); onNext && onNext(); }
  return (
    <>
      <Task given={<span>משוואת ישר: <span className="lf-eqbig lf-m" dir="ltr">{lineText(q.m, q.b)}</span></span>}
        lbl="בחרו" find={<span>את הגרף של הישר הזה</span>} />
      <div className="lgp-grid" role="group" aria-label="ארבעה גרפים">
        {q.opts.map((o, i) => (
          <button key={i} type="button" className={`lgp-opt${picked[i] ? ' is-' + picked[i] : ''}`} onClick={() => tap(i)}
            disabled={done && !picked[i]} aria-label={`גרף ${LETTERS[i]}`}>
            <span className="lgp-badge">{LETTERS[i]}</span>
            <MiniGraph m={o.m} b={o.b} color={picked[i] === 'ok' ? '#16a34a' : picked[i] === 'bad' ? '#dc2626' : '#0d9488'} />
          </button>
        ))}
      </div>
      {fb && <div className={`feedback ${fb.type}`}>{fb.msg}</div>}
      {done && <div className="actions lf-center"><button className="btn btn-primary" onClick={next}>הבא ›</button></div>}
    </>
  );
}

/* ── (b) draw the line: mark two of its points ─────────────────────────── */
function genDraw() { return { m: rndNZ(-3, 3), b: rnd(-5, 5) }; }

function Helper({ q, onPoint }) {
  const [mode, setMode] = useState(null);            // 'x' | 'y'
  const [xv, setXv] = useState(''), [yv, setYv] = useState(''), [yAns, setYAns] = useState('');
  const [msg, setMsg] = useState(null);
  const [eqY, setEqY] = useState(null);              // the y the EqBox solves for
  const n = (s) => { const t = String(s).trim().replace(/[−–]/g, '-'); return /^-?\d+$/.test(t) ? +t : NaN; };
  const bT = q.b === 0 ? '' : q.b > 0 ? ` + ${q.b}` : ` − ${-q.b}`;
  function pickMode(k) { setMode(k); setMsg(null); setXv(''); setYv(''); setYAns(''); setEqY(null); }
  function checkY() {
    const x = n(xv), y = n(yAns);
    if (y !== q.m * x + q.b) { setMsg({ type: 'err', t: <>לא בדיוק. <M2>y = {nf(q.m)} · {par(x)}{bT} = {nf(q.m * x)}{bT}</M2></> }); return; }
    // improve2: a right point outside the −8…8 drawing can't be marked
    if (Math.abs(x) > 8 || Math.abs(y) > 8) { setMsg({ type: 'info', t: <>נכון, הנקודה <M2>({nf(x)}, {nf(y)})</M2> על הישר, אבל היא מחוץ לשרטוט. נסו <M2>x</M2> קטן יותר.</> }); return; }
    setMsg({ type: 'ok', t: <>הנקודה <M2>({nf(x)}, {nf(y)})</M2> על הישר. סמנו אותה בגרף.</> });
    onPoint({ x, y });
  }
  function startEq() {
    const y = n(yv); if (Number.isNaN(y)) return;
    setEqY(y); setMsg(null);
  }
  function solvedEq(r) {
    const x = r.value;
    if (Number.isInteger(x) && (Math.abs(x) > 8 || Math.abs(eqY) > 8)) { setMsg({ type: 'info', t: <>יצא <M2>x = {nf(x)}</M2>: הנקודה <M2>({nf(x)}, {nf(eqY)})</M2> על הישר, אבל היא מחוץ לשרטוט. נסו <M2>y</M2> אחר.</> }); return; }
    if (!Number.isInteger(x)) { setMsg({ type: 'info', t: <>יצא <M2>{r.text}</M2>: הנקודה על הישר, אבל קשה לסמן אותה על המשבצות. נסו <M2>y</M2> אחר.</> }); return; }
    setMsg({ type: 'ok', t: <>יצא <M2>x = {nf(x)}</M2>, לכן הנקודה <M2>({nf(x)}, {nf(eqY)})</M2> על הישר. סמנו אותה בגרף.</> });
    onPoint({ x, y: eqY });
  }
  return (
    <div className="lgp-help">
      <ul className="lgp-help-say">
        <li>נקודה אחת כתובה כבר במשוואה: <Nb><M2>b = {nf(q.b)}</M2>,</Nb> לכן הישר עובר דרך <Nb><M2>(0, {nf(q.b)})</M2>.</Nb></li>
        <li>כדי למצוא נקודה נוספת על הישר, בוחרים <M2>x</M2> ומחשבים את <Nb><M2>y</M2>,</Nb> או בוחרים <M2>y</M2> ופותרים משוואה.</li>
      </ul>
      <div className="sub-tabs lgp-modes">
        <button type="button" className={`sub-btn${mode === 'x' ? ' active' : ''}`} onClick={() => pickMode('x')}>בוחרים x</button>
        <button type="button" className={`sub-btn${mode === 'y' ? ' active' : ''}`} onClick={() => pickMode('y')}>בוחרים y ופותרים משוואה</button>
      </div>
      {mode === 'x' && (
        <div className="lgp-row" dir="ltr">
          <label className="lf-field"><i className="lf-v">x</i><span className="lf-op">=</span>
            <input className="math-input" value={xv} onChange={(e) => { setXv(e.target.value); setMsg(null); }} aria-label="x" /></label>
          {!Number.isNaN(n(xv)) && <span className="lgp-sub">
            <M2>y = {nf(q.m)} · {par(n(xv))}{bT} =</M2>
            <input className="math-input" value={yAns} onChange={(e) => { setYAns(e.target.value); setMsg(null); }} aria-label="y" />
            <button type="button" className="btn btn-primary" onClick={checkY} disabled={!yAns}>בדוק</button>
          </span>}
        </div>
      )}
      {mode === 'y' && (
        <>
          <div className="lgp-row" dir="ltr">
            <label className="lf-field"><i className="lf-v">y</i><span className="lf-op">=</span>
              <input className="math-input" value={yv} onChange={(e) => { setYv(e.target.value); setEqY(null); setMsg(null); }} aria-label="y" /></label>
            <button type="button" className="btn btn-primary" onClick={startEq} disabled={Number.isNaN(n(yv))}>למשוואה</button>
          </div>
          {eqY != null && <EqBox key={`${eqY},${q.m},${q.b}`} equation={`${eqY}=${q.m === 1 ? '' : q.m === -1 ? '-' : q.m}x${q.b === 0 ? '' : q.b > 0 ? '+' + q.b : q.b}`}
            hint={`מציבים y = ${nf(eqY)} במשוואת הישר ומוצאים את x`} bare tone="topic" showDone={false} onSolved={solvedEq} />}
        </>
      )}
      {msg && <div className={`feedback ${msg.type}`}>{msg.t}</div>}
    </div>
  );
}

function DrawLine({ kit, onNext }) {
  const { Grid, toSvg, fromSvg, DotPoint, LineSeg, Task, snap, GRID_MIN, GRID_MAX, SVG_W, SVG_H } = kit;
  const [q, setQ] = useState(genDraw);
  const [pts, setPts] = useState([]);
  const [fb, setFb] = useState(null);
  const [hover, setHover] = useState(null);
  const [help, setHelp] = useState(false);
  const [ghost, setGhost] = useState(null);
  const done = fb && fb.type === 'ok';
  const on = (p) => p.y === q.m * p.x + q.b;
  function at(e) {
    const r = e.currentTarget.getBoundingClientRect();
    const [rx, ry] = fromSvg((e.clientX - r.left) * SVG_W / r.width, (e.clientY - r.top) * SVG_H / r.height);
    const x = snap(rx), y = snap(ry);
    return x < GRID_MIN || x > GRID_MAX || y < GRID_MIN || y > GRID_MAX ? null : { x, y };
  }
  function click(e) {
    if (done) return;
    const p = at(e); if (!p) return;
    setFb(null); setHover(null);
    setPts((o) => {
      if (o.some((t) => t.x === p.x && t.y === p.y)) return o.filter((t) => !(t.x === p.x && t.y === p.y));   // a second tap removes it
      return o.length < 2 ? [...o, p] : [o[0], p];
    });
  }
  function move(e) { if (done) return; const p = at(e); setHover(p ? toSvg(p.x, p.y) : null); }
  function check() {
    const bad = pts.find((p) => !on(p));
    if (!bad) { setFb({ type: 'ok', msg: <>מצוין! הישר <M2>{lineText(q.m, q.b)}</M2> עובר דרך שתי הנקודות שסימנתם.</> }); setGhost(null); return; }
    const yv = q.m * bad.x + q.b, bT = q.b === 0 ? '' : q.b > 0 ? ` + ${q.b}` : ` − ${-q.b}`;
    setFb({ type: 'err', msg: <>הנקודה <M2>({nf(bad.x)}, {nf(bad.y)})</M2> לא על הישר: מציבים <M2>x = {nf(bad.x)}</M2> ומקבלים <M2>y = {nf(q.m)} · {par(bad.x)}{bT} = {nf(yv)}</M2>. לחצו עליה כדי למחוק אותה.</> });
  }
  function next() { setQ(genDraw()); setPts([]); setFb(null); setHelp(false); setGhost(null); onNext && onNext(); }
  const [a, c] = pts;
  return (
    <>
      <Task given={<span>משוואת ישר: <span className="lf-eqbig lf-m" dir="ltr">{lineText(q.m, q.b)}</span></span>}
        lbl="שרטטו" find={<span>את הישר: סמנו על הגרף שתי נקודות שנמצאות עליו.</span>} />
      <div className="svg-wrap">
        <Grid onClick={click} onMouseMove={move} highlight={!done ? hover : null}>
          {ghost && !pts.some((p) => p.x === ghost.x && p.y === ghost.y) && !done && (() => { const [gx, gy] = toSvg(ghost.x, ghost.y); return <circle cx={gx} cy={gy} r={11} fill="none" stroke="#7c3aed" strokeWidth={2.5} strokeDasharray="4,3" pointerEvents="none" />; })()}
          {done && <LineSeg x1={0} y1={q.b} x2={1} y2={q.m + q.b} color="#16a34a" width={3} />}
          {!done && a && c && <LineSeg x1={a.x} y1={a.y} x2={c.x} y2={c.y} color="#94a3b8" width={2} />}
          {pts.map((p, i) => {
            const bad = fb && fb.type === 'err' && !on(p);
            return <DotPoint key={i} x={p.x} y={p.y} r={7} color={done ? '#16a34a' : bad ? '#dc2626' : '#0d9488'} label={`(${p.x},${p.y})`} labelPos={i ? 'bottom' : 'top'} />;
          })}
        </Grid>
      </div>
      {!fb && <div className="hint" style={{ textAlign: 'center' }}>{pts.length < 2 ? `לחצו על נקודה בגרף (${pts.length} מתוך 2). לחיצה נוספת על נקודה מוחקת אותה.` : 'שתי הנקודות מסומנות: הישר עובר דרכן. בדקו.'}</div>}
      {fb && <div className={`feedback ${fb.type}`}>{fb.msg}</div>}
      <div className="actions lf-center">
        {!done && <button className="btn btn-primary" onClick={check} disabled={pts.length < 2}>בדוק</button>}
        {!done && !help && <button className="btn btn-outline" onClick={() => setHelp(true)}>רמז: איך מוצאים נקודה על הישר?</button>}
        {done && <button className="btn btn-primary" onClick={next}>הבא ›</button>}
      </div>
      {help && !done && <Helper key={`${q.m},${q.b}`} q={q} onPoint={setGhost} />}
    </>
  );
}

/* the sub-tab: the two kinds take turns */
export default function LineGraphPractice({ kit }) {
  const [kind, setKind] = useState('pick');
  const [n, setN] = useState(0);
  const flip = () => { setKind((k) => (k === 'pick' ? 'draw' : 'pick')); setN((v) => v + 1); };
  return (
    <div className="card">
      <div className="task-title">שלב 6 — משוואה וגרף <span className="lf-score">{kind === 'pick' ? 'בוחרים גרף' : 'משרטטים ישר'}</span></div>
      {kind === 'pick' ? <PickGraph key={n} kit={kit} onNext={flip} /> : <DrawLine key={n} kit={kit} onNext={flip} />}
    </div>
  );
}
