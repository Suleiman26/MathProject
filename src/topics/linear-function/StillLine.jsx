'use client';
/* "הישר לא זז" (qtypes lf-7-1-d): a chip of tab "תרגול נוסף" in chapter "7. סידור וזיהוי" (list ./more.jsx).
   Isolate y in the site's shared EqBox (EqStep); the graph above it draws the line of the reached equation again after
   every step (box.onStep → lineOf). Then: what happened to the line in Dana's step? Once answered, her line is drawn
   dashed on the same graph. Frame: ../statistics/more-run.jsx (StepRun). Logic: ./still-line.js.
   Graph: ./LineGraph.jsx (above the step card, never in it: FigStep's rule; beside it on a wide screen).
   Styles: src/styles/qt-lf-3.css. */
import React, { useMemo, useState } from 'react';
import '@/styles/qt-lf-3.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { EqStep } from '@/components/geo/steps';
import LineGraph from './LineGraph';
import { deck, TEXT, accept, line, lineOf, eqShow, ask2, opts2, msg2, why2 } from './still-line';

const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;

function GraphEqStep({ it, dana, ...props }) {
  const [now, setNow] = useState({ n: 0, text: it.eq, m: it.m, b: it.b });
  const box = useMemo(() => ({
    goal: 'slope', chips: ['y', 'x'],
    onStep: (step) => { const l = lineOf(step.eq); if (l) setNow((o) => ({ n: o.n + 1, text: step.eq, ...l })); },
  }), []);
  const lines = [{ m: now.m, b: now.b, tone: 'a', draw: `d${now.n}` }];
  if (dana) lines.push({ ...it.d, tone: 'b', dash: true });
  return (
    <div className="lf7d-two">
      <div className="lf7d-side">
        <LineGraph label="הישר של המשוואה" lines={lines} />
        <p className="lf7d-cap" aria-live="polite">
          {dana
            ? <><span className="lf7d-key is-b" aria-hidden="true" /><Glued text={`הישר של דנה: [[${it.d.text}]]`} /></>
            : <><span className="lf7d-key" aria-hidden="true" /><Glued text={`${now.n ? TEXT.after : TEXT.start} [[${eqShow(now.text)}]]`} /></>}
        </p>
      </div>
      <EqStep {...props} box={box} />
    </div>
  );
}

export default function StillLine() {
  return (
    <StepRun
      makeDeck={deck}
      cls="lf3 lf7d"
      view={(it, st) => ({
        title: TEXT.title,
        head: <P t={TEXT.head} />,
        steps: [
          {
            kind: 'own', Comp: GraphEqStep,
            props: { it, dana: !!st[1], label: TEXT.label1, ask: TEXT.ask1, equation: it.eq, accept: accept(it), solvedText: line(it), shownText: line(it) },
          },
          { kind: 'choice', label: TEXT.label2, ask: ask2(it), opts: opts2(), right: it.kind, wrong: msg2(it), why: why2(it) },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
