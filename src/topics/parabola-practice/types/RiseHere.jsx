'use client';
/* "עולה או יורדת כאן?" (qtypes pp-9-1-g): chip of tab "תרגול נוסף" in chapter "9. עלייה/ירידה" (list ../more.jsx PP_MORE;
   link ?ch=9. עלייה/ירידה&sub=תרגול נוסף&type=pp-9-1-g). A formula, no graph: type the vertex x, then for three x values
   choose rises / falls / the vertex. Frame: PPRun (./pp-ui.jsx). Logic: ./rise-here.js, ./vertex-x.js */
import React from 'react';
import { PPRun, Glued } from './pp-ui';
import { makeDeck, TEXT, OPTS, head, ask, wrong, why } from './rise-here';
import { VX, vxRows, vxCheck, vxSolved } from './vertex-x';

export default function RiseHere() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppg"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-story ppk-q"><Glued text={head(it)} /></p>,
        steps: [
          {
            kind: 'num', label: VX.label, rows: vxRows, check: (v) => vxCheck(it, v),
            intro: <p className="srn-ask"><Glued text={VX.ask} /></p>,
            solved: <p className="srn-solved-ln"><Glued text={vxSolved(it)} /></p>,
          },
          ...it.vals.map((v, i) => ({
            kind: 'choice', label: TEXT.labels[i], ask: ask(v), opts: OPTS, wide: true,
            right: it.ans[i], why: why(it, v), wrong: (said) => wrong(it, v, said),
          })),
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
