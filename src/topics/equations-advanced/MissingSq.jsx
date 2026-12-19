'use client';
/* "מה חסר בריבוע?" (qtypes ea-1-1-a): a chip of tab "תרגול נוסף" in chapter "2 — פירוק לגורמים" (list ./more.jsx;
   link …&type=ea-1-1-a). An expanded square = (bracket)² with missing numbers (lettered boxes, signs printed); one step.
   Frame: ../statistics/more-run.jsx. Logic: ./missing-sq.js. Styles: src/styles/qt-ea-1-1-a.css (q11a-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-1-1-a.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import Slots from './Slots';
import { PRINTED } from './more-kit';
import { makeDeck, TEXT, rows, check, solved, lesson } from './missing-sq';

/** the template split at its "=" (two groups, so it may wrap there at 320px) */
function halves(parts) {
  const k = parts.findIndex((p) => p.includes(' = '));
  const [a, b] = parts[k].split(' = ');
  return [[...parts.slice(0, k), a].filter(Boolean), [`= ${b}`, ...parts.slice(k + 1)]];
}
export default function MissingSq() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q11a"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="qea-line">{TEXT.head}</p>
            <Slots parts={halves(it.parts)[0]} tail={halves(it.parts)[1]} fill={st[0] ? Object.fromEntries(it.letters.map((l, i) => [l, String(it.ans[i])])) : {}} />
            {!st[0] && <p className="qea-hint"><Glued text={PRINTED} /></p>}
          </>
        ),
        steps: [
          { kind: 'num', label: TEXT.label, rows: rows(it), check: (v) => check(it, v), solved: <p className="srn-solved-ln"><Glued text={solved(it)} /></p> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
