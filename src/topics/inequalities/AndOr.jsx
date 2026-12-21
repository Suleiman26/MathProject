'use client';
/* "וגם מול או" (qtypes ineq-3-1-c): tab "תרגול נוסף" of chapter "3. מערכת אי-שוויונות" (list ./more.jsx, OFF for now).
   Frame: IQRun (./iq-ui.jsx); two steps of the shared number line (src/components/line), each ends with his picture: the two
   ranges on two rows and what they give together in green. Logic: ./and-or.js */
import React from 'react';
import { lineStep } from '@/components/line/LineStep';
import { SetRows } from '@/components/line/MarkLine';
import { IQRun, Glued } from './iq-ui';
import { makeDeck, spec, lesson, TEXT } from './and-or';

export default function AndOr() {
  return (
    <IQRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <div className="iqk-given iql-two">{it.lines.map((t) => <p key={t}><Glued text={t} /></p>)}</div>,
        steps: ['and', 'or'].map((op) => lineStep({ ...spec(it, op), done: () => <SetRows min={-6} max={6} rows={it.rows} result={it.truth[op]} label="שני התחומים בשתי שורות, ומה שמתאים מסומן בירוק על הציר" /> })),
        lesson: lesson(it),
      })}
    />
  );
}
