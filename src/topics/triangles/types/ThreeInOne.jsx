'use client';
/* qtype tri-2-1-g "שלושה משולשים בשרטוט" (chapter 2). Logic: ./three-in-one.js */
import React from 'react';
import { ChainHead, ChainRun, angleStep, choice, good, veilOf } from './a6-kit';
import { squarePath } from './a6-kit.js';
import { SQ, TEXT, makeDeck } from './three-in-one';

/* a right angle that is found gets its square, drawn here larger than the kit's 9px one (AD runs through it); the third angle of the acute small triangle comes with the answer of step 3 */
const veil = (it, st) => veilOf(it.ids, st, { sq: 'hide', [it.third]: st[2] ? 'shown' : 'hide' });
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <ChainHead text={it.text} fig={it.fig} h={it.h} veil={veil(it, st)} label={it.figLabel}>
    {(L) => (st[0] && it.bac === 90 ? <path className="gk-mark gk-square th-sq" d={squarePath(L, ...it.names.slice(0, 3), SQ)} /> : null)}
  </ChainHead>,
  steps: [angleStep(it.one), choice(it.two), choice(it.three, { last: true, before: good(st[0]) && good(st[1]) })],
});
export default function ThreeInOne() { return <ChainRun makeDeck={makeDeck} view={view} cls="th-three" />; }
