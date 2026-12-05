'use client';
// Fixes board #124 (Sulaiman, 2026-12-04), chapter "1. זוויות", right after the explanation:
// a triangle on a grid; the student drags any vertex and sees the three angles change while
// their sum, shown beside the triangle, stays 180°. Pointer events (mouse, touch, pen), snapped
// to the grid; arrow keys move a focused vertex.
import React, { useRef, useState } from 'react';

const W = 340, H = 250, G = 20, M = 40; // vertices stay 40px inside, so their letters always fit
const COLORS = ['#2563eb', '#e11d48', '#059669'];
const NAMES = ['A', 'B', 'C'];

const ang = (v, p, q) => {
  const a = Math.atan2(p.y - v.y, p.x - v.x), b = Math.atan2(q.y - v.y, q.x - v.x);
  let d = Math.abs(a - b); if (d > Math.PI) d = 2 * Math.PI - d;
  return d * 180 / Math.PI;
};
// whole degrees that always add up to exactly 180 (each within 1° of the true angle)
function wholeAngles(t) {
  const fl = t.map(Math.floor);
  let left = 180 - fl.reduce((s, x) => s + x, 0);
  const order = t.map((x, i) => [x - Math.floor(x), i]).sort((p, q) => q[0] - p[0]);
  for (const [, i] of order) { if (left <= 0) break; fl[i] += 1; left -= 1; }
  return fl;
}
const area2 = ([a, b, c]) => Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y));

function arcPath(v, p, q, r) {
  let a1 = Math.atan2(p.y - v.y, p.x - v.x), a2 = Math.atan2(q.y - v.y, q.x - v.x);
  let d = (a2 - a1 + 2 * Math.PI) % (2 * Math.PI);
  if (d > Math.PI) { const t = a1; a1 = a2; a2 = t; d = 2 * Math.PI - d; }
  const e = a1 + d;
  return `M${v.x},${v.y}L${v.x + r * Math.cos(a1)},${v.y + r * Math.sin(a1)}A${r},${r} 0 0 1 ${v.x + r * Math.cos(e)},${v.y + r * Math.sin(e)}Z`;
}

export default function AngleSumSim() {
  const [P, setP] = useState([{ x: 140, y: 40 }, { x: 60, y: 200 }, { x: 280, y: 200 }]);
  const [drag, setDrag] = useState(-1);
  const [moved, setMoved] = useState(false);
  const svg = useRef(null);

  const moveTo = (i, x, y) => {
    const nx = Math.max(M, Math.min(W - M, Math.round(x / G) * G));
    const ny = Math.max(M, Math.min(H - 30, Math.round(y / G) * G));
    setP((old) => {
      if (old[i].x === nx && old[i].y === ny) return old;
      const next = old.map((p, k) => (k === i ? { x: nx, y: ny } : p));
      // never a flat (or almost flat) triangle: then the vertex stays where it was
      if (area2(next) < 1200) return old;
      const t = [ang(next[0], next[1], next[2]), ang(next[1], next[0], next[2]), ang(next[2], next[0], next[1])];
      if (Math.min(...t) < 8) return old;
      return next;
    });
    setMoved(true);
  };
  const toSvg = (e) => {
    const m = svg.current.getScreenCTM();
    if (!m) return null;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return pt;
  };
  const down = (i) => (e) => {
    e.preventDefault();
    try { svg.current.setPointerCapture(e.pointerId); } catch (err) { /* capture is only a nicety */ }
    setDrag(i);
  };
  const move = (e) => {
    if (drag < 0) return;
    const p = toSvg(e); if (p) moveTo(drag, p.x, p.y);
  };
  const up = () => setDrag(-1);
  const key = (i) => (e) => {
    const d = { ArrowLeft: [-G, 0], ArrowRight: [G, 0], ArrowUp: [0, -G], ArrowDown: [0, G] }[e.key];
    if (!d) return;
    e.preventDefault();
    moveTo(i, P[i].x + d[0], P[i].y + d[1]);
  };

  const t = [ang(P[0], P[1], P[2]), ang(P[1], P[0], P[2]), ang(P[2], P[0], P[1])];
  const deg = wholeAngles(t);
  const c = { x: (P[0].x + P[1].x + P[2].x) / 3, y: (P[0].y + P[1].y + P[2].y) / 3 };
  const len = (i, j) => Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y);
  const la = len(1, 2), lb = len(0, 2), lc = len(0, 1), per = la + lb + lc;
  const inc = { x: (la * P[0].x + lb * P[1].x + lc * P[2].x) / per, y: (la * P[0].y + lb * P[1].y + lc * P[2].y) / per };

  // the three angles laid next to each other: together they fill half a circle
  const semi = [];
  let start = 180;
  deg.forEach((d, i) => {
    const a1 = start * Math.PI / 180, a2 = (start - d) * Math.PI / 180, R = 46, cx = 60, cy = 56;
    semi.push(<path key={i} d={`M${cx},${cy}L${cx + R * Math.cos(a1)},${cy - R * Math.sin(a1)}A${R},${R} 0 0 1 ${cx + R * Math.cos(a2)},${cy - R * Math.sin(a2)}Z`} fill={COLORS[i]} fillOpacity=".8" stroke="#fff" strokeWidth="1.5" />);
    start -= d;
  });

  return <div className={`tsim ${drag >= 0 ? 'is-drag' : ''} ${moved ? '' : 'is-new'}`}>
    <svg ref={svg} className="tsim-svg" viewBox={`0 0 ${W} ${H}`} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      role="group" aria-label="משולש על גריד: גררו קודקוד כדי לשנות את הזוויות">
      <defs><pattern id="tsim-grid" width={G} height={G} patternUnits="userSpaceOnUse"><path d={`M${G} 0H0V${G}`} fill="none" stroke="#dbe3ee" strokeWidth="1" /></pattern></defs>
      <rect x="0" y="0" width={W} height={H} fill="url(#tsim-grid)" rx="10" />
      <polygon points={P.map((p) => `${p.x},${p.y}`).join(' ')} fill="rgba(37,99,235,.06)" stroke="#1e3a5f" strokeWidth="2.2" strokeLinejoin="round" />
      {P.map((v, i) => {
        const p = P[(i + 1) % 3], q = P[(i + 2) % 3];
        const r = Math.min(24, 0.38 * Math.min(len(i, (i + 1) % 3), len(i, (i + 2) % 3)));
        return <path key={'w' + i} d={arcPath(v, p, q, r)} fill={COLORS[i]} fillOpacity=".22" stroke={COLORS[i]} strokeWidth="1.6" />;
      })}
      {P.map((v, i) => {
        const p = P[(i + 1) % 3], q = P[(i + 2) % 3];
        const u = (a) => { const dx = a.x - v.x, dy = a.y - v.y, m = Math.hypot(dx, dy); return { x: dx / m, y: dy / m }; };
        const u1 = u(p), u2 = u(q);
        let bx = u1.x + u2.x, by = u1.y + u2.y; const bm = Math.hypot(bx, by) || 1; bx /= bm; by /= bm;
        const half = t[i] * Math.PI / 360, txt = deg[i] + '°', w = txt.length * 8, h = 14;
        const ext = (nx, ny) => Math.abs(nx) * w / 2 + Math.abs(ny) * h / 2;
        const need = Math.max(ext(-u1.y, u1.x), ext(-u2.y, u2.x)) + 3;
        const reach = Math.hypot(inc.x - v.x, inc.y - v.y);
        let x, y;
        const r = Math.min(24, 0.38 * Math.min(len(i, (i + 1) % 3), len(i, (i + 2) % 3)));
        const d = Math.max(r + ext(bx, by) + 4, need / Math.max(Math.sin(half), 0.05));
        if (d <= reach * 1.1) { x = v.x + bx * d; y = v.y + by * d; }
        else { // too sharp to hold the number inside: just outside the corner
          let ox = v.x - c.x, oy = v.y - c.y; const om = Math.hypot(ox, oy) || 1; ox /= om; oy /= om;
          const dd = 30 + ext(ox, oy); x = v.x + ox * dd; y = v.y + oy * dd;
        }
        return <text key={'t' + i} className="tsim-val" x={x} y={y} fill={COLORS[i]} textAnchor="middle" dominantBaseline="central">{txt}</text>;
      })}
      {P.map((v, i) => {
        const dx = v.x - c.x, dy = v.y - c.y, m = Math.hypot(dx, dy) || 1;
        const lx = v.x + dx / m * 15, ly = v.y + dy / m * 15;
        return <text key={'l' + i} className="tsim-let" x={Math.max(8, Math.min(W - 8, lx))} y={Math.max(9, Math.min(H - 9, ly))} textAnchor="middle" dominantBaseline="central">{NAMES[i]}</text>;
      })}
      {P.map((v, i) => <g key={'h' + i} className={`tsim-h ${drag === i ? 'on' : ''}`} tabIndex={0} role="slider"
        aria-label={`קודקוד ${NAMES[i]}, זווית ${deg[i]} מעלות`} aria-valuenow={deg[i]} aria-valuemin={0} aria-valuemax={180}
        onPointerDown={down(i)} onKeyDown={key(i)}>
        <circle className="tsim-ring" cx={v.x} cy={v.y} r="13" fill="none" stroke={COLORS[i]} />
        <circle cx={v.x} cy={v.y} r="22" fill="transparent" />
        <circle className="tsim-dot" cx={v.x} cy={v.y} r="8" fill={COLORS[i]} />
      </g>)}
    </svg>
    <div className="tsim-side">
      <div className="tsim-rows" dir="ltr">
        {deg.map((d, i) => <div key={i} className="tsim-row"><bdi dir="ltr" style={{ color: COLORS[i] }}>∢{NAMES[i]}</bdi><b style={{ color: COLORS[i] }}>{d}°</b></div>)}
        <div className="tsim-row tsim-total"><span>סכום</span><b>180°</b></div>
      </div>
      <svg className="tsim-semi" viewBox="0 0 120 64" aria-hidden="true">{semi}<line x1="6" y1="56" x2="114" y2="56" stroke="#1e3a5f" strokeWidth="1.5" /></svg>
      <p className="tsim-cap">שלוש הזוויות יחד הן תמיד חצי סיבוב: 180°</p>
    </div>
  </div>;
}
