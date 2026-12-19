'use client';
/* "חיבור וחיסור שברים" (qtypes ea-3-1-a). NOT LIVE: kept out of MORE3 (./more.jsx, ADD_FRAC) until Sulaiman confirms it
   is in the grade-9 plan. Step 1 the simplest common denominator (choice of 3), step 2 the numerator over it (boxes).
   Frame: ../statistics/more-run.jsx. Logic: ./add-frac.js. Styles: src/styles/qt-ea-3-1-a.css (q31a-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-3-1-a.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import Slots from './Slots';
import { SIGNED } from './more-kit';
import { makeDeck, TEXT, why1, wrong1, rows2, parts2, check2, intro2, solved2, lesson } from './add-frac';

export default function AddFrac() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q31a"
      view={(it, st) => ({
        title: TEXT.title,
        head: <p className="qea-eq q31a-q"><Glued text={`[[${it.q}]]`} /></p>,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: it.opts, right: 'lcd', why: why1(it), wrong: (said) => wrong1(it, said) },
          { kind: 'num', label: TEXT.label2, rows: rows2(it), check: (v) => check2(it, v), solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
            intro: !st[1] && (
              <div className="q31a-intro">
                <p className="qea-line"><Glued text={intro2(it)} /></p>
                <Slots parts={parts2(it)} />
                <p className="qea-hint"><Glued text={SIGNED} /></p>
              </div>
            ) },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
