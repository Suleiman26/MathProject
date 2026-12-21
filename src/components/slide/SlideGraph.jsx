'use client';
/* The picture of a slider step on axes (src/components/slide, qtypes slider plan 2026-12-21). One fixed window that covers every
   place of the slider, drawn 1:1 on a 320px phone; whole grid, a number every 2 units, so it stays readable there.
     curves  [{ f: (x) => y, tone, key }]  tone: 'base' (given, dashed) · 'tested' (the student's last checked one, grey) ·
             'live' (follows the open slider) · 'ok' (the right one)
     points  [{ x, y, ok }]                a given point; ok = the curve is on it
     mark    the slider's own number: a dot on the y axis with a short bar to its right (the numbers stand on the left)
     keys    [{ tone, math }]              what each line is, UNDER the picture: no text ever lies on a line */
import React from 'react';
import '@/styles/qt-slide.css';
import { M } from '../../topics/new/rich';
import { show } from './slide-core';

const U = 13.5, PAD = 13;

export default function SlideGraph({ x = [-8, 8], y = [-8, 8], curves = [], points = [], mark, keys = [], alt }) {
  const X = (v) => PAD + (v - x[0]) * U, Y = (v) => PAD + (y[1] - v) * U;
  const W = X(x[1]) + PAD, H = Y(y[0]) + PAD;
  const all = ([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const path = (f) => {
    let d = '', on = false;
    for (let i = 0; i <= 640; i++) {
      const t = x[0] + ((x[1] - x[0]) * i) / 640, v = f(t);
      if (v < y[0] - 0.25 || v > y[1] + 0.25) { on = false; continue; }
      d += `${on ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(v).toFixed(1)}`; on = true;
    }
    return d;
  };
  const num = (v) => v !== 0 && v % 2 === 0;
  return (
    <figure className="qsl-fig">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={alt}>
        {all(x).map((v) => <line key={`x${v}`} x1={X(v)} x2={X(v)} y1={Y(y[1])} y2={Y(y[0])} className="qsl-grid" />)}
        {all(y).map((v) => <line key={`y${v}`} x1={X(x[0])} x2={X(x[1])} y1={Y(v)} y2={Y(v)} className="qsl-grid" />)}
        <path d={`M${X(x[0])} ${Y(0)}H${X(x[1]) + 6}M${X(0)} ${Y(y[0])}V${Y(y[1]) - 6}`} className="qsl-axis" />
        <path d={`M${X(x[1]) + 11} ${Y(0)}l-7 -4v8zM${X(0)} ${Y(y[1]) - 11}l-4 7h8z`} className="qsl-arrow" />
        {curves.map((c) => <path key={c.key || c.tone} d={path(c.f)} className={`qsl-curve is-${c.tone}`} />)}
        {all(x).filter(num).map((v) => <text key={`nx${v}`} x={X(v)} y={Y(0) + 12} textAnchor="middle" className="qsl-num">{show(v)}</text>)}
        {all(y).filter(num).map((v) => <text key={`ny${v}`} x={X(0) - 5} y={Y(v) + 3.5} textAnchor="end" className="qsl-num">{show(v)}</text>)}
        <text x={X(x[1]) + 5} y={Y(0) - 7} textAnchor="end" className="qsl-name">x</text>
        <text x={X(0) + 8} y={Y(y[1]) - 2} className="qsl-name">y</text>
        {mark != null && (
          <g className="qsl-mark" style={{ transform: `translateY(${Y(mark)}px)` }}>
            <line x1={X(0)} x2={X(0) + 11} y1="0" y2="0" />
            <circle cx={X(0)} cy="0" r="4.6" />
          </g>
        )}
        {points.map((p) => <circle key={`${p.x},${p.y}`} cx={X(p.x)} cy={Y(p.y)} r="5.2" className={`qsl-pt${p.ok ? ' is-ok' : ''}`} />)}
      </svg>
      {keys.length > 0 && (
        <figcaption className="qsl-keys" dir="ltr">
          {keys.map((k) => <span key={k.tone} className="qsl-key"><i className={`qsl-dash is-${k.tone}`} aria-hidden="true" /><M s={k.math} /></span>)}
        </figcaption>
      )}
    </figure>
  );
}
