'use client';
/* qtype tri-2-1-g "שלושה משולשים בשרטוט" (chapter 2): the angles are typed on the drawing (board #224). Logic: ./three-in-one.js */
import React from 'react';
import { ChainRun, ChainText, choice, fillStep, good } from './a6-kit';
import { squarePath } from './a6-kit.js';
import { SQ, TEXT, makeDeck } from './three-in-one';

/* the whole angle at A is a right one: its square comes with the answer of step 2, drawn here larger than the kit's 9px one (AD runs through it) */
const square = (it, st) => (L) => (st[1] && it.bac === 90 ? <path className="gk-mark gk-square th-sq" d={squarePath(L, ...it.names.slice(0, 3), SQ)} /> : null);
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson, head: <ChainText text={it.text} />,
  steps: [fillStep(TEXT.labels[0], it, { veil: { sq: 'hide' }, extra: square(it, st) }), choice(it.two), choice(it.three, { last: true, before: good(st[0]) && good(st[1]) })],
});
export default function ThreeInOne() { return <ChainRun makeDeck={makeDeck} view={view} cls="th-three" />; }
