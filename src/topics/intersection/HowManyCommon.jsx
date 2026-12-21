'use client';
/* "כמה נקודות משותפות?" (qtypes ix-2-1-a; link ?ch=2. ישר–פרבולה&sub=תרגול נוסף&type=ix-2-1-a).
   Step 4 only when there are common points; a step shows only when the one before it is over, so nothing gives the
   case away. Logic: ./how-many-common.js. Frame and look: ./more-ui.jsx. */
import React from 'react';
import { IxRun, P, Ltr, Solved } from './more-ui';
import { makeDeck, TEXT, OPTS3, head, rows1, check1, solved1, intro2, rows2, check2, solved2, why3, intro4, rows4, check4, solved4 } from './how-many-common';

const deck = () => makeDeck();

export default function HowManyCommon() {
  return (
    <IxRun
      makeDeck={deck}
      cls="ixm-how"
      view={(it) => ({
        title: TEXT.title,
        head: <P t={head(it)} />,
        steps: [
          {
            kind: 'num', label: TEXT.label1, intro: <><P t={TEXT.intro1} /><P cls="ixm-note" t={TEXT.signed} /></>, rows: rows1(),
            check: (v) => check1(it, v), solved: <Solved t={solved1(it)} />,
          },
          { kind: 'num', label: TEXT.label2, intro: <Ltr t={intro2} />, rows: rows2(), check: (v) => check2(it, v), solved: <Solved t={solved2(it)} /> },
          { kind: 'choice', label: TEXT.label3, ask: TEXT.ask3, opts: OPTS3, right: it.kind, wrong: why3(it), why: why3(it) },
          ...(it.kind === 'N' ? [] : [
            { kind: 'num', label: TEXT.label4, intro: <Ltr t={intro4(it)} />, rows: rows4(it), check: (v) => check4(it, v), solved: <Solved t={solved4(it)} /> },
          ]),
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
