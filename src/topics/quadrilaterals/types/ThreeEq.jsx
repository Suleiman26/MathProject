'use client';
/* qtype qd-5-5-c "שלושה משולשים שווי-צלעות" (chapter "טרפז", angles). Logic: ./three-eq.js */
import React from 'react';
import '@/styles/qt-qd-trap.css';
import { QdRun, Head, Done } from './qd-ui';
import { heb } from './measures-ui';
import { CM } from './measures';
import { TEXT, makeDeck } from './three-eq';

const view = (it, st) => {
  const n = st[1] ? 2 : st[0] ? 1 : 0;
  return {
    title: TEXT.title, lesson: TEXT.lesson,
    head: <Head text={it.text} fig={it.fig} h={it.h} veil={it.veil(n)} states={it.states(n)} label={it.figLabel} />,
    steps: [
      { kind: 'num', label: TEXT.label1, rows: [heb(`[[${it.ask}]]`, CM, `אורך ${it.ask}`)], check: it.check1, solved: <Done text={it.done1} /> },
      { kind: 'num', label: TEXT.label2, rows: [it.end === 'B' ? heb('[[BC]]', CM, 'אורך BC') : heb('ההיקף', CM)], check: it.check2, solved: <Done text={it.done2} /> },
    ],
  };
};
export default function ThreeEq() { return <QdRun cls="qdk-long qdt-long" makeDeck={makeDeck} view={view} />; }
