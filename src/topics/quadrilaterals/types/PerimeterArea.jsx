'use client';
/* qtype qd-1-3-g "מהיקף לשטח ובחזרה" (chapter "ריבוע"). Logic: ./perimeter-area.js */
import React from 'react';
import { QdRun, Head, Done } from './qd-ui';
import { heb } from './measures-ui';
import { CM, CM2 } from './measures';
import { TEXT, makeDeck, inside, LINE } from './perimeter-area';

const Inside = ({ L, lines }) => lines.map((l, i) => {
  const q = inside(L, l.k);
  return (
    <text key={i} className={`gk-t gk-t--${l.how === 'ask' || l.how === 'wait' ? l.how : 'value'}${l.how === 'found' ? ' is-found' : ''} qdm-in`}
      x={q.x} y={q.y + (i % 2 ? LINE : -LINE)} textAnchor="middle" dominantBaseline="central">{l.t}</text>
  );
});
const view = (it, st) => {
  const n = st[1] ? 2 : st[0] ? 1 : 0;
  return {
    title: TEXT.title, lesson: TEXT.lesson,
    head: <Head text={it.text} fig={it.fig} h={it.h} veil={it.veil(n)} label={it.figLabel}>{(L) => <Inside L={L} lines={it.lines(n)} />}</Head>,
    steps: [
      { kind: 'num', label: TEXT.label1, rows: [heb('הצלע', CM), heb('השטח', CM2)], check: it.check1, solved: <Done text={it.done1} /> },
      { kind: 'num', label: TEXT.label2, rows: [heb('הצלע', CM), heb('ההיקף', CM)], check: it.check2, solved: <Done text={it.done2} /> },
    ],
  };
};
export default function PerimeterArea() { return <QdRun makeDeck={makeDeck} view={view} />; }
