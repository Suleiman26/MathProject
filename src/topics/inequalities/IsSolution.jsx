'use client';
/* "זה פתרון?" (qtypes ineq-2-2-a): a chip of tab "תרגול נוסף" in chapter "2. ציר מספרים" (list ./more.jsx).
   One step: mark every number that solves the inequality. Frame + PickMany: ./iq-ui.jsx. Logic: ./is-solution.js */
import React from 'react';
import { IQRun, pickStep, Solved, Glued } from './iq-ui';
import { makeDeck, TEXT, check, solved, lesson } from './is-solution';

export default function IsSolution() {
  return (
    <IQRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <p className="iqk-given"><Glued text={`[[${it.text}]]`} /></p>,
        steps: [pickStep({ label: TEXT.label, ask: TEXT.ask, items: it.xs, check: (m) => check(it, m), solved: <Solved text={solved(it)} /> })],
        lesson: lesson(it),
      })}
    />
  );
}
