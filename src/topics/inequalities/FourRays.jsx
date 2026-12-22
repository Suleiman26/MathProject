'use client';
/* "ארבעה ציורים" (qtypes ineq-2-1-d with ineq-2-2-f): tab "תרגול נוסף" of chapter "2. ציר מספרים" (list ./more.jsx).
   The boxes are small rays in the look of the shared number line (src/components/line/MarkLine.jsx Parts, Ring; its colours).
   Frame: IQRun (./iq-ui.jsx); step: the shared sorting step (src/components/sort). Logic: ./four-rays.js. Styles: qt-match-2.css */
import React from 'react';
import '@/styles/qt-line.css';
import '@/styles/qt-match-2.css';
import { sortStep } from '@/components/sort/SortStep';
import { Parts, Ring } from '@/components/line/MarkLine';
import { IQRun } from './iq-ui';
import { isLeft, isClosed } from './iq-kit';
import { makeDeck, spec, TEXT } from './four-rays';

const X = 60, s = { toX: () => X };
export function MiniRay({ rel, n }) {
  const left = isLeft(rel);
  return (
    <svg className="qln qln-svg" viewBox="0 0 120 58" aria-hidden="true" focusable="false">
      <g className="qln-axis">
        <line x1="4" y1="34" x2="115" y2="34" />
        <path d="M110 29.5L115.5 34L110 38.5" />
        <line className="qln-tick" x1={X} y1="30" x2={X} y2="38" />
        <text className="is-hot" x={X} y="54">{n}</text>
      </g>
      <Parts value={{ ends: [{ v: n }], on: [left, !left] }} s={s} y={13} w={5} x0={20} x1={100} />
      <Ring x={X} y={13} full={isClosed(rel)} r={8} />
    </svg>
  );
}
export default function FourRays() {
  return (
    <IQRun
      makeDeck={makeDeck}
      cls="qm2 qm2-rays"
      view={(it) => {
        const sp = spec(it);
        return { title: TEXT.title, steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, hint: TEXT.hint, ...sp, boxes: sp.boxes.map((b) => ({ ...b, art: <MiniRay rel={b.id} n={it.n} /> })) })], lesson: TEXT.lesson };
      }}
    />
  );
}
