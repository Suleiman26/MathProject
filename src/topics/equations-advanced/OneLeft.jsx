'use client';
/* "כשנשאר 1 בסוגריים" (qtypes ea-2-1-g): a chip of tab "תרגול נוסף" in chapter "2 — פירוק לגורמים", group "הוצאת
   גורם משותף" (list ./more.jsx; link …&type=ea-2-1-g). The factor and the signs are printed (Slots); one step: the
   two numbers in the brackets (no sign). Frame: ../statistics/more-run.jsx. Logic: ./one-left.js.
   Styles: src/styles/qt-ea-2-1-g.css (q21g-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-2-1-g.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import Slots from './Slots';
import { makeDeck, TEXT, template, rows, check, result, lesson } from './one-left';

export default function OneLeft() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q21g"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="qea-line">{TEXT.line}</p>
            {st[0] ? <p className="qea-eq"><Glued text={`[[${result(it)}]]`} /></p>
              : <Slots lead={`${it.expr} =`} parts={template(it)} />}
          </>
        ),
        steps: [
          { kind: 'num', label: TEXT.label1, rows, check: (v) => check(it, v), solved: <p className="srn-solved-ln"><Glued text={`[[${it.G}(${it.inner})]]`} /></p> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
