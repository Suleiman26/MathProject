'use client';
/* "אותם מספרים, סיפור אחר" (qtypes qs-6-1-f): tab "תרגול נוסף" of chapter "6. שאלות מילוליות" (list ../more.jsx; link …&type=qs-6-1-f).
   Frame: ./qs-ui.jsx QsRun; step: the shared sorting step (src/components/sort). Logic: ./same-numbers.js. Styles: qt-match-2.css */
import React from 'react';
import '@/styles/qt-match-2.css';
import { QsRun } from './qs-ui';
import { sortStep } from '@/components/sort/SortStep';
import { makeDeck, spec, TEXT } from './same-numbers';

export default function SameNumbers() {
  return (
    <QsRun
      makeDeck={makeDeck}
      cls="qm2 qm2-story"
      view={(it) => ({ title: TEXT.title, steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, hint: TEXT.hint, ...spec(it) })], lesson: TEXT.lesson })}
    />
  );
}
