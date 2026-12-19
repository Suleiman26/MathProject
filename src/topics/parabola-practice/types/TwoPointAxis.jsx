'use client';
/* "ציר משתי נקודות" (qtypes pp-3-1-a): chip of tab "תרגול נוסף" in chapter "3. ציר סימטריה" (list ../more.jsx PP_MORE;
   link ?ch=3. ציר סימטריה&sub=תרגול נוסף&type=pp-3-1-a). Two or three points of one parabola as chips: type the axis.
   Frame: PPRun (./pp-ui.jsx). Logic: ./two-point-axis.js */
import React from 'react';
import { PPRun, Chips, Glued } from './pp-ui';
import { makeDeck, TEXT, rows, chips, check, solved } from './two-point-axis';

export default function TwoPointAxis() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppa"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text={TEXT.head} /></p>
            <Chips items={chips(it)} label="הנקודות" />
          </>
        ),
        steps: [
          {
            kind: 'num', label: TEXT.label1, rows, check: (v) => check(it, v),
            intro: <p className="srn-ask"><Glued text={TEXT.ask1} /></p>,
            solved: <p className="srn-solved-ln"><Glued text={solved(it)} /></p>,
          },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
