'use client';
/* qtype tri-3-4-f "בטוח או לא בטוח?" (chapter 3, "הגדרות ותכונות"): the shared sorting step, three boxes. A card = two short
   lines (what is known, the numbers) or a small drawing (MiniFig). Logic: ./sure-or-not.js. Styles: src/styles/qt-tri-b1.css */
import React from 'react';
import '@/styles/qt-tri-b1.css';
import StepRun from '../../statistics/more-run';
import { sortStep } from '@/components/sort/SortStep';
import MiniFig from '@/components/geo/MiniFig';
import { M } from '../../new/rich';
import { TEXT, makeDeck, spec } from './sure-or-not';

/** "another triangle" stands out: every card is about a triangle of its own (board 239) */
const [BEFORE, AFTER] = TEXT.ask.split(TEXT.other);
const ASK = <>{BEFORE}<mark className="tb1-other">{TEXT.other}</mark>{AFTER}</>;
const drawn = ({ fig, head, nums, ...c }) => (fig ? { ...c, art: <MiniFig fig={fig} /> } : { ...c, text: [<span className="tb1-head" key="h">{head}</span>, <span className="tb1-nums" key="n"><M s={nums} /></span>] });
const view = (it) => {
  const s = spec(it);
  return { title: TEXT.title, lesson: TEXT.lesson, steps: [sortStep({ label: TEXT.label, ask: ASK, ...s, cards: s.cards.map(drawn) })] };
};
export default function SureOrNot() { return <StepRun makeDeck={makeDeck} view={view} cls="tb1 tb1-sort" />; }
