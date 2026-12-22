'use client';
/* "מתי הסימן מתהפך?" (qtypes ineq-1-1-d): tab "תרגול נוסף" of chapter "1. אי-שוויון פשוט" (list ./more.jsx).
   Frame: IQRun (./iq-ui.jsx); step 1: the shared number line (src/components/line), step 2: PickMany. Logic: ./flip-order.js */
import React from 'react';
import { lineStep } from '@/components/line/LineStep';
import { IQRun, Glued, Solved, pickStep } from './iq-ui';
import { makeDeck, head, spec1, ask2, check2, solved2, TEXT } from './flip-order';

export default function FlipOrder() {
  return (
    <IQRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <div className="iqk-given"><p><Glued text={`[[${it.a} < ${it.b}]]`} /></p><p className="iql-do"><Glued text={head(it)} /></p></div>,
        steps: [
          lineStep(spec1(it)),
          pickStep({ label: TEXT.labels[1], ask: ask2(it), items: it.five, none: TEXT.none, check: (m) => check2(it, m), solved: <Solved text={solved2(it)} /> }),
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
