'use client';
/* "מכפלה ואפס" (qtypes qs-2-1-c): tab "תרגול נוסף" of chapter "2. גורם משותף" (list ../more.jsx; link …&type=qs-2-1-c).
   One step: type the solutions of a product that equals 0, or check Maya's two numbers (choice). Frame: ./qs-ui.jsx QsRun.
   Logic: ./zero-product.js. Styles: qt-qs-kit.css. */
import React from 'react';
import { QsRun, EqHead, Solved, Glued } from './qs-ui';
import { makeDeck, TEXT, OPTS, rowsRead, checkRead, solvedRead, maya, why, lesson } from './zero-product';

export default function ZeroProduct() {
  return (
    <QsRun
      makeDeck={makeDeck}
      cls="is-x"
      view={(it) => (it.kind === 'READ' ? {
        title: TEXT.title,
        head: <EqHead line={TEXT.headRead} eq={it.eq} />,
        steps: [{ kind: 'num', label: TEXT.labelRead, rows: rowsRead, check: (v) => checkRead(it, v), solved: <Solved text={solvedRead(it)} /> }],
        lesson: lesson(it),
      } : {
        title: TEXT.title,
        head: <><EqHead line={TEXT.headCheck} eq={it.eq} /><p className="qsk-say"><Glued text={maya(it)} /></p></>,
        steps: [{ kind: 'choice', label: TEXT.labelCheck, ask: TEXT.askCheck, opts: OPTS, right: it.count, why: why(it), wrong: why(it) }],
        lesson: lesson(it),
      })}
    />
  );
}
