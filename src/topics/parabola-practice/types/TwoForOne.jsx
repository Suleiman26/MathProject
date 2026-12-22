'use client';
/* "נקודה אחת נותנת שתיים" (qtypes pp-7-1-f): chip of tab "תרגול נוסף" in chapter "7. חיתוך ציר y" (list ../more.jsx PP_MORE).
   Three shared graph steps (@/components/graph), each with the points found before. Frame: PPRun (./pp-ui.jsx). Logic: ./two-for-one.js */
import React from 'react';
import { graphStep } from '@/components/graph/GraphStep';
import { PPRun } from './pp-ui';
import { Eq, Q } from './graph-parts';
import { makeDeck, TEXT, eq, head, step1, step2, step3 } from './two-for-one';

export default function TwoForOne() {
  return (
    <PPRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <><Eq t={eq(it)} /><Q t={head(it)} /></>,
        steps: [step1, step2, step3].map((s) => graphStep(s(it))),
        lesson: TEXT.lesson,
      })}
    />
  );
}
