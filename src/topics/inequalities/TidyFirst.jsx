'use client';
/* "קודם לסדר" (qtypes ineq-4-1-a): a chip of tab "תרגול נוסף" in chapter "4. אי-שוויון ריבועי" (list ./more.jsx).
   Move everything to one side, find both roots, choose the solution. Frame: IQRun (./iq-ui.jsx). Logic: ./tidy-first.js */
import React from 'react';
import { IQRun, LtrAsk, Solved, Glued } from './iq-ui';
import { makeDeck, TEXT, wrong1, why1, ask2, rows2, check2, solved2, wrong3, why3, lesson } from './tidy-first';

export default function TidyFirst() {
  return (
    <IQRun
      makeDeck={makeDeck}
      cls="iqk-mid"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="iqk-given"><Glued text={`[[${it.text}]]`} /></p>,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: it.opts1, right: 'ok', why: why1(it), wrong: (said) => wrong1(it, said) },
          { kind: 'num', label: TEXT.label2, rows: rows2, intro: <LtrAsk text={ask2(it)} />, check: (v) => check2(it, v), solved: <Solved text={solved2(it)} /> },
          { kind: 'choice', label: TEXT.label3, ask: TEXT.ask3, opts: it.opts3, right: it.right3, why: why3(it), wrong: (said) => wrong3(it, said) },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
