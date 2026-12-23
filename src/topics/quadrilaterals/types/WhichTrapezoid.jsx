'use client';
/* qtype qd-5-1-f "איזה טרפז זה?" (chapter "טרפז", angles): the shared sorting step. Logic: ./which-trapezoid.js */
import React from 'react';
import { sortStep } from '@/components/sort/SortStep';
import { QdRun, Glued } from './qd-ui';
import { AngleCard, Corners } from './w1-ui';
import { TEXT, spec, makeDeck } from './which-trapezoid';

const view = (it) => {
  const s = spec(it);
  return {
    title: TEXT.title, lesson: TEXT.lesson,
    head: <div className="qdw-head"><p className="srn-story qdk-story"><Glued text={TEXT.text} /></p><Corners trap /></div>,
    steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, ...s, cards: s.cards.map((c) => ({ ...c, text: [<AngleCard key="v" v={c.v} />] })) })],
  };
};
export default function WhichTrapezoid() { return <QdRun cls="qdw" makeDeck={makeDeck} view={view} />; }
