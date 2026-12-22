'use client';
/* "צובעים תחום" (qtypes ineq-2-2-b): a chip of tab "תרגול נוסף" in chapter "2. ציר מספרים" (list ./more.jsx, OFF for now).
   Frame: IQRun (./iq-ui.jsx); step: the shared number line (src/components/line). Logic: ./two-parts.js */
import React from 'react';
import { lineStep } from '@/components/line/LineStep';
import { IQRun, Glued } from './iq-ui';
import { makeDeck, spec, lesson, TEXT } from './two-parts';

export default function TwoParts() {
  return (
    <IQRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <div className="iqk-given iql-or">{it.lines.map((t, i) => <React.Fragment key={t}>{i > 0 && <span className="iql-orword">{TEXT.or}</span>}<p><Glued text={t} /></p></React.Fragment>)}</div>,
        steps: [lineStep(spec(it))], lesson: lesson(it),
      })}
    />
  );
}
