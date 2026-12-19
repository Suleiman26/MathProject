'use client';
/* "חיובי או שלילי כאן?" (qtypes pp-10-1-c): chip of tab "תרגול נוסף" in chapter "10. חיוביות/שליליות" (list ../more.jsx
   PP_MORE; link ?ch=10. חיוביות/שליליות&sub=תרגול נוסף&type=pp-10-1-c). Only the opening and the two points on the x-axis:
   for four x values choose positive / negative / 0. Frame: PPRun (./pp-ui.jsx). Logic: ./sign-here.js */
import React from 'react';
import { PPRun, Glued } from './pp-ui';
import { makeDeck, TEXT, OPTS, head, ask, wrong, why } from './sign-here';

export default function SignHere() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="pps"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-story ppk-q"><Glued text={head(it)} /></p>,
        steps: it.vals.map((v, i) => ({
          kind: 'choice', label: TEXT.labels[i], ask: ask(v), opts: OPTS, wide: true,
          right: it.ans[i], why: why(it, v), wrong: (said) => wrong(it, v, said),
        })),
        lesson: TEXT.lesson,
      })}
    />
  );
}
