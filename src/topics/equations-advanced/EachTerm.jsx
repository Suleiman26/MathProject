'use client';
/* "כופלים כל איבר" (qtypes ea-5-2-g): a chip of tab "תרגול נוסף" in chapter "5 — ריבועית עם מכנה" (list ./more.jsx, MORE5;
   link …&type=ea-5-2-g). Step 1 the line after × the denominator (Slots, signed boxes), step 2 the quadratic, step 3 its
   two solutions. Frame: ../statistics/more-run.jsx. Logic: ./each-term.js. Styles: src/styles/qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import StepRun from '../statistics/more-run';
import { Eq, Solved, SlotIntro } from './b5-ui';
import { SIGNED } from './more-kit';
import { makeDeck, TEXT, line1, check1, solved1, PARTS2, check2, solved2, check3, solved3, lesson } from './each-term';

export default function EachTerm() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb"
      view={(it, st) => ({
        title: TEXT.title,
        head: <Eq line={TEXT.head} eq={it.eq} />,
        steps: [
          { kind: 'num', label: TEXT.label1, rows: [{ name: 'א' }, { name: 'ב' }, { name: 'ג' }], check: (v) => check1(it, v), solved: <Solved text={solved1(it)} />,
            intro: !st[0] && <SlotIntro line={line1(it)} parts={it.parts1} tail={it.tail1} hint={SIGNED} /> },
          { kind: 'num', label: TEXT.label2, rows: [{ name: 'א' }, { name: 'ב' }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} />,
            intro: !st[1] && <SlotIntro line={TEXT.line2} parts={PARTS2} hint={SIGNED} /> },
          { kind: 'num', label: TEXT.label3, rows: [{ name: 'x =' }, { name: 'x =' }], check: (v) => check3(it, v), solved: <Solved text={solved3(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
