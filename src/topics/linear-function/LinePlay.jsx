'use client';
/* ═══════════════════════════════════════════════════════════════════════════
   Linear function — "try it yourself" graphs (improve pass 2026-12-11)
     mode "mb"    ch.6  drag b along the y-axis and the slope handle (or use − / +): the line, the
                        staircase "1 right, m up" and y = mx + b change together
     mode "slope" ch.4  drag A and B: Δx, Δy and m = Δy / Δx change together
     mode "view"  ch.7–8 after a right answer: the line, its point (0, b) and two slope steps, still
   Draws inside the topic's own Grid (passed in as a prop), so the axes, numbers and pinch-zoom are the
   same as in every other drawing of the topic. Styles: src/styles/topic-fixes.css, prefix lfp-.
   ═══════════════════════════════════════════════════════════════════════════ */
import React, { useEffect, useRef, useState } from 'react';

const MIN = -8, MAX = 8;
const C_M = '#7c3aed', C_B = '#ea580c', C_LINE = '#0d9488', C_X = '#2563eb', C_Y = '#c2410c', C_A = '#0d9488';
const nf = (v) => (v < 0 ? '−' + (-v) : String(v));
const clamp = (v, a = MIN, b = MAX) => Math.max(a, Math.min(b, v));
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const LTR = { direction: 'ltr', unicodeBidi: 'bidi-override' };
const halo = { stroke: '#fff', strokeWidth: 4, strokeLinejoin: 'round', paintOrder: 'stroke' };

/* ── labels never sit on a line (Abed's rule): try a few places around the anchor and keep the one that
   touches no line (the drawn line, the guides), no axis or its numbers, no other label and stays inside ── */
const textBox = (x, y, w, anchor, h = 14) => { const x0 = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2; return [x0 - 2, y - h + 2, x0 + w + 2, y + 4]; };
const hitSeg = ([a, b, c, d], [x1, y1, x2, y2], pad = 3) => {
  for (let i = 0; i <= 40; i++) { const x = x1 + (x2 - x1) * i / 40, y = y1 + (y2 - y1) * i / 40; if (x >= a - pad && x <= c + pad && y >= b - pad && y <= d + pad) return true; }
  return false;
};
const overlap = (p, q) => !(p[2] <= q[0] || q[2] <= p[0] || p[3] <= q[1] || q[3] <= p[1]);
/** cands: [[dx, dy, anchor], …] around (x, y); avoid: { segs, boxes, soft } → { x, y, anchor, box } */
export function placeLabel(x, y, text, cands, avoid = {}, fs = 13.5) {
  const w = String(text).length * fs * 0.56;
  let best = null;
  cands.forEach(([dx, dy, anchor], i) => {
    const bx = textBox(x + dx, y + dy, w, anchor, fs);
    let hit = 0, soft = 0;
    if (bx[0] < 2 || bx[2] > 398 || bx[1] < 2 || bx[3] > 398) hit += 50;
    for (const sg of avoid.segs || []) if (hitSeg(bx, sg)) hit += 10;
    for (const ob of avoid.boxes || []) if (overlap(bx, ob)) hit += 12;
    for (const ob of avoid.soft || []) if (overlap(bx, ob)) soft += 9;   // the axes and their numbers (improve2: 4 → 9, almost as bad as a line)
    for (const [ccx, ccy, cr] of avoid.circles || []) {   // round things (the drag points): distance from the circle's centre to the box
      const ddx = Math.max(bx[0] - ccx, 0, ccx - bx[2]), ddy = Math.max(bx[1] - ccy, 0, ccy - bx[3]);
      if (ddx * ddx + ddy * ddy < cr * cr) hit += 12;
    }
    const pen = hit + soft + i * 0.1;
    if (!best || pen < best.pen) best = { x: x + dx, y: y + dy, anchor, box: bx, pen, hit, soft };
  });
  return best;
}
const AROUND = [[15, -12, 'start'], [-15, -12, 'end'], [15, 24, 'start'], [-15, 24, 'end'], [10, -20, 'start'], [-10, -20, 'end'], [10, 32, 'start'], [-10, 32, 'end'], [0, -17, 'middle'], [0, 29, 'middle'], [17, 5, 'start'], [-17, 5, 'end'],
  // improve2: a little further out, for points close to an axis
  [6, -30, 'start'], [-6, -30, 'end'], [6, 42, 'start'], [-6, 42, 'end'], [0, -38, 'middle'], [0, 50, 'middle'],
  // and beside the point, past the y-axis numbers (a point on the y-axis)
  [-30, 5, 'end'], [30, 5, 'start'], [-30, -10, 'end'], [-30, 20, 'end']];
/** the axes and their numbers, as boxes to keep labels off */
const axisBoxes = (toSvg) => { const [ox, oy] = toSvg(0, 0), [l, t] = toSvg(MIN, MAX), [r, bt] = toSvg(MAX, MIN); return [[l - 6, oy - 4, r + 16, oy + 21], [ox - 24, t - 16, ox + 4, bt + 2]]; };
/** the drawn line y = m·x + b as one segment across the drawing */
function lineSeg(toSvg, m, b) {
  const pts = [];
  for (const x of [MIN, MAX]) { const y = m * x + b; if (y >= MIN - 1e-9 && y <= MAX + 1e-9) pts.push([x, y]); }
  if (m !== 0) for (const y of [MIN, MAX]) { const x = (y - b) / m; if (x > MIN && x < MAX) pts.push([x, y]); }
  return pts.length < 2 ? null : [...toSvg(...pts[0]), ...toSvg(...pts[1])];
}
const Lbl = ({ at, text, color, fs = 13.5 }) => <text x={at.x} y={at.y} textAnchor={at.anchor} fontSize={fs} fontWeight="700" fill={color} style={LTR} {...halo} pointerEvents="none">{text}</text>;

/** "y = 2x − 3", "y = −x", "y = 4", "y = 3x" — as a teacher writes it */
export function lineText(m, b) {
  const mx = m === 0 ? '' : m === 1 ? 'x' : m === -1 ? '−x' : nf(m) + 'x';
  if (!mx) return `y = ${nf(b)}`;
  return `y = ${mx}${b === 0 ? '' : b > 0 ? ` + ${b}` : ` − ${-b}`}`;
}

/* the line y = m·x + b (or through two points) cut to the drawing */
function LinePath({ toSvg, m, b, color = C_LINE, width = 3 }) {
  const pts = [];
  for (const x of [MIN, MAX]) { const y = m * x + b; if (y >= MIN - 1e-9 && y <= MAX + 1e-9) pts.push([x, y]); }
  if (m !== 0) for (const y of [MIN, MAX]) { const x = (y - b) / m; if (x > MIN && x < MAX) pts.push([x, y]); }
  if (pts.length < 2) return null;
  const [a, c] = [toSvg(...pts[0]), toSvg(...pts[1])];
  return <line x1={a[0]} y1={a[1]} x2={c[0]} y2={c[1]} stroke={color} strokeWidth={width} strokeLinecap="round" />;
}

/* two steps from (0, b): 1 to the right, then m up (or down) — the meaning of the slope */
/* the slope steps from (0, b): geometry + where their "1" and "m" go (computed first, so the (0, b) label can avoid them) */
function stairPlan(toSvg, m, b, circles = [], steps = 2) {
  const out = [], segs = [], taken = [];
  const ln = lineSeg(toSvg, m, b); if (ln) segs.push(ln);
  for (let i = 0; i < steps; i++) {
    const y0 = b + i * m, y1 = y0 + m;
    if (y1 < MIN || y1 > MAX) break;
    const [ax, ay] = toSvg(i, y0), [cx] = toSvg(i + 1, y0), [, cy] = toSvg(i + 1, y1);
    segs.push([ax, ay, cx, ay], [cx, ay, cx, cy]);
    out.push({ ax, ay, cx, cy });
  }
  const soft = axisBoxes(toSvg);
  // "1" (across) and m (up) are written once each, on whichever steps give them room (both steps are the same);
  // every pairing of "1"-step and m-step is tried and the one with the least overlap wins
  const oneAt = (i, boxes) => { const { ax, ay, cx } = out[i], below = m >= 0, q = (cx - ax) / 4, u = below ? 16 : -9, d = below ? -9 : 16;   // "1" under the run when the line climbs
    return placeLabel((ax + cx) / 2, ay, '1', [[0, u, 'middle'], [q, u, 'middle'], [-q, u, 'middle'], [0, d, 'middle'], [q, d, 'middle'], [-q, d, 'middle'], [q * 1.6, below ? 30 : -23, 'middle'], [q * 1.6, below ? -23 : 30, 'middle']], { segs, boxes, soft, circles }, 13); };
  const mAt = (i, boxes) => { const { ay, cx, cy } = out[i], h = (cy - ay) / 4;
    return placeLabel(cx, (ay + cy) / 2 + 4.5, nf(m), [[7, 0, 'start'], [7, h, 'start'], [7, -h, 'start'], [-7, 0, 'end'], [-7, h, 'end'], [-7, -h, 'end'], [19, 0, 'start'], [-19, 0, 'end']], { segs, boxes, soft, circles }, 13); };
  let one = null, mm = null, bestPen = Infinity;
  for (let i = 0; i < out.length; i++) for (let k = 0; k < (m === 0 ? 1 : out.length); k++) {
    const o = oneAt(i, taken), t = m === 0 ? null : mAt(k, [...taken, o.box]);
    const pen = o.pen + (t ? t.pen : 0) + (i + k) * 0.3 + (i !== k ? 3 : 0);   // improve2: "1" and m on the same step when they fit
    if (pen < bestPen) { bestPen = pen; one = o; mm = t; }
  }
  return { out, one, mm, segs, boxes: [one, mm].filter(Boolean).map((l) => l.box) };
}

function Staircase({ plan, m }) {
  const { out, one, mm } = plan;
  return (
    <g pointerEvents="none">
      {out.map(({ ax, ay, cx, cy }, i) => (
        <g key={i}>
          <line x1={ax} y1={ay} x2={cx} y2={ay} stroke={C_X} strokeWidth={2.5} strokeDasharray="5,4" strokeLinecap="round" />
          {m !== 0 && <line x1={cx} y1={ay} x2={cx} y2={cy} stroke={C_M} strokeWidth={2.5} strokeDasharray="5,4" strokeLinecap="round" />}
        </g>
      ))}
      {one && <Lbl at={one} text="1" color={C_X} fs={13} />}
      {mm && <Lbl at={mm} text={nf(m)} color={C_M} fs={13} />}
    </g>
  );
}

/* a point the student can drag (mouse, finger) or move with the arrow keys */
function Handle({ at, color, r = 9, label, onDrag, onKey, aria }) {
  const ref = useRef(null);
  const [drag, setDrag] = useState(false);
  useEffect(() => {   // iPhone: a finger that starts on the point never scrolls the page
    const el = ref.current; if (!el) return;
    const stop = (e) => e.preventDefault();
    el.addEventListener('touchstart', stop, { passive: false });
    return () => el.removeEventListener('touchstart', stop);
  }, []);
  function units(e) {
    const svg = ref.current && ref.current.ownerSVGElement; if (!svg) return null;
    const rc = svg.getBoundingClientRect();   // includes the zoom of the ZoomBox around it
    const vb = svg.viewBox.baseVal;
    return [(e.clientX - rc.left) * vb.width / rc.width, (e.clientY - rc.top) * vb.height / rc.height];
  }
  function down(e) {
    e.stopPropagation(); e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    setDrag(true);
  }
  function move(e) { if (drag) { const u = units(e); if (u) onDrag(u); } }
  function up() { setDrag(false); }
  function key(e) {
    const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!d) return; e.preventDefault(); onKey(d);
  }
  const [x, y] = at;
  return (
    <g ref={ref} className={`lfp-h${drag ? ' is-drag' : ''}`} tabIndex={0} role="slider" aria-label={aria}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={key}
      style={{ cursor: drag ? 'grabbing' : 'grab', touchAction: 'none' }}>
      <circle cx={x} cy={y} r={24} fill={color} fillOpacity={drag ? 0.16 : 0.001} />
      {!drag && <circle className="lfp-ring" cx={x} cy={y} r={r + 5} fill="none" stroke={color} strokeWidth={2} />}
      <circle className="lfp-focus" cx={x} cy={y} r={r + 9} fill="none" stroke="#134e4a" strokeWidth={2} strokeDasharray="3,3" />
      <circle cx={x} cy={y} r={drag ? r + 2 : r} fill={color} stroke="#fff" strokeWidth={3} />
      {label}
    </g>
  );
}

/* a small "name = value" box with − / + */
function Stepper({ name, value, color, min, max, onChange }) {
  return (
    <div className="lfp-step" dir="ltr" style={{ '--lfp-c': color }}>
      <button type="button" className="lfp-sb" onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={`${name} פחות 1`}>−</button>
      <span className="lfp-sv"><i>{name}</i> = <b>{nf(value)}</b></span>
      <button type="button" className="lfp-sb" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={`${name} ועוד 1`}>+</button>
    </div>
  );
}

function SlopeSays({ m }) {
  if (m === 0) return <li><b className="lfp-m">m = 0</b>: הישר אופקי, הוא לא עולה ולא יורד.</li>;
  return <li><b className="lfp-m" dir="ltr">m = {nf(m)}</b>{m > 0 ? ' חיובי' : ' שלילי'}: בכל צעד של <b className="lfp-x">1</b> ימינה, הישר {m > 0 ? 'עולה' : 'יורד'} <b className="lfp-m">{Math.abs(m)}</b>.</li>;
}

/* ── ch.6: m and b ─────────────────────────────────────────────────────── */
function PlayMB({ Grid, toSvg }) {
  const [m, setM] = useState(2), [b, setB] = useState(-3);
  const fitM = (mm, bb) => { let v = clamp(mm, -4, 4); while (v && (bb + 2 * v > MAX || bb + 2 * v < MIN)) v -= Math.sign(v); return v; };
  const setBoth = (mm, bb) => { const nb = clamp(bb, -6, 6); setB(nb); setM(fitM(mm, nb)); };
  const [bx, by] = toSvg(0, b), [mxx, myy] = toSvg(2, b + 2 * m);
  const bTxt = `(0, ${nf(b)})`;
  const hc = [[bx, by, 15], [mxx, myy, 15]];   // the two drag points
  const stairs = stairPlan(toSvg, m, b, hc);
  const bAt = placeLabel(bx, by, bTxt, AROUND, { segs: stairs.segs, boxes: stairs.boxes, circles: hc, soft: axisBoxes(toSvg) });
  const yOfSvg = (sy) => MAX - (sy - toSvg(0, MAX)[1]) / (toSvg(0, MAX - 1)[1] - toSvg(0, MAX)[1]);
  return (
    <div className="lfp">
      <div className="svg-wrap lfp-graph">
        <Grid>
          <LinePath toSvg={toSvg} m={m} b={b} />
          <Staircase plan={stairs} m={m} />
          <Handle at={[mxx, myy]} color={C_M} r={8} aria={`נקודה שמשנה את השיפוע: m = ${nf(m)}. מזיזים בחיצים למעלה ולמטה.`}
            onDrag={([, sy]) => setM(fitM(Math.round((Math.round(yOfSvg(sy)) - b) / 2), b))}
            onKey={([, d]) => setM(fitM(m + d, b))} />
          <Handle at={[bx, by]} color={C_B} aria={`נקודת החיתוך עם ציר y: b = ${nf(b)}. מזיזים בחיצים למעלה ולמטה.`}
            onDrag={([, sy]) => setBoth(m, Math.round(yOfSvg(sy)))} onKey={([, d]) => setBoth(m, b + d)}
            label={<Lbl at={bAt} text={bTxt} color={C_B} />} />
        </Grid>
      </div>
      <div className="lfp-read" aria-live="polite">
        <div className="lfp-eq" dir="ltr">
          <span>y</span><span className="lfp-op">=</span>
          {m !== 0 && <><b className="lfp-m">{m === 1 ? '' : m === -1 ? '−' : nf(m)}</b><i>x</i></>}
          {(b !== 0 || m === 0) && <>{m !== 0 && <span className="lfp-op">{b < 0 ? '−' : '+'}</span>}<b className="lfp-b">{m !== 0 ? Math.abs(b) : nf(b)}</b></>}
        </div>
        <div className="lfp-steps">
          <Stepper name="m" value={m} color={C_M} min={-4} max={4} onChange={(v) => setM(fitM(v, b))} />
          <Stepper name="b" value={b} color={C_B} min={-6} max={6} onChange={(v) => setBoth(m, v)} />
        </div>
        <ul className="lfp-says">
          <SlopeSays m={m} />
          <li><b className="lfp-b" dir="ltr">b = {nf(b)}</b>: הישר חותך את ציר y בנקודה <b className="lfp-b" dir="ltr">(0, {nf(b)})</b>.</li>
        </ul>
      </div>
    </div>
  );
}

/* ── ch.4: slope from two points; drag the line itself to move it (board #151) ── */
function LineGrab({ toSvg, fromSvg, m, b, onStart, onDrag }) {
  const ref = useRef(null);
  const [drag, setDrag] = useState(false);
  const start = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const stop = (e) => e.preventDefault();
    el.addEventListener('touchstart', stop, { passive: false });
    return () => el.removeEventListener('touchstart', stop);
  }, []);
  function units(e) {
    const svg = ref.current && ref.current.ownerSVGElement; if (!svg) return null;
    const rc = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
    return fromSvg((e.clientX - rc.left) * vb.width / rc.width, (e.clientY - rc.top) * vb.height / rc.height);
  }
  const pts = [];
  for (const x of [MIN, MAX]) { const y = m * x + b; if (y >= MIN && y <= MAX) pts.push([x, y]); }
  if (m !== 0) for (const y of [MIN, MAX]) { const x = (y - b) / m; if (x > MIN && x < MAX) pts.push([x, y]); }
  if (pts.length < 2) return null;
  const [p, q] = [toSvg(...pts[0]), toSvg(...pts[1])];
  return (
    <line ref={ref} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#0d9488" strokeOpacity={drag ? 0.14 : 0.001} strokeWidth={30} strokeLinecap="round"
      style={{ cursor: drag ? 'grabbing' : 'move', touchAction: 'none' }}
      onPointerDown={(e) => { e.stopPropagation(); e.preventDefault(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch {} start.current = units(e); onStart(); setDrag(true); }}
      onPointerMove={(e) => { if (!drag || !start.current) return; const u = units(e); if (u) onDrag(Math.round(u[0] - start.current[0]), Math.round(u[1] - start.current[1])); }}
      onPointerUp={() => setDrag(false)} onPointerCancel={() => setDrag(false)} />
  );
}
/* a signed number as a stacked fraction when it is not whole: n / d (d > 0, lowest terms) */
function Num({ n, d, Frac, abs, cls }) {
  const v = abs ? Math.abs(n) : n;
  if (d === 1) return <b className={cls}>{nf(v)}</b>;
  return <>{v < 0 && <b className={cls}>−</b>}<span className={cls}><Frac n={Math.abs(v)} d={d} /></span></>;
}
/* ch.4 labels: Δx by its leg, Δy by its leg, A and B by their points — each where it touches nothing.
   Placed greedily in two orders (guides first / points first); the order with less overlap wins.
   A pure function (improve2) so a node test can sweep every A / B position: returns the texts, where each
   goes and the total penalty (0 ≈ nothing touched). */
export function slopeLayout(toSvg, A, B) {
  const dx = B.x - A.x, dy = B.y - A.y, m = dy / dx;
  const [ax, ay] = toSvg(A.x, A.y), [bx, by] = toSvg(B.x, B.y), [cx, cy] = toSvg(B.x, A.y);
  const segs = [lineSeg(toSvg, m, A.y - m * A.x), [ax, ay, cx, cy], [cx, cy, bx, by]].filter(Boolean);
  const soft = axisBoxes(toSvg);
  const dxT = `Δx = ${nf(dx)}`, dyT = `Δy = ${nf(dy)}`;
  const aT = `A(${nf(A.x)}, ${nf(A.y)})`, bT = `B(${nf(B.x)}, ${nf(B.y)})`;
  const q = (cx - ax) / 4, h = (by - cy) / 4, sg = dx > 0 ? 1 : -1, out = sg > 0 ? 'start' : 'end', inn = sg > 0 ? 'end' : 'start';
  const jobs = {
    dx: [(ax + cx) / 2, cy, dxT, [[0, 18, 'middle'], [0, -8, 'middle'], [q, 18, 'middle'], [q, -8, 'middle'], [-q, 18, 'middle'], [-q, -8, 'middle'], [q * 1.6, 18, 'middle'], [q * 1.6, -8, 'middle'], [-q * 1.6, 18, 'middle'], [-q * 1.6, -8, 'middle']], 13],
    dy: dy === 0 ? null : [cx, (cy + by) / 2 + 4.5, dyT, [[8 * sg, 0, out], [-8 * sg, 0, inn], [8 * sg, h, out], [8 * sg, -h, out], [-8 * sg, h, inn], [-8 * sg, -h, inn], [8 * sg, h * 1.6, out], [8 * sg, -h * 1.6, out], [-8 * sg, h * 1.6, inn], [-8 * sg, -h * 1.6, inn]], 13],
    A: [ax, ay, aT, AROUND, 13.5],
    B: [bx, by, bT, AROUND, 13.5],
  };
  const circles = [[ax, ay, 15], [bx, by, 15]];   // the two drag points
  const runOrder = (order) => {
    const got = {}, taken = []; let total = 0, onAx = 0, rank = 0;
    for (const k of order) {
      if (!jobs[k]) continue;
      const [x, y, t, c, fs] = jobs[k];
      got[k] = placeLabel(x, y, t, c, { segs, boxes: taken, soft, circles }, fs);
      taken.push(got[k].box); total += got[k].hit; onAx += got[k].soft; rank += got[k].pen;
    }
    return { got, total, onAx, rank };
  };
  const orders = [['dx', 'dy', 'A', 'B'], ['A', 'B', 'dx', 'dy'], ['A', 'dx', 'B', 'dy'], ['B', 'dy', 'A', 'dx']].map(runOrder);
  const best = orders.reduce((p, c) => (c.rank < p.rank ? c : p));
  return { dxT, dyT, aT, bT, at: best.got, clash: best.total, onAxis: best.onAx };
}

const START = { A: { x: -2, y: -1 }, B: { x: 2, y: 5 } };   // where A and B stand when the page opens
function PlaySlope({ Grid, toSvg, fromSvg, Frac }) {
  const [P, setP] = useState(START);
  const { A, B } = P;
  const grab0 = useRef(null);
  function moveTo(k, x, y) {
    x = clamp(x, -7, 7); y = clamp(y, -7, 7);
    setP((o) => {
      const other = o[k === 'A' ? 'B' : 'A'];
      if (x === other.x) return o;            // the same x: a vertical line has no slope
      if (o[k].x === x && o[k].y === y) return o;
      return { ...o, [k]: { x, y } };
    });
  }
  function shift(ddx, ddy) {                  // the whole line: both points move together, inside the drawing
    const o = grab0.current; if (!o) return;
    const lo = (a, c) => -7 - Math.min(a, c), hi = (a, c) => 7 - Math.max(a, c);
    const sx = clamp(ddx, lo(o.A.x, o.B.x), hi(o.A.x, o.B.x)), sy = clamp(ddy, lo(o.A.y, o.B.y), hi(o.A.y, o.B.y));
    setP((cur) => (cur.A.x === o.A.x + sx && cur.A.y === o.A.y + sy ? cur
      : { A: { x: o.A.x + sx, y: o.A.y + sy }, B: { x: o.B.x + sx, y: o.B.y + sy } }));
  }
  const dx = B.x - A.x, dy = B.y - A.y;
  const g = gcd(dy, dx), sn = (dx < 0 ? -dy : dy) / g, sd = Math.abs(dx) / g;
  const m = dy / dx;
  // b = A.y − m·A.x = (A.y·dx − dy·A.x) / dx, in lowest terms
  let bn = A.y * dx - dy * A.x, bd = dx; if (bd < 0) { bn = -bn; bd = -bd; }
  const gb = gcd(bn, bd); bn /= gb; bd /= gb;
  const [ax, ay] = toSvg(A.x, A.y), [bx, by] = toSvg(B.x, B.y), [cx, cy] = toSvg(B.x, A.y);
  const { dxT, dyT, aT, bT, at: { dx: dxAt, dy: dyAt, A: aAt, B: bAt2 } } = slopeLayout(toSvg, A, B);
  const drag = (k) => ([sx, sy]) => { const [ux, uy] = fromSvg(sx, sy); moveTo(k, Math.round(ux), Math.round(uy)); };
  const key = (k) => ([ddx, ddy]) => moveTo(k, P[k].x + ddx, P[k].y + ddy);
  return (
    <div className="lfp">
      <div className="svg-wrap lfp-graph">
        <Grid>
          <LinePath toSvg={toSvg} m={m} b={A.y - m * A.x} color="#0d9488" width={3} />
          <LineGrab toSvg={toSvg} fromSvg={fromSvg} m={m} b={A.y - m * A.x} onStart={() => { grab0.current = P; }} onDrag={shift} />
          <g pointerEvents="none">
            <line x1={ax} y1={ay} x2={cx} y2={cy} stroke={C_X} strokeWidth={2.5} strokeDasharray="5,4" />
            {dy !== 0 && <line x1={cx} y1={cy} x2={bx} y2={by} stroke={C_Y} strokeWidth={2.5} strokeDasharray="5,4" />}
            <Lbl at={dxAt} text={dxT} color={C_X} fs={13} />
            {dyAt && <Lbl at={dyAt} text={dyT} color={C_Y} fs={13} />}
          </g>
          <Handle at={[ax, ay]} color={C_A} r={8} aria={`נקודה A ${nf(A.x)}, ${nf(A.y)}. מזיזים בחיצים.`} onDrag={drag('A')} onKey={key('A')} label={<Lbl at={aAt} text={aT} color={C_A} />} />
          <Handle at={[bx, by]} color={C_M} r={8} aria={`נקודה B ${nf(B.x)}, ${nf(B.y)}. מזיזים בחיצים.`} onDrag={drag('B')} onKey={key('B')} label={<Lbl at={bAt2} text={bT} color={C_M} />} />
        </Grid>
      </div>
      <div className="lfp-read" aria-live="polite">
        <div className="lfp-eq lfp-eq-y" dir="ltr" data-eq={`${sn}/${sd},${bn}/${bd}`}>
          <span>y</span><span className="lfp-op">=</span>
          {sn !== 0 && <>{!(sn === 1 && sd === 1) && (sn === -1 && sd === 1 ? <b className="lfp-m">−</b> : <Num n={sn} d={sd} Frac={Frac} cls="lfp-m" />)}<i>x</i></>}
          {(bn !== 0 || sn === 0) && <>{sn !== 0 && <span className="lfp-op">{bn < 0 ? '−' : '+'}</span>}<Num n={bn} d={bd} Frac={Frac} abs={sn !== 0} cls="lfp-b" /></>}
        </div>
        <div className="lfp-eq lfp-eq-s" dir="ltr">
          <i>m</i><span className="lfp-op">=</span>
          <Frac n={<span className="lfp-y">{nf(dy)}</span>} d={<span className="lfp-x">{nf(dx)}</span>} />
          {(sd === 1 || sd !== dx) && <><span className="lfp-op">=</span>{sd === 1 ? <b>{nf(sn)}</b> : <Frac n={nf(sn)} d={sd} />}</>}
        </div>
        <ul className="lfp-says">
          {m === 0 ? <li><b dir="ltr">Δy = 0</b>, לכן <b dir="ltr">m = 0</b>: הישר אופקי.</li>
            : <li>{m > 0 ? <>השיפוע <b>חיובי</b>: הישר עולה משמאל לימין.</> : <>השיפוע <b>שלילי</b>: הישר יורד משמאל לימין.</>}</li>}
          <li>כשמזיזים את הישר בלי לסובב אותו, השיפוע לא משתנה.</li>
        </ul>
      </div>
    </div>
  );
}

/* ── ch.7–8, after a right answer: the line, (0, b) and the slope steps ─── */
function ViewLine({ Grid, toSvg, m, b }) {
  const [bx, by] = toSvg(0, b);
  const bTxt = `(0, ${nf(b)})`;
  const stairs = stairPlan(toSvg, m, b, [[bx, by, 11]]);
  const bAt = placeLabel(bx, by, bTxt, AROUND, { segs: stairs.segs, boxes: stairs.boxes, soft: axisBoxes(toSvg) });
  return (
    <div className="lfp lfp-view">
      <div className="lfp-cap">כך נראה הישר <b dir="ltr">{lineText(m, b)}</b></div>
      <div className="svg-wrap lfp-graph">
        <Grid>
          <LinePath toSvg={toSvg} m={m} b={b} />
          <Staircase plan={stairs} m={m} />
          <circle cx={bx} cy={by} r={8} fill={C_B} stroke="#fff" strokeWidth={3} />
          <Lbl at={bAt} text={bTxt} color={C_B} />
        </Grid>
      </div>
    </div>
  );
}

export default function LinePlay({ mode = 'mb', ...p }) {
  if (mode === 'slope') return <PlaySlope {...p} />;
  if (mode === 'view') return <ViewLine {...p} />;
  return <PlayMB {...p} />;
}

/* for src/topics/linear-function/lineplay.test.mjs (label sweeps) */
export const __test = { stairPlan, placeLabel, axisBoxes, AROUND, START };
