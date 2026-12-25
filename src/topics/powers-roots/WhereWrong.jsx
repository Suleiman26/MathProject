'use client';
/* "איפה השתבש?" (qtypes pr-3-7-b): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ז. ביטוי מעורב"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-7-b).
   The screen is the shared typed engine ./PowSteps.jsx: the exercise in the question box; step 1 is a choice step drawn
   here (Picks): the three lines of the written solution, each line itself is the button (no line numbers, board #205).
   A tapped line that is fine gets a green "נכונה"; when step 1 closes the lines stay, the wrong one marked like a
   teacher's red pen. Step 2 is typed. The cards, checks and messages are ./where-wrong.js.
   Styles: src/styles/qt-pr-3-7-b.css (pww-*). */
import React from 'react';
import '@/styles/qt-pr-3-7-b.css';
import PowSteps from './PowSteps';
import { M } from '../new/rich';
import * as mod from './where-wrong';

const { TEXT } = mod;
const nb = (s) => String(s).replace(/ /g, '\u00a0');

function Lines({ card, step, no, onPick, how }) {
  return (
    <div className="pww-lines" dir="ltr">
      {step.choices.map((c) => {
        const bad = !!how && c.key === card.wrong;
        const fine = !how && no.includes(c.key);
        const body = (
          <>
            <span className="pww-m"><span className="pww-eq">=</span><M s={nb(c.s)} /></span>
            {(bad || fine) && <span className="pww-tag" dir="rtl">{bad ? `✕ ${TEXT.wrongLine}` : `✓ ${TEXT.fine}`}</span>}
          </>
        );
        const cls = `pww-line${bad ? ' is-bad' : ''}${fine ? ' is-fine' : ''}`;
        return how
          ? <div className={cls} key={c.key}>{body}</div>
          : <button type="button" className={`btn pps-pick ${cls}`} key={c.key} disabled={fine} onClick={() => onPick(c.key)} aria-label={`שווה ${c.aria}${fine ? `, ${TEXT.fine}` : ''}`}>{body}</button>;
      })}
    </div>
  );
}

export default function WhereWrong() {
  return <PowSteps mod={mod} id="pr-3-7-b" Picks={Lines} />;
}
