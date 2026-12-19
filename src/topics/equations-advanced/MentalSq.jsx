'use client';
/* "חשבון בראש עם נוסחה" (qtypes ea-6-2-a): a chip of tab "תרגול נוסף" in chapter "1 — חוק הפילוג המורחב", group
   "מקרים מיוחדים" (list ./more.jsx; link …&type=ea-6-2-a). 51², 98² or 47 · 53 without a calculator: step 1 how to
   write it with a formula (4 choices), step 2 each part (the formula line above it), step 3 the result.
   Frame: ../statistics/more-run.jsx. Logic: ./mental-sq.js. Styles: src/styles/qt-ea-6-2-a.css (q62a-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-6-2-a.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { makeDeck, TEXT, head, wrong1, why1, formula, rows2, check2, solved2, rows3, check3, solved3, lessonOf } from './mental-sq';

const line = (s) => <p className="srn-solved-ln"><Glued text={s} /></p>;
export default function MentalSq() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q62a"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="qea-eq"><Glued text={head(it)} /></p>,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: it.opts, right: 'right', wide: false, why: why1(it), wrong: (said) => wrong1(it, said) },
          { kind: 'num', label: TEXT.label2, rows: rows2(it), check: (v) => check2(it, v), solved: <>{solved2(it).map((l, i) => <p className="srn-solved-ln" key={i}><Glued text={l} /></p>)}</>,
            intro: <p className="qea-eq q62a-formula"><Glued text={formula(it)} /></p> },
          { kind: 'num', label: TEXT.label3, rows: rows3(it), check: (v) => check3(it, v), solved: line(solved3(it)) },
        ],
        lesson: lessonOf(it),
      })}
    />
  );
}
