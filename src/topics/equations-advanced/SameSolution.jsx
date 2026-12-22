'use client';
/* "אותו פתרון?" (qtypes ea-4-2-e): a chip of tab "תרגול נוסף" in chapter 4 (list ./more.jsx). Frame: ../statistics/more-run.jsx (StepRun);
   step: the shared sorting step (src/components/sort). Logic: ./same-solution.js. Styles: qt-ea-more.css, qt-sort-eq.css */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-sort-eq.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { sortStep } from '@/components/sort/SortStep';
import { makeDeck, spec, TEXT } from './same-solution';

const view = (it) => ({
  title: TEXT.title,
  head: <p className="qea-eq qse-head"><Glued text={`[[${it.eq}]]`} /></p>,
  steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, ...spec(it) })],
  lesson: TEXT.lesson,
});
export default function SameSolution() {
  return <StepRun makeDeck={makeDeck} view={view} cls="qea qse" />;
}
