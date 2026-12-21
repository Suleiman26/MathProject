'use client';
/* "נקודה עם שברים" (qtypes ix-1-1-c; link ?ch=1. ישר–ישר&sub=תרגול נוסף&type=ix-1-1-c).
   Step 1 is the shared EqStep (src/components/geo/steps.jsx → EqBox). The graph comes only after y is found.
   Logic: ./frac-point.js. Frame and look: ./more-ui.jsx. */
import React from 'react';
import { EqStep } from '@/components/geo/steps';
import { IxRun, P, Ltr, Solved, EndGraph } from './more-ui';
import { BLUE, RED } from './lessons';
import { makeDeck, TEXT, head, equation, solved1, rows2, check2, solved2, graphOf } from './frac-point';

const deck = () => makeDeck();
const graph = (it) => {
  const { x, y, point } = graphOf(it), minus = (s) => s.replace(/-/g, '−');
  return {
    x, y, points: [point], alt: 'שני הישרים נחתכים בנקודה שנמצאת בין קווי הרשת',
    funcs: [
      { f: (t) => it.m1 * t + it.b1, color: BLUE, label: minus(it.lines[0]) },
      { f: (t) => it.m2 * t + it.b2, color: RED, label: minus(it.lines[1]) },
    ],
  };
};

export default function FracPoint() {
  return (
    <IxRun
      makeDeck={deck}
      cls="ixm-frac"
      view={(it) => ({
        title: TEXT.title,
        head: <P t={head(it)} />,
        steps: [
          {
            kind: 'own', Comp: EqStep,
            props: { label: TEXT.label1, ask: TEXT.ask1, equation: equation(it), answer: it.x, solvedText: solved1(it), shownText: solved1(it) },
          },
          {
            kind: 'num', label: TEXT.label2, intro: <Ltr t={TEXT.intro2} />, rows: rows2(), check: (v) => check2(it, v),
            solved: <><Solved t={solved2(it)} /><EndGraph graph={graph(it)} caption={TEXT.caption} /></>,
          },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
