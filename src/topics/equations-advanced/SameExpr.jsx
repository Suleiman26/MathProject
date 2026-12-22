'use client';
/* "מי שווה למי?" (qtypes ea-6-3-d + ea-2-3-f): a chip of tab "תרגול נוסף" in chapter 2 (list ./more.jsx). Frame: ../statistics/more-run.jsx (StepRun);
   step: the shared sorting step (src/components/sort). Logic: ./same-expr.js */
import React from 'react';
import '@/styles/qt-ea-more.css';
import StepRun from '../statistics/more-run';
import { sortStep } from '@/components/sort/SortStep';
import { makeDeck, spec, TEXT } from './same-expr';

const view = (it) => ({ title: TEXT.title, steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, hint: TEXT.hint, ...spec(it) })], lesson: TEXT.lesson });
export default function SameExpr() {
  return <StepRun makeDeck={makeDeck} view={view} cls="qea" />;
}
