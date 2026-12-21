'use client';
/* "פתרון או לא?" (qtypes ea-5-3-c): a chip of tab "תרגול נוסף" in chapter "5 — ריבועית עם מכנה" (list ./more.jsx, MORE5;
   link …&type=ea-5-3-c). Four numbers, one question each (solution / not / forbidden). Frame: ../statistics/more-run.jsx.
   Logic: ./is-root.js. Styles: src/styles/qt-ea-b5.css + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import StepRun from '../statistics/more-run';
import { Eq } from './b5-ui';
import { makeDeck, TEXT, OPTS, ask, right, reason, lesson } from './is-root';

export default function IsRoot() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb qeb-three"
      view={(it) => ({
        title: TEXT.title,
        head: <Eq line={TEXT.head} eq={it.eq} />,
        steps: it.nums.map((v, i) => ({ kind: 'choice', label: TEXT.labels[i], ask: ask(v), opts: OPTS, right: right(it, v), why: reason(it, v), wrong: () => reason(it, v) })),
        lesson: lesson(it),
      })}
    />
  );
}
