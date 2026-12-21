'use client';
/* "שני מכנים" (qtypes ea-4-1-a): a chip of tab "תרגול נוסף" in chapter "4 — לינארית עם מכנה" (list ./more.jsx, MORE4;
   link …&type=ea-4-1-a). Step 1 the smallest common denominator, step 2 the solution in the
   shared EqBox (the ONE EqStep of src/components/geo/steps.jsx).
   Frame: ../statistics/more-run.jsx. Logic: ./pair-dens.js. Styles: src/styles/qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import { EqStep } from '@/components/geo/steps';
import StepRun from '../statistics/more-run';
import { Eq, Solved, SlotIntro } from './b5-ui';
import { makeDeck, TEXT, check1, solved1, BOX, ask2, xLine, lesson } from './pair-dens';

export default function PairDens() {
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
          { kind: 'own', Comp: EqStep, props: { label: TEXT.label2, ask: ask2(it), equation: it.box, answer: it.x, solvedText: xLine(it), shownText: xLine(it), box: BOX } },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
