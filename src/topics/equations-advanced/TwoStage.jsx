'use client';
/* Two-stage factoring (qtypes ea-6-1-g "גורם משותף ואז נוסחה", ea-2-3-c "פירוק מלא בשני שלבים"): chips of tab "תרגול
   נוסף" in chapter "2 — פירוק לגורמים" (list ./more.jsx; link …&type=<id>). Step 1 the common factor in א(…) (shared
   logic ./two-stage.js), step 2 the formula / the trinomial inside (./cf-formula.js, ./cf-trinomial.js): each step's
   lettered template sits just above its card while the step is open (then the card's solved line says it).
   Frame: ../statistics/more-run.jsx. Styles: src/styles/qt-ea-two-stage.css (q2s-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-two-stage.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import Slots from './Slots';
import { rows1, check1, solved1 } from './two-stage';
import * as formula from './cf-formula';
import * as trinomial from './cf-trinomial';

/** a solved equality "[[A = B]]" as two nowrap groups, so it may wrap at its "=" (6x² − 78x + 216 = 6(x² − 13x + 36) at 320px) */
function line(s) {
  const t = s.replace(/^\[\[|\]\]$/g, ''), k = t.indexOf(' = ');
  return <div className="q2s-solved"><Slots lead={`${t.slice(0, k)} =`} parts={[t.slice(k + 3)]} /></div>;
}

function TwoStage({ lg, cls }) {
  return (
    <StepRun
      makeDeck={lg.makeDeck}
      cls={`qea q2s ${cls}`}
      view={(it, st) => ({
        title: lg.TEXT.title,
        head: <p className="qea-line"><Glued text={lg.TEXT.head} /></p>,
        steps: [
          { kind: 'num', label: lg.TEXT.label1, rows: rows1(it), check: (v) => check1(it, v), solved: line(solved1(it)),
            intro: !st[0] && (
              <div className="q2s-intro">
                <Slots lead={`${it.expr} =`} parts={it.tpl1} />
                <p className="qea-hint"><Glued text={it.hint1} /></p>
              </div>
            ) },
          { kind: 'num', label: lg.TEXT.label2, rows: lg.rows2(it), check: (v) => lg.check2(it, v), solved: line(lg.solved2(it)),
            intro: !st[1] && (
              <div className="q2s-intro">
                <Slots lead={`${it.g}(${it.inner}) =`} parts={it.tpl2} />
                <p className="qea-hint"><Glued text={it.hint2} /></p>
              </div>
            ) },
        ],
        lesson: lg.lesson(it),
      })}
    />
  );
}
export function CfFormula() { return <TwoStage lg={formula} cls="q61g" />; }
export function CfTrinomial() { return <TwoStage lg={trinomial} cls="q23c" />; }
export default TwoStage;
