'use client';
/* qtype tri-3-6-f "איזו זווית נתונה?" (chapter 3, "הגדרות ותכונות"): the shared sorting step, three boxes. Logic: ./which-angle.js.
   Styles: src/styles/qt-tri-b4.css */
import React from 'react';
import '@/styles/qt-tri-b4.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { sortStep } from '@/components/sort/SortStep';
import { TEXT, makeDeck, spec } from './which-angle';

/** head and tail stay on the card: `why` names it with them */
const drawn = (c) => ({ ...c, text: [<span className="tb4-head" key="h">{c.head}</span>, <span className="tb4-tail" key="t"><Glued text={c.tail} /></span>] });
const view = (it) => {
  const s = spec(it);
  return { title: TEXT.title, lesson: TEXT.lesson, steps: [sortStep({ label: TEXT.label, ask: it.ask, ...s, cards: s.cards.map(drawn) })] };
};
export default function WhichAngle() { return <StepRun makeDeck={makeDeck} view={view} cls="tb4 tb4-words" />; }
