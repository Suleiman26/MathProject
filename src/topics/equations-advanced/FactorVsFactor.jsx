'use client';
/* "גורם מול גורם" (qtypes ea-3-1-d): a chip of tab "תרגול נוסף" in chapter "3 — שברים אלגבריים" (list ./more.jsx, MORE3; link
   …&type=ea-3-1-d). Step 1: tap a factor above, then its equal below (src/components/tiles/MoveStep.jsx). Step 2: what is
   left (choice) or the value at a given x (typed). Frame: ../statistics/more-run.jsx. Logic: ./factor-vs-factor.js.
   Styles: src/styles/qt-move.css + qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import MoveStep from '@/components/tiles/MoveStep';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { Solved } from './b5-ui';
import { makeDeck, rules, TEXT, wrong2, why2, ask2, check2, solved2, lesson } from './factor-vs-factor';

export default function FactorVsFactor() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb qeb-math qeb-words"
      view={(it, st) => ({
        title: TEXT.title,
        head: null,
        steps: [
          { kind: 'own', Comp: MoveStep, props: { it, rules, text: TEXT.step1 } },
          it.opts
            ? { kind: 'choice', label: TEXT.label2c, ask: TEXT.ask2c, opts: it.opts, right: 'ok', why: why2(), wrong: (said) => wrong2(it, said) }
            : { kind: 'num', label: TEXT.label2v, rows: [{ name: TEXT.row }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} />,
              intro: !st[1] && <p className="srn-ask mvs-intro"><Glued text={ask2(it)} /></p> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
