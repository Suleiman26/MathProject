'use client';
/* "מהשיפוע הקטן לגדול" (qtypes lf-5-1-e): a chip of tab "תרגול נוסף" in chapter "5. חישוב שיפוע" (list ./more.jsx).
   Frame: ../statistics/more-run.jsx (StepRun); drawing: ./Segments.jsx; step: the shared sorting step, as an order in one
   row (src/components/sort). Logic: ./slope-order.js. Styles: src/styles/qt-sort-2.css */
import React from 'react';
import '@/styles/qt-sort-2.css';
import StepRun from '../statistics/more-run';
import { orderStep } from '@/components/sort/SortStep';
import Segments from './Segments';
import { makeDeck } from './more-kit';
import { make, deck, spec, alt, GRID, TEXT } from './slope-order';

const deal = () => deck(makeDeck(make));
export default function SlopeOrder() {
  return (
    <StepRun
      makeDeck={deal}
      cls="qs2"
      view={(it) => ({
        title: TEXT.title,
        head: <Segments segs={it.segs} grid={GRID} label={alt(it)} />,
        steps: [orderStep({ label: TEXT.label, ask: TEXT.ask, ...spec(it) })],
        lesson: TEXT.lesson,
      })}
    />
  );
}
