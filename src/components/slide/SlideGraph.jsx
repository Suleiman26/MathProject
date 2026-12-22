'use client';
/* The picture of a slider step on axes (src/components/slide, qtypes slider plan 2026-12-21). One fixed window that covers every
   place of the slider, drawn 1:1 on a 320px phone; whole grid, a number every 2 units, so it stays readable there.
     curves  [{ f: (x) => y, tone, key }]  tone: 'base' (given, dashed) · 'tested' (the student's last checked one, grey) ·
             'live' (follows the open slider) · 'ok' (the right one)
     points  [{ x, y, ok }]                a given point; ok = the curve is on it
     mark    the slider's own number: a dot on the y axis (the axis numbers stand clear, on the left)
     keys    [{ tone, math }]              what each line is, UNDER the picture
   No text ever lies on a line: an axis number that a drawn curve or point would touch is left out (./slide-graph.js). */
import React from 'react';
import '@/styles/qt-slide.css';
import { M } from '../../topics/new/rich';
import { show } from './slide-core';
import { DOT, frame, names, standing, trace } from './slide-graph';

export default function SlideGraph({ x = [-8, 8], y = [-8, 8], curves = [], points = [], mark, keys = [], alt }) {
  const { X, Y, W, H } = frame(x, y), nm = names(x, y);
  const all = ([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const path = (f) => trace(f, x, y).map((q, i, l) => (q ? `${l[i - 1] ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}` : '')).join('');
  return (
    <figure className="qsl-fig">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={alt}>
        {all(x).map((v) => <line key={`x${v}`} x1={X(v)} x2={X(v)} y1={Y(y[1])} y2={Y(y[0])} className="qsl-grid" />)}
        {all(y).map((v) => <line key={`y${v}`} x1={X(x[0])} x2={X(x[1])} y1={Y(v)} y2={Y(v)} className="qsl-grid" />)}
        <path d={`M${X(x[0])} ${Y(0)}H${X(x[1]) + 6}M${X(0)} ${Y(y[0])}V${Y(y[1]) - 6}`} className="qsl-axis" />
        <path d={`M${X(x[1]) + 11} ${Y(0)}l-7 -4v8zM${X(0)} ${Y(y[1]) - 11}l-4 7h8z`} className="qsl-arrow" />
        {curves.map((c) => <path key={c.key || c.tone} d={path(c.f)} className={`qsl-curve is-${c.tone}`} />)}
        {standing({ x, y, curves, points }).map((n) => <text key={n.axis + n.v} x={n.at[0]} y={n.at[1]} textAnchor={n.axis === 'x' ? 'middle' : 'end'} className="qsl-num">{show(n.v)}</text>)}
        <text x={nm.x[0]} y={nm.x[1]} textAnchor="end" className="qsl-name">x</text>
        <text x={nm.y[0]} y={nm.y[1]} className="qsl-name">y</text>
        {mark != null && (
          <g className="qsl-mark" style={{ transform: `translateY(${Y(mark)}px)` }}>
            <circle cx={X(0)} cy="0" r={DOT} />
          </g>
        )}
        {points.map((p) => <circle key={`${p.x},${p.y}`} cx={X(p.x)} cy={Y(p.y)} r={DOT} className={`qsl-pt${p.ok ? ' is-ok' : ''}`} />)}
      </svg>
      {keys.length > 0 && (
        <figcaption className="qsl-keys" dir="ltr">
          {keys.map((k) => <span key={k.tone} className="qsl-key"><i className={`qsl-dash is-${k.tone}`} aria-hidden="true" /><M s={k.math} /></span>)}
        </figcaption>
      )}
    </figure>
  );
}
