'use client';
/* "פירמידת כפל" (qtypes pr-3-1-c): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "א. כפל פשוט"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-1-c).
   The screen is the shared typed engine ./PowSteps.jsx with this file's pyramid in the question box (Fig, which
   also gets `at`, the open step): given bricks, the brick asked now ("?"), bricks still to come, solved bricks.
   The cards, checks and messages are ./mul-pyramid.js. Styles: src/styles/qt-pr-3-1-c.css (ppy-*). */
import React from 'react';
import '@/styles/qt-pr-3-1-c.css';
import PowSteps from './PowSteps';
import { M } from '../new/rich';
import { pw } from './pow-typed.js';
import * as mod from './mul-pyramid';

const ROWS = [['t'], ['m2', 'm1'], ['b3', 'b2', 'b1']]; // left to right (the drawing is LTR)

function Pyramid({ card, at = 0 }) {
  const state = (b) => {
    if (card.given.includes(b)) return 'given';
    const i = card.asks.indexOf(b);
    if (i < at) return 'solved';
    return i === at ? 'open' : 'later';
  };
  return (
    <div className="ppy-fig" dir="ltr" aria-hidden="true">
      {ROWS.map((row, r) => (
        <div className="ppy-row" key={r}>
          {row.map((b) => {
            const st = state(b);
            return (
              <span key={b} className={`ppy-brick is-${st}`}>
                {st === 'given' || st === 'solved' ? <M s={pw(card.v, card.E[b])} /> : st === 'open' ? <span className="ppy-q">?</span> : null}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default function MulPyramid() {
  return <PowSteps mod={mod} id="pr-3-1-c" Fig={Pyramid} />;
}
