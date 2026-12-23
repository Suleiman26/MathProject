'use client';
/* qtype qd-3-4-g "מהשטח לאלכסון" (chapter "מעוין", measures). Logic: ./area-to-diagonal.js */
import React from 'react';
import { QdRun, Done } from './qd-ui';
import { heb } from './measures-ui';
import { CM } from './measures';
import { EqHead, known, eqStep } from './eq-ui';
import { TEXT, makeDeck } from './area-to-diagonal';

const view = (it, st) => {
  const n = st[1] ? 2 : st[0] ? 1 : 0;
  return {
    title: TEXT.title, lesson: TEXT.lesson,
    head: <EqHead text={it.text} fig={it.fig} h={it.h} veil={it.veil(n)} label={it.figLabel(n)} />,
    steps: [
      eqStep(it, TEXT.label1),
      ...(it.his ? [] : [{ kind: 'num', label: TEXT.label2, intro: known(it), rows: [heb('הצלע', CM), heb('ההיקף', CM)], check: it.check, solved: <Done text={it.done} /> }]),
    ],
  };
};
export default function AreaToDiagonal() { return <QdRun makeDeck={makeDeck} view={view} cls="qde qdm-w" />; }
