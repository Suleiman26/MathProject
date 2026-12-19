'use client';
/* "הערך הקטן ביותר" (qtypes pp-4-1-b): chip of tab "תרגול נוסף" in chapter "4. קודקוד מגרף" (list ../more.jsx PP_MORE;
   link ?ch=4. קודקוד מגרף&sub=תרגול נוסף&type=pp-4-1-b). A graph with its vertex dotted: type the smallest / largest
   value, then choose which values the function takes. Frame: PPRun (./pp-ui.jsx). Logic: ./min-value.js */
import React from 'react';
import { PPRun, GraphHead, Glued } from './pp-ui';
import { makeDeck, TEXT, rows, graph, label1, ask1, check, solved, wrong2, why2 } from './min-value';

export default function MinValue() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppv"
      view={(it) => ({
        title: label1(it),
        head: (
          <>
            <p className="srn-story"><Glued text={TEXT.head} /></p>
            <GraphHead g={graph(it)} />
          </>
        ),
        steps: [
          {
            kind: 'num', label: label1(it), rows, check: (v) => check(it, v),
            intro: <p className="srn-ask"><Glued text={ask1(it)} /></p>,
            solved: <p className="srn-solved-ln"><Glued text={solved(it)} /></p>,
          },
          { kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: it.opts, right: it.right, why: why2(it), wrong: (said) => wrong2(it, said) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
