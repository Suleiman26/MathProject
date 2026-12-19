'use client';
/* "מצאו את b ואת c" (qtypes pp-7-1-b): chip of tab "תרגול נוסף" in chapter "7. חיתוך ציר y" (list ../more.jsx PP_MORE;
   link ?ch=7. חיתוך ציר y&sub=תרגול נוסף&type=pp-7-1-b). A parabola through two points, one on the y-axis: type c, then b.
   Frame: PPRun (./pp-ui.jsx). Logic: ./find-bc.js */
import React from 'react';
import { PPRun, Chips, Glued } from './pp-ui';
import { makeDeck, TEXT, rows1, rows2, head, check1, check2, solved1, solved2 } from './find-bc';

export default function FindBC() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppc"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story ppk-q"><Glued text={head(it)} /></p>
            <Chips items={it.chips} label="שתי הנקודות" />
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
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
