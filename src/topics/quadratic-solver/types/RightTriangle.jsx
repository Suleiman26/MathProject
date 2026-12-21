'use client';
/* "משולש ויתר" (qtypes qs-6-1-a): tab "תרגול נוסף" of chapter "6. שאלות מילוליות" (list ../more.jsx; link …&type=qs-6-1-a).
   Step 1 the equation (Slots), step 2 the reduced quadratic, step 3 the two lengths. Frame: ./qs-ui.jsx QsRun.
   Logic: ./right-triangle.js. Styles: qt-qs-kit.css + src/styles/qt-qs-6-1-a.css (q61a-). */
import React from 'react';
import '@/styles/qt-qs-6-1-a.css';
import { QsRun, StoryHead, Fill, Solved, SolvedEq } from './qs-ui';
import { PARTS_Q, PRINTED, SIGNED } from './qs-kit';
import { makeDeck, TEXT, check1, check2, rows3, check3, solved3, lesson } from './right-triangle';

const AB = [{ name: 'א' }, { name: 'ב' }];
export default function RightTriangle() {
  return (
    <QsRun
      makeDeck={makeDeck}
      cls={'q61a'}
      view={(it, st) => ({
        title: TEXT.title,
        head: <StoryHead text={it.text} mark={it.mark} />,
        steps: [
          { kind: 'num', label: TEXT.label1, rows: AB, check: (v) => check1(it, v), solved: <SolvedEq eq={it.eq1} />,
            intro: !st[0] && <Fill line={TEXT.line1} parts={it.parts1} hint={PRINTED} /> },
          { kind: 'num', label: TEXT.label2, rows: AB, check: (v) => check2(it, v), solved: <SolvedEq eq={it.eq2} />,
            intro: !st[1] && <Fill line={TEXT.line2} parts={PARTS_Q} hint={SIGNED} /> },
          { kind: 'num', label: TEXT.label3, rows: rows3(it), check: (v) => check3(it, v), solved: <Solved text={solved3(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
