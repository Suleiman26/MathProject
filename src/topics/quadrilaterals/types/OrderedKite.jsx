'use client';
/* qtype qd-6-2-e "דלתון בשטח מוזמן" (chapter "דלתון", measures): a kite from four points on dot paper; then another one, or the product of its
   diagonals. Logic: ./ordered-kite.js */
import React from 'react';
import { G1Head, G1Run, Glued, graphStep, laterNum, laterPlane } from './g1-ui';
import { TEXT, makeDeck, said, step1, step2, quadOf } from './ordered-kite';

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson, head: <G1Head text={TEXT.head} />,
  steps: [graphStep(step1(it)), !st[0] || it.kind === 'more' ? laterPlane(step2(it))
    : laterNum({ label: TEXT.label2.times, ask: it.ask2, rows: [{ name: TEXT.row }], check: it.check2, solved: <p className="srn-solved-ln"><Glued text={said(quadOf(it.first))} /></p> })],
});
export default function OrderedKite() { return <G1Run makeDeck={makeDeck} view={view} />; }
