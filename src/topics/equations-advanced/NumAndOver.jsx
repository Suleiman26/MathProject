'use client';
/* "מספר ו-1 חלקיו" (qtypes ea-5-1-g): a chip of tab "תרגול נוסף" in chapter "5 — ריבועית עם מכנה" (list ./more.jsx, MORE5;
   link …&type=ea-5-1-g). Step 1 the equation of the riddle (choice), step 2 the quadratic (Slots), step 3 both solutions as
   fractions. Frame: ../statistics/more-run.jsx. Logic: ./num-and-over.js. Styles: src/styles/qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { Solved, SlotIntro } from './b5-ui';
import { makeDeck, TEXT, wrong1, why1, line2, hint2, check2, solved2, rows3, check3, solved3, lesson } from './num-and-over';

export default function NumAndOver() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb qeb-math qeb-over"
      view={(it, st) => ({
        title: TEXT.title,
        head: <><p className="srn-story"><Glued text={it.story} /></p><p className="srn-q">{TEXT.ask}</p></>,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: it.opts, right: it.right, why: why1(it), wrong: (k) => wrong1(it, k) },
          { kind: 'num', label: TEXT.label2, rows: [{ name: 'א' }, { name: 'ב' }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} />,
            intro: !st[1] && <SlotIntro line={line2(it)} parts={it.parts2} hint={hint2} /> },
          { kind: 'num', label: TEXT.label3, rows: rows3, check: (v) => check3(it, v), solved: <Solved text={solved3(it)} />,
            intro: !st[2] && <SlotIntro line={TEXT.line3} hint={TEXT.hint3} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
