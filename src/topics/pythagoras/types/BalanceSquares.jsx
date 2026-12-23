'use client';
/* qtype py-1-1-d "מאזנים את הריבועים" (chapter 1): geoDrag (C on the crossings of dot paper, a square with its area on every side), then
   which angle is at C; its right-angle mark comes only after that answer. Logic: ./balance-squares.js. Styles: src/styles/qt-py-1-1-d.css (pbs-) */
import React from 'react';
import '@/styles/qt-py-1-1-d.css';
import StepRun from '../../statistics/more-run';
import { geoDrag } from '@/components/geo/GeoDrag';
import { toScreen } from '@/components/geo/geo-core';
import { OPTS, TEXT, dragProps, makeDeck, scene, why, wrong } from './balance-squares';

const r1 = (n) => Math.round(n * 10) / 10;
const pts = (P) => P.map((p) => p.map(r1).join(',')).join(' ');
/** the corner of the right-angle mark at C: 17px, so it stands clear of the handle on C */
function markOf(C, A, B, k = 17) {
  const u = (P) => { const d = [P[0] - C[0], P[1] - C[1]], l = Math.hypot(...d); return [d[0] / l * k, d[1] / l * k]; }, a = u(A), b = u(B);
  return `M${r1(C[0] + a[0])} ${r1(C[1] + a[1])}l${r1(b[0])} ${r1(b[1])}l${r1(-a[0])} ${r1(-a[1])}`;
}
const drawer = (b, mark) => function Squares(L, { C }, s) {
  const sc = scene(b, C, L.fit.s), at = (p) => toScreen(L, p), T = sc.tri.map(at);
  return (
    <g className={`pbs-all${s.ok ? ' is-ok' : ''}`} aria-hidden="true">
      {sc.squares.map((q) => <polygon key={q.id} className={`pbs-sq${q.id === 'AB' ? ' is-still' : ''}`} points={pts(q.pts.map(at))} />)}
      <polygon className="pbs-tri" points={pts(T)} />
      {mark && <path className="pbs-mark" d={markOf(T[2], T[0], T[1])} />}
      {sc.squares.map((q) => {
        const [x, y] = at(q.at).map(r1), w = String(q.area).length * 9 + 4;
        return (
          <g key={q.id} className={`pbs-num${q.id === 'AB' ? ' is-still' : ''}`}>
            {q.area > 2 && <rect x={x - w / 2} y={y - 9} width={w} height="18" rx="5" />}
            <text x={x} y={y} style={{ fontSize: q.size }} textAnchor="middle" dominantBaseline="central">{q.area}</text>
          </g>
        );
      })}
      {sc.letters.map((l) => { const [x, y] = at(l.at).map(r1); return <text key={l.name} className="pbs-letter" x={x} y={y} textAnchor="middle" dominantBaseline="central">{l.name}</text>; })}
    </g>
  );
};
const view = (c, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  steps: [
    geoDrag({ ...c.drag, draw: st[1] ? c.marked : c.plain }),
    { kind: 'choice', label: TEXT.labels[1], ask: TEXT.ask2, opts: OPTS, right: 'right', why, wrong },
  ],
});
const deck = () => { const next = makeDeck(); return () => { const c = next(); return { ...c, drag: dragProps(c), plain: drawer(c.b, false), marked: drawer(c.b, true) }; }; };
export default function BalanceSquares() { return <StepRun makeDeck={deck} view={view} cls="pbs" />; }
