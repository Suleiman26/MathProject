'use client';
/* "לאן היא זזה?" (qtypes pp-2-2-e): chip of tab "תרגול נוסף", group "הזזה אופקית", chapter "2. הזזות של פרבולה" (list
   ../more.jsx). Frame: PPRun (./pp-ui.jsx → statistics StepRun); step: the shared sorting step (src/components/sort).
   Logic: ./where-moved.js. Styles: src/styles/qt-sort-2.css */
import React from 'react';
import '@/styles/qt-sort-2.css';
import { PPRun } from './pp-ui';
import { sortStep } from '@/components/sort/SortStep';
import { makeDeck, spec, TEXT } from './where-moved';

export default function WhereMoved() {
  return (
    <PPRun
      makeDeck={makeDeck}
      cls="qs2 qs2-tight"
      view={(it) => ({ title: TEXT.title, steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, ...spec(it) })], lesson: TEXT.lesson })}
    />
  );
}
