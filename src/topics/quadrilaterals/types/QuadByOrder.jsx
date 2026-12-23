'use client';
/* qtype qd-0-1-d "מרובע לפי הזמנה" (chapter 0): geoDrags, two goals on one drawing that stays: B and C are dragged, the four angles are read under
   it. Logic: ./quad-by-order.js. Styles: src/styles/qt-qd-0-1-d.css (qbo-) */
import React from 'react';
import '@/styles/qt-qd-0-1-d.css';
import { QdRun } from './qd-ui';
import { geoDrags } from '@/components/geo/GeoDrag';
import { arcPath, sectorPath, toScreen } from '@/components/geo/geo-core';
import { A, D, TEXT, angles, crossed, dragProps, makeDeck } from './quad-by-order';

const r1 = (n) => Math.round(n * 10) / 10;
const to = (v, p) => { const d = [p[0] - v[0], p[1] - v[1]], l = Math.hypot(...d) || 1; return [d[0] / l, d[1] / l]; };
/** the quadrilateral of now, an arc in every angle (the angle of more than 180° is filled, so it is clear on which side it lies) */
function draw(L, at, s) {
  const P = [A, at.B, at.C, D].map((p) => toScreen(L, p)), cut = crossed(at), v = angles(at);
  return (
    <g className={`qbo${s.ok ? ' is-ok' : ''}${cut ? ' is-cut' : ''}`} aria-hidden="true">
      <polygon className="qbo-body" points={P.map((p) => p.map(r1).join(',')).join(' ')} />
      {v && P.map((p, i) => {
        const a = to(p, P[(i + 3) % 4]), b = to(p, P[(i + 1) % 4]), big = v[i] > 180, r = i === 1 || i === 2 ? 22 : 17;
        return <React.Fragment key={i}>{big && <path className="qbo-big" d={sectorPath(p, a, b, r, true)} />}{v[i] !== 180 && <path className="qbo-arc" d={arcPath(p, a, b, r, big)} />}</React.Fragment>;
      })}
      {[['A', P[0]], ['D', P[3]]].map(([n, p]) => (
        <React.Fragment key={n}><circle className="qbo-pin" cx={r1(p[0])} cy={r1(p[1])} r="4" /><text className="qbo-name" x={r1(p[0])} y={r1(p[1] - 16)} textAnchor="middle" dominantBaseline="central">{n}</text></React.Fragment>
      ))}
    </g>
  );
}
const view = (c) => ({ title: TEXT.title, lesson: TEXT.lesson, steps: [geoDrags({ ...c.drag, draw })] });
const deck = () => { const next = makeDeck(); return () => { const c = next(); return { ...c, drag: dragProps(c) }; }; };
export default function QuadByOrder() { return <QdRun makeDeck={deck} view={view} cls="qbo-run" />; }
