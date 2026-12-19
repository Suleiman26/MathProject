'use client';
/* "באיזו שיטה מפרקים?" (qtypes ea-2-3-a): a chip of tab "תרגול נוסף" in chapter "2 — פירוק לגורמים" (list ./more.jsx;
   link …&type=ea-2-3-a). Three expressions, one tap each: גורם משותף / טרינום / לא מתפרק במספרים שלמים (3 stats rows).
   Frame: ../statistics/more-run.jsx. Logic: ./which-method.js. Styles: src/styles/qt-ea-2-3-a.css (q23a-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-2-3-a.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { makeDeck, TEXT, OPTS, wrong, why, lesson } from './which-method';

export default function WhichMethod() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q23a"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="qea-line">{TEXT.head}</p>,
        steps: it.items.map((e, i) => ({
          kind: 'choice', label: TEXT.labels[i], ask: `[[${e.expr}]]`, opts: OPTS, right: e.cls, wide: true, why: why(e), wrong: (said) => wrong(e, said),
        })),
        lesson: lesson(it),
      })}
    />
  );
}
