'use client';
/* "בלי שורשים" (qtypes pp-10-1-a): chip of tab "תרגול נוסף" in chapter "10. חיוביות/שליליות" (list ../more.jsx PP_MORE;
   link ?ch=10. חיוביות/שליליות&sub=תרגול נוסף&type=pp-10-1-a). A parabola with no root or one root: choose its sign
   (everywhere / but one point), then type where it is 0 or its smallest / largest value. Frame: PPRun (./pp-ui.jsx).
   Logic: ./no-roots.js */
import React from 'react';
import { PPRun, Glued } from './pp-ui';
import { makeDeck, TEXT, head, wrong1, why1, label2, ask2, rows2, check2, solved2 } from './no-roots';

export default function NoRoots() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppo"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-story ppk-q"><Glued text={head(it)} /></p>,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: it.opts, right: it.right, why: why1(it), wrong: (said) => wrong1(it, said) },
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
