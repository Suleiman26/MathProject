'use client';
/* "סימנים מהגרף" (qtypes pp-1-1-b): chip of tab "תרגול נוסף" in chapter "1. השפעת מקדמים" (list ../more.jsx;
   link ?ch=1. השפעת מקדמים&sub=תרגול נוסף&type=pp-1-1-b). A drawn parabola; the sign of a, then the sign of c.
   Frame: PPRun (./pp-kit.jsx → statistics StepRun). Logic: ./graph-signs.js */
import React from 'react';
import { PPRun, GraphHead, Glued } from './pp-kit';
import { makeDeck, TEXT, WIN, optsA, optsC, rightA, rightC, lineA, wrongC, whyC, alt } from './graph-signs';

export default function GraphSigns() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppb"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text={TEXT.head} /></p>
            <GraphHead g={{ a: it.a, b: it.b, c: it.c, x: WIN.x, y: WIN.y, alt: alt(it) }} />
          </>
        ),
        steps: [
          { kind: 'choice', label: TEXT.label1, opts: optsA, right: rightA(it), why: lineA(it), wrong: lineA(it) },
          { kind: 'choice', label: TEXT.label2, opts: optsC, right: rightC(it), why: whyC(it), wrong: wrongC(it) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
