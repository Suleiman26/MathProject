'use client';
/* "שתי תשובות" (qtypes pp-2-2-c): chip of tab "תרגול נוסף" in chapter "2. הזזות של פרבולה", group "הזזה אופקית"
   (list ../more.jsx; link ?ch=2. הזזות של פרבולה&sub=תרגול נוסף&type=pp-2-2-c). How many values of p put the point on
   y = a(x − p)^2? Then (only when there are two) type both. Frame: PPRun (./pp-ui.jsx). Logic: ./two-answers.js */
import React from 'react';
import { PPRun, Glued } from './pp-ui';
import { makeDeck, TEXT, OPTS, rows, head, wrong1, why1, check, solved } from './two-answers';

export default function TwoAnswers() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppw"
      view={(it) => {
        const steps = [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: OPTS, wide: true, right: it.kind, why: why1(it), wrong: (said) => wrong1(it, said) },
        ];
        if (it.kind === 'two') {
          steps.push({
            kind: 'num', label: TEXT.label2, rows, check: (v) => check(it, v),
            intro: <p className="srn-ask"><Glued text={TEXT.ask2} /></p>,
            solved: <p className="srn-solved-ln"><Glued text={solved(it)} /></p>,
          });
        }
        return { title: TEXT.title, head: <p className="srn-story ppk-q"><Glued text={head(it)} /></p>, steps, lesson: TEXT.lesson };
      }}
    />
  );
}
