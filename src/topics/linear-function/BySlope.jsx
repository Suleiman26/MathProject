'use client';
/* "מיינו לפי שיפוע" (qtypes lf-7-1-e): a chip of tab "תרגול נוסף" in chapter "7. סידור וזיהוי" (list ./more.jsx).
   Frame: ../statistics/more-run.jsx (StepRun); step: the shared sorting step (src/components/sort). Logic: ./by-slope.js.
   Styles: src/styles/qt-sort-2.css */
import React from 'react';
import '@/styles/qt-sort-2.css';
import StepRun from '../statistics/more-run';
import { sortStep } from '@/components/sort/SortStep';
import { makeDeck } from './more-kit';
import { make, deck, spec, TEXT } from './by-slope';

const deal = () => deck(makeDeck(make));
export default function BySlope() {
  return (
    <StepRun
      makeDeck={deal}
      cls="qs2 qs2-tall"
      view={(it) => ({ title: TEXT.title, steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, ...spec(it) })], lesson: TEXT.lesson })}
    />
  );
}
