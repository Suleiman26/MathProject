'use client';
/* "קודם מנחשים, אחר כך מחשבים" (qtypes st-2-3-a): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים", group
   "ממוצע" (list ./more.jsx; link …&type=st-2-3-a). The scores as chips + the new one (a "+" chip); step 1: up / down /
   the same (three choices) → step 2: the new mean (one box). Frame: ./more-run.jsx. Logic: ./guess-mean.js.
   Styles: src/styles/qt-st-2-3-a.css (sgm-*). */
import React from 'react';
import '@/styles/qt-st-2-3-a.css';
import StepRun from './more-run';
import { Glued } from './more-ui';
import Vals from './more-list';
import { makeDeck, TEXT, ROWS, story, story2, opts1, why1, wrong1, check, solvedLines, calc, lesson } from './guess-mean';
import MeanCalc from './MeanCalc';

export default function GuessMean() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="sgm"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text={story(it)} /></p>
            <Vals vals={it.list} add={it.x} label="הציונים והציון החדש" />
            <p className="srn-q"><Glued text={story2(it)} /></p>
          </>
        ),
        steps: [
          { kind: 'choice', label: TEXT.label1, opts: opts1, right: it.dir, why: why1(it), wrong: wrong1(it), wide: true },
          {
            kind: 'num', label: TEXT.label2, rows: ROWS, check: (v) => check(it, v), tool: (box) => <MeanCalc spec={calc(it)} {...box} />,
            solved: <>{solvedLines(it).map((l, i) => <p className="srn-solved-ln" key={i}><Glued text={l} /></p>)}</>,
          },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
