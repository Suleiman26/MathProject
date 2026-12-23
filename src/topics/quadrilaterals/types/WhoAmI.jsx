'use client';
/* qtype qd-6-2-f "מי אני?" (chapter "דלתון"): two sorting steps, the cards are small figures (MiniFig). Logic: ./who-am-i.js */
import React from 'react';
import { sortStep } from '@/components/sort/SortStep';
import MiniFig from '@/components/geo/MiniFig';
import { QdRun, Glued } from './qd-ui';
import './w1-ui';
import { TEXT, spec, makeDeck } from './who-am-i';

const step = (it, k, label) => { const s = spec(it, k); return sortStep({ label, ask: TEXT.ask, ...s, cards: s.cards.map((c) => ({ ...c, art: <MiniFig fig={c.fig} /> })) }); };
const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <p className="srn-story qdk-story"><Glued text={TEXT.text} /></p>,
  steps: [step(it, 0, TEXT.label1), step(it, 1, TEXT.label2)],
});
export default function WhoAmI() { return <QdRun cls="qdw" makeDeck={makeDeck} view={view} />; }
