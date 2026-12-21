'use client';
/* "ליד הקצה" (qtypes ineq-2-3-e + ineq-2-1-f): a chip of tab "תרגול נוסף" in chapter "2. ציר מספרים" (list ./more.jsx).
   A range (written, Sulaiman's small ray drawing, or a segment) and six numbers next to its ends: inside or outside.
   IqMiniLine is imported only by lazy files (no import circle Topic → more → Topic).
   Frame + SegLine: ./iq-ui.jsx; step: the shared sorting step (src/components/sort). Logic: ./near-end.js */
import React from 'react';
import { sortStep } from '@/components/sort/SortStep';
import { IqMiniLine } from './Topic';
import { IQRun, SegLine, Ask, Glued } from './iq-ui';
import { makeDeck, spec, TEXT } from './near-end';

function Range({ it }) {
  if (it.kind === 'DBL') return <p className="iqk-given"><Glued text={`[[${it.text}]]`} /></p>;
  return (
    <div className="iqk-fig">
      {it.kind === 'SEG'
        ? <SegLine lo={it.lo} hi={it.hi} cl={it.cl} ch={it.ch} />
        : <IqMiniLine value={it.lo ?? it.hi} closed={it.lo === null ? it.ch : it.cl} dir={it.lo === null ? 'left' : 'right'} />}
    </div>
  );
}
export default function NearEnd() {
  return (
    <IQRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <><Ask text={TEXT.head[it.kind]} /><Range it={it} /></>,
        steps: [sortStep({ label: TEXT.label, ask: TEXT.ask, ...spec(it) })],
        lesson: TEXT.lesson,
      })}
    />
  );
}
