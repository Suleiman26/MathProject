'use client';
/* "מלבן של גורמים" (qtypes pr-2-3-d): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות", group
   "3. חזקה של חזקה" (src/components/MoreTab.jsx via ./more.jsx Ch2More; link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-3-d).
   The screen is the shared ./PairHunt.jsx; the figure here: b rows of a tiles (each row is one Bᵃ), a bracket over
   the columns (a) and one beside the rows (b). Logic: ./factor-grid.js.
   Styles: src/styles/qt-pr-2-3-d.css (classes pfg-) + the kit's qt-pr-2-kit.css (pk-). */
import React from 'react';
import '@/styles/qt-pr-2-3-d.css';
import PairHunt from './PairHunt';
import * as mod from './factor-grid';

function Figure({ it, x: a, y: r, done }) {
  return (
    <div className={`pfg-fig${done ? ' is-done' : ''}`} aria-hidden="true">
      <div className="pfg-wrap" dir="ltr" style={{ '--a': a, '--r': r }}>
        <span className="pfg-corner" />
        <div className="pfg-topb"><span>{a}</span></div>
        <div className="pfg-sideb"><span>{r}</span></div>
        <div className="pfg-grid">
          {Array.from({ length: r }, (_, i) => (
            <div key={i} className={`pfg-row${i % 2 ? ' is-odd' : ''}`}>
              {Array.from({ length: a }, (_, j) => <span key={j} className="pfg-t">{it.base}</span>)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function FactorGrid() {
  return <PairHunt mod={mod} id="pr-2-3-d" cls="pfg" Figure={Figure} />;
}
