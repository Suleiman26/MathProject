'use client';
/* "אותו מרחק" (qtypes ea-6-4-f): a chip of tab "תרגול נוסף" in chapter "6 — הכל יחד", group "ריבועים" (list ./more.jsx, MORE6;
   link …&type=ea-6-4-f). Frame: ../statistics/more-run.jsx; steps 1 and 3 on the shared number line (src/components/line).
   Logic: ./same-dist.js. Styles: src/styles/qt-line.css (qln-mid) + qt-ea-more.css. */
import React from 'react';
import '@/styles/qt-ea-more.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { lineStep } from '@/components/line/LineStep';
import { lineChoice } from '@/components/line/LineChoice';
import MarkLine, { sayNum } from '@/components/line/MarkLine';
import { cfgOf, points } from '@/components/line/line-core';
import { makeDeck, LINE, spec1, rows2, check2, solved2, step3, TEXT } from './same-dist';

/** once step 2 is over: the middle, and the same distance to both sides */
const middle = (it) => ({ toX, y }) => {
  const x = toX(it.m);
  return (
    <g className="qln-mid">
      {it.roots.map((v) => { const e = toX(v), d = Math.sign(e - x); return <g key={v}><line x1={x + d * 7} y1={y} x2={e - d * 10} y2={y} /><text x={(x + e) / 2} y={y - 7}>{it.k}</text></g>; })}
      <rect x={x - 5} y={y - 5} width="10" height="10" rx="2" transform={`rotate(45 ${x} ${y})`} />
      <text className="is-m" x={x} y={y - 18}>{sayNum(it.m)}</text>
    </g>
  );
};
const Pic = ({ vs, scene }) => <MarkLine c={cfgOf(LINE)} value={points(...vs)} scene={scene} locked />;

export default function SameDist() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="qea"
      view={(it, st) => ({
        title: TEXT.title,
        head: <p className="qea-eq"><Glued text={`[[${it.text}]]`} /></p>,
        steps: [
          lineStep({ ...spec1(it), done: () => <Pic vs={it.roots} scene={st[1] ? middle(it) : undefined} /> }),
          { kind: 'num', label: TEXT.labels[1], intro: <p className="srn-ask"><Glued text={TEXT.ask2} /></p>, rows: rows2, check: (v) => check2(it, v), solved: <p className="srn-solved-ln"><Glued text={solved2(it)} /></p> },
          lineChoice({ ...step3(it), pic: <Pic vs={it.roots2} />, before: st[0] === 'done' && st[1] === 'done' }),
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
