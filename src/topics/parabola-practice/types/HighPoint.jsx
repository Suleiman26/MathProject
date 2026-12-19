'use client';
/* "מנהרה ומזרקה" (qtypes pp-2-3-g): chip of tab "תרגול נוסף" in chapter "2. הזזות של פרבולה", group "הזזה משולבת"
   (list ../more.jsx; link ?ch=2. הזזות של פרבולה&sub=תרגול נוסף&type=pp-2-3-g). A tunnel ceiling or a fountain jet
   y = a(x − p)^2 + k: type the highest point (distance, height), then the height at another distance.
   Frame: PPRun (./pp-ui.jsx). Logic: ./high-point.js */
import React from 'react';
import { PPRun, Glued } from './pp-ui';
import { makeDeck, TEXT, rows1, rows2, title, head, ask1, ask2, check1, check2, solved1, solved2 } from './high-point';

export default function HighPoint() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="pph"
      view={(it) => ({
        title: title(it),
        head: <p className="srn-story ppk-q"><Glued text={head(it)} /></p>,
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
