'use client';
/* "לאיזו ריבועית?" (qtypes ea-5-1-e): a chip of tab "תרגול נוסף" in chapter 5 (list ./more.jsx). Frame: ../statistics/more-run.jsx (StepRun);
   step: the shared sorting step (src/components/sort). Logic: ./to-quadratic.js */
import React from 'react';
import '@/styles/qt-ea-more.css';
import StepRun from '../statistics/more-run';
import { sortStep } from '@/components/sort/SortStep';
import { makeDeck, spec, TEXT } from './to-quadratic';

const view = (it) => ({ title: TEXT.title, steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, hint: TEXT.hint, ...spec(it) })], lesson: TEXT.lesson });
export default function ToQuadratic() {
  return <StepRun makeDeck={makeDeck} view={view} cls="qea" />;
}
