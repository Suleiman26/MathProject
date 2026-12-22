'use client';
/* "מהצרה לרחבה" (qtypes pp-1-1-e): chip of tab "תרגול נוסף" in chapter "1. השפעת מקדמים" (list ../more.jsx).
   Frame: PPRun (./pp-ui.jsx → statistics StepRun); step: the shared sorting step (src/components/sort). Logic: ./narrow-wide.js */
import React from 'react';
import { PPRun } from './pp-ui';
import { orderStep } from '@/components/sort/SortStep';
import { makeDeck, spec, TEXT } from './narrow-wide';

export default function NarrowWide() {
  return (
    <PPRun
      makeDeck={makeDeck}
      view={(it) => ({ title: TEXT.title, steps: [orderStep({ label: TEXT.label, ask: TEXT.ask, ...spec(it) })], lesson: TEXT.lesson })}
    />
  );
}
