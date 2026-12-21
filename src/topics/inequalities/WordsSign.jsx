'use client';
/* "ממילים לסימן" (qtypes ineq-2-1-b): a chip of tab "תרגול נוסף" in chapter "2. ציר מספרים" (list ./more.jsx).
   Two sentences about x, one choice each. Frame: IQRun (./iq-ui.jsx). Logic: ./words-sign.js */
import React from 'react';
import { IQRun, Ask } from './iq-ui';
import { makeDeck, TEXT, opts, wrong, why } from './words-sign';

export default function WordsSign() {
  return (
    <IQRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <Ask text={TEXT.head} />,
        steps: it.two.map((s, k) => ({ kind: 'choice', label: TEXT.labels[k], ask: s.text, opts: opts(it), right: s.rel, why: why(it, k), wrong: (said) => wrong(it, k, said) })),
        lesson: TEXT.lesson,
      })}
    />
  );
}
