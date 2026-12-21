'use client';
/* "כפולה חכמה" (qtypes ea-5-2-c): a chip of tab "תרגול נוסף" in chapter "5 — ריבועית עם מכנה" (list ./more.jsx, MORE5;
   link …&type=ea-5-2-c). Step 1 which common denominator is the handiest, step 2 × it (Slots),
   step 3 the shared EqBox (the ONE EqStep of src/components/geo/steps.jsx), step 4 the solutions.
   Frame: ../statistics/more-run.jsx. Logic: ./smart-lcd.js. Styles: src/styles/qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import { EqStep } from '@/components/geo/steps';
import StepRun from '../statistics/more-run';
import { Eq, Solved, SlotIntro } from './b5-ui';
import Slots from './Slots';
import { SIGNED } from './more-kit';
import { makeDeck, TEXT, opts1, why1, wrong1, line2, check2, solved2, BOX, accept3, shown3, end3, check4, solved4, lesson } from './smart-lcd';

export default function SmartLcd() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb qeb-math"
      view={(it, st) => ({
        title: TEXT.title,
        head: <Eq line={TEXT.head} eq={it.eq} />,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: opts1(it), right: 'lcd', why: why1(it), wrong: (said) => wrong1(it, said) },
          { kind: 'num', label: TEXT.label2, rows: [{ name: 'א' }, { name: 'ב' }, { name: 'ג' }], check: (v) => check2(it, v), solved: <Slots {...solved2(it)} />,
            intro: !st[1] && <SlotIntro line={line2(it)} parts={it.parts2} tail={it.tail2} hint={SIGNED} /> },
          { kind: 'own', Comp: EqStep, props: { label: TEXT.label3, ask: TEXT.ask3, equation: it.box, accept: accept3, solvedText: end3(it), shownText: shown3(it), box: BOX } },
          { kind: 'num', label: TEXT.label4, rows: [{ name: 'x =' }, { name: 'x =' }], check: (v) => check4(it, v), solved: <Solved text={solved4(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
