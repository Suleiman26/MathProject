'use client';
/* "הפרש ריבועים עם מקדם" (qtypes ea-6-4-a): a chip of tab "תרגול נוסף" in chapter "6 — הכל יחד" (list ./more.jsx,
   MORE6; link …&type=ea-6-4-a). Step 1 factor (Slots, signs printed), step 2 the two solutions as fractions.
   Frame: ../statistics/more-run.jsx. Logic: ./frac-roots.js. Styles: src/styles/qt-ea-6-4-a.css (q64a-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-6-4-a.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import Slots from './Slots';
import { PRINTED } from './more-kit';
import { makeDeck, TEXT, PARTS1, line1, check1, solved1, rows2, check2, solved2, lesson } from './frac-roots';

export default function FracRoots() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q64a"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="qea-line">{TEXT.head}</p>
            <p className="qea-eq"><Glued text={`[[${it.eq}]]`} /></p>
          </>
        ),
        steps: [
          { kind: 'num', label: TEXT.label1, rows: [{ name: 'א' }, { name: 'ב' }], check: (v) => check1(it, v),
            solved: <p className="srn-solved-ln"><Glued text={solved1(it)} /></p>,
            intro: !st[0] && (
              <div className="q64a-intro">
                <p className="qea-line"><Glued text={line1(it)} /></p>
                <Slots lead={`${it.left} =`} parts={PARTS1} />
                <p className="qea-hint"><Glued text={PRINTED} /></p>
              </div>
            ) },
          { kind: 'num', label: TEXT.label2, rows: rows2(it), check: (v) => check2(it, v),
            solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
            intro: !st[1] && <p className="qea-hint q64a-hint2">{TEXT.hint2}</p> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
