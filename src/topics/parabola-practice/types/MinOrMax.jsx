'use client';
/* "איזה ערך יש לה?" (qtypes pp-4-1-e): chip of tab "תרגול נוסף" in chapter "4. קודקוד מגרף" (list ../more.jsx).
   Frame: PPRun (./pp-ui.jsx → statistics StepRun); step: the shared sorting step (src/components/sort), its two boxes one
   under the other (the formulas are too long for two columns on a phone). Logic: ./min-or-max.js.
   Styles: src/styles/qt-sort-2.css */
import React from 'react';
import '@/styles/qt-sort-2.css';
import { PPRun } from './pp-ui';
import { sortStep } from '@/components/sort/SortStep';
import { makeDeck, spec, TEXT } from './min-or-max';

export default function MinOrMax() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="qs2 qs2-names qs2-two"
      view={(it) => ({ title: TEXT.title, steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, ...spec(it) })], lesson: TEXT.lesson })}
    />
  );
}
