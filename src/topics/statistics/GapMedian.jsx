'use client';
/* "הנתון החסר והחציון" (qtypes st-2-4-c): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים", group "חציון"
   (list ./more.jsx; link …&type=st-2-4-c). The sorted list with a "?" chip and the median; one box. Solved: the full
   list with the middle value(s) marked. Frame: ./more-run.jsx. Logic: ./gap-median.js. Styles: qt-st-2-4-c.css (sgp-*). */
import React from 'react';
import '@/styles/qt-st-2-4-c.css';
import StepRun from './more-run';
import { Glued } from './more-ui';
import Vals from './more-list';
import { makeDeck, TEXT, ROWS, given, check, solvedLine, lesson } from './gap-median';

const mid = (n) => (n % 2 ? [(n - 1) / 2] : [n / 2 - 1, n / 2]);

export default function GapMedian() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="sgp"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text={it.story} /></p>
            <Vals vals={st[0] ? it.full : it.shown} mark={st[0] ? mid(it.n) : []} label="הרשימה" />
            <p className="srn-q"><Glued text={given(it)} /></p>
          </>
        ),
        steps: [
          { kind: 'num', label: TEXT.label1, rows: ROWS, check: (v) => check(it, v), solved: <p className="srn-solved-ln"><Glued text={solvedLine(it)} /></p> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
