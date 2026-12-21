'use client';
/* "שני תנאים" (qtypes ineq-3-1-f): tab "תרגול נוסף" of chapter "3. מערכת אי-שוויונות" (list ./more.jsx).
   Two inequalities on two numbered lines, six numbers, four boxes: only 1, only 2, both, neither.
   Frame: IQRun (./iq-ui.jsx); step: the shared sorting step (src/components/sort). Logic: ./two-conditions.js */
import React from 'react';
import './iq-sort.css';
import { sortStep } from '@/components/sort/SortStep';
import { IQRun, Glued } from './iq-ui';
import { makeDeck, spec, lesson, TEXT } from './two-conditions';

export default function TwoConditions() {
  return (
    <IQRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <div className="iqk-given iqs-conds">{it.lines.map((t) => <p key={t}><Glued text={t} /></p>)}</div>,
        steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, ...spec(it) })],
        lesson: lesson(it),
      })}
    />
  );
}
