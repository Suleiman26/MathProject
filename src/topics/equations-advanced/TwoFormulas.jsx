'use client';
/* "פישוט עם שתי נוסחאות" (qtypes ea-6-3-c): a chip of tab "תרגול נוסף" in chapter "2 — פירוק לגורמים" (list ./more.jsx;
   link …&type=ea-6-3-c). A square and a difference of squares with a minus between them → = אx + ב (one step).
   Frame: ../statistics/more-run.jsx. Logic: ./two-formulas.js. Styles: src/styles/qt-ea-6-3-c.css (q63c-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-6-3-c.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import Slots from './Slots';
import { SIGNED } from './more-kit';
import { makeDeck, TEXT, rows, parts, check, solved, lesson } from './two-formulas';

function Eq({ s }) {
  const t = s.replace(/^\[\[|\]\]$/g, ''), k = t.indexOf(' = ');
  return <div className="q63c-solved"><Slots lead={`${t.slice(0, k)} =`} parts={[t.slice(k + 3)]} /></div>;
}
export default function TwoFormulas() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q63c"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="qea-line">{TEXT.head}</p>
            <p className="qea-eq"><Glued text={`[[${it.expr}]]`} /></p>
            {!st[0] && (
              <>
                <p className="qea-hint"><Glued text={TEXT.hint} /></p>
                <Slots parts={['= ', ...parts]} />
                <p className="qea-hint"><Glued text={SIGNED} /></p>
              </>
            )}
          </>
        ),
        steps: [{ kind: 'num', label: TEXT.label, rows: rows(), check: (v) => check(it, v), solved: <Eq s={solved(it)} /> }],
        lesson: lesson(it),
      })}
    />
  );
}
