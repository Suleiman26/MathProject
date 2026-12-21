'use client';
/* "אפס, אחת או שתיים" (qtypes ix-3-2-e; link ?ch=3. פרבולה–פרבולה&sub=תרגול נוסף&type=ix-3-2-e).
   Step: the shared sorting step (src/components/sort). It draws a card as ONE maths line or as text, so a pair is given as
   a "text" of two drawn lines (`say` names it for screen readers; the message names the pair by itself).
   Logic: ./zero-one-two.js. Frame: ./more-ui.jsx. Styles: src/styles/qt-sort-2.css */
import React from 'react';
import '@/styles/qt-sort-2.css';
import { IxRun } from './more-ui';
import { M } from '../new/rich';
import { sortStep } from '@/components/sort/SortStep';
import { makeDeck } from '../linear-function/more-kit';
import { make, deck, spec, TEXT } from './zero-one-two';

const deal = () => deck(makeDeck(make));
const drawn = (cards) => cards.map((c) => ({ ...c, text: c.lines.map((l) => <span className="qs2-line" key={l}><M s={l} /></span>) }));

export default function ZeroOneTwo() {
  return (
    <IxRun
      makeDeck={deal}
      cls="qs2 qs2-names"
      view={(it) => {
        const s = spec(it);
        return { title: TEXT.title, steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, ...s, cards: drawn(s.cards) })], lesson: TEXT.lesson };
      }}
    />
  );
}
