'use client';
/* "שלושה חלקים" (qtypes ineq-3-1-d): a chip of tab "תרגול נוסף" in chapter "3. מערכת אי-שוויונות" (list ./more.jsx).
   lo < ax + b <= hi: the middle alone (Slots), the two ends, the signs. Frame: IQRun (./iq-ui.jsx). Logic: ./three-parts.js */
import React from 'react';
import '@/styles/qt-iq-slots.css';
import { IQRun, Ask, Solved, Glued } from './iq-ui';
import SlotLine from './SlotLine';
import { makeDeck, TEXT, parts1, check1, solved1, rows2, ask2, check2, solved2, opts3, right3, wrong3, why3, lesson } from './three-parts';

export default function ThreeParts() {
  return (
    <IQRun
      makeDeck={makeDeck}
      cls="iqk-mid iqk-ends iqs"
      view={(it, st) => ({
        title: TEXT.title,
        head: <><p className="iqk-hint">{TEXT.head}</p><p className="iqk-given"><Glued text={`[[${it.text}]]`} /></p></>,
        steps: [
          { kind: 'num', label: TEXT.label1, rows: [{ name: 'א' }, { name: 'ב' }], check: (v) => check1(it, v), solved: <Solved text={solved1(it)} />,
            intro: !st[0] && <SlotLine line={TEXT.line1} parts={parts1(it)} hint={TEXT.signed} /> },
          { kind: 'num', label: TEXT.label2, rows: rows2, check: (v) => check2(it, v), solved: <Solved text={solved2(it)} />,
            intro: !st[1] && <Ask text={ask2(it)} /> },
          { kind: 'choice', label: TEXT.label3, ask: TEXT.ask3, opts: opts3(it), right: right3(it), why: why3(it), wrong: (said) => wrong3(it, said) },
        ],
        lesson: lesson(it),
      })}
    />
  );
}
