'use client';
/* "זוגות יוצאים" (qtypes pr-4-2-f): a chip of tab "תרגול נוסף" in chapter "4. שורשים", group "ב. פישוט שורשים"
   (list ./more.jsx; link …&type=pr-4-2-f). Split the number, take the pairs out of the root, write a√b.
   Frame: src/topics/statistics/more-run.jsx. Steps 1–2: src/components/tiles/MoveStep.jsx. Logic: ./root-pairs.js. */
import React from 'react';
import '@/styles/qt-move.css';
import StepRun from '@/topics/statistics/more-run';
import { Glued } from '@/topics/statistics/more-ui';
import MoveStep from '@/components/tiles/MoveStep';
import { makeDeck, splitRules, pairRules, TEXT, rows, check3, solved, lesson } from './root-pairs.js';

export default function RootPairs() {
  return (
    <StepRun
      makeDeck={makeDeck}
      view={(it, st) => ({
        title: TEXT.title,
        head: null,
        steps: [
          { kind: 'own', Comp: MoveStep, props: { it, rules: splitRules, text: TEXT.step1(it) } },
          { kind: 'own', Comp: MoveStep, props: { it, rules: pairRules, text: TEXT.step2 } },
          { kind: 'num', label: TEXT.label3, rows, check: (v) => check3(it, v), solved: <p className="srn-solved-ln"><Glued text={solved(it)} /></p>,
            intro: !st[2] && <p className="srn-ask mvs-intro"><Glued text={TEXT.line3(it)} /></p> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
