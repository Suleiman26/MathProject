'use client';
/* "ריבועים נטויים" (qtypes pr-4-1-e): a chip of tab "תרגול נוסף" in chapter "4. שורשים", group "א. שורשים מדויקים" (list ./more.jsx; link …&type=pr-4-1-e).
   Step 1: the shared graph step on a grid of dots (src/components/graph, look 'dots'). Frame: ../statistics/more-run.jsx. Logic: ./tilted-square.js.
   Styles: src/styles/qt-pr-4-1-e.css (qts-) */
import React from 'react';
import '@/styles/qt-pr-4-1-e.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { onceCheck } from '../statistics/once-check';
import { graphStep } from '@/components/graph/GraphStep';
import { Root } from '@/components/Root';
import { makeDeck, TEXT, head, step1, ask2, why2, wrong2, ask3, ROWS3, check3, solved3 } from './tilted-square';

/** the side laid down on a row of dots, at the grid's own scale: it ends between the two whole numbers */
function Ruler({ it }) {
  const u = 42, X = (v) => 22 + v * u, end = X(Math.sqrt(it.area));
  return (
    <figure className="qts-ruler">
      <svg viewBox="0 0 254 62" direction="ltr" role="img" aria-label={`הצלע על שורת הנקודות: מסתיימת בין ${it.lo} ל-${it.hi}`}>
        <line className="qts-side" x1={X(0)} x2={end} y1="24" y2="24" /><line className="qts-end" x1={end} x2={end} y1="12" y2="36" />
        {[0, 1, 2, 3, 4, 5].map((v) => <g key={v} className={v === it.lo || v === it.hi ? 'is-near' : ''}><circle cx={X(v)} cy="24" r="3.4" /><text x={X(v)} y="50">{v}</text></g>)}
      </svg>
      <figcaption>הצלע של הריבוע, <span dir="ltr"><Root>{it.area}</Root></span>, על שורת הנקודות</figcaption>
    </figure>
  );
}
export default function TiltedSquare() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qts"
      view={(it) => ({
        title: TEXT.title,
        head: <><p className="srn-q"><Glued text={head(it)} /></p><p className="qts-how">{TEXT.how}</p></>,
        steps: [
          graphStep({ ...step1(it), label: TEXT.label1 }),
          { kind: 'choice', label: TEXT.label2, ask: ask2(it), opts: it.opts, right: 'root', why: why2(it), wrong: (k) => wrong2(it, k) },
          { kind: 'num', label: TEXT.label3, intro: <p className="srn-q qts-ask3"><Glued text={ask3(it)} /></p>, rows: ROWS3, check: (v) => onceCheck(it, '3', v, (x) => check3(it, x)),
            solved: <div className="qts-done"><p className="srn-solved-ln"><Glued text={solved3(it)} /></p><Ruler it={it} /></div> },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
