'use client';
/* Display kit for the angles-parallel drawings (fixes board #101 + #103). Design only: no maths here.
   - Ang / Mx: the classroom angle sign "∢" drawn as a small inline SVG (Rubik has no such glyph; the same
     drawing as the proofs section's sign) inside a left-to-right maths island, so "∢1 = 105°" never flips in
     Hebrew text.
   - AngleMark / AngleTag: a marked angle (filled sector + bold arc) and its label (the angle's number in a
     badge, plus its value / "?" / expression further out, away from the lines).
   Angles are in degrees, counter-clockwise from +x with y pointing up (like the topic's arcPath). */
import React from 'react';

export const HL = { fill: '#fcd34d', fillOpacity: 0.62, arc: '#d97706', badge: '#b45309', text: '#92400e' };
export const SEL = { fill: '#86efac', fillOpacity: 0.55, arc: '#16a34a', badge: '#15803d', text: '#166534' };
export const PLAIN = '#64748b';

const P = (cx, cy, r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
};

export function sectorPath(cx, cy, r, start, end) {
  const [sx, sy] = P(cx, cy, r, start);
  const [ex, ey] = P(cx, cy, r, end);
  const large = end - start > 180 ? 1 : 0;
  return `M${cx},${cy} L${sx},${sy} A${r},${r} 0 ${large} 0 ${ex},${ey} Z`;
}
export function arcOnly(cx, cy, r, start, end) {
  const [sx, sy] = P(cx, cy, r, start);
  const [ex, ey] = P(cx, cy, r, end);
  const large = end - start > 180 ? 1 : 0;
  return `M${sx},${sy} A${r},${r} 0 ${large} 0 ${ex},${ey}`;
}

/** A marked angle: a soft filled sector and a bold arc on its rim. */
export function AngleMark({ cx, cy, r, start, end, col = HL }) {
  if (end - start < 0.5) return null;
  return (
    <g className="ap-mark">
      <path d={sectorPath(cx, cy, r, start, end)} fill={col.fill} fillOpacity={col.fillOpacity} stroke="none" />
      <path d={arcOnly(cx, cy, r, start, end)} fill="none" stroke={col.arc} strokeWidth={3} strokeLinecap="round" />
    </g>
  );
}

function anchorFor(mid) {
  const a = (mid * Math.PI) / 180;
  const c = Math.cos(a), s = Math.sin(a);
  return { anchor: c > 0.35 ? 'start' : c < -0.35 ? 'end' : 'middle', baseline: s > 0.35 ? 'auto' : s < -0.35 ? 'hanging' : 'middle' };
}

/** An angle's label. `marked`: the number sits in a coloured badge; otherwise a quiet grey number.
    `value` (optional): "105°", "?" or "(2x + 10)°", written just outside the badge, pointing away from the vertex. */
export function AngleTag({ cx, cy, mid, r, n, value, marked, col = HL, size = 1, valueOpacity = 1, sub, flat }) {
  const [bx, by] = P(cx, cy, r, mid);
  // flat: the value sits beside the badge (left or right), never above/below it — used between two close lines
  const right = Math.cos((mid * Math.PI) / 180) >= 0;
  const { anchor, baseline } = flat ? { anchor: right ? 'start' : 'end', baseline: 'middle' } : anchorFor(mid);
  const [vx, vy] = flat ? [bx + (right ? 1 : -1) * 15 * size, by] : P(cx, cy, r + 14 * size, mid);
  const ask = value === '?';
  return (
    <g className="ap-tag">
      {marked ? (
        <>
          <circle cx={bx} cy={by} r={10 * size} fill={col.badge} stroke="#fff" strokeWidth={2} />
          <text x={bx} y={by} textAnchor="middle" dominantBaseline="central" fontSize={12.5 * size} fontWeight="800" fill="#fff" stroke="none">{n}</text>
        </>
      ) : (
        <text x={bx} y={by} textAnchor="middle" dominantBaseline="central" fontSize={12.5 * size} fontWeight="700" fill={PLAIN}>{n}</text>
      )}
      {value != null && value !== '' && (
        ask ? (
          <g opacity={valueOpacity}>
            <AskChip x={vx} y={vy} anchor={anchor} baseline={baseline} size={size} col={col} />
          </g>
        ) : (
          <text x={vx} y={vy} textAnchor={anchor} dominantBaseline={baseline} fontSize={13 * size} fontWeight="800" fill={marked ? col.text : PLAIN} opacity={valueOpacity} style={{ direction: 'ltr', unicodeBidi: 'plaintext' }}>{value}</text>
        )
      )}
      {sub && (Math.sin((mid * Math.PI) / 180) > 0
        ? <text x={bx} y={by - 13 * size} textAnchor="middle" dominantBaseline="auto" fontSize={11.5} fontWeight="700" fill={marked ? col.text : PLAIN}>{sub}</text>
        : <text x={bx} y={by + 13 * size} textAnchor="middle" dominantBaseline="hanging" fontSize={11.5} fontWeight="700" fill={marked ? col.text : PLAIN}>{sub}</text>)}
    </g>
  );
}

/* The asked angle's "?": a small dashed chip, so it reads as "this is what you find". */
function AskChip({ x, y, anchor, baseline, size, col }) {
  const w = 20 * size, h = 20 * size;
  const left = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
  const top = baseline === 'auto' ? y - h : baseline === 'hanging' ? y : y - h / 2;
  return (
    <g>
      <rect x={left} y={top} width={w} height={h} rx={6} fill="#fff" stroke={col.arc} strokeWidth={1.6} strokeDasharray="3 2.4" />
      <text x={left + w / 2} y={top + h / 2 + 0.5} textAnchor="middle" dominantBaseline="central" fontSize={13 * size} fontWeight="800" fill={col.text} stroke="none">?</text>
    </g>
  );
}

/** The two "parallel" chevrons on a line (as drawn in class), pointing right, centred at (x, y). */
export function ParallelTicks({ x, y, color }) {
  const d = (dx) => `M${x + dx - 3.5},${y - 5} L${x + dx + 2.5},${y} L${x + dx - 3.5},${y + 5}`;
  return <path d={`${d(-4)} ${d(4)}`} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />;
}

/** The classroom angle sign. */
export function AngleSign() {
  return (
    <svg className="ap-sign" viewBox="0 0 20 16" data-mp-keep="" role="img" aria-label="זווית" focusable="false">
      <path d="M17 2L3 14h15" />
      <path d="M13 14A10 10 0 0 0 10.6 7.5" />
    </svg>
  );
}
/** "AB ∥ CD" (board #104): Rubik has no "∥" glyph either, so the two strokes are drawn. */
export function ParallelOf({ a = 'AB', b = 'CD' }) {
  return (
    <span className="ap-m">{a}
      <svg className="ap-par" viewBox="0 0 14 16" data-mp-keep="" role="img" aria-label="מקביל ל" focusable="false"><path d="M6 1.5L3 14.5M11 1.5L8 14.5" /></svg>
      {b}</span>
  );
}
/** "∢n" as one left-to-right island. */
export function Ang({ n }) {
  return <span className="ap-m"><AngleSign />{n}</span>;
}
/** The task in two ordered rows (Abed 2026-11-28: "the given and the question are stuck together"):
    נתון: <given>   /   מצאו: <find>. given may be a list (each item its own island).
    claim (board #104, true/false exercises): a "טענה" row between them. */
export function Task({ given, find, claim }) {
  const gs = Array.isArray(given) ? given : [given];
  return (
    <div className="ap-task">
      <div className="ap-task-row"><span className="ap-task-lbl">נתון</span><span className="ap-task-vals">{gs.map((g, i) => <span key={i} className="ap-task-val">{g}</span>)}</span></div>
      {claim && <div className="ap-task-row is-claim"><span className="ap-task-lbl">טענה</span><span className="ap-task-vals"><span className="ap-task-val">{claim}</span></span></div>}
      <div className="ap-task-row is-find"><span className="ap-task-lbl">מצאו</span><span className="ap-task-vals"><span className="ap-task-val">{find}</span></span></div>
    </div>
  );
}
/** A left-to-right maths island ("∢1 = 105°", "∢1 + ∢2 = 180°"). */
export function Mx({ children }) {
  return <span className="ap-m">{children}</span>;
}
