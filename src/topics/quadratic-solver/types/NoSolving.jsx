'use client';
/* "כמה פתרונות יש?" (qtypes qs-3-1-e): a chip of tab "תרגול נוסף" in chapter "3. בידוד x²" (list ../more.jsx; link …&type=qs-3-1-e).
   Frame: ./qs-ui.jsx QsRun; step: the shared sorting step (src/components/sort). Logic: ./no-solving.js. Styles: qt-sort-eq.css */
import React from 'react';
import '@/styles/qt-sort-eq.css';
import { sortStep } from '@/components/sort/SortStep';
import { QsRun } from './qs-ui';
import { makeDeck, spec, TEXT } from './no-solving';

const view = (it) => ({ title: TEXT.title, steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, hint: TEXT.hint, ...spec(it) })], lesson: TEXT.lesson });
export default function NoSolving() {
  return <QsRun makeDeck={makeDeck} view={view} cls="qse qse-three" />;
}
