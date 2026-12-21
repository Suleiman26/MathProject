'use client';
/* "סוגריים בריבוע" (qtypes qs-3-1-b): tab "תרגול נוסף" of chapter "3. בידוד x²" (list ../more.jsx; link …&type=qs-3-1-b).
   Step 1 the two values of the bracket, step 2 the two solutions. Frame: ./qs-ui.jsx QsRun. Logic: ./square-bracket.js.
   Styles: qt-qs-kit.css + src/styles/qt-qs-3-1-b.css (q31b-). */
import React from 'react';
import '@/styles/qt-qs-3-1-b.css';
import { QsRun, EqHead, Hint, Solved } from './qs-ui';
import { makeDeck, TEXT, intro1, rows1, check1, solved1, rows2, check2, solved2, lesson } from './square-bracket';

export default function SquareBracket() {
  return (
    <QsRun
      makeDeck={makeDeck}
      cls="is-x q31b"
      view={(it, st) => ({
        title: TEXT.title,
        head: <EqHead line={TEXT.head} eq={it.eq} />,
        steps: [
          { kind: 'num', label: TEXT.label1, rows: rows1(it), check: (v) => check1(it, v), solved: <Solved text={solved1(it)} />,
            intro: !st[0] && <Hint text={intro1(it)} /> },
          { kind: 'num', label: TEXT.label2, rows: rows2, check: (v) => check2(it, v), solved: <Solved text={solved2(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
