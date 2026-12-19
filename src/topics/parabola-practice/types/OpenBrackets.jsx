'use client';
/* "פותחים את הסוגריים" (qtypes pp-2-3-a): chip of tab "תרגול נוסף" in chapter "2. הזזות של פרבולה", group "הזזה משולבת"
   (list ../more.jsx; link ?ch=2. הזזות של פרבולה&sub=תרגול נוסף&type=pp-2-3-a). From y = a(x − p)^2 + k: open the square
   (m, n), then type b and c of y = ax^2 + bx + c. Frame: PPRun (./pp-ui.jsx). Logic: ./open-brackets.js */
import React from 'react';
import { PPRun, Glued } from './pp-ui';
import { makeDeck, TEXT, rows1, rows2, head, ask1, ask2, check1, check2, solved1, solved2 } from './open-brackets';

export default function OpenBrackets() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppo"
      view={(it) => ({
        title: TEXT.title,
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
