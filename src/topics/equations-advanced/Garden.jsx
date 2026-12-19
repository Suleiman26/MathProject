'use client';
/* "הגינה השתנתה" (qtypes ea-6-3-b): a chip of tab "תרגול נוסף" in chapter "2 — פירוק לגורמים" (list ./more.jsx;
   link …&type=ea-6-3-b). A garden's sides change by the same number: step 1 what happened to the area (choice),
   step 2 by how many m² (not when it did not change). Frame: ../statistics/more-run.jsx. Logic: ./garden-area.js.
   Styles: src/styles/qt-ea-6-3-b.css (q63b-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-6-3-b.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { makeDeck, TEXT, OPTS, why, wrong1, rows2, check2, solved2, lesson } from './garden-area';

export default function Garden() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q63b"
      view={(it) => ({
        title: TEXT.title,
        head: <div className="q63b-story">{it.story.map((s) => <p className="qea-line" key={s}><Glued text={s} /></p>)}</div>,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: OPTS, right: it.right, why: why(it), wrong: () => wrong1(it) },
          ...(it.right === 'same' ? [] : [{ kind: 'num', label: TEXT.label2, rows: rows2, check: (v) => check2(it, v), solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p> }]),
        ],
        lesson: lesson(it),
      })}
    />
  );
}
