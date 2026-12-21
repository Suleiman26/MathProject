'use client';
/* "פתרון שנפסל" (qtypes ea-5-2-b): a chip of tab "תרגול נוסף" in chapter "5 — ריבועית עם מכנה" (list ./more.jsx, MORE5;
   link …&type=ea-5-2-b). Step 1 the quadratic (Slots, signed boxes), step 2 its one solution, step 3 is it the answer or is
   there none. Frame: ../statistics/more-run.jsx. Logic: ./only-rejected.js. Styles: src/styles/qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import StepRun from '../statistics/more-run';
import { Eq, Solved, SlotIntro } from './b5-ui';
import { SIGNED } from './more-kit';
import { makeDeck, TEXT, PARTS1, line1, check1, solved1, check2, solved2, opts3, reason3, lesson } from './only-rejected';

export default function OnlyRejected() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb"
      view={(it, st) => ({
        title: TEXT.title,
        head: <Eq line={TEXT.head} eq={it.eq} />,
        steps: [
          { kind: 'num', label: TEXT.label1, rows: [{ name: 'א' }, { name: 'ב' }], check: (v) => check1(it, v), solved: <Solved text={solved1(it)} />,
            intro: !st[0] && <SlotIntro line={line1(it)} parts={PARTS1} hint={SIGNED} /> },
          { kind: 'num', label: TEXT.label2, rows: [{ name: 'x =' }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} />,
            intro: !st[1] && <SlotIntro line={TEXT.line2} /> },
          { kind: 'choice', label: TEXT.label3, ask: TEXT.ask3, opts: opts3(it), right: it.kind, why: reason3(it), wrong: () => reason3(it) },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
