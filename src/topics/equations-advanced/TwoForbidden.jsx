'use client';
/* "שני ערכים אסורים" (qtypes ea-4-3-c): a chip of tab "תרגול נוסף" in chapter "4 — לינארית עם מכנה" (list ./more.jsx, MORE4;
   link …&type=ea-4-3-c). Step 1 the two forbidden values, step 2 the solution (or none) in the
   shared EqBox (the ONE EqStep of src/components/geo/steps.jsx).
   Frame: ../statistics/more-run.jsx. Logic: ./two-forbidden.js. Styles: src/styles/qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import { EqStep } from '@/components/geo/steps';
import StepRun from '../statistics/more-run';
import { Eq, Solved, SlotIntro } from './b5-ui';
import { makeDeck, TEXT, check1, solved1, BOX, accept2, end2, lesson } from './two-forbidden';

export default function TwoForbidden() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb"
      view={(it, st) => ({
        title: TEXT.title,
        head: <Eq line={TEXT.head} eq={it.eq} />,
        steps: [
          { kind: 'num', label: TEXT.label1, rows: [{ name: 'x ≠' }, { name: 'x ≠' }], check: (v) => check1(it, v), solved: <Solved text={solved1(it)} />,
            intro: !st[0] && <SlotIntro line={TEXT.line1} /> },
          { kind: 'own', Comp: EqStep, props: { label: TEXT.label2, ask: TEXT.ask2, equation: it.box, accept: accept2(it), solvedText: end2(it), shownText: end2(it), box: BOX } },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
