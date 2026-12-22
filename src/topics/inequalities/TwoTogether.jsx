'use client';
/* "שני תנאים יחד" (qtypes ineq-3-1-a): a chip of tab "תרגול נוסף" in chapter "3. מערכת אי-שוויונות" (list ./more.jsx).
   Two inequalities with "וגם": the two boundary numbers, the sign of each, the common part. Frame: IQRun (./iq-ui.jsx).
   Logic: ./two-together.js */
import React from 'react';
import '@/styles/qt-iq-slots.css';
import { IQRun, Ask, Solved, Glued } from './iq-ui';
import { makeDeck, TEXT, rows1, check1, solved1, askS, optsS, wrongS, whyS, wrong4, why4 } from './two-together';

const System = ({ it }) => (
  <div className="iqs-sys">
    <p className="iqs-name">{TEXT.names[0]}</p><p className="iqs-ineq"><Glued text={`[[${it.P[0].text}]]`} /></p>
    <p className="iqs-and">{TEXT.and}</p>
    <p className="iqs-name">{TEXT.names[1]}</p><p className="iqs-ineq"><Glued text={`[[${it.P[1].text}]]`} /></p>
  </div>
);
export default function TwoTogether() {
  return (
    <IQRun
      makeDeck={makeDeck}
      cls="iqk-mid iqs"
      view={(it, st) => ({
        title: TEXT.title,
        head: <System it={it} />,
        steps: [
          { kind: 'num', label: TEXT.label1, rows: rows1, check: (v) => check1(it, v), solved: <Solved text={solved1(it)} />, intro: !st[0] && <Ask text={TEXT.ask1} /> },
          ...[0, 1].map((i) => ({ kind: 'choice', label: TEXT.labels[i], ask: askS(it, i), opts: optsS(it, i), right: it.P[i].rel, why: whyS(it, i), wrong: (said) => wrongS(it, i, said) })),
          { kind: 'choice', label: TEXT.label4, ask: TEXT.ask4, opts: it.opts4, right: it.right4, why: why4(it), wrong: (said) => wrong4(it, said) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
