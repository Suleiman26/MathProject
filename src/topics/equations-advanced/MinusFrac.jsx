'use client';
/* "מינוס לפני שבר" (qtypes ea-4-2-b): a chip of tab "תרגול נוסף" in chapter "4 — לינארית עם מכנה" (list ./more.jsx, MORE4;
   link …&type=ea-4-2-b). Step 1 the smallest common denominator, step 2 × it (Slots, signs
   printed), step 3 open and collect (signed boxes), step 4 x.
   Frame: ../statistics/more-run.jsx. Logic: ./minus-frac.js. Styles: src/styles/qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import StepRun from '../statistics/more-run';
import { Eq, Solved, SlotIntro } from './b5-ui';
import { makeDeck, TEXT, check1, solved1, line2, check2, solved2, check3, solved3, check4, solved4, lesson } from './minus-frac';

export default function MinusFrac() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb qeb-words"
      view={(it, st) => ({
        title: TEXT.title,
        head: <Eq line={TEXT.head} eq={it.eq} />,
        steps: [
          { kind: 'num', label: TEXT.label1, rows: [{ name: 'המכנה המשותף' }], check: (v) => check1(it, v), solved: <Solved text={solved1(it)} />,
            intro: !st[0] && <SlotIntro line={TEXT.line1} /> },
          { kind: 'num', label: TEXT.label2, rows: [{ name: 'א' }, { name: 'ב' }, { name: 'ג' }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} />,
            intro: !st[1] && <SlotIntro line={line2(it)} parts={it.parts2} tail={it.tail2} hint={TEXT.hint2} /> },
          { kind: 'num', label: TEXT.label3, rows: [{ name: 'א' }, { name: 'ב' }], check: (v) => check3(it, v), solved: <Solved text={solved3(it)} />,
            intro: !st[2] && <SlotIntro line={TEXT.line3} parts={it.parts3} hint={TEXT.hint3} /> },
          { kind: 'num', label: TEXT.label4, rows: [{ name: 'x =' }], check: (v) => check4(it, v), solved: <Solved text={solved4(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
