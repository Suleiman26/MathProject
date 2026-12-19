'use client';
/* "בדיקה בהצבה" (qtypes ea-1-1-c): a chip of tab "תרגול נוסף" in chapter "1 — חוק הפילוג המורחב", group "תרגול"
   (list ./more.jsx; link …&type=ea-1-1-c). A product and an expansion; step 1: the value of each at x = x0 (two boxes,
   one check); step 2: the expansion is נכונה / שגויה. Frame: ../statistics/more-run.jsx (StepRun).
   Logic: ./check-sub.js. Styles: src/styles/qt-ea-1-1-c.css (q11c-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-1-1-c.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import Slots from './Slots';
import { makeDeck, TEXT, put, rows, check, solvedLines, OPTS, rightKey, wrong2, why2, lesson } from './check-sub';

export default function CheckSub() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q11c"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            {/* the equality may wrap only at "=" (a 320px phone in WebKit overflowed with it on one line) */}
            <p className="qea-line q11c-ask">{TEXT.ask1}</p>
            <Slots lead={`${it.prod} =`} parts={[it.exp]} />
            <p className="qea-line q11c-put"><Glued text={put(it)} /></p>
          </>
        ),
        steps: [
          { kind: 'num', label: TEXT.label1, rows, check: (v) => check(it, v),
            solved: <>{solvedLines(it).map((l, i) => <p className="srn-solved-ln" key={i}><Glued text={l} /></p>)}</> },
          { kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: OPTS, right: rightKey(it), why: why2(it), wrong: () => wrong2(it) },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
