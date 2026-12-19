'use client';
/* "גורם משותף שלילי" (qtypes ea-2-1-a): a chip of tab "תרגול נוסף" in chapter "2 — פירוק לגורמים", group "הוצאת גורם
   משותף" (list ./more.jsx; link …&type=ea-2-1-a). The first term is negative: the template א·x(ב·x + ג) (Slots) fills in
   as the steps end; step 1 the number א, step 2 ב and ג (typed with their signs, the chapter's rule).
   Frame: ../statistics/more-run.jsx. Logic: ./neg-factor.js. Styles: src/styles/qt-ea-2-1-a.css (q21a-) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-2-1-a.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import Slots from './Slots';
import { makeDeck, TEXT, HINT, head, rows1, check1, solved1, rows2, check2, lesson } from './neg-factor';

function tpl(it, st) {
  if (st[1]) return { parts: [`${it.G}(`, 'ב', 'x + ', 'ג', ')'], fill: { ב: String(it.p), ג: String(it.q) }, done: true };
  if (st[0]) return { parts: [`${it.G}(`, 'ב', 'x + ', 'ג', ')'], fill: {} };
  return { parts: ['א', it.withX ? 'x(' : '(', 'ב', 'x + ', 'ג', ')'], fill: {} };
}
export default function NegFactor() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea q21a"
      view={(it, st) => {
        const t = tpl(it, st);
        return {
          title: TEXT.title,
          head: (
            <>
              <p className="qea-line"><Glued text={head(it)} /></p>
              {t.done ? <p className="qea-eq"><Glued text={`[[${it.expr} = ${it.G}(${it.inner})]]`} /></p>
                : <Slots lead={`${it.expr} =`} parts={t.parts} fill={t.fill} />}
              {!t.done && <p className="qea-hint"><Glued text={HINT} /></p>}
            </>
          ),
          steps: [
            { kind: 'num', label: TEXT.label1, rows: rows1, check: (v) => check1(it, v), solved: <p className="srn-solved-ln"><Glued text={solved1(it)} /></p> },
            { kind: 'num', label: TEXT.label2, rows: rows2, check: (v) => check2(it, v), solved: <p className="srn-solved-ln"><Glued text={`[[${it.G}(${it.inner})]]`} /></p> },
          ],
          lesson: lesson(it),
        };
      }}
    />
  );
}
