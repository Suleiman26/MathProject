'use client';
/* Levelling columns cube by cube (qtypes st-2-3-e; plan-data-grid.md A "cubes" + Fable MUST A5): tap a high column, then a low one
   = one cube moves, so the total never changes. A cube moves only to a column at least 2 lower, so every move helps and levelling
   always ends by itself; between equal columns (or 1 apart) nothing happens and both shake. It cannot go wrong, so it is not a
   question: no step card, no feedback class, nothing counted (./data-core.js tapCube).
     <CubeStep start={[3, 7, 5, 9]} ask over(moves) → text onEnd />     a StepRun "own" step: onEnd('done') when all are level
     <CubesPic list />                                                   the same picture, still
   The picture is as high as the tallest column of the start (rows) and keeps that height while the cubes move.
   The cubes that moved are painted dark. Styles: src/styles/qt-data.css (qd-). */
import React, { useEffect, useRef, useState } from 'react';
import '@/styles/qt-data.css';
import { Glued } from '../../topics/statistics/more-ui';
import { tapCube, isLevel, canGive } from './data-core';

const W = 288, S = 20, G = 1.5, TOP = 24;
const stacksOf = (list) => list.map((h, c) => Array.from({ length: h }, (_, k) => ({ id: `${c}-${k}`, moved: false })));

export function CubesPic({ list, stacks = stacksOf(list), rows = Math.max(...stacks.map((s) => s.length)), from = -1, shake, level, onTap }) {
  const BASE = TOP + rows * (S + G), H = BASE + 8, n = stacks.length, slot = (W - 8) / n, cx = (i) => 4 + slot * (i + 0.5), hs = stacks.map((s) => s.length), y = (k) => BASE - (k + 1) * (S + G);
  const bw = 23;
  const all = stacks.flatMap((s, c) => s.map((q, k) => ({ ...q, c, k, up: c === from && k === s.length - 1 }))).sort((a, b) => (a.id < b.id ? -1 : 1));   // a fixed order: a cube that moves is the same node
  const word = (i) => `עמודה ${i + 1}, ${hs[i]} קוביות`;
  return (
    <div className={`qd-box is-cubes${onTap ? '' : ' is-locked'}`}>
      <svg className="qd-svg" viewBox={`0 0 ${W} ${H}`} direction="ltr" role="group" aria-label="עמודות של קוביות">
        <g className="qd-axis"><line x1="4" x2={W - 4} y1={BASE + 1} y2={BASE + 1} /></g>
        {from >= 0 && hs.map((h, i) => canGive(hs, from, i) && <rect key={i} className="qd-ghost" x={cx(i) - bw / 2} y={y(h)} width={bw} height={S} rx="4" />)}
        {all.map((q) => <rect key={q.id} className={`qd-cube${q.moved ? ' is-moved' : ''}${q.up ? ' is-up' : ''}${shake && shake.cols.includes(q.c) ? ` is-shake${shake.n % 2}` : ''}`} width={bw} height={S} rx="4.5" style={{ transform: `translate(${cx(q.c) - bw / 2}px, ${y(q.k) - (q.up ? 5 : 0)}px)` }} />)}
        {level && <line className="qd-mean" x1="4" x2={W - 4} y1={y(hs[0] - 1)} y2={y(hs[0] - 1)} />}
        {hs.map((h, i) => <text key={i} className="qd-h" x={cx(i)} y={y(h - 1) - (i === from ? 11 : from >= 0 && canGive(hs, from, i) ? S + 6 : 6)}>{h}</text>)}
        {onTap && hs.map((h, i) => (
          <rect
            key={i} className="qd-hit" x={cx(i) - slot / 2} y="0" width={slot} height={H} rx="8" role="button" tabIndex={0} aria-pressed={i === from} aria-label={word(i)}
            onClick={() => onTap(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) onTap(i); } }}
          />
        ))}
      </svg>
    </div>
  );
}

export default function CubeStep({ start, ask, over, onEnd }) {
  const [st, setSt] = useState(() => ({ stacks: stacksOf(start), from: -1, moves: 0, shake: null }));
  const list = st.stacks.map((s) => s.length), level = isLevel(list);
  const ended = useRef(false);
  useEffect(() => { if (level && !ended.current) { ended.current = true; onEnd('done'); } });
  function tap(i) {
    if (level) return;
    const r = tapCube(list, st.from, i);
    let stacks = st.stacks;
    if (r.moved) {
      stacks = stacks.map((s) => s.slice());
      stacks[i].push({ ...stacks[st.from].pop(), moved: true });
    }
    setSt({ stacks, from: r.from, moves: st.moves + (r.moved ? 1 : 0), shake: r.shake ? { cols: r.shake, n: (st.shake ? st.shake.n : 0) + 1 } : null });
  }
  return (
    <div className="qd qd-free">
      <p className="qd-ask"><Glued text={level ? over(st.moves) : ask} /></p>
      <CubesPic stacks={st.stacks} rows={Math.max(...start)} from={st.from} shake={st.shake} level={level} onTap={level ? null : tap} />
    </div>
  );
}
