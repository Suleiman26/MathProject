'use client';
/* "שני צעדים" (qtypes ea-4-2-d): a chip of tab "תרגול נוסף" in chapter "4 — לינארית עם מכנה" (list ./more.jsx, MORE4;
   link …&type=ea-4-2-d). Step 1 which first step is handy (./MethodStep.jsx), step 2 that step, step 3 x.
   Frame: ../statistics/more-run.jsx. Logic: ./two-steps.js. Styles: src/styles/qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import StepRun from '../statistics/more-run';
import { Eq, Solved, SlotIntro } from './b5-ui';
import MethodStep from './MethodStep';
import { SIGNED } from './more-kit';
import { makeDeck, TEXT, ways1, verdict1, line2, check2, solved2, check3, solved3, lesson } from './two-steps';

export default function TwoSteps() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb"
      view={(it, st) => ({
        title: TEXT.title,
        head: <Eq line={TEXT.head} eq={it.eq} />,
        steps: [
          { kind: 'own', Comp: MethodStep, props: { label: TEXT.label1, ask: TEXT.ask1, ways: ways1(it), verdict: (k) => verdict1(it, k) } },
          { kind: 'num', label: TEXT.label2, rows: [{ name: 'א' }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} />,
            intro: !st[1] && <SlotIntro line={line2(it)} parts={it.parts2} hint={SIGNED} /> },
          { kind: 'num', label: TEXT.label3, rows: [{ name: 'x =' }], check: (v) => check3(it, v), solved: <Solved text={solved3(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
