'use client';
/* "איזה חלק מתואר?" (qtypes cir-1-1-f; link ?ch=1. היכרות&sub=תרגול נוסף&type=cir-1-1-f).
   The boxes are small drawings in the look of the chapter's own picture (ExplorerSVG of ../Topic.jsx: the same colours).
   Step: the shared sorting step (src/components/sort). Logic: ./part-words.js. Frame: ./circ-ui.jsx. Styles: qt-match-2.css */
import React from 'react';
import '@/styles/qt-match-2.css';
import { CircRun } from './circ-ui';
import { sortStep } from '@/components/sort/SortStep';
import { makeDeck, spec, TEXT, C, R, pt } from './part-words';

const f = (v) => v.toFixed(1), P = (a, r) => pt(a, r).map(f);
export function MiniPart({ part, turn = 0 }) {
  const [x1, y1] = P(120 + turn), [x2, y2] = P(210 + turn), [tx, ty] = pt(90 + turn), ux = Math.sin(((90 + turn) * Math.PI) / 180), uy = Math.cos(((90 + turn) * Math.PI) / 180);
  const line = (a, b) => <line className="qm2-part" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
  const O = [C, C];
  return (
    <svg viewBox="0 0 72 72" aria-hidden="true" focusable="false">
      {part === 'sec' && <path className="qm2-part is-area" d={`M${C} ${C}L${P(50 + turn).join(' ')}A${R} ${R} 0 0 0 ${P(120 + turn).join(' ')}Z`} />}
      <circle className="qm2-circ" cx={C} cy={C} r={R} />
      {part === 'arc' && <path className="qm2-part is-arc" d={`M${P(40 + turn).join(' ')}A${R} ${R} 0 0 0 ${P(125 + turn).join(' ')}`} />}
      {part === 'rad' && line(O, P(35 + turn))}
      {part === 'dia' && line(P(25 + turn), P(205 + turn))}
      {part === 'cho' && line([x1, y1], [x2, y2])}
      {part === 'tan' && <>{line([f(tx - 25 * ux), f(ty - 25 * uy)], [f(tx + 25 * ux), f(ty + 25 * uy)])}<circle className="qm2-dot is-touch" cx={f(tx)} cy={f(ty)} r="3" /></>}
      <circle className="qm2-dot" cx={C} cy={C} r="2.4" />
    </svg>
  );
}
export default function PartWords() {
  return (
    <CircRun
      makeDeck={makeDeck}
      cls="qm2 qm2-parts"
      view={(it) => {
        const s = spec(it);
        return { title: TEXT.title, steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, hint: TEXT.hint, ...s, boxes: s.boxes.map((b) => ({ ...b, art: <MiniPart part={b.id} turn={it.turn} /> })) })], lesson: TEXT.lesson };
      }}
    />
  );
}
