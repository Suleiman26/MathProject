'use client';
/* The dots of the shared data step (./DataStep.jsx, look 'dots'): the data stand over an axis, each with its number; a ring stays
   where a dot stood at the start. A tap only chooses (the nearest dot), a drag or − / + moves. facts (once the step is over): the
   range as a bracket over the dots and the mean as a mark under the axis. */
import React, { useRef } from 'react';
import { useDrag } from '../geo/Handle';
import { nearestDot } from './data-core';

const W = 288, X0 = 16, X1 = 272, Y = 74, AX = 94, H = 138;

export default function DotsPic({ list, from, sel, locked, tone, min, max, facts, onPick, onSet, onCheck }) {
  const u = (X1 - X0) / (max - min), x = (v) => X0 + (v - min) * u;
  const g = useRef(null), grab = useRef(null);
  const dragging = useDrag(g, {
    enabled: !locked,
    onStart: (q) => { if (!q) return; const i = nearestDot(list, min + (q[0] - X0) / u); grab.current = { i, dx: q[0] - x(list[i]) }; onPick(i); },
    onMove: (q) => { const h = grab.current; if (h) onSet(h.i, min + (q[0] - h.dx - X0) / u); },
    onEnd: () => { grab.current = null; },
  });
  const keys = (e, i) => {
    const v = list[i], go = { ArrowRight: v + 1, ArrowUp: v + 1, ArrowLeft: v - 1, ArrowDown: v - 1, Home: min, End: max }[e.key];
    if (go !== undefined) { e.preventDefault(); onSet(i, go); return; }
    if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat && onCheck) onCheck(); }
  };
  const ticks = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  let up = false;
  const lift = list.map((v, i) => { up = i > 0 && v - list[i - 1] < 2 && !up; return up; });   // two numbers one step apart: one stands higher
  const a = x(Math.min(...list)), b = x(Math.max(...list));
  return (
    <div className={`qd-box is-dots${locked ? ' is-locked' : ''}${tone ? ` is-${tone}` : ''}`}>
      <svg className="qd-svg" viewBox={`0 0 ${W} ${H}`} direction="ltr" role="group" aria-label="נתונים על ציר">
        <g className="qd-axis">
          <line x1={X0 - 10} x2={X1 + 10} y1={AX} y2={AX} />
          {ticks.map((v) => <line key={v} x1={x(v)} x2={x(v)} y1={AX - (v % 2 ? 2.5 : 4)} y2={AX + (v % 2 ? 2.5 : 4)} />)}
          {ticks.filter((v) => v % 2 === 0).map((v) => <text key={`t${v}`} x={x(v)} y={AX + 17} style={{ textAnchor: 'middle' }}>{v}</text>)}
        </g>
        {from.map((v) => !list.includes(v) && <circle key={v} className="qd-was" cx={x(v)} cy={Y} r="5" />)}
        {facts && (
          <g className="qd-facts">
            <path d={`M${a} 34V26H${b}V34`} /><text x={(a + b) / 2} y="18">{facts.range}</text>
            {/* right-to-left text: its start is on the right */}
            <path className="is-tip" d={`M${x(facts.at)} ${AX + 23}l6 9h-12z`} /><text x={x(facts.at) + (facts.at > (min + max) / 2 ? -11 : 11)} y={AX + 33} style={{ textAnchor: facts.at > (min + max) / 2 ? 'start' : 'end' }}>{facts.mean}</text>
          </g>
        )}
        {list.map((v, i) => (
          <g key={i} className="qd-dot">
            {!locked && i === sel && <circle className={`qd-halo${dragging ? ' is-held' : ''}`} cx={x(v)} cy={Y} r="13" />}
            <circle className="qd-pt" cx={x(v)} cy={Y} r="6.2" />
            <text className="qd-h" x={x(v)} y={Y - (lift[i] ? 29 : 16)}>{v}</text>
          </g>
        ))}
        <g ref={g} className="qd-pts">
          {!locked && list.map((v, i) => (
            <circle
              key={i} className="qd-pt-hit" cx={x(v)} cy={Y} r="22" role="slider" tabIndex={0} aria-label="נתון" aria-valuemin={min} aria-valuemax={max} aria-valuenow={v} aria-valuetext={String(v)}
              onKeyDown={(e) => keys(e, i)} onFocus={() => { if (!grab.current) onPick(i); }}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
