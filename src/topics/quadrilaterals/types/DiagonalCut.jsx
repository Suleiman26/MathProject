'use client';
/* qtype qd-5-2-c "אלכסון חותך לשני משולשים" (chapter "טרפז", measures). Logic: ./diagonal-cut.js */
import React from 'react';
import '@/styles/qt-qd-trap.css';
import { QdRun, Head, Done } from './qd-ui';
import { heb } from './measures-ui';
import { CM2 } from './measures';
import { TEXT, makeDeck } from './diagonal-cut';

const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <Head text={it.text} fig={it.fig} h={it.h0} states={it.states} label={it.figLabel} />,
  steps: [
    { kind: 'num', label: TEXT.label1, rows: it.T.map(([n]) => heb(`שטח [[${n}]]`, CM2, `שטח המשולש ${n}`)), check: it.check1, solved: <Done text={it.done1} /> },
    { kind: 'num', label: TEXT.label2, rows: [heb('השטח', CM2)], check: it.check2, solved: <Done text={it.done2} line={it.line} cap="ולפי הנוסחה של הטרפז" /> },
  ],
});
export default function DiagonalCut() { return <QdRun cls="qdk-long qdt-long" makeDeck={makeDeck} view={view} />; }
