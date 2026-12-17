'use client';
/* "כמה צריך להוסיף?" (qtypes st-2-2-b): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים", group "שכיח"
   (list ./more.jsx; link ?ch=2. מדדים סטטיסטיים&sub=תרגול נוסף&type=st-2-2-b). The list as chips (unsorted), then
   step 1: how many times at least to add T (one box) → step 2: "and if T is added exactly k times?" (three choices).
   Frame, double taps, banner: ./more-run.jsx. Logic: ./add-mode.js. Styles: src/styles/qt-st-2-2-b.css (sam-*). */
import React from 'react';
import '@/styles/qt-st-2-2-b.css';
import StepRun from './more-run';
import { Glued } from './more-ui';
import Vals from './more-list';
import { makeDeck, TEXT, ROWS, ask, check, solvedLine, ask2, opts2, why2, wrong2, lesson } from './add-mode';

export default function AddMode() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="sam"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text={it.story} /></p>
            <Vals vals={it.list} label="הרשימה" />
            <p className="srn-q"><Glued text={ask(it)} /></p>
          </>
        ),
        steps: [
          { kind: 'num', label: TEXT.label1, rows: ROWS, check: (v) => check(it, v), solved: <p className="srn-solved-ln"><Glued text={solvedLine(it)} /></p> },
          { kind: 'choice', label: TEXT.label2, ask: ask2(it), opts: opts2(it), right: it.outcome, why: why2(it), wrong: wrong2(it) },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
