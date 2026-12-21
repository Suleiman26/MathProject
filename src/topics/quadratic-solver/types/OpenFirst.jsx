'use client';
/* "קודם פותחים" (qtypes qs-5-1-a): tab "תרגול נוסף" of chapter "5. סיכום ותרגול" (list ../more.jsx; link …&type=qs-5-1-a).
   Step 1 open the brackets and arrange (Slots), step 2 the two solutions. Frame: ./qs-ui.jsx QsRun.
   Logic: ./open-first.js. Styles: qt-qs-kit.css. */
import React from 'react';
import { QsRun, EqHead, Fill, Solved, SolvedEq, AB } from './qs-ui';
import { PARTS_Q, SIGNED } from './qs-kit';
import { makeDeck, TEXT, check1, rows2, check2, solved2, lesson } from './open-first';

export default function OpenFirst() {
  return (
    <QsRun
      makeDeck={makeDeck}
      cls="is-x2"
      view={(it, st) => ({
        title: TEXT.title,
        head: <EqHead line={TEXT.head} eq={it.eq} />,
        steps: [
          { kind: 'num', label: TEXT.label1, rows: AB, check: (v) => check1(it, v), solved: <SolvedEq eq={it.eq2} />,
            intro: !st[0] && <Fill line={TEXT.line1} parts={PARTS_Q} hint={SIGNED} /> },
          { kind: 'num', label: TEXT.label2, rows: rows2, check: (v) => check2(it, v), solved: <Solved text={solved2(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
