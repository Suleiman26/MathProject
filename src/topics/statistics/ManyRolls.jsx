'use client';
/* "אלף הטלות" (qtypes st-3-1-d): a chip of tab "תרגול נוסף" in chapter "3. הסתברות" (list ./more.jsx; link
   ?ch=3. הסתברות&sub=תרגול נוסף&type=st-3-1-d). Three buttons roll the die (./TapStep.jsx: not counted), the table of
   counts stands in each button's place, two fraction steps and one choice, then the three results beside a line at the
   probability. Frame: ./more-run.jsx. Logic: ./many-rolls.js. Styles: src/styles/qt-st-3-1-d.css (srl-*). */
import React, { useLayoutEffect, useRef } from 'react';
import '@/styles/qt-st-3-1-d.css';
import StepRun from './more-run';
import TapStep from './TapStep';
import { Glued } from './more-ui';
import { makeDeck, TEXT, EVENTS, SIZES, OPTS, story, draw, check, solved, right, why, lesson, total, results, chartNote } from './many-rolls';

function Counts({ counts, n }) {
  return (
    <table className="srl-table">
      <caption>{total(n)}</caption>
      <tbody>
        <tr><th scope="row">{TEXT.face}</th>{counts.map((c, i) => <td key={i}><span className="srl-die">{i + 1}</span></td>)}</tr>
        <tr><th scope="row">{TEXT.count}</th>{counts.map((c, i) => <td key={i} className="srl-n">{c}</td>)}</tr>
      </tbody>
    </table>
  );
}

/** no question: it ends itself as it appears, in the same render as the answer of step 3 */
function Chart({ it, sets, onEnd }) {
  const sent = useRef(false);
  useLayoutEffect(() => { if (!sent.current) { sent.current = true; onEnd('done'); } });
  const [a, b] = EVENTS[it.ev].p, p = a / b, res = results(it, sets);
  const X = [62, 142, 222], y = (v) => 146 - 126 * v;
  return (
    <figure className="srl-chart">
      <svg viewBox="0 0 300 196" role="img" aria-label={`השכיחות היחסית אחרי 10, 100 ו-1000 הטלות: ${res.map((r) => r.text).join(', ')}. ההסתברות: ${a} חלקי ${b}`}>
        <line className="srl-axis" x1="24" x2="262" y1={y(0)} y2={y(0)} /><line className="srl-axis" x1="24" x2="24" y1={y(0)} y2={y(1)} />
        <text x="280" y="184">הטלות</text><text x="13" y={y(0)}>0</text><text x="13" y={y(1)}>1</text>
        <line className="srl-p" x1="24" x2="262" y1={y(p)} y2={y(p)} />
        <text className="srl-pt" x="280" y={y(p) - 9}>{a}</text><line className="srl-pb" x1="272" x2="288" y1={y(p)} y2={y(p)} /><text className="srl-pt" x="280" y={y(p) + 10}>{b}</text>
        {res.map((r, i) => (
          <g key={r.n}>
            <circle className="srl-dot" cx={X[i]} cy={y(r.v)} r="6.5" />
            <text className="srl-v" x={X[i]} y="164">{r.text}</text><text x={X[i]} y="184">{r.n}</text>
          </g>
        ))}
      </svg>
      <figcaption>{chartNote}</figcaption>
    </figure>
  );
}

export default function ManyRolls() {
  const rolls = useRef({ key: null, sets: [] });   // the rolls of the card on screen; written only by the buttons
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="srl"
      view={(it, st) => {
        const sets = rolls.current.key === it.key ? rolls.current.sets : [];
        const roll = (i) => () => {
          const old = rolls.current.key === it.key ? rolls.current.sets.slice(0, i) : [];
          rolls.current = { key: it.key, sets: [...old, draw(old[i - 1] || null, SIZES[i])] };
        };
        const tap = (i) => ({ kind: 'own', Comp: TapStep, props: { text: TEXT.taps[i], onTap: roll(i), done: !!st[2 * i], after: sets[i] ? <Counts counts={sets[i]} n={SIZES[i]} /> : null } });
        const num = (i) => ({
          kind: 'num', label: TEXT.labels[i], rows: [{ name: TEXT.row, frac: true }], check: (v) => check(it, sets[i], SIZES[i], v),
          intro: !st[2 * i + 1] && <p className="srn-ask">{TEXT.ask}</p>,
          solved: sets[i] && <p className="srn-solved-ln"><Glued text={solved(it, sets[i], SIZES[i])} /></p>,
        });
        return {
          title: TEXT.title,
          head: <p className="srn-story"><Glued text={story(it)} /></p>,
          steps: [tap(0), num(0), tap(1), num(1), tap(2),
            { kind: 'choice', label: TEXT.labels[2], ask: TEXT.ask3, opts: OPTS, right: right(it), why: why(it), wrong: () => why(it) },
            { kind: 'own', Comp: Chart, props: { it, sets } }],
          lesson: lesson(it),
        };
      }}
    />
  );
}
