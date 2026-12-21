'use client';
/* The picture of "מסגרת ושביל" (qtypes qs-6-1-g): a rectangle a (across) × b (down), the strip of width x on the sides
   that have one, and for PATH3 the wall (a thick brick bar with the word קיר) on the side that has none. A fixed look, not
   to scale. Every label sits inside its own area (a and b inside the rectangle beside their sides, x inside each strip),
   never on a line. Styles: src/styles/qt-qs-6-1-g.css (q61g-). */
import React from 'react';

const S = 30, WALL = 22;
export default function FramePic({ it }) {
  const { kind, wall, a, b } = it;
  const w = a > b ? 170 : 124, h = a > b ? 104 : 140; // the inner rectangle
  const on = kind === 'FRAME' ? { t: 1, b: 1, l: 1, r: 1 } : kind === 'PATH2' ? { b: 1, r: 1 }
    : wall === 'TOP' ? { b: 1, l: 1, r: 1 } : { t: 1, b: 1, r: 1 };
  const W = 270, H = h + 2 * S + 8, x0 = (W - w) / 2, y0 = (H - h) / 2;
  const L = x0 - (on.l ? S : 0), T = y0 - (on.t ? S : 0), R = x0 + w + (on.r ? S : 0), B = y0 + h + (on.b ? S : 0);
  const mid = { x: x0 + w / 2, y: y0 + h / 2 };
  const word = kind === 'FRAME' ? 'מסגרת' : 'שביל';
  const added = [on.t && 'למעלה', on.b && 'למטה', on.r && 'מימין', on.l && 'משמאל'].filter(Boolean).join(', ');
  const alt = `מלבן ${a} על ${b}, ${word} ברוחב x: ${added}${kind === 'PATH3' ? `. קיר ${wall === 'TOP' ? 'למעלה' : 'משמאל'}` : ''}`;
  return (
    <svg className="q61g-pic" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={alt}>
      <rect className="q61g-strip" x={L} y={T} width={R - L} height={B - T} rx="3" />
      <rect className={`q61g-in${kind === 'FRAME' ? '' : ' is-garden'}`} x={x0} y={y0} width={w} height={h} />
      {kind === 'PATH3' && (wall === 'TOP' ? (
        <g><rect className="q61g-wall" x={L - 8} y={y0 - WALL} width={R - L + 16} height={WALL} /><text className="q61g-wt" x={mid.x} y={y0 - WALL / 2}>קיר</text></g>
      ) : (
        <g><rect className="q61g-wall" x={x0 - WALL} y={T - 8} width={WALL} height={B - T + 16} /><text className="q61g-wt" x={x0 - WALL / 2} y={mid.y} transform={`rotate(-90 ${x0 - WALL / 2} ${mid.y})`}>קיר</text></g>
      ))}
      <text className="q61g-n" x={mid.x} y={y0 + h - 14}>{a}</text>
      <text className="q61g-n" x={x0 + w - 18} y={mid.y}>{b}</text>
      {on.t && <text className="q61g-x" x={mid.x} y={y0 - S / 2}>x</text>}
      {on.b && <text className="q61g-x" x={mid.x} y={y0 + h + S / 2}>x</text>}
      {on.l && <text className="q61g-x" x={x0 - S / 2} y={mid.y}>x</text>}
      {on.r && <text className="q61g-x" x={x0 + w + S / 2} y={mid.y}>x</text>}
    </svg>
  );
}
