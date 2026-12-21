'use client';
/* "שני מכנים" (qtypes ea-7-1-a): a chip of tab "תרגול נוסף" in chapter "6 — הכל יחד" (list ./more.jsx, MORE6; link
   …&type=ea-7-1-a). Step 1 the common denominator, step 2 the shared EqBox up to ax^2 + bx + c = 0 (the ONE EqStep of
   src/components/geo/steps.jsx), step 3 the solutions. Frame: ../statistics/more-run.jsx. Logic: ./two-dens.js.
   Styles: src/styles/qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import { EqStep } from '@/components/geo/steps';
import StepRun from '../statistics/more-run';
import { Eq, Solved, SlotIntro } from './b5-ui';
import { makeDeck, TEXT, check1, solved1, BOX, accept2, shown2, check3, solved3, lesson } from './two-dens';

export default function TwoDens() {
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
          { kind: 'own', Comp: EqStep, props: { label: TEXT.label2, ask: TEXT.ask2, equation: it.box, box: BOX, accept: accept2, shownText: shown2(it) } },
          { kind: 'num', label: TEXT.label3, rows: [{ name: 'x =' }, { name: 'x =' }], check: (v) => check3(it, v), solved: <Solved text={solved3(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
