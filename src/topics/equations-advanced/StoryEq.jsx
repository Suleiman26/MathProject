'use client';
/* "סיפור ומשוואה" (qtypes ea-4-1-c): a chip of tab "תרגול נוסף" in chapter "4 — לינארית עם מכנה" (list ./more.jsx, MORE4;
   link …&type=ea-4-1-c). A story: step 1 the equation (choice of 4), step 2 the equation without fractions (Slots),
   step 3 x. Frame: ../statistics/more-run.jsx. Logic: ./story-eq.js. Styles: src/styles/qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { Solved, SlotIntro } from './b5-ui';
import { PRINTED_ONE } from './more-kit';
import { makeDeck, TEXT, ask1, why1, wrong1, line2, check2, solved2, check3, solved3, lesson } from './story-eq';

export default function StoryEq() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb qeb-math"
      view={(it, st) => ({
        title: TEXT.title,
        head: <div className="qeb-story"><p className="qea-line"><Glued text={it.text} /></p></div>,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: ask1(it), opts: it.opts, right: it.right, why: why1(it), wrong: (said) => wrong1(it, said) },
          { kind: 'num', label: TEXT.label2, rows: [{ name: 'א' }, { name: 'ב' }, { name: 'ג' }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} />,
            intro: !st[1] && <SlotIntro line={line2(it)} parts={it.parts} hint={PRINTED_ONE} /> },
          { kind: 'num', label: TEXT.label3, rows: [{ name: 'x =' }], check: (v) => check3(it, v), solved: <Solved text={solved3(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
