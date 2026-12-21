'use client';
/* "לפעמים אין" (qtypes ea-5-1-a): a chip of tab "תרגול נוסף" in chapter "5 — ריבועית עם מכנה" (list ./more.jsx, MORE5;
   link …&type=ea-5-1-a). Step 1 the quadratic (Slots, signed boxes), step 2 the number under the root, step 3 how many
   solutions, step 4 the solutions (only when there are any). Frame: ../statistics/more-run.jsx. Logic: ./no-root.js.
   Styles: src/styles/qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import StepRun from '../statistics/more-run';
import { Eq, Solved, SlotIntro } from './b5-ui';
import { SIGNED } from './more-kit';
import { makeDeck, TEXT, PARTS1, check1, solved1, check2, solved2, OPTS3, reason3, rows4, check4, solved4, lesson } from './no-root';

export default function NoRoot() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb"
      view={(it, st) => ({
        title: TEXT.title,
        head: <Eq line={TEXT.head} eq={it.eq} />,
        steps: [
          { kind: 'num', label: TEXT.label1, rows: [{ name: 'א' }, { name: 'ב' }], check: (v) => check1(it, v), solved: <Solved text={solved1(it)} />,
            intro: !st[0] && <SlotIntro line={TEXT.line1} parts={PARTS1} hint={SIGNED} /> },
          { kind: 'num', label: TEXT.label2, rows: [{ name: '=' }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} />,
            intro: !st[1] && <SlotIntro line={TEXT.ask2} hint={TEXT.hint2} /> },
          { kind: 'choice', label: TEXT.label3, ask: TEXT.ask3, opts: OPTS3, right: it.kind, why: reason3(it), wrong: () => reason3(it) },
          ...(it.kind === 'NONE' ? [] : [{ kind: 'num', label: TEXT.label4, rows: rows4(it), check: (v) => check4(it, v), solved: <Solved text={solved4(it)} /> }]),
        ],
        lesson: lesson(it),
      })}
    />
  );
}
