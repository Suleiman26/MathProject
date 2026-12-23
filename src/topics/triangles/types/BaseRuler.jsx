'use client';
/* qtype tri-3-10-e "הבסיס על סרגל" (chapter 3, "הגובה לבסיס", group "אורך הבסיס"): lineStep twice, the triangle as its scene, then a number.
   Logic: ./base-ruler.js. Styles: src/styles/qt-tri-b5.css (tb5-) */
import React from 'react';
import '@/styles/qt-tri-b5.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { onceCheck } from '../../statistics/once-check';
import LineStep, { lineStep } from '@/components/line/LineStep';
import { arrive, arriveNum } from './b5-kit.jsx';
import { TEXT, drawn, makeDeck } from './base-ruler';

const scene = (l, t, given) => ({ toX, y, ax, locked, value }) => {
  const d = drawn(l, t, given, { toX, y, all: locked });
  const mine = value.ends.map((e) => toX(e.v));
  return (
    <g>
      {!locked && mine.map((x) => <line key={x} className="tb5-drop" x1={x} y1={y} x2={x} y2={ax} />)}
      {d.dots.map(([x], i) => <line key={`g${i}`} className="tb5-drop" x1={x} y1={y} x2={x} y2={ax} />)}
      {d.lines.map(([p, q, k], i) => <line key={`l${i}`} className={`gk-ln gk-ln--${k}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} />)}
      {d.mark.map((m, i) => <path key={`m${i}`} className="gk-mark gk-square" d={m} />)}
      {d.dots.map(([x], i) => <circle key={`d${i}`} className={`tb5-dot${locked && mine.includes(x) ? ' is-mine' : ''}`} cx={x} cy={y} r="4.5" />)}
      {d.letters.map((t2) => <text key={t2.n} className="tb5-letter" x={t2.x} y={t2.y + 5}>{t2.n}</text>)}
    </g>
  );
};
const view = (it, st) => {
  const [, b, c, m] = it.l;
  return {
    title: TEXT.title, lesson: TEXT.lesson, head: <p className="srn-story tb5-story"><Glued text={it.text} /></p>,
    steps: [
      lineStep({ ...it.line1, label: TEXT.label1, ask: it.ask1, name: `ציר, ${b} ב-${it.one.b} ו-${c} ב-${it.one.c}`, scene: scene(it.l, it.one, [b, c]), check: (v) => it.check1(v.ends[0].v), answer: it.answer1, solved: it.solved1 }),
      arrive({ Comp: LineStep, props: { ...it.line2, label: TEXT.label2, ask: it.ask2, name: `ציר, ${b} ב-${it.two.b} ו-${m} ב-${it.two.m}`, scene: scene(it.l, it.two, [b, m]), check: (v) => it.check2(v.ends[0].v), answer: it.answer2, solved: it.solved2 } }),
      arriveNum({ label: TEXT.label3, rows: it.rows3, check: (v) => onceCheck(it, 'base', v, it.check3), solved: <p><Glued text={it.solved3} /></p>, intro: <p className="srn-ask tb5-ask"><Glued text={it.ask3} /></p> }),
    ],
  };
};
export default function BaseRuler() { return <StepRun makeDeck={makeDeck} view={view} cls="tb5 tb5-ruler" />; }
