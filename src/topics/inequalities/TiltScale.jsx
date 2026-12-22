'use client';
/* "מאזניים נוטים" (qtypes ineq-1-1-f): tab "תרגול נוסף" of chapter "1. אי-שוויון פשוט" (list ./more.jsx).
   Step 1 marks on the balance (a tap on a pile = one more thing to take off, a dashed ghost; "ביטול" = the last mark back),
   step 2 one choice, step 3 a number. The beam keeps ONE angle all along. The balance: src/components/balance/BalancePic.jsx;
   the step: FigStep (src/components/geo/steps.jsx: one "בדיקה", yellow notes, "הצגת התשובה" after 3 tries).
   Frame: IQRun. Logic: ./tilt-scale.js. Styles: src/styles/qt-ineq-1-1-f.css (iqt-*) */
import React from 'react';
import '@/styles/qt-ineq-1-1-f.css';
import { FigStep } from '@/components/geo/steps';
import { Bag, Weight, Scale, Fell } from '@/components/balance/BalancePic';
import { IQRun, Ask, Solved, Glued } from './iq-ui';
import { makeDeck, TEXT, given, left, pans, countOf, check1, answer1, solved1, opts, right, why2, wrong2, ask3, check3, solved3, lesson } from './tilt-scale';

const DEG = 8;
const SIDE = { L: 'השמאלית', R: 'הימנית' };
const NONE = countOf([]);
const many = (k, n) => (k === 'b' ? (n === 1 ? 'שקית אחת' : `${n} שקיות`) : n === 1 ? 'משקולת אחת' : `${n} משקולות`);

function Tilt({ it, value, set, locked, ok, shown }) {
  const all = pans(it), marks = countOf(value), off = ok || shown;
  const pile = (s, k) => {
    const n = all[s][k], m = marks[s][k], Thing = k === 'b' ? Bag : Weight;
    if (!n || (off && n === m)) return null;
    return (
      <button key={k} type="button" className={`bal-grp bal-${k === 'b' ? 'bags' : 'ws'}`} disabled={locked}
        aria-label={`${many(k, n)} בכף ${SIDE[s]}${m && !off ? `, מהן סומנו להורדה: ${m}` : ''}`}
        onClick={() => { if (m < n) set([...value, { s, k }]); }}>
        {Array.from({ length: off ? n - m : n }, (_, i) => <span key={i} className={`iqt-it${!off && i >= n - m ? ' is-marked' : ''}`}><Thing /></span>)}
      </button>
    );
  };
  return (
    <div className="bal-vars iqt-stage">
      <Scale deg={it.op === '<' ? DEG : -DEG} label={`מאזניים. הכף ${SIDE[it.op === '<' ? 'R' : 'L']} כבדה יותר`} pan={(s) => <>{pile(s, 'b')}{pile(s, 'w')}</>}>
        <Fell counts={off ? marks : NONE} />
      </Scale>
      <p className="iqk-given iqt-line"><Glued text={`[[${off ? left(it) : given(it)}]]`} /></p>
      {off && <p className="iqt-said"><Glued text={solved1(it)} /></p>}
    </div>
  );
}

const undo = ({ value, set, locked }) => !locked && (
  <div className="iqt-row"><button type="button" className="btn iqt-undo" disabled={!value.length} onClick={() => set(value.slice(0, -1))}><span aria-hidden="true">↶</span> {TEXT.undo}</button></div>
);

export default function TiltScale() {
  return (
    <IQRun
      makeDeck={makeDeck}
      cls="iqt iqk-mid"
      view={(it, st) => ({
        title: TEXT.title,
        head: <p className="srn-story"><Glued text={TEXT.story} /></p>,
        steps: [
          { kind: 'own', Comp: FigStep, props: { label: TEXT.label1, ask: TEXT.ask1, init: [], stage: (s) => <Tilt it={it} {...s} />, render: undo, check: (v) => check1(it, v), answer: answer1(it) } },
          { kind: 'choice', label: TEXT.label2, ask: TEXT.ask2, opts: opts(it), right: right(it), why: why2(it), wrong: (said) => wrong2(it, said) },
          { kind: 'num', label: TEXT.label3, rows: [{ name: TEXT.row3 }], check: (v) => check3(it, v), intro: !st[2] && <Ask text={ask3(it)} />, solved: <Solved text={solved3(it)} /> },
        ],
        lesson,
      })}
    />
  );
}
