'use client';
/* "מתי השבר לא מוגדר?" (qtypes ea-3-1-c): a chip of tab "תרגול נוסף" in chapter "3 — שברים אלגבריים" (list ./more.jsx;
   link …&type=ea-3-1-c). Step 1 how many values (choice), step 2 the values (order-free "x =" boxes; none → no step 2),
   step 3 (qtypes ea-3-1-e, only on cards where a factor cancels) the value of the reduced form at that x.
   Frame: ../statistics/more-run.jsx. Logic: ./undefined-at.js. Styles: src/styles/qt-ea-3-1-c.css (q31c-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-3-1-c.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { makeDeck, TEXT, OPTS, why1, wrong1, rows2, check2, solved2, why3, ask3, rows3, once3, solved3, lesson } from './undefined-at';

export default function UndefinedAt() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q31c"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="qea-eq q31c-frac"><Glued text={`[[${it.frac}]]`} /></p>,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: OPTS, right: it.count, why: why1(it), wrong: (said) => wrong1(it, said) },
          ...(it.count ? [{ kind: 'num', label: TEXT.label2, rows: rows2(it), check: (v) => check2(it, v), solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p> }] : []),
          ...(it.hole ? [{
            kind: 'num', label: TEXT.label3, rows: rows3(it), check: (v) => once3(it, v),
            intro: <><p className="srn-ask q31c-why"><Glued text={why3(it)} /></p><p className="srn-ask"><Glued text={ask3(it)} /></p></>, solved: <p className="srn-solved-ln"><Glued text={solved3(it)} /></p>,
          }] : []),
        ],
        lesson: lesson(it),
      })}
    />
  );
}
