'use client';
/* "אותה מנה, שלוש דרכים" (qtypes pr-2-2-e): a chip of tab "תרגול נוסף" in chapter "2. חוקי חזקות", group
   "2. חילוק חזקות" (src/components/MoreTab.jsx via ./more.jsx Ch2More; link ?ch=2. חוקי חזקות&sub=תרגול נוסף&type=pr-2-2-e).
   The screen is the shared ./PairHunt.jsx; the figure here: bⁿ over bᵐ as a fraction of tiles, the common
   factors faded and struck (they cancel), so only n − m tiles stay. Logic: ./same-quot.js.
   Styles: src/styles/qt-pr-2-2-e.css (classes psq-) + the kit's qt-pr-2-kit.css (pk-). */
import React from 'react';
import '@/styles/qt-pr-2-2-e.css';
import PairHunt from './PairHunt';
import * as mod from './same-quot';

function Row({ b, k, gone, where }) {
  return (
    <div className={`psq-row psq-${where}`}>
      {Array.from({ length: k }, (_, i) => (
        <span key={i} className={`psq-t${i < gone ? ' is-gone' : ''}`}>{b}</span>
      ))}
    </div>
  );
}

function Figure({ it, x: n, y: m, done }) {
  const gone = Math.min(n, m);
  return (
    <div className={`psq-fig${done ? ' is-done' : ''}${String(it.b).length > 1 ? ' is-wide' : ''}`} dir="ltr" aria-hidden="true">
      <Row b={it.b} k={n} gone={gone} where="up" />
      <div className="psq-bar" />
      <Row b={it.b} k={m} gone={gone} where="down" />
    </div>
  );
}

export default function SameQuot() {
  return <PairHunt mod={mod} id="pr-2-2-e" cls="psq" Figure={Figure} />;
}
