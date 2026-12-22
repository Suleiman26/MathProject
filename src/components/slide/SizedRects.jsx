'use client';
/* Rectangles drawn to scale for a slider step (src/components/slide; qtypes ea-6-5-e, ea-6-2-d). One fixed scale and one fixed
   frame, so moving the slider changes the shapes and never the size of the picture.
     box    [w, h] the largest drawing in units; px = the height it gets (or 236 wide, whichever comes first)
     rects  [{ x, y, w, h, tone, text? }]  tone: 'part' (the coloured part) · 'plain' · 'hole' (dashed); the text only where it fits
     cuts   [{ x } | { y }]  dashed grey lines: the last cut that was checked; over: [w, h] of the figure they cross
     lens   [{ side: 't' | 'b' | 'l' | 'r', from, to, at, t }]  a length: a thin mark OUTSIDE the shape, its number beyond it
   No number ever lies on a line. Styles: src/styles/qt-slide-pics.css (prefix qsr-). */
import React from 'react';
import '@/styles/qt-slide-pics.css';

const G = 25, W = 288;
function Len({ side, from, to, at, t }) {
  const h = side === 'b' || side === 't', o = side === 'b' || side === 'r' ? 1 : -1, p = at + o * 7, m = (from + to) / 2;
  const L = (a, b, c, d) => <line x1={h ? a : b} y1={h ? b : a} x2={h ? c : d} y2={h ? d : c} />;
  return (
    <g className="qsr-len">
      {L(from + 1, p, to - 1, p)}{L(from + 1, p - 3, from + 1, p + 3)}{L(to - 1, p - 3, to - 1, p + 3)}
      <text x={h ? m : p + o * 12} y={h ? p + o * 11 : m} textAnchor="middle" dominantBaseline="central">{t}</text>
    </g>
  );
}
/** does a number fit in a w × h px rectangle */
const fits = (t, w, h) => w >= String(t).length * 8.6 + 6 && h >= 20;

export default function SizedRects({ box, px = 168, rects, cuts = [], lens = [], over, alt }) {
  const u = Math.min(px / box[1], 236 / box[0]), H = box[1] * u, [w, h] = over || box;
  const s = (v) => +(v * u).toFixed(2);
  return (
    <svg className="qsr" viewBox={`0 0 ${W} ${+(H + 2 * G).toFixed(1)}`} role="img" aria-label={alt}>
      <g transform={`translate(${((W - w * u) / 2).toFixed(1)} ${(G + (H - h * u) / 2).toFixed(1)})`}>
        {rects.map((r, i) => <rect key={i} className={`qsr-r is-${r.tone}`} x={s(r.x)} y={s(r.y)} width={s(r.w)} height={s(r.h)} />)}
        {cuts.map((c, i) => (c.x != null ? <line key={i} className="qsr-cut" x1={s(c.x)} x2={s(c.x)} y1="0" y2={s(h)} /> : <line key={i} className="qsr-cut" y1={s(c.y)} y2={s(c.y)} x1="0" x2={s(w)} />))}
        {rects.map((r, i) => (r.text != null && fits(r.text, s(r.w), s(r.h)) ? <text key={i} className={`qsr-t${r.tone === 'plain' ? ' is-plain' : ''}`} x={s(r.x + r.w / 2)} y={s(r.y + r.h / 2)} textAnchor="middle" dominantBaseline="central">{r.text}</text> : null))}
        {lens.map((l) => <Len key={`${l.side}${l.from}`} side={l.side} from={s(l.from)} to={s(l.to)} at={s(l.at)} t={l.t} />)}
      </g>
    </svg>
  );
}
