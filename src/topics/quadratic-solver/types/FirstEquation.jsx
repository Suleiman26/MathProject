'use client';
/* "קודם המשוואה" (qtypes qs-6-1-b): tab "תרגול נוסף" of chapter "6. שאלות מילוליות" (list ../more.jsx; link …&type=qs-6-1-b).
   Step 1 the equation (choice of 4), step 2 its solutions, step 3 which numbers answer the question (choice).
   Frame: ./qs-ui.jsx QsRun. Logic: ./first-equation.js. Styles: qt-qs-kit.css + src/styles/qt-qs-6-1-b.css (q61b-). */
import React from 'react';
import '@/styles/qt-qs-6-1-b.css';
import { QsRun, StoryHead, Solved } from './qs-ui';
import { makeDeck, TEXT, wrong1, why1, rows2, check2, solved2, opts3, right3, why3, wrong3, lesson } from './first-equation';

export default function FirstEquation() {
  return (
    <QsRun
      makeDeck={makeDeck}
      cls="is-x q61b"
      view={(it) => ({
        title: TEXT.title,
        head: <StoryHead text={it.text} mark={it.mark} />,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: it.opts, right: it.kind, why: why1(it), wrong: (said) => wrong1(it, said) },
          { kind: 'num', label: TEXT.label2, rows: rows2, check: (v) => check2(it, v), solved: <Solved text={solved2(it)} /> },
          { kind: 'choice', label: TEXT.label3, ask: TEXT.ask3, opts: opts3(it), right: right3(it), why: why3(it), wrong: (said) => wrong3(it, said) },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
