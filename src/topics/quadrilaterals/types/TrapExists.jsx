'use client';
/* qtype qd-5-8-c "האם הטרפז קיים?" (chapter "טרפז", measures). Logic: ./trap-exists.js */
import React from 'react';
import '@/styles/qt-qd-trap.css';
import { QdRun, Head, Done } from './qd-ui';
import { heb } from './measures-ui';
import { CM } from './measures';
import { TEXT, makeDeck } from './trap-exists';

const view = (it, st) => {
  const n = st[1] ? 2 : st[0] ? 1 : 0;
  return {
    title: TEXT.title, lesson: TEXT.lesson,
    head: <Head text={it.text} fig={it.fig} h={it.h0} veil={it.veil(n)} states={it.states(n)} label={it.figLabel} />,
    steps: [
      { kind: 'num', label: TEXT.label1, rows: [heb('חצי ההפרש', CM)], check: it.check1, solved: <Done text={it.done1} /> },
      { kind: 'choice', label: TEXT.label2, ask: TEXT.ask, opts: it.opts, right: it.right, why: it.why, wrong: it.wrong },
    ],
  };
};
export default function TrapExists() { return <QdRun cls="qdt-exists" makeDeck={makeDeck} view={view} />; }
