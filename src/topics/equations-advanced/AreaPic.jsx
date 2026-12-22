'use client';
/* Area pictures of two "תרגול נוסף" types (qtypes ea-6-1-d CutPic, ea-6-2-f StripsPic). Only the given lengths are written,
   each beside its own measure mark (never on a line). Drawn to scale: `u` px for one unit, the picture ≤ 288 px wide.
   Styles: src/styles/qt-ea-area.css (qar-*); the strip's move is a CSS transition on `transform` (none with reduced motion). */
import React from 'react';
import '@/styles/qt-ea-area.css';

const G = 24;   // room for a measure mark and its number
/** a length: a thin mark with two ends and its number outside it. side: 'b' under, 't' above, 'l' left, 'r' right */
function Len({ side, from, to, at, t }) {
  const h = side === 'b' || side === 't', o = side === 'b' || side === 'r' ? 1 : -1, p = at + o * 6, m = (from + to) / 2;
  const L = (x1, y1, x2, y2) => <line x1={h ? x1 : y1} y1={h ? y1 : x1} x2={h ? x2 : y2} y2={h ? y2 : x2} />;
  return (
    <g className="qar-len">
      {L(from + 1, p, to - 1, p)}{L(from + 1, p - 3, from + 1, p + 3)}{L(to - 1, p - 3, to - 1, p + 3)}
      <text x={h ? m : p + o * 11} y={h ? p + o * 11 : m} textAnchor="middle" dominantBaseline="central">{t}</text>
    </g>
  );
}

/** the square a with the square b cut from its corner; moved = the strip stands beside the long part (the
    picture then sits in the middle of its height); sides = the new rectangle's lengths are found, so they are written */
export function CutPic({ a, b, moved, sides, label }) {
  const u = Math.min(240 / (a + b), 164 / a), W = 288, A = a * u, B = b * u, c = A - B;
  const x0 = (W - A - B) / 2, shift = moved ? 0 : B / 2, up = moved ? B / 2 : 0;
  return (
    <svg className="qar" viewBox={`0 0 ${W} ${A + 2 * G}`} role="img" aria-label={label}>
      <g className="qar-move" style={{ transform: `translate(${x0 + shift}px, ${G - up}px)` }}>
        <rect className={`qar-hole${moved ? ' is-off' : ''}`} x={c} y={0} width={B} height={B} />
        <rect className="qar-main" x={0} y={B} width={A} height={c} />
        <rect className="qar-strip qar-move" x={0} y={0} width={c} height={B}
          style={{ transform: moved ? `translate(${A + B}px, ${B}px) rotate(90deg)` : 'translate(0px, 0px) rotate(0deg)' }} />
        <Len side="b" from={0} to={A} at={A} t={a} />
        {!moved && <Len side="l" from={0} to={A} at={0} t={a} />}
        {!moved && <Len side="t" from={c} to={A} at={0} t={b} />}
        {!moved && <Len side="r" from={0} to={B} at={A} t={b} />}
        {sides && <Len side="b" from={A} to={A + B} at={A} t={b} />}
        {sides && <Len side="l" from={B} to={A} at={0} t={a - b} />}
      </g>
    </svg>
  );
}

/** the square a under two strips of width b (right and bottom) that cross in the corner; corner = light the corner up */
export function StripsPic({ a, b, corner, label }) {
  const u = 164 / a, W = 288, A = a * u, B = b * u, c = A - B, x0 = (W - A) / 2;
  return (
    <svg className="qar" viewBox={`0 0 ${W} ${A + 2 * G}`} role="img" aria-label={label}>
      <g transform={`translate(${x0} ${G})`}>
        <rect className="qar-main" x={0} y={0} width={A} height={A} />
        <rect className="qar-off" x={c} y={0} width={B} height={A} />
        <rect className="qar-off" x={0} y={c} width={A} height={B} />
        {corner && <rect className="qar-corner" x={c} y={c} width={B} height={B} />}
        <Len side="l" from={0} to={A} at={0} t={a} />
        <Len side="t" from={c} to={A} at={0} t={b} />
        <Len side="r" from={c} to={A} at={A} t={b} />
      </g>
    </svg>
  );
}
