'use client';
/* "בלי גרף" (qtypes pp-9-1-a): chip of tab "תרגול נוסף" in chapter "9. עלייה/ירידה" (list ../more.jsx PP_MORE;
   link ?ch=9. עלייה/ירידה&sub=תרגול נוסף&type=pp-9-1-a). Only the formula: type the vertex x, choose the opening, then
   write the rising and falling ranges in his chapter-9 rows. Frame: PPRun (./pp-ui.jsx).
   Logic: ./mono-no-graph.js, ./vertex-x.js; step 3: ./RangeStep.jsx */
import React from 'react';
import { PPRun, Glued } from './pp-ui';
import RangeStep from './RangeStep';
import { makeDeck, TEXT, OPEN_OPTS, head, wrong2, why2, rangeMsg, solved } from './mono-no-graph';
import { VX, vxRows, vxCheck, vxSolved } from './vertex-x';

export default function MonoNoGraph() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppn"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-story ppk-q"><Glued text={head(it)} /></p>,
        steps: [
          {
            kind: 'num', label: VX.label, rows: vxRows, check: (v) => vxCheck(it, v),
            intro: <p className="srn-ask"><Glued text={VX.ask} /></p>,
            solved: <p className="srn-solved-ln"><Glued text={vxSolved(it)} /></p>,
          },
          { kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: OPEN_OPTS, right: it.up ? 'up' : 'down', why: why2(it), wrong: wrong2(it) },
          {
            kind: 'own', Comp: RangeStep,
            props: {
              label: TEXT.label3, a: it.a, h: it.h,
              msg: (res, R, F) => rangeMsg(it, res, R, F),
              solved: <p className="srn-solved-ln"><Glued text={solved(it)} /></p>,
            },
          },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
