'use client';
/* "תמיד, לפעמים, אף פעם" (qtypes ea-6-2-b): a chip of tab "תרגול נוסף" in chapter "1 — חוק הפילוג המורחב", group
   "מקרים מיוחדים" (list ./more.jsx; link …&type=ea-6-2-b). An equality in x: step 1 always / sometimes / never (one tap);
   step 2 (only on "sometimes" cards, it appears after step 1) the one x where it holds.
   Frame: ../statistics/more-run.jsx. Logic: ./always-some.js. Styles: src/styles/qt-ea-6-2-b.css (q62b-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-6-2-b.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import Slots from './Slots';
import { makeDeck, TEXT, OPTS, wrong1, why1, rows2, check2, solved2, lesson } from './always-some';

export default function AlwaysSome() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q62b"
      view={(it) => {
        const steps = [{ kind: 'choice', label: TEXT.label1, opts: OPTS, right: it.ans, wide: true, why: why1(it), wrong: (said) => wrong1(it, said) }];
        if (it.ans === 'some') steps.push({ kind: 'num', label: TEXT.label2, rows: rows2, check: (v) => check2(it, v), solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p> });
        return {
          title: TEXT.title,
          head: (
            <>
              <p className="qea-line q62b-ask">מתי השוויון נכון?</p>
              <Slots lead={`${it.lt} =`} parts={[it.rt]} />
            </>
          ),
          steps,
          lesson: lesson(it),
        };
      }}
    />
  );
}
