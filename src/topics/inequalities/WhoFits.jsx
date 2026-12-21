'use client';
/* "מי מתאים?" (qtypes ineq-2-3-c "גיל לסרט"): a chip of tab "תרגול נוסף" in chapter "2. ציר מספרים" (list ./more.jsx).
   A story with two ends: choose the double inequality, then mark the whole numbers that fit.
   Frame + PickMany: ./iq-ui.jsx. Logic: ./who-fits.js */
import React from 'react';
import { IQRun, pickStep, Solved, Glued } from './iq-ui';
import { makeDeck, TEXT, opts1, wrong1, why1, ask2, check2, solved2 } from './who-fits';

export default function WhoFits() {
  return (
    <IQRun
      makeDeck={makeDeck}
      view={(it) => ({
        title: TEXT.title,
        head: <><p className="srn-story"><Glued text={it.text} /></p><p className="srn-ask"><Glued text={it.xLine} /></p></>,
        steps: [
          { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: opts1(it), right: it.right, why: why1(it), wrong: (said) => wrong1(it, said) },
          pickStep({ label: TEXT.label2, ask: ask2(it), items: it.items, check: (m) => check2(it, m), solved: <Solved text={solved2(it)} /> }),
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
