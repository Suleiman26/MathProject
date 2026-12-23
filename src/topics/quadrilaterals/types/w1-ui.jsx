'use client';
/* Screen parts of batch W1 (qtypes qd-4-2-b, 6-4-c: the wrong line; qd-2-1-f, 3-1-e, 5-1-f, 6-2-f: sorting). Styles: src/styles/qt-qd-w1.css
   (prefix qdw-), fractions: qt-qd-trap.css.
     lineSteps(it, row)   the two steps of a wrong-line card: tap the wrong line, then the right number. On phones the lines push the drawing off the
                          screen, so step 2 brings its own copy above the box (nothing on the screen moves; wider screens see the one of the head)
     AngleCard            the four angles of a sorting card, each in the corner of its letter: D A / C B
     Corners              the small drawing of the letters: a plain quadrilateral, or (trap) one with AD and BC marked as parallel */
import React from 'react';
import '@/styles/qt-qd-trap.css';
import '@/styles/qt-qd-w1.css';
import { lineStep, LINE_TEXT } from '../../equations-advanced/more-kit';
import GeoFig from '@/components/geo/GeoFig';
import { Done } from './qd-ui';

export const lineSteps = (it, row, fig = {}) => [
  lineStep(it),
  { kind: 'num', label: LINE_TEXT.label2, intro: <div className="qdw-again"><GeoFig fig={it.fig} h={it.h0} label={it.figLabel} {...fig} /></div>, rows: [row], check: it.check, solved: <Done text={it.done} /> },
];
const CELLS = [['D', 3], ['A', 0], ['C', 2], ['B', 1]];
export const AngleCard = ({ v }) => (
  <span className="qdw-ang" dir="ltr">
    {CELLS.map(([n, i]) => <span className="qdw-cell" key={n}><span className="qdw-let">{n}</span><b>{v[i]}°</b></span>)}
  </span>
);
const SHAPE = { any: { D: [26, 22], A: [84, 16], B: [92, 60], C: [16, 56] }, trap: { D: [36, 18], A: [78, 18], B: [94, 58], C: [16, 58] } };
const AT = { D: [-9, -4], A: [9, -4], B: [9, 11], C: [-9, 11] };
const chev = ([x1, y], [x2]) => { const x = (x1 + x2) / 2; return `M${x + 4} ${y - 4}l-5 4l5 4`; };
export function Corners({ trap }) {
  const P = SHAPE[trap ? 'trap' : 'any'];
  return (
    <svg className="qdw-corners" viewBox="0 0 110 76" width="110" height="76" role="img" data-mp-keep="" direction="ltr" aria-label={trap ? 'מרובע ABCD, הצלעות AD ו-BC מסומנות כמקבילות' : 'מרובע ABCD: A מול C, ו-B מול D'}>
      <polygon points={['A', 'B', 'C', 'D'].map((n) => P[n].join()).join(' ')} />
      {trap && <path d={`${chev(P.D, P.A)}${chev(P.C, P.B)}`} />}
      {Object.entries(P).map(([n, [x, y]]) => <text key={n} x={x + AT[n][0]} y={y + AT[n][1]} textAnchor="middle">{n}</text>)}
    </svg>
  );
}
