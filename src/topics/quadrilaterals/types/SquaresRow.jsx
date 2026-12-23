'use client';
/* qtype qd-1-2-b "ריבועים בשורה" (chapter "ריבוע"). Logic: ./squares-row.js */
import React from 'react';
import { QdRun, Head, Done } from './qd-ui';
import { heb } from './measures-ui';
import { CM } from './measures';
import { TEXT, makeDeck } from './squares-row';

const view = (it, st) => {
  const n = st[1] ? 2 : st[0] ? 1 : 0;
  return {
    title: TEXT.title, lesson: TEXT.lesson,
    head: <Head text={it.text} fig={it.fig} h={it.h} veil={it.veil(n)} states={it.states(n)} label={it.figLabel} />,
    steps: [
      { kind: 'num', label: TEXT.label1, rows: [heb('ההיקף', CM)], check: it.check1, solved: <Done text={it.done1} /> },
      { kind: 'choice', label: TEXT.label2, ask: it.ask, opts: it.opts, right: it.right, why: it.why, wrong: it.wrong },
    ],
  };
};
export default function SquaresRow() { return <QdRun makeDeck={makeDeck} view={view} />; }
