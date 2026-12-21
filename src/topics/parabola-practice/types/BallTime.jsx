'use client';
/* "איזה זמן מתאים?" (qtypes pp-8-1-c): chip of tab "תרגול נוסף" in chapter "8. שורשים" (list ../more.jsx PP_MORE;
   link ?ch=8. שורשים&sub=תרגול נוסף&type=pp-8-1-c). The height of a ball: tidy the equation, solve it, choose the time
   that answers the question. Frame: PPRun (./pp-ui.jsx). Logic: ./ball-time.js */
import React from 'react';
import '@/styles/qt-pp-5.css';
import { PPRun, Glued } from './pp-ui';
import {
  makeDeck, TEXT, head, formula, question, rows1, check1, solved1, rows2, check2, solved2, opts3, wrong3, why3,
} from './ball-time';

export default function BallTime() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="pp5"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text={head(it)} /></p>
            <p className="pp5-f"><Glued text={formula(it)} /></p>
            <p className="srn-q"><Glued text={question(it)} /></p>
          </>
        ),
        steps: [
          {
            kind: 'num', label: TEXT.label1, rows: rows1, check: (v) => check1(it, v),
            intro: <p className="srn-ask"><Glued text={TEXT.ask1} /></p>,
            solved: <p className="srn-solved-ln"><Glued text={solved1(it)} /></p>,
          },
          {
            kind: 'num', label: TEXT.label2, rows: rows2, check: (v) => check2(it, v),
            intro: <p className="srn-ask"><Glued text={TEXT.ask2} /></p>,
            solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
          },
          { kind: 'choice', label: TEXT.label3, ask: TEXT.ask3, opts: opts3(it), wide: true, right: it.right, why: why3(it), wrong: (said) => wrong3(it, said) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
