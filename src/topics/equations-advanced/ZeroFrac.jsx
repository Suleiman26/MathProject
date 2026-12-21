'use client';
/* "מתי יוצא אפס?" (qtypes ea-4-3-a): a chip of tab "תרגול נוסף" in chapter "4 — לינארית עם מכנה" (list ./more.jsx, MORE4;
   link …&type=ea-4-3-a). Step 1 when the denominator is 0, step 2 one solution or why there is none (choice of 3), step 3
   the solution (only when there is one). Frame: ../statistics/more-run.jsx. Logic: ./zero-frac.js.
   Styles: src/styles/qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import StepRun from '../statistics/more-run';
import { Eq, Solved } from './b5-ui';
import { makeDeck, TEXT, check1, solved1, OPTS2, reason2, check3, solved3, lesson } from './zero-frac';

export default function ZeroFrac() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb"
      view={(it) => ({
        title: TEXT.title,
        head: <Eq line={TEXT.head} eq={it.eq} />,
        steps: [
          { kind: 'num', label: TEXT.label1, rows: [{ name: 'x =' }], check: (v) => check1(it, v), solved: <Solved text={solved1(it)} /> },
          { kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: OPTS2, right: it.kind, why: reason2(it), wrong: () => reason2(it) },
          ...(it.kind === 'LIN' ? [{ kind: 'num', label: TEXT.label3, rows: [{ name: 'x =' }], check: (v) => check3(it, v), solved: <Solved text={solved3(it)} /> }] : []),
        ],
        lesson: lesson(it),
      })}
    />
  );
}
