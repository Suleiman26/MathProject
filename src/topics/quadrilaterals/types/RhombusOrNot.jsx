'use client';
/* qtype qd-3-1-e "מעוין או לא?" (chapter "מעוין", angles): the shared sorting step. Logic: ./rhombus-or-not.js */
import React from 'react';
import { sortStep } from '@/components/sort/SortStep';
import { QdRun, Glued } from './qd-ui';
import { AngleCard, Corners } from './w1-ui';
import { TEXT, spec, makeDeck } from './rhombus-or-not';

const view = (it) => {
  const s = spec(it);
  return {
    title: TEXT.title, lesson: TEXT.lesson,
    head: <div className="qdw-head"><p className="srn-story qdk-story"><Glued text={TEXT.text} /></p><Corners /></div>,
    steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, ...s, cards: s.cards.map((c) => ({ ...c, text: [<AngleCard key="v" v={c.v} />] })) })],
  };
};
export default function RhombusOrNot() { return <QdRun cls="qdw" makeDeck={makeDeck} view={view} />; }
