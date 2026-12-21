'use client';
/* "הדרך הקצרה" (qtypes ea-6-5-b): a chip of tab "תרגול נוסף" in chapter "6 — הכל יחד" (list ./more.jsx, MORE6; link
   …&type=ea-6-5-b). Step 1 the shortest way (./MethodStep.jsx: every way that works is accepted), step 2 the solutions.
   Frame: ../statistics/more-run.jsx. Logic: ./short-way.js. Styles: src/styles/qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import StepRun from '../statistics/more-run';
import { Eq, Solved } from './b5-ui';
import MethodStep from './MethodStep';
import { makeDeck, TEXT, WAYS, verdict, rows2, check2, solved2, lesson } from './short-way';

export default function ShortWay() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb qeb-three"
      view={(it) => ({
        title: TEXT.title,
        head: <Eq line={TEXT.head} eq={it.eq} />,
        steps: [
          { kind: 'own', Comp: MethodStep, props: { label: TEXT.label1, ask: TEXT.ask1, ways: WAYS, verdict: (k) => verdict(it, k) } },
          { kind: 'num', label: TEXT.label2, rows: rows2(it), check: (v) => check2(it, v), solved: <Solved text={solved2(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
