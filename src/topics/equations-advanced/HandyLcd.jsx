'use client';
/* "המכנה הנוח" (qtypes ea-4-1-b): a chip of tab "תרגול נוסף" in chapter "4 — לינארית עם מכנה" (list ./more.jsx, MORE4;
   link …&type=ea-4-1-b). Step 1 the handiest common denominator (choice of 3), step 2 the equation without fractions
   (Slots, signs printed), step 3 x. Frame: ../statistics/more-run.jsx. Logic: ./handy-lcd.js.
   Styles: src/styles/qt-ea-b5.css (qeb-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import StepRun from '../statistics/more-run';
import { Eq, Solved, SlotIntro } from './b5-ui';
import { PRINTED_ONE } from './more-kit';
import { makeDeck, TEXT, opts1, right1, wrong1, line2, check2, solved2, check3, solved3, lesson } from './handy-lcd';

export default function HandyLcd() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb qeb-three"
      view={(it, st) => ({
        title: TEXT.title,
        head: <Eq line={TEXT.head} eq={it.eq} />,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: opts1(it), right: right1(it), why: TEXT.why1, wrong: (said) => wrong1(it, said) },
          { kind: 'num', label: TEXT.label2, rows: [{ name: 'א' }, { name: 'ב' }, { name: 'ג' }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} />,
            intro: !st[1] && <SlotIntro line={line2(it)} parts={it.parts} hint={PRINTED_ONE} /> },
          { kind: 'num', label: TEXT.label3, rows: [{ name: 'x =' }], check: (v) => check3(it, v), solved: <Solved text={solved3(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
