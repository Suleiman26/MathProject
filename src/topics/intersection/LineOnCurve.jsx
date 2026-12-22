'use client';
/* "ישר דרך שתי נקודות" (qtypes ix-2-1-d; link ?ch=2. ישר–פרבולה&sub=תרגול נוסף&type=ix-2-1-d).
   The shared graph step (@/components/graph): two points and the line through them; then m and b. Logic: ./line-on-curve.js.
   Frame and look: ./more-ui.jsx. */
import React from 'react';
import { graphStep } from '@/components/graph/GraphStep';
import { IxRun, P, Ltr, Solved } from './more-ui';
import { makeDeck, TEXT, head, step1, INTRO2, rows2, check2, solved2 } from './line-on-curve';

const deck = () => makeDeck();

export default function LineOnCurve() {
  return (
    <IxRun
      makeDeck={deck}
      view={(it) => ({
        title: TEXT.title,
        head: <P t={head(it)} />,
        steps: [
          graphStep(step1(it)),
          { kind: 'num', label: TEXT.label2, intro: <Ltr t={INTRO2} />, rows: rows2(), check: (v) => check2(it, v), solved: solved2(it).map((t) => <Solved key={t} t={t} />) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
