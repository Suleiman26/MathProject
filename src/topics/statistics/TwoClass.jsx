'use client';
/* "ממוצע של שתי כיתות" (qtypes st-2-3-c): a chip of tab "תרגול נוסף" in chapter "2. מדדים סטטיסטיים", group "ממוצע"
   (list ./more.jsx; link …&type=st-2-3-c). Two class tiles (name, students, mean); step 1: the mean of all (one box)
   → step 2: why it is (not) exactly in the middle (three reasons). Frame: ./more-run.jsx. Logic: ./two-class.js.
   Styles: src/styles/qt-st-2-3-c.css (stc-*). */
import React from 'react';
import '@/styles/qt-st-2-3-c.css';
import StepRun from './more-run';
import { Glued } from './more-ui';
import { M } from '../new/rich';
import { makeDeck, TEXT, ROWS, story, tiles, ask1, check, solvedLines, ask2, why2, wrong2, calc, lesson } from './two-class';
import MeanCalc from './MeanCalc';

export default function TwoClass() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="stc"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text={story(it)} /></p>
            <ul className="stc-tiles" aria-label="שתי הכיתות">
              {tiles(it).map((c, i) => (
                <li key={i} className="stc-tile">
                  <span className="stc-name">כיתה {c.name}</span>
                  <span className="stc-kids"><M s={String(c.n)} /> תלמידים</span>
                  <span className="stc-mean">ממוצע <b><M s={String(c.m)} /></b></span>
                  <span className="stc-bar" aria-hidden="true"><i style={{ inlineSize: `${(c.n / 34) * 100}%` }} /></span>
                </li>
              ))}
            </ul>
            <p className="srn-q">{ask1}</p>
          </>
        ),
        steps: [
          {
            kind: 'num', label: TEXT.label1, rows: ROWS, check: (v) => check(it, v), tool: (box) => <MeanCalc spec={calc(it)} {...box} />,
            solved: <>{solvedLines(it).map((l, i) => <p className="srn-solved-ln" key={i}><Glued text={l} /></p>)}</>,
          },
          { kind: 'choice', label: TEXT.label2, ask: ask2(it), opts: it.opts, right: 'right', why: why2(it), wrong: (said) => wrong2(it, said) },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
