'use client';
/* "מה היה בהתחלה?" (qtypes pp-7-1-c): chip of tab "תרגול נוסף" in chapter "7. חיתוך ציר y" (list ../more.jsx PP_MORE;
   link ?ch=7. חיתוך ציר y&sub=תרגול נוסף&type=pp-7-1-c). A story formula (greenhouse / ball), expanded or in the shifted
   form: choose what its last number means, then type the value that is NOT written (the top or the start).
   Frame: PPRun (./pp-ui.jsx). Logic: ./start-value.js */
import React from 'react';
import { PPRun, Glued } from './pp-ui';
import { makeDeck, TEXT, head, ask1, wrong1, why1, label2, ask2, rows2, check2, solved2 } from './start-value';

export default function StartValue() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppv"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-story ppk-q"><Glued text={head(it)} /></p>,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: ask1(it), opts: it.opts, right: it.right, why: why1(it), wrong: (said) => wrong1(it, said) },
          {
            kind: 'num', label: label2(it), rows: rows2(it), check: (v) => check2(it, v),
            intro: <p className="srn-ask"><Glued text={ask2(it)} /></p>,
            solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p>,
          },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
