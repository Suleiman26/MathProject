'use client';
/* qtype tri-2-1-g "שלושה משולשים בשרטוט" (chapter 2). Logic: ./three-in-one.js */
import React from 'react';
import { ChainHead, ChainRun, angleStep, choice, good, veilOf } from './a6-kit';
import { TEXT, makeDeck } from './three-in-one';

/* a right angle that is found gets its square; the third angle of the acute small triangle comes with the answer of step 3 */
const veil = (it, st) => veilOf(it.ids, st, { sq: st[0] ? 'shown' : 'hide', [it.third]: st[2] ? 'shown' : 'hide' });
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <ChainHead text={it.text} fig={it.fig} h={it.h} veil={veil(it, st)} label={it.figLabel} />,
  steps: [angleStep(it.one), choice(it.two), choice(it.three, { last: true, before: good(st[0]) && good(st[1]) })],
});
export default function ThreeInOne() { return <ChainRun makeDeck={makeDeck} view={view} cls="th-three" />; }
