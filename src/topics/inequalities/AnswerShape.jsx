'use client';
/* "איזו תשובה תצא?" (qtypes ineq-4-1-f): a chip of tab "תרגול נוסף" in chapter "4. אי-שוויון ריבועי" (list ./more.jsx).
   Quadratic inequalities into four boxes: between the roots, on both sides of them, every number, no solution.
   Frame: IQRun (./iq-ui.jsx); step: the shared sorting step (src/components/sort). Logic: ./answer-shape.js */
import React from 'react';
import './iq-sort.css';
import { sortStep } from '@/components/sort/SortStep';
import { IQRun } from './iq-ui';
import { makeDeck, spec, TEXT } from './answer-shape';

export default function AnswerShape() {
  return (
    <IQRun
      cls="iqs-shape"
      makeDeck={makeDeck}
      view={(it) => ({ title: TEXT.title, steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, ...spec(it) })], lesson: TEXT.lesson })}
    />
  );
}
