'use client';
/* "הפרש ריבועים" (qtypes ea-5-3-b): a chip of tab "תרגול נוסף" in chapter "5 — ריבועית עם מכנה" (list ./more.jsx, MORE5;
   link …&type=ea-5-3-b). Step 1 what completes the first denominator to the common one, step 2
   the shared EqBox (the ONE EqStep of src/components/geo/steps.jsx), step 3 the solution or none.
   Frame: ../statistics/more-run.jsx. Logic: ./sq-den.js. Styles: src/styles/qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import { EqStep } from '@/components/geo/steps';
import StepRun from '../statistics/more-run';
import { Eq, TapGuard } from './b5-ui';
import { makeDeck, TEXT, ask1, opts1, why1, wrong1, BOX, ask2, accept2, xLine, opts3, reason3, lesson } from './sq-den';

export default function SqDen() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb qeb-math"
      view={(it, st) => ({
        title: TEXT.title,
        head: <><TapGuard on={!!st[1]} /><Eq line={TEXT.head} eq={it.eq} /></>,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: ask1(it), opts: opts1(it), right: 'other', why: why1(it), wrong: (said) => wrong1(it, said) },
          { kind: 'own', Comp: EqStep, props: { label: TEXT.label2, ask: ask2(it), equation: it.box, accept: accept2(it), solvedText: xLine(it), shownText: xLine(it), box: BOX } },
          { kind: 'choice', label: TEXT.label3, ask: TEXT.ask3, opts: opts3(it), right: it.kind, why: reason3(it), wrong: () => reason3(it) },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
