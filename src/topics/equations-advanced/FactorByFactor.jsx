'use client';
/* "גורם אחרי גורם" (qtypes ea-2-1-f): a chip of tab "תרגול נוסף" in chapter "2 — פירוק לגורמים", group "לפני הסוגריים"
   (list ./more.jsx; link …&type=ea-2-1-f). Step 1: tap tiles, each common factor goes out and the bracket shrinks
   (src/components/tiles/MoveStep.jsx). Step 2: the number outside. Frame: ../statistics/more-run.jsx.
   Logic: ./factor-by-factor.js. Styles: src/styles/qt-move.css + qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import MoveStep from '@/components/tiles/MoveStep';
import StepRun from '../statistics/more-run';
import { Solved, SlotIntro } from './b5-ui';
import { makeDeck, rules, TEXT, rows, parts, check2, solved, lesson } from './factor-by-factor';

export default function FactorByFactor() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb"
      view={(it, st) => {
        const out = st[0] ? st[0].said.out : [];
        return {
          title: TEXT.title,
          head: null,
          steps: [
            { kind: 'own', Comp: MoveStep, props: { it, rules, text: TEXT.step1 } },
            { kind: 'num', label: TEXT.label2, rows, check: (v) => check2(it, out, v), solved: <Solved text={solved(it)} />,
              intro: !st[1] && <SlotIntro line={TEXT.line2} parts={parts(it)} /> },
          ],
          lesson: lesson(it, out),
        };
      }}
    />
  );
}
