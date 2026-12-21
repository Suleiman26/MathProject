'use client';
/* "כל מספר או אף מספר" (qtypes ineq-4-1-b): a chip of tab "תרגול נוסף" in chapter "4. אי-שוויון ריבועי" (list ./more.jsx).
   A parabola with no root or one root: every number, none, one number, or all but one; then which number.
   Frame: IQRun (./iq-ui.jsx). Logic: ./all-none.js */
import React from 'react';
import { IQRun, LtrAsk, Solved, Glued } from './iq-ui';
import { makeDeck, TEXT, OPTS, wrong1, why1, ask2, rows2, check2, solved2, lesson } from './all-none';

export default function AllNone() {
  return (
    <IQRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <><p className="iqk-given"><Glued text={`[[${it.text}]]`} /></p><p className="iqk-hint"><Glued text={TEXT.hint} /></p></>,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: OPTS, right: it.right, why: why1(it), wrong: (said) => wrong1(it, said) },
          ...(it.special ? [{ kind: 'num', label: TEXT.label2, rows: rows2, intro: <LtrAsk text={ask2(it)} />, check: (v) => check2(it, v), solved: <Solved text={solved2(it)} /> }] : []),
        ],
        lesson: lesson(it),
      })}
    />
  );
}
