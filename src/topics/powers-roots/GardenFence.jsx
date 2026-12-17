'use client';
/* "גדר לגינה ריבועית" (qtypes pr-4-3-c): a chip of tab "תרגול נוסף" in chapter "4. שורשים", group
   "ג. פעולות עם שורשים" (./more.jsx Ch4More; link ?ch=4. שורשים&sub=תרגול נוסף&type=pr-4-3-c).
   The screen is the shared typed engine ./RootSteps.jsx (roots only through the shared <Root>: the answer boxes
   sit under a <Root row> bar) with this file's garden drawing in the question box (Fig, with `at`): the story line,
   a square garden with its area, the side and the fence labels filling in as the steps close.
   The cards, checks and messages are ./garden-fence.js. Styles: src/styles/qt-pr-4-3-c.css (pgf-*). */
import React from 'react';
import '@/styles/qt-pr-4-3-c.css';
import RootSteps from './RootSteps';
import { M } from '../new/rich';
import * as mod from './garden-fence';

function Garden({ card, text, at = 0 }) {
  const { it } = card;
  const three = it.S === 3;
  return (
    <div className="pgf-fig" dir="rtl" aria-hidden="true">
      <p className="pgf-story">{text.story4} <bdi className="pgf-n">{it.N}</bdi> {text.m2}. {three ? text.around3 : text.around4}</p>
      <div className="pgf-scene">
        <div className={`pgf-yard${three ? ' is-wall' : ''}`}>
          {three && <span className="pgf-wall"><span>{text.wall}</span></span>}
          <span className="pgf-area"><bdi>{it.N}</bdi> {text.m2}</span>
        </div>
        <div className="pgf-side">
          <span className="pgf-tag">{text.side}</span>
          {at >= 1 ? <M s={`${it.a}√${it.b}`} className="pgf-val" /> : <span className="pgf-qm">?</span>}
        </div>
      </div>
      <div className={`pgf-fence${at >= 2 ? ' is-known' : ''}`}>
        <span className="pgf-tag">{text.fence}</span>
        {at >= 2 ? <M s={`${it.k}√${it.b}`} className="pgf-val" /> : <span className="pgf-qm">?</span>}
        {at >= 3 && <span className="pgf-approx" dir="ltr">≈ {mod.roundText(it)}</span>}
      </div>
    </div>
  );
}

export default function GardenFence() {
  return <RootSteps mod={mod} id="pr-4-3-c" Fig={Garden} />;
}
