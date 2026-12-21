'use client';
/* "מהסיכום לפונקציה" (qtypes pp-11-1-b): chip of tab "תרגול נוסף" in chapter "11. חקירה מלאה" (list ../more.jsx FULL_MORE;
   link ?ch=11. חקירה מלאה&sub=תרגול נוסף&type=pp-11-1-b). The vertex and the roots are given: type a, then b and c.
   Frame: PPRun (./pp-ui.jsx). Logic: ./from-summary.js */
import React from 'react';
import '@/styles/qt-pp-5.css';
import { PPRun, Glued } from './pp-ui';
import { makeDeck, TEXT, vertex, rootsText, rows1, ask1, check1, solved1, rows2, ask2, check2, solved2 } from './from-summary';

export default function FromSummary() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="pp5"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text={TEXT.head} /></p>
            <dl className="pp5-sum">
              <div><dt>קודקוד</dt><dd><Glued text={vertex(it)} /></dd></div>
              <div><dt>שורשים</dt><dd><Glued text={rootsText(it)} /></dd></div>
            </dl>
          </>
        ),
        steps: [
          {
            kind: 'num', label: TEXT.label1, rows: rows1, check: (v) => check1(it, v),
            intro: <p className="srn-ask"><Glued text={ask1(it)} /></p>,
            solved: <p className="srn-solved-ln"><Glued text={solved1(it)} /></p>,
          },
          {
            kind: 'num', label: TEXT.label2, rows: rows2, check: (v) => check2(it, v),
            intro: <p className="srn-ask"><Glued text={ask2(it)} /></p>,
            solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
          },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
