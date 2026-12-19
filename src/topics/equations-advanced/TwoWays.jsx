'use client';
/* "שתי דרכים, תוצאה אחת" (qtypes ea-6-3-g): a chip of tab "תרגול נוסף" in chapter "2 — פירוק לגורמים" (list ./more.jsx;
   link …&type=ea-6-3-g). (x + p)² − (x + q)²: step 1 expand (4 boxes, signs printed), step 2 factor (difference of
   squares), step 3 the result. Each step's lettered template sits just above its card while the step is open.
   Frame: ../statistics/more-run.jsx. Logic: ./two-ways.js. Styles: src/styles/qt-ea-6-3-g.css (q63g-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-6-3-g.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import Slots from './Slots';
import { PRINTED, SIGNED } from './more-kit';
import { makeDeck, TEXT, rows1, check1, solved1, rows2, check2, solved2, check3, solved3, lesson } from './two-ways';

/** a solved equality "[[A = B]]" drawn so it may wrap only at its "=" */
function Eq({ s }) {
  const t = s.replace(/^\[\[|\]\]$/g, ''), k = t.indexOf(' = ');
  return <div className="q63g-solved"><Slots lead={`${t.slice(0, k)} =`} parts={[t.slice(k + 3)]} /></div>;
}
export default function TwoWays() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q63g"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="qea-line">{TEXT.head}</p>
            <p className="qea-eq"><Glued text={`[[${it.expr}]]`} /></p>
          </>
        ),
        steps: [
          { kind: 'num', label: TEXT.label1, rows: rows1(it), check: (v) => check1(it, v),
            solved: <>{solved1(it).map((s) => <Eq key={s} s={s} />)}</>,
            intro: !st[0] && (
              <div className="q63g-intro">
                {it.lines1.map((L) => <Slots key={L.lead} lead={L.lead} parts={L.parts} />)}
                <p className="qea-hint"><Glued text={PRINTED} /></p>
              </div>
            ) },
          { kind: 'num', label: TEXT.label2, rows: rows2(it), check: (v) => check2(it, v), solved: <Eq s={solved2(it)} />,
            intro: !st[1] && (
              <div className="q63g-intro">
                <p className="qea-hint"><Glued text={TEXT.hint2} /></p>
                {it.lines2.map((L) => <Slots key={L.lead} lead={L.lead} parts={L.parts} />)}
                <p className="qea-hint"><Glued text={SIGNED} /></p>
              </div>
            ) },
          { kind: 'num', label: TEXT.label3, rows: it.ans3.map((_, i) => ({ name: ['א', 'ב'][i] })), check: (v) => check3(it, v), solved: <Eq s={solved3(it)} />,
            intro: !st[2] && (
              <div className="q63g-intro">
                <Slots lead={it.lead3} parts={it.parts3} />
                <p className="qea-hint"><Glued text={SIGNED} /></p>
              </div>
            ) },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
