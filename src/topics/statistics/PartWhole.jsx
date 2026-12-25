'use client';
/* "מהחלק לשלם" (qtypes st-1-1-g): a chip of tab "תרגול נוסף" in chapter "1. שכיחות ושכיחות יחסית" (no groups;
   list ./more.jsx; link ?ch=1. שכיחות ושכיחות יחסית&sub=תרגול נוסף&type=st-1-1-g).
   A survey: k people are p% of everyone. One number step (two boxes: how many took part, and B's percent).
   A 100% strip under the story: A's part is filled from the start, the whole is "?"; once solved, B's part fills
   and the whole reads N = 100%. Frame, double taps, banner: ./more-run.jsx. Logic: ./part-whole.js.
   Styles: src/styles/qt-st-1-1-g.css (classes spw-*). */
import React from 'react';
import '@/styles/qt-st-1-1-g.css';
import { M } from '../new/rich';
import StepRun from './more-run';
import { Glued } from './more-ui';
import { th } from './num-check';
import SolveInSteps from '@/components/eqbox/SolveInSteps';
import { makeDeck, TEXT, story, question, rows, check, solvedLines, askEq, checkEq, standardEq, eqLine, lesson } from './part-whole';

function Strip({ it, solved }) {
  return (
    <div className={`spw-strip${solved ? ' is-solved' : ''}`}>
      <div className="spw-bar" aria-hidden="true">
        <span className="spw-seg is-a" style={{ inlineSize: `${it.p}%` }} />
        <span className="spw-seg is-b" style={{ inlineSize: solved ? `${it.pct}%` : '0%' }} />
      </div>
      <ul className="spw-keys">
        <li className="spw-key is-a"><i aria-hidden="true" />{it.A}: <M s={`${it.k} = ${it.p}%`} /></li>
        <li className="spw-key is-b"><i aria-hidden="true" />{it.B}: {solved ? <M s={`${it.m} = ${th(it.pct)}%`} /> : <><M s={String(it.m)} /> = <b className="spw-q">?</b></>}</li>
        <li className="spw-key is-all">כל המשתתפים: {solved ? <M s={`${it.N} = 100%`} /> : <><b className="spw-q">?</b> = <M s="100%" /></>}</li>
      </ul>
    </div>
  );
}

export default function PartWhole() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="spw"
      view={(it, st) => ({
        title: TEXT.title,
        head: (
          <>
            <p className="srn-story"><Glued text={story(it)} /></p>
            <Strip it={it} solved={st[0] !== undefined} />
            <p className="srn-q"><Glued text={question(it)} /></p>
          </>
        ),
        steps: [{
          kind: 'num', label: TEXT.label, rows: rows(it), check: (v) => check(it, v),
          tool: ({ fill }) => (
            <SolveInSteps standard={standardEq(it)} tone="topic" openText="מוסיפים משוואה" doneText="מספר המשתתפים כבר כתוב למטה. עכשיו חשבו את האחוז"
              onSolved={fill} write={{ ask: askEq(it), check: (s) => checkEq(it, s), extras: '× ÷ %' }} />
          ),
          solved: [...solvedLines(it), eqLine(it)].map((l, i) => <p className="srn-solved-ln" key={i}><Glued text={l} /></p>),
        }],
        lesson: lesson(it),
      })}
    />
  );
}
