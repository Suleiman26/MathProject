'use client';
/* "שני קצוות" (qtypes ineq-2-1-a): a chip of tab "תרגול נוסף" in chapter "2. ציר מספרים" (list ./more.jsx).
   A drawn segment: type its two ends, then choose the double inequality. Frame + SegLine: ./iq-ui.jsx. Logic: ./two-ends.js */
import React from 'react';
import { IQRun, SegLine, Ask, Solved } from './iq-ui';
import { makeDeck, TEXT, rows, check1, solved1, opts2, wrong2, why2 } from './two-ends';

export default function TwoEnds() {
  return (
    <IQRun
      cls="iqk-ends"
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <><Ask text={TEXT.head} /><div className="iqk-fig"><SegLine lo={it.lo} hi={it.hi} cl={it.cl} ch={it.ch} /></div></>,
        steps: [
          { kind: 'num', label: TEXT.label1, rows, intro: <Ask text={TEXT.ask1} />, check: (v) => check1(it, v), solved: <Solved text={solved1(it)} /> },
          { kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: opts2(it), right: it.right, why: why2(it), wrong: (said) => wrong2(it, said) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
