'use client';
/* "איפה השתבש?" (qtypes ea-4-2-a): a chip of tab "תרגול נוסף" in chapter "4 — לינארית עם מכנה" (list ./more.jsx, MORE4;
   link …&type=ea-4-2-a). Step 1 tap the line with the mistake (the shared tap-a-line step: lineStep of ./more-kit.js), step 2
   the right x. Frame: ../statistics/more-run.jsx. Logic: ./frac-slip.js. Styles: src/styles/qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { Eq, Solved } from './b5-ui';
import { LINE_TEXT, lineStep, oneDeck } from './more-kit';
import { makeDeck, TEXT, check2, solved2, lesson } from './frac-slip';

const deck = oneDeck(makeDeck);
export default function FracSlip() {
  return (
    <StepRun
      makeDeck={deck}
      cls="qea qeb"
      view={(it) => ({
        title: TEXT.title,
        head: <><Eq eq={it.eq} /><p className="qea-line"><Glued text={LINE_TEXT.head} /></p></>,
        steps: [
          lineStep(it),
          { kind: 'num', label: LINE_TEXT.label2, rows: [{ name: 'x =' }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
