'use client';
/* "טעות בנוסחה" (qtypes qs-4-1-c): tab "תרגול נוסף" of chapter "4. נוסחת השורשים" (list ../more.jsx; link …&type=qs-4-1-c).
   Step 1 tap the line with the mistake (the shared tap-a-line step: lineStep of equations-advanced/more-kit.js), step 2 the
   two right solutions. Frame: ./qs-ui.jsx QsRun. Logic: ./formula-slip.js. Styles: qt-qs-kit.css + qt-st-run.css. */
import React from 'react';
import { QsRun, EqHead, Solved, Glued } from './qs-ui';
import { LINE_TEXT, lineStep } from './qs-kit';
import { oneDeck } from '../../equations-advanced/more-kit';
import { makeDeck, TEXT, rows2, check2, solved2, lesson } from './formula-slip';

const deck = oneDeck(makeDeck);
export default function FormulaSlip() {
  return (
    <QsRun
      makeDeck={deck}
      cls="is-x"
      view={(it) => ({
        title: TEXT.title,
        head: <><EqHead eq={it.eq} /><p className="qsk-line"><Glued text={LINE_TEXT.head} /></p></>,
        steps: [
          lineStep(it),
          { kind: 'num', label: LINE_TEXT.label2, rows: rows2, check: (v) => check2(it, v), solved: <Solved text={solved2(it)} />,
            intro: <p className="srn-ask qsk-intro"><Glued text={TEXT.ask2} /></p> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
