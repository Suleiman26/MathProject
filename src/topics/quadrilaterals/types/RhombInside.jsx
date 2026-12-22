'use client';
/* qtype qd-3-1-c "המשולש שבתוך המעוין" (chapter "מעוין", angles). Logic: ./rhomb-inside.js */
import React from 'react';
import { QdRun, Head, Done, box } from './qd-ui';
import { TEXT, H, makeDeck } from './rhomb-inside';

const view = (it, st) => {
  const n = st[1] ? 2 : st[0] ? 1 : 0;
  return {
    title: TEXT.title, lesson: it.lesson,
    head: <Head text={it.text} fig={it.fig} h={H} veil={it.veil(n)} states={it.states(n)} label={it.figLabel} />,
    steps: [
      { kind: 'choice', label: TEXT.label1, ask: it.ask1, opts: it.opts, right: it.right, why: it.why1, wrong: it.wrong1 },
      { kind: 'num', label: TEXT.label2, rows: [box(...it.row)], check: it.check, solved: <Done text={it.done} /> },
    ],
  };
};
export default function RhombInside() { return <QdRun makeDeck={makeDeck} view={view} />; }
