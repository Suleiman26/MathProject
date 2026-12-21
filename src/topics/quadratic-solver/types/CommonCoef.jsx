'use client';
/* "מקדם גדול מ-1" (qtypes qs-2-1-a): tab "תרגול נוסף" of chapter "2. גורם משותף" (list ../more.jsx; link …&type=qs-2-1-a).
   Step 1 the common factor (Slots), step 2 the two solutions. Frame: ./qs-ui.jsx QsRun. Logic: ./common-coef.js.
   Styles: qt-qs-kit.css. */
import React from 'react';
import { QsRun, EqHead, Fill, Solved, SolvedEq, AB } from './qs-ui';
import { SIGNED } from './qs-kit';
import { makeDeck, TEXT, PARTS, line1, check1, solved1, rows2, check2, solved2, lesson } from './common-coef';

export default function CommonCoef() {
  return (
    <QsRun
      makeDeck={makeDeck}
      cls="is-x2"
      view={(it, st) => ({
        title: TEXT.title,
        head: <EqHead line={TEXT.head} eq={it.eq} />,
        steps: [
          { kind: 'num', label: TEXT.label1, rows: AB, check: (v) => check1(it, v), solved: <SolvedEq eq={solved1(it)} />,
            intro: !st[0] && <Fill line={line1(it)} parts={PARTS} hint={SIGNED} /> },
          { kind: 'num', label: TEXT.label2, rows: rows2, check: (v) => check2(it, v), solved: <Solved text={solved2(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
