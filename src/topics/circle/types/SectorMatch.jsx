'use client';
/* "גזרות ושטחים" (qtypes cir-4-1-e; link ?ch=4. שטח&sub=תרגול נוסף&type=cir-4-1-e).
   Step: the shared sorting step (src/components/sort); a card is two drawn maths lines (radius, angle), `say` names it.
   Logic: ./sector-match.js. Frame: ./circ-ui.jsx. Styles: src/styles/qt-match-2.css (prefix qm2-) */
import React from 'react';
import '@/styles/qt-match-2.css';
import { CircRun } from './circ-ui';
import { M } from '../../new/rich';
import { sortStep } from '@/components/sort/SortStep';
import { makeDeck, spec, TEXT } from './sector-match';

const drawn = (cards) => cards.map((c) => ({ ...c, text: c.lines.map((l) => <span className="qm2-line" key={l}><M s={l} /></span>) }));
export default function SectorMatch() {
  return (
    <CircRun
      makeDeck={makeDeck}
      cls="qm2 qm2-sec"
      view={(it) => {
        const s = spec(it);
        return { title: TEXT.title, steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, hint: TEXT.hint, ...s, cards: drawn(s.cards) })], lesson: TEXT.lesson };
      }}
    />
  );
}
