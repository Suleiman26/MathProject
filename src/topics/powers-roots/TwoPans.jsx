'use client';
/* "מאזניים של שני צדדים" (qtypes pr-3-4-e): a chip of tab "תרגול נוסף" in chapter "3. פרמטרי", group "ד. חילוק"
   (src/components/MoreTab.jsx via ./more.jsx Ch3More; link ?ch=3. פרמטרי&sub=תרגול נוסף&type=pr-3-4-e).
   An exponent balance (./ExpBalance.jsx, shared with pr-3-6-d): each pan an expression of the same base, iron
   weights with their power; a divided power is a ghost lifted off its pan; one weight is dashed, its exponent an empty
   box (M draws "?" as .nw-slot, styled in the balance CSS).
   The student picks its exponent (tiles 1–12). The beam is LOCKED level while picking; "בדיקה" releases it and it
   tilts by the real difference, so the beam never gives the answer away; a new pick locks it again.
   Frame, banner, double taps: ../statistics/more-run.jsx (StepRun); check / show / messages: the shared FigStep
   (@/components/geo/steps). Logic: ./two-pans.js. Styles: src/styles/qt-pr-3-4-e.css (ptp-) + the balance (peb-). */
import React from 'react';
import '@/styles/qt-pr-3-4-e.css';
import StepRun from '../statistics/more-run';
import { FigStep } from '@/components/geo/steps';
import { M } from '../new/rich';
import ExpBalance, { Weight } from './ExpBalance';
import { onceEach, pw } from './exp-balance-core.js';
import { PICKS, judge, lesson, makeDeck, panLabel, weigh, TEXT } from './two-pans.js';

/** a pan's expression under it, the missing power in the accent colour */
function PanLine({ terms, v, q, pick }) {
  return (
    <span className="ptp-ex">
      {terms.map((t, i) => (
        <React.Fragment key={i}>
          {i > 0 && <span className="ptp-op">{t.op}</span>}
          <span className={i === q ? 'ptp-miss' : undefined}><M s={i === q ? (pick === null ? `${v}^{?}` : pw(v, pick)) : pw(v, t.e)} /></span>
        </React.Fragment>
      ))}
    </span>
  );
}

function Stage({ it, value: pick, bad, locked }) {
  const free = bad || locked; // released: a wrong check, or the end
  const { L, R } = weigh(it, pick === null ? it.ans : pick);
  const load = (s) => it.pans[s].map((t, i) => {
    const isQ = s === it.side && i === it.q;
    return (
      <Weight key={isQ ? `q${pick}` : i} out={t.op === '÷'} q={isQ} picked={isQ && pick !== null}>
        <M s={isQ ? (pick === null ? `${it.v}^{?}` : pw(it.v, pick)) : pw(it.v, t.e)} />
      </Weight>
    );
  });
  const line = (s) => <PanLine terms={it.pans[s]} v={it.v} q={s === it.side ? it.q : -1} pick={pick} />;
  return (
    <ExpBalance diff={free ? L - R : null} tone={locked ? 'good' : bad ? 'tip' : ''} label={panLabel(it, pick)}
      left={load(0)} right={load(1)} leftFoot={line(0)} rightFoot={line(1)} />
  );
}

function Picks({ value, set, locked }) {
  return (
    <div className="ptp-picks" role="group" aria-label={TEXT.ask} dir="ltr">
      {PICKS.map((n) => (
        <button key={n} type="button" className={`ptp-n${value === n ? ' is-on' : ''}`} aria-pressed={value === n} disabled={locked} onClick={() => set(n)}>{n}</button>
      ))}
    </div>
  );
}

const checkOf = onceEach((it, pick) => judge(it, pick));

export default function TwoPans() {
  return (
    <StepRun
      makeDeck={makeDeck}
      cls="ptp"
      view={(it) => ({
        title: TEXT.title,
        head: <p className="srn-story">{TEXT.intro}</p>,
        steps: [{
          kind: 'own', Comp: FigStep,
          props: {
            label: TEXT.label, ask: TEXT.ask, init: null, answer: it.ans, check: checkOf(it),
            stage: (st) => <Stage it={it} {...st} />, render: (st) => <Picks {...st} />,
          },
        }],
        lesson: lesson(it),
      })}
    />
  );
}
