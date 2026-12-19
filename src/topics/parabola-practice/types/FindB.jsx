'use client';
/* "מצאו את b" (qtypes pp-5-1-c): chip of tab "תרגול נוסף" in chapter "5. קודקוד ממשוואה" (list ../more.jsx PP_MORE;
   link ?ch=5. קודקוד ממשוואה&sub=תרגול נוסף&type=pp-5-1-c). b is missing, the vertex x is given: type b, then choose
   the parabola with another a and the same vertex x. Frame: PPRun (./pp-ui.jsx). Logic: ./find-b.js */
import React from 'react';
import { PPRun, Glued } from './pp-ui';
import { makeDeck, TEXT, rows, head, ask1, check, solved, ask2, wrong2, why2 } from './find-b';

export default function FindB() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppb"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-story ppk-q"><Glued text={head(it)} /></p>,
        steps: [
          {
            kind: 'num', label: TEXT.label1, rows, check: (v) => check(it, v),
            intro: <p className="srn-ask"><Glued text={ask1} /></p>,
            solved: <p className="srn-solved-ln"><Glued text={solved(it)} /></p>,
          },
          { kind: 'choice', label: TEXT.label2, ask: ask2(it), opts: it.opts, right: 'right', why: why2(it), wrong: (said) => wrong2(it, said) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
