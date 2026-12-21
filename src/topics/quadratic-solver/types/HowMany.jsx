'use client';
/* "כמה פתרונות?" (qtypes qs-4-1-b): tab "תרגול נוסף" of chapter "4. נוסחת השורשים" (list ../more.jsx; link …&type=qs-4-1-b).
   Step 1 Δ, step 2 how many solutions (choice). Frame: ./qs-ui.jsx QsRun. Logic: ./how-many.js. Styles: qt-qs-kit.css. */
import React from 'react';
import { QsRun, EqHead, Hint, Solved } from './qs-ui';
import { makeDeck, TEXT, OPTS2, rows1, check1, solved1, why2, lesson } from './how-many';

export default function HowMany() {
  return (
    <QsRun
      makeDeck={makeDeck}
      cls="is-x"
      view={(it, st) => ({
        title: TEXT.title,
        head: <EqHead line={TEXT.head} eq={it.eq} />,
        steps: [
          { kind: 'num', label: TEXT.label1, rows: rows1, check: (v) => check1(it, v), solved: <Solved text={solved1(it)} />,
            intro: !st[0] && <Hint text={TEXT.rule} /> },
          { kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: OPTS2, right: it.count, why: why2(it), wrong: why2(it), wide: true },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
