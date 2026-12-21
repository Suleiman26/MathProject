'use client';
/* "איזו שורה?" (qtypes ea-7-1-c): a chip of tab "תרגול נוסף" in chapter "6 — הכל יחד" (list ./more.jsx, MORE6; link
   …&type=ea-7-1-c). Step 1 the line after × the denominator (choice of 4), step 2 open and collect (Slots, signed boxes),
   step 3 x. Frame: ../statistics/more-run.jsx. Logic: ./next-line.js. Styles: src/styles/qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import StepRun from '../statistics/more-run';
import { Eq, Solved, SlotIntro } from './b5-ui';
import { SIGNED } from './more-kit';
import { makeDeck, TEXT, ask1, why1, wrong1, PARTS2, tail2, check2, solved2, check3, solved3, lesson } from './next-line';

export default function NextLine() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb qeb-math"
      view={(it, st) => ({
        title: TEXT.title,
        head: <Eq line={TEXT.head} eq={it.eq} />,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: ask1(it), opts: it.opts, right: 'R', why: why1(it), wrong: (said) => wrong1(it, said) },
          { kind: 'num', label: TEXT.label2, rows: [{ name: 'א' }, { name: 'ב' }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} />,
            intro: !st[1] && <SlotIntro line={TEXT.line2} parts={PARTS2} tail={tail2(it)} hint={SIGNED} /> },
          { kind: 'num', label: TEXT.label3, rows: [{ name: 'x =' }], check: (v) => check3(it, v), solved: <Solved text={solved3(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
