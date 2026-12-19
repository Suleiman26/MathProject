'use client';
/* "איזו נוסחה?" (qtypes pp-1-1-a): chip of tab "תרגול נוסף" in chapter "1. השפעת מקדמים" (list ../more.jsx;
   link ?ch=1. השפעת מקדמים&sub=תרגול נוסף&type=pp-1-1-a). A drawn parabola, four formulas, one tap.
   Frame: PPRun (./pp-kit.jsx → statistics StepRun). Logic: ./which-formula.js */
import React from 'react';
import { PPRun, GraphHead, Glued } from './pp-kit';
import { makeDeck, TEXT, wrongFor, why, alt } from './which-formula';

export default function WhichFormula() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="ppa"
      view={(it) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text="בגרף פרבולה מהצורה [[y = ax^2 + c]]" /></p>
            <GraphHead g={{ a: it.a, b: 0, c: it.c, x: it.g.x, y: it.g.y, points: it.g.points, alt: alt(it) }} />
          </>
        ),
        steps: [
          { kind: 'choice', label: TEXT.label, ask: TEXT.ask, opts: it.opts, right: it.right, why: why(it), wrong: (said) => wrongFor(it, said) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
