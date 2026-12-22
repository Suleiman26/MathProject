'use client';
/* "באיזה רביע?" (qtypes lf-1-1-d): a chip of tab "תרגול נוסף" in chapter "1. קריאת נקודות" (list ./more.jsx).
   Frame: ../statistics/more-run.jsx (StepRun); step: the shared sorting step (src/components/sort). Logic: ./which-quadrant.js */
import React from 'react';
import StepRun from '../statistics/more-run';
import { sortStep } from '@/components/sort/SortStep';
import { makeDeck } from './more-kit';
import { make, deck, spec, TEXT } from './which-quadrant';

const deal = () => deck(makeDeck(make));
export default function WhichQuadrant() {
  return (
    <StepRun
      makeDeck={deal}
      view={(it) => ({ title: TEXT.title, steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, ...spec(it) })], lesson: TEXT.lesson })}
    />
  );
}
