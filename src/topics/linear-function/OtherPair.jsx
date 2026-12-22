'use client';
/* "אותו ישר, זוג אחר" (qtypes lf-9-1-f): a chip of tab "תרגול נוסף" in chapter "9. ישר מ-2 נקודות" (list ./more.jsx).
   Frame: ../statistics/more-run.jsx (StepRun); step: the shared sorting step (src/components/sort). Logic: ./other-pair.js.
   Styles: src/styles/qt-sort-2.css */
import React from 'react';
import '@/styles/qt-sort-2.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { sortStep } from '@/components/sort/SortStep';
import { makeDeck } from './more-kit';
import { make, deck, spec, head, TEXT } from './other-pair';

const deal = () => deck(makeDeck(make));
export default function OtherPair() {
  return (
    <StepRun
      makeDeck={deal}
      cls="qs2 qs2-names qs2-long"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-q"><Glued text={head(it)} /></p>,
        steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, ...spec(it) })],
        lesson: TEXT.lesson,
      })}
    />
  );
}
