'use client';
/* "סיפורים" (qtypes ineq-1-1-c "חדר כושר"): tab "תרגול נוסף" of chapter "1. אי-שוויון פשוט" (list ./more.jsx).
   A story: choose the inequality, solve it exactly, answer with a whole number. Frame: IQRun. Logic: ./word-stories.js */
import React from 'react';
import { IQRun, Ask, Solved, Glued } from './iq-ui';
import { makeDeck, TEXT, wrong1, why1, ask2, check2, solved2, ask3, check3, solved3, lesson } from './word-stories';

export default function Stories() {
  return (
    <IQRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <><p className="srn-story"><Glued text={it.text} /></p><p className="srn-ask"><Glued text={`נסמן ב-[[x]] את ${it.S.x}`} /></p></>,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: it.opts, right: 'ok', why: why1(it), wrong: (said) => wrong1(it, said) },
          {
            kind: 'num', label: TEXT.label2, rows: [{ name: 'המספר' }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} />,
            intro: <><p className="iqk-given"><Glued text={`[[${it.ineq}]]`} /></p><Ask text={ask2(it)} /><p className="iqk-hint">{TEXT.dec}</p></>,
          },
          { kind: 'num', label: TEXT.label3, rows: [{ name: it.S.x }], intro: <Ask text={ask3(it)} />, check: (v) => check3(it, v), solved: <Solved text={solved3(it)} /> },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
