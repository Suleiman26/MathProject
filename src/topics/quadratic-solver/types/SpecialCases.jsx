'use client';
/* "המקרים המיוחדים" (qtypes qs-3-1-a): tab "תרגול נוסף" of chapter "3. בידוד x²" (list ../more.jsx; link …&type=qs-3-1-a).
   Step 1 isolate x² in the shared equation tool (the ONE EqStep: src/components/geo/steps.jsx), step 2 how many solutions
   (choice), step 3 type them (TWO) or choose the root (ROOT); NONE and ZERO end after step 2. Frame: ./qs-ui.jsx QsRun.
   Logic: ./special-cases.js. Styles: qt-qs-kit.css + src/styles/qt-qs-3-1-a.css (q31a-). */
import React from 'react';
import '@/styles/qt-qs-3-1-a.css';
import { EqStep } from '@/components/geo/steps';
import { QsRun, EqHead, Solved } from './qs-ui';
import { makeDeck, TEXT, OPTS2, solved1, why2, rows3, check3, solved3, opts3, wrong3, why3, lesson } from './special-cases';

const BOX = { goal: 'square', chips: ['x²'], whole: true, hint: false };
export default function SpecialCases() {
  return (
    <QsRun
      makeDeck={makeDeck}
      cls="is-x q31a"
      view={(it) => ({
        title: TEXT.title,
        head: <EqHead line={TEXT.head} eq={it.eq} />,
        steps: [
          { kind: 'own', Comp: EqStep, props: { label: TEXT.label1, ask: TEXT.ask1, equation: it.box, answer: it.n, box: BOX, solvedText: solved1(it), shownText: solved1(it) } },
          { kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: OPTS2, right: it.count, why: why2(it), wrong: why2(it), wide: true },
          ...(it.kind === 'TWO' ? [{ kind: 'num', label: TEXT.label3, rows: rows3, check: (v) => check3(it, v), solved: <Solved text={solved3(it)} /> }] : []),
          ...(it.kind === 'ROOT' ? [{ kind: 'choice', label: TEXT.label3, ask: TEXT.ask3, opts: opts3(it), right: 'ROOT', why: why3(it), wrong: (k) => wrong3(it, k), wide: true }] : []),
        ],
        lesson: lesson(it),
      })}
    />
  );
}
