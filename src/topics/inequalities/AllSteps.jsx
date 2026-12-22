'use client';
/* "צעד אחר צעד" (qtypes ineq-1-1-a): a chip of tab "תרגול נוסף" in chapter "1. אי-שוויון פשוט" (list ./more.jsx).
   x on both sides: the tidy line (Slots), the number after dividing, the sign. Frame: IQRun (./iq-ui.jsx). Logic: ./all-steps.js */
import React from 'react';
import '@/styles/qt-iq-slots.css';
import { IQRun, Ask, Solved, Glued } from './iq-ui';
import SlotLine from './SlotLine';
import { makeDeck, TEXT, parts1, check1, solved1, check2, solved2, opts3, right3, wrong3, why3 } from './all-steps';

export default function AllSteps() {
  return (
    <IQRun
      makeDeck={makeDeck}
      cls="iqk-mid iqs"
      view={(it, st) => ({
        title: TEXT.title,
        head: <><p className="iqk-hint">{TEXT.head}</p><p className="iqk-given"><Glued text={`[[${it.text}]]`} /></p></>,
        steps: [
          { kind: 'num', label: TEXT.label1, rows: [{ name: 'א' }, { name: 'ב' }], check: (v) => check1(it, v), solved: <Solved text={solved1(it)} />,
            intro: !st[0] && <SlotLine line={TEXT.line1} parts={parts1(it)} hint={TEXT.signed} /> },
          { kind: 'num', label: TEXT.label2, rows: [{ name: TEXT.row2 }], check: (v) => check2(it, v), solved: <Solved text={solved2(it)} />,
            intro: !st[1] && <Ask text={TEXT.ask2} /> },
          { kind: 'choice', label: TEXT.label3, ask: TEXT.ask3, opts: opts3(it), right: right3(it), why: why3(it), wrong: (said) => wrong3(it, said) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
