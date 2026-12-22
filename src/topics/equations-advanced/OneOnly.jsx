'use client';
/* "כמה פתרונות יש?" (qtypes ea-5-1-f): a chip of tab "תרגול נוסף" in chapter "5 — ריבועית עם מכנה" (list ./more.jsx, MORE5; link …&type=ea-5-1-f).
   Typed: what is under the root, the two k with one solution only, then a choice about two more k. Frame: ../statistics/more-run.jsx.
   Logic: ./one-only.js. Styles: src/styles/qt-ea-b5.css + qt-ea-more.css + qt-ea-5-1-f.css (qoo-) */
import React from 'react';
import '@/styles/qt-ea-more.css';
import '@/styles/qt-ea-b5.css';
import '@/styles/qt-ea-5-1-f.css';
import StepRun from '../statistics/more-run';
import { onceCheck } from '../statistics/once-check';
import { Glued } from '../statistics/more-ui';
import { Eq, Solved, SlotIntro } from './b5-ui';
import { makeDeck, TEXT, line1, PARTS1, check1, solved1, check2, solved2, ask3, opts3, why3, wrong3 } from './one-only';

/** the line of k: the two borders, and what lies between and outside them (after the answer) */
function KLine({ B, open }) {
  const x = [96, 192], zones = [[14, 48, TEXT.two], [96, 144, TEXT.none], [192, 240, TEXT.two]];
  return (
    <svg className={`qoo-line${open ? ' is-open' : ''}`} viewBox="0 0 288 84" direction="ltr" role="img" aria-label={open ? `בין ${-B} ל-${B} אין פתרון, מחוץ להם שני פתרונות` : `ב-${-B} וב-${B} יש פתרון אחד`}>
      <path className="qoo-axis" d="M10 46H276" /><polygon className="qoo-head" points="284,46 274,41 274,51" />
      {open && <><path className="qoo-two" d="M14 46H96M192 46H268" /><path className="qoo-none" d="M96 46H192" /></>}
      {zones.map(([, c, t], i) => <text key={i} className={open ? (i === 1 ? 'qoo-t is-none' : 'qoo-t is-two') : 'qoo-q'} x={c} y={open ? 72 : 73} direction="rtl">{open ? t : '?'}</text>)}
      {x.map((v, i) => <g key={v}><circle cx={v} cy="46" r="6.5" /><text className="qoo-n" x={v} y="33">{i ? B : `−${B}`}</text><text className="qoo-one" x={v} y="14" direction="rtl">{TEXT.one}</text></g>)}
      <text className="qoo-k" x="277" y="34">k</text>
    </svg>
  );
}

export default function OneOnly() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea qeb qoo"
      view={(it, st) => ({
        title: TEXT.title,
        head: <Eq line={TEXT.head} eq={it.eq} />,
        steps: [
          { kind: 'num', label: TEXT.label1, rows: [{ name: 'א' }], check: (v) => onceCheck(it, '1', v, (x) => check1(it, x)), solved: <Solved text={solved1(it)} />,
            intro: !st[0] && <div className="qeb-intro"><p className="qea-line"><Glued text={line1(it)} /></p><SlotIntro line={TEXT.ask1} parts={PARTS1} /></div> },
          { kind: 'num', label: TEXT.label2, rows: [{ name: 'k =' }, { name: 'k =' }], check: (v) => onceCheck(it, '2', v, (x) => check2(it, x)), solved: <Solved text={solved2(it)} />,
            intro: !st[1] && <SlotIntro line={TEXT.ask2} /> },
          { kind: 'choice', label: TEXT.label3, intro: <KLine B={it.B} open={!!st[2]} />, ask: ask3(it), opts: opts3(it), right: it.right, why: why3(it), wrong: () => wrong3(it) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
