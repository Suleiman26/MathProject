'use client';
/* "פתרון בנוסחה" (qtypes qs-4-1-a): tab "תרגול נוסף" of chapter "4. נוסחת השורשים" (list ../more.jsx; link …&type=qs-4-1-a).
   Step 1 the three numbers of the formula, step 2 how many solutions (choice), step 3 the solutions (none when there are
   none). Frame: ./qs-ui.jsx QsRun. Logic: ./full-formula.js. Styles: qt-qs-kit.css + src/styles/qt-qs-4-1-a.css (q41a-). */
import React from 'react';
import '@/styles/qt-qs-4-1-a.css';
import { QsRun, EqHead, Hint, Solved, Glued } from './qs-ui';
import { makeDeck, TEXT, OPTS2, rows1, check1, solved1, why2, rows3, check3, solved3, lesson } from './full-formula';

const Formula = ({ s }) => <p className="q41a-f"><Glued text={`[[${s}]]`} /></p>;
export default function FullFormula() {
  return (
    <QsRun
      makeDeck={makeDeck}
      cls="is-x2 q41a"
      view={(it, st) => ({
        title: TEXT.title,
        head: <EqHead line={TEXT.head} eq={it.eq} />,
        steps: [
          { kind: 'num', label: TEXT.label1, rows: rows1, check: (v) => check1(it, v), solved: <Formula s={solved1(it)} />,
            intro: !st[0] && <div className="qsk-intro"><Hint text={`הנוסחה: [[${TEXT.rule}]]`} /><p className="qsk-line"><Glued text={TEXT.line1} /></p><Formula s={TEXT.blank} /></div> },
          { kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: OPTS2, right: it.count, why: why2(it), wrong: why2(it), wide: true },
          ...(it.count ? [{ kind: 'num', label: TEXT.label3, rows: rows3(it), check: (v) => check3(it, v), solved: <Solved text={solved3(it)} /> }] : []),
        ],
        lesson: lesson(it),
      })}
    />
  );
}
