'use client';
/* "איפה השתבש?" (qtypes pr-3-7-b): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ז. ביטוי מעורב"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-7-b).
   The screen is the shared typed engine ./PowSteps.jsx (step 1 a choice step, step 2 typed) with this file's
   written solution in the question box (Fig): four numbered lines; once step 1 is closed the wrong line is marked.
   The cards, checks and messages are ./where-wrong.js. Styles: src/styles/qt-pr-3-7-b.css (pww-*). */
import React from 'react';
import '@/styles/qt-pr-3-7-b.css';
import PowSteps from './PowSteps';
import { M } from '../new/rich';
import * as mod from './where-wrong';

const nb = (s) => String(s).replace(/ /g, ' ');

function Solution({ card, text, at = 0 }) {
  return (
    <ol className="pww-lines" aria-hidden="true">
      {card.lines.map((s, i) => {
        const bad = at >= 1 && i + 1 === card.wrong;
        return (
          <li key={i} className={`pww-line${bad ? ' is-bad' : ''}${i === 0 ? ' is-first' : ''}`}>
            <span className="pww-no">{bad ? '✕' : i + 1}</span>
            <span className="pww-m" dir="ltr">{i > 0 && <span className="pww-eq">=</span>}<M s={nb(s)} /></span>
          </li>
        );
      })}
    </ol>
  );
}

export default function WhereWrong() {
  return <PowSteps mod={mod} id="pr-3-7-b" Fig={Solution} />;
}
