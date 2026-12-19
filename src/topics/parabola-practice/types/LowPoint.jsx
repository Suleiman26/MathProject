'use client';
/* "הנקודה הנמוכה" (qtypes pp-2-2-b): chip of tab "תרגול נוסף" in chapter "2. הזזות של פרבולה", group "הזזה אופקית"
   (list ../more.jsx; link ?ch=2. הזזות של פרבולה&sub=תרגול נוסף&type=pp-2-2-b). From y = a(x − p)^2: type its lowest
   point, then choose which way y = ax^2 moved. Frame: PPRun (./pp-kit.jsx). Logic: ./low-point.js */
import React from 'react';
import { PPRun, Glued } from './pp-kit';
import { makeDeck, TEXT, rows, head, ask2, check, solved, wrong2, why2 } from './low-point';

export default function LowPoint() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppf"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-story ppk-q"><Glued text={head(it)} /></p>,
        steps: [
          { kind: 'num', label: TEXT.label1, rows, check: (v) => check(it, v), solved: <p className="srn-solved-ln"><Glued text={solved(it)} /></p> },
          { kind: 'choice', label: TEXT.label2, ask: ask2(it), opts: it.opts, right: it.right2, why: why2(it), wrong: (said) => wrong2(it, said) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
