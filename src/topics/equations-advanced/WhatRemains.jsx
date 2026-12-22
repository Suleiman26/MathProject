'use client';
/* "לינארית או ריבועית?" (qtypes ea-6-5-f): a chip of tab "תרגול נוסף" in chapter 6 (list ./more.jsx). Frame: ../statistics/more-run.jsx (StepRun);
   step: the shared sorting step (src/components/sort). Logic: ./what-remains.js. Styles: qt-ea-more.css, qt-sort-eq.css */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-sort-eq.css';
import StepRun from '../statistics/more-run';
import { sortStep } from '@/components/sort/SortStep';
import { makeDeck, spec, TEXT } from './what-remains';

const view = (it) => ({ title: TEXT.title, steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, ...spec(it) })], lesson: TEXT.lesson });
export default function WhatRemains() {
  return <StepRun makeDeck={makeDeck} view={view} cls="qea qse" />;
}
