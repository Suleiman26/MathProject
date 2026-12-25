'use client';
/* "האחוזים זזים" (qtypes st-1-1-e): a chip of tab "תרגול נוסף" in chapter "1. שכיחות ושכיחות יחסית" (list ./more.jsx; link
   ?ch=1. שכיחות ושכיחות יחסית&sub=תרגול נוסף&type=st-1-1-e). One column of the shared data step (src/components/data) may grow; the others are
   given. No percent is written before the check. Frame: ./more-run.jsx. Logic: ./moving-percents.js */
import React from 'react';
import StepRun from './more-run';
import { Glued } from './more-ui';
import { dataStep } from '@/components/data/DataStep';
import SolveInSteps from '@/components/eqbox/SolveInSteps';
import { TEXT, WAY, makeDeck, story, step1, askEq, checkEq, standardEq, wayLines, ask2, check2, solved2 } from './moving-percents';

/* the equation is optional (board #211): the − / + and the drag stay. Whoever got there without it reads the way afterwards */
const equation = (it) => ({
  tool: ({ fill, locked }) => (
    <SolveInSteps standard={standardEq(it)} locked={locked} tone="topic" openText="מוסיפים משוואה" doneText="העמודה כבר בגובה הזה. לחצו על בדיקה"
      onSolved={fill} write={{ ask: askEq(it), check: (s) => checkEq(it, s), extras: '× ÷ %' }} />
  ),
  after: ({ helped }) => !helped && (
    <div className="srn-way">
      <p className="srn-way-t">{WAY}</p>
      <ol>{wayLines(it).map((l) => <li key={l}><Glued text={l} /></li>)}</ol>
    </div>
  ),
});

export default function MovingPercents() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="stb"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-story"><Glued text={story(it)} /></p>,
        steps: [
          dataStep({ ...step1(it), ...equation(it) }),
          {
            kind: 'num', label: TEXT.label2, intro: <p className="srn-q"><Glued text={ask2(it)} /></p>, rows: [{ name: 'עכשיו', unit: '%' }],
            check: (v) => check2(it, v), solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
          },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
