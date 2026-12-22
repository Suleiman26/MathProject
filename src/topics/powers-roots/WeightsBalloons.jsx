'use client';
/* "משקולות ובלונים" (qtypes pr-3-6-d): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ו. חזקה שלילית"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-6-d).
   An exponent balance (./ExpBalance.jsx, shared with pr-3-4-e): a weight is x (it pulls the pan down), a balloon is
   x⁻¹ (it lifts it). The right pan holds the target power; the left pan a given power, and the student adds weights
   and balloons to it (− / + for each, 0–10). The beam is LOCKED level while adding and "בדיקה" releases it (as in
   pr-3-4-e): a live beam would give every card away by tapping until it is level. The sum under the left pan shows
   its total only once the beam is released. Checked by value: any mix with the right total wins.
   Frame, banner, double taps: ../statistics/more-run.jsx (StepRun); check / show / messages: the shared FigStep
   (@/components/geo/steps). Logic: ./weights-balloons.js. Styles: src/styles/qt-pr-3-6-d.css (pwb-) + peb-. */
import React from 'react';
import '@/styles/qt-pr-3-6-d.css';
import StepRun from '../statistics/more-run';
import { FigStep } from '@/components/geo/steps';
import { M } from '../new/rich';
import ExpBalance, { Balloon, Unit } from './ExpBalance';
import { num, onceEach } from './exp-balance-core.js';
import { MAX_ADD, answerOf, judge, leftExpr, leftSum, leftTotal, lesson, makeDeck, panLabel, rightExpr, TEXT } from './weights-balloons.js';

const nb = (s) => String(s).replace(/ /g, '\u00a0');

/** what lies on a pan: balloons above (−), unit weights on the dish (+); `fresh` = the kind added last */
function Load({ given, w = 0, b = 0, fresh = null }) {
  const units = Math.max(given, 0) + w;
  const balls = Math.max(-given, 0) + b;
  return (
    <>
      <span className="peb-lift">{Array.from({ length: balls }, (_, i) => <Balloon key={i} fresh={fresh === 'b' && i === balls - 1} />)}</span>
      <span className="peb-sink">{Array.from({ length: units }, (_, i) => <Unit key={i} fresh={fresh === 'w' && i === units - 1} />)}</span>
    </>
  );
}

function Foot({ expr, sum }) {
  return (
    <>
      <M s={nb(expr)} />
      <span className="pwb-sum"><span className="pwb-sum-l">{TEXT.total}</span><M s={nb(sum)} /></span>
    </>
  );
}

function Stage({ it, value: { w, b, last }, bad, locked }) {
  const free = bad || locked; // released: a wrong check, or the end
  return (
    <>
      <div className="pwb-key">
        <span className="pwb-kchip"><Unit />{TEXT.weight} = <M s={it.v} /></span>
        <span className="pwb-kchip"><Balloon />{TEXT.balloon} = <M s={`${it.v}^{−1}`} /></span>
      </div>
      <ExpBalance diff={free ? leftTotal(it, w, b) - it.t : null} tone={locked ? 'good' : bad ? 'tip' : ''} label={panLabel(it, w, b)}
        left={<Load given={it.g} w={w} b={b} fresh={last} />} right={<Load given={it.t} />}
        leftFoot={<Foot expr={leftExpr(it, w, b)} sum={leftSum(it, w, b, free)} />} rightFoot={<Foot expr={rightExpr(it)} sum={num(it.t)} />} />
    </>
  );
}

function Counter({ kind, name, one, value, onStep, disabled }) {
  return (
    <div className="pwb-grp">
      <span className="pwb-gname">{kind === 'w' ? <Unit /> : <Balloon />}{name}</span>
      <div className="pwb-row" dir="ltr">
        <button type="button" className="pwb-pm" onClick={() => onStep(-1)} disabled={disabled || value <= 0} aria-label={`להוריד ${one}`}>−</button>
        <span className="pwb-n" aria-live="polite" aria-label={`${name}: ${value}`}>{value}</span>
        <button type="button" className="pwb-pm" onClick={() => onStep(1)} disabled={disabled || value >= MAX_ADD} aria-label={`להוסיף ${one}`}>+</button>
      </div>
    </div>
  );
}

function Counters({ value, set, locked }) {
  const step = (k) => (d) => {
    const n = Math.min(MAX_ADD, Math.max(0, value[k] + d));
    if (n !== value[k]) set({ ...value, [k]: n, last: d > 0 ? k : null });
  };
  return (
    <div className="pwb-ctl">
      <Counter kind="w" name={TEXT.weights} one={TEXT.weight} value={value.w} onStep={step('w')} disabled={locked} />
      <Counter kind="b" name={TEXT.balloons} one={TEXT.balloon} value={value.b} onStep={step('b')} disabled={locked} />
    </div>
  );
}

const EMPTY = { w: 0, b: 0, last: null };
const checkOf = onceEach((it, { w, b }) => judge(it, w, b), ({ w, b }) => `${w}|${b}`);

export default function WeightsBalloons() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="pwb"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-story">{TEXT.intro}</p>,
        steps: [{
          kind: 'own', Comp: FigStep,
          props: {
            label: TEXT.label, ask: TEXT.ask, init: EMPTY, answer: answerOf(it), check: checkOf(it),
            stage: (st) => <Stage it={it} {...st} />, render: (st) => <Counters {...st} />,
          },
        }],
        lesson: lesson(it),
      })}
    />
  );
}
