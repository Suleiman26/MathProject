'use client';
/* "עולה, יורד או אופקי" (qtypes lf-6-2-e): a chip of tab "תרגול נוסף" in chapter "6. משוואת y=mx+b" (list ./more.jsx).
   Frame: ../statistics/more-run.jsx (StepRun); step: the shared sorting step (src/components/sort). Logic: ./rise-fall.js */
import React from 'react';
import StepRun from '../statistics/more-run';
import { sortStep } from '@/components/sort/SortStep';
import { makeDeck } from './more-kit';
import { make, deck, spec, TEXT } from './rise-fall';

const deal = () => deck(makeDeck(make));
export default function RiseFall() {
  return (
    <StepRun
      makeDeck={deal}
      view={(it) => ({ title: TEXT.title, steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, ...spec(it) })], lesson: TEXT.lesson })}
    />
  );
}
