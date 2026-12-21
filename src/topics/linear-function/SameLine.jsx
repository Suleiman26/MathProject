'use client';
/* "אותו ישר בתחפושת" (qtypes lf-7-1-c): a chip of tab "תרגול נוסף" in chapter "7. סידור וזיהוי" (list ./more.jsx).
   Four equations: mark the two that are the same line (the shared FigStep with four big buttons), then its m and b.
   Frame: ../statistics/more-run.jsx (StepRun). Logic: ./same-line.js. Styles: src/styles/qt-lf-3.css. */
import React from 'react';
import '@/styles/qt-lf-3.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import { FigStep } from '@/components/geo/steps';
import { deck, TEXT, toggle, check1, rows2, check2, solved2 } from './same-line';

const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;

/* four equations, two to mark */
const PickTwo = ({ it, s }) => (
  <div className="lf7c-opts" role="group" aria-label={TEXT.label1}>
    {it.opts.map((o) => {
      const on = s.value.includes(o.key);
      const st = s.locked ? (on ? (s.ok ? ' is-ok' : ' is-reveal') : ' is-off') : s.bad && on ? ' is-bad' : '';
      return (
        <button key={o.key} type="button" className={`gk-opt lf7c-opt${on ? ' is-on' : ''}${st}`} aria-pressed={on} disabled={s.locked} onClick={() => s.set(toggle(s.value, o.key))}>
          <span className="gk-box" aria-hidden="true" />
          <span className="gk-opt-t"><Glued text={`[[${o.text}]]`} /></span>
        </button>
      );
    })}
  </div>
);

export default function SameLine() {
  return (
    <StepRun
      makeDeck={deck}
      cls="lf3 lf7c"
      view={(it) => ({
        title: TEXT.title,
        head: <P t={TEXT.head} />,
        steps: [
          {
            kind: 'own', Comp: FigStep,
            props: { label: TEXT.label1, ask: TEXT.ask1, init: [], answer: it.right, check: (v) => check1(it, v), render: (s) => <PickTwo it={it} s={s} /> },
          },
          {
            kind: 'num', label: TEXT.label2, intro: <P cls="srn-q lf-ltr" t={TEXT.intro2} />, rows: rows2(),
            check: (v) => check2(it, v), solved: <P cls="srn-solved-ln" t={solved2(it)} />,
          },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
