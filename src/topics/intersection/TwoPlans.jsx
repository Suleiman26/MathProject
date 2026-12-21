'use client';
/* "שתי חבילות גלישה" (qtypes ix-1-1-b; link ?ch=1. ישר–ישר&sub=תרגול נוסף&type=ix-1-1-b).
   Logic: ./two-plans.js. Frame and look: ./more-ui.jsx. */
import React from 'react';
import { IxRun, P, Solved } from './more-ui';
import { Glued } from '../statistics/more-ui';
import { makeDeck, TEXT, S, planLine, rows1, check1, solved1, rows2, check2, solved2, ask3, opts3, msg3, why3 } from './two-plans';

const deck = () => makeDeck();
const Head = ({ it }) => (
  <>
    <P cls="srn-story ixm-open" t={S(it).open} />
    <ul className="ixm-plans">{[0, 1].map((i) => <li key={i}><Glued text={planLine(it, i)} /></li>)}</ul>
  </>
);

export default function TwoPlans() {
  return (
    <IxRun
      makeDeck={deck}
      cls="ixm-two"
      view={(it) => ({
        title: TEXT.title,
        head: <Head it={it} />,
        steps: [
          { kind: 'num', label: TEXT.label1, intro: <P t={S(it).ask1} />, rows: rows1(it), check: (v) => check1(it, v), solved: <Solved t={solved1(it)} /> },
          { kind: 'num', label: TEXT.label2, intro: <P t={TEXT.ask2} />, rows: rows2(), check: (v) => check2(it, v), solved: <Solved t={solved2(it)} /> },
          { kind: 'choice', label: TEXT.label3, ask: ask3(it), opts: opts3(it), right: it.right3, wrong: (k) => msg3(it, k), why: why3(it) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
