'use client';
/* qtype tri-3-3-d "מנחשים על הציר" (chapter 3, "ישר זווית", group "משפט פיתגורס"): lineStep = a guess, then the exact length.
   Logic: ./guess-length.js. Styles: src/styles/qt-tri-b5.css (tb5-) */
import React, { useRef } from 'react';
import '@/styles/qt-tri-b5.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { onceCheck } from '../../statistics/once-check';
import { lineStep } from '@/components/line/LineStep';
import MarkLine from '@/components/line/MarkLine';
import { cfgOf } from '@/components/line/line-core';
import GeoFig from '@/components/geo/GeoFig';
import { arriveNum } from './b5-kit';
import { TEXT, answer1, farLine, judge, makeDeck } from './guess-length';

/** the finished axis: the possible range in colour; later the exact length on a small flag above the guess */
const after = (it, exact) => ({ toX, y, ax }) => {
  const x = (v) => toX(Math.min(it.max, Math.max(it.min, v))), e = toX(it.ans);
  return (
    <g>
      <line className="tb5-range" x1={x(it.lo)} y1={ax} x2={x(it.hi)} y2={ax} />
      {exact && <g className="tb5-exact"><line x1={e} y1={ax} x2={e} y2={y - 30} /><circle cx={e} cy={ax} r="5" /><text x={e} y={y - 36}>{it.ans}</text></g>}
    </g>
  );
};
export default function GuessLength() {
  const mine = useRef({});                                   // the guess that was accepted, by exercise
  const view = (it, st) => ({
    title: TEXT.title, lesson: TEXT.lesson,
    head: <><p className="srn-story tb5-story"><Glued text={it.text} /></p><GeoFig fig={it.fig} h="snug" veil={{ [it.missId]: st[1] ? (st[1] === 'done' ? 'found' : 'shown') : 'ask' }} label={it.figLabel} /></>,
    steps: [
      lineStep({
        ...it.line, label: TEXT.label1, ask: it.ask1, name: 'ציר האורכים בסנטימטרים', answer: answer1(it), solved: it.solved1,
        check: (v) => { const g = v.ends[0].v, res = judge(it, g); if (res.ok) mine.current[it.key] = g; return res; },
        done: (v) => <MarkLine c={cfgOf(it.line)} value={v} room={it.line.room} scene={after(it, !!st[1])} locked label={`ציר המספרים: האורך בין ${it.lo} ל-${it.hi}`} />,
      }),
      arriveNum({ label: TEXT.label2, rows: it.rows2, check: (v) => onceCheck(it, 'len', v, it.check2),
        solved: <><p><Glued text={it.solved2} /></p>{st[0] === 'done' && <p className="tb5-far"><Glued text={farLine(it, mine.current[it.key])} /></p>}</> }),
    ],
  });
  return <StepRun makeDeck={makeDeck} view={view} cls="tb5 tb5-guess" />;
}
