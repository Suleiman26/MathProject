'use client';
/* "שתי פרבולות" (qtypes pp-11-1-d): chip of tab "תרגול נוסף" in chapter 11 "חקירה מלאה" (FULL_MORE in ../more.jsx).
   Frame: PPRun (./pp-ui.jsx); step: the shared sorting step (src/components/sort). Logic: ./two-parabolas.js */
import React from 'react';
import '@/styles/qt-match-2.css';
import { PPRun } from './pp-ui';
import { sortStep } from '@/components/sort/SortStep';
import { makeDeck, spec, TEXT } from './two-parabolas';

export default function TwoParabolas() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="qm2 qm2-two"
      view={(it) => ({ title: TEXT.title, steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, hint: TEXT.hint, ...spec(it) })], lesson: TEXT.lesson })}
    />
  );
}
