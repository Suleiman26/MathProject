'use client';
/* "כלל ממילים" (qtypes lf-3-1-g): a chip of tab "תרגול נוסף" in the engine chapter "3. מבוא לפונקציות" (list
   ./more.jsx; link ?ch=3. מבוא לפונקציות&sub=תרגול נוסף&type=lf-3-1-g). A rule in words: the value for one number
   (typed), then the rule itself, typed after "y =" (the shared ExprStep, checked by value).
   Frame: ../statistics/more-run.jsx (StepRun). Logic: ./word-rule.js. Styles: src/styles/qt-lf-3-1-g.css (lf3g-).
   words.js (the parser) loads only with this lazy chunk. */
import React from 'react';
import '@/styles/qt-lf-3-1-g.css';
import StepRun from '../statistics/more-run';
import { Glued } from '../statistics/more-ui';
import ExprStep from '@/components/expr-step/ExprStep';
import { makeDeck } from './more-kit';
import { make, TEXT, story, intro1, rows1, check1, solved1, check2, solved2 } from './word-rule';

const deck = () => makeDeck(make);
const P = ({ t, cls = 'srn-q' }) => <p className={cls}><Glued text={t} /></p>;

export default function WordRule() {
  return (
    <StepRun
      makeDeck={deck}
      cls="lf3g"
      view={(it) => ({
        title: TEXT.title,
        head: <P cls="srn-story lf3g-story" t={story(it)} />,
        steps: [
          {
            kind: 'num', label: TEXT.label1, intro: <P t={intro1(it)} />, rows: rows1(),
            check: (v) => check1(it, v), solved: <P cls="srn-solved-ln" t={solved1(it)} />,
          },
          {
            kind: 'own', Comp: ExprStep,
            props: {
              label: TEXT.label2, prefix: 'y =', ask: TEXT.ask2, boxLabel: 'הכלל: y =',
              check: (s) => check2(it, s), solved: <P cls="srn-solved-ln lf3g-rule" t={solved2(it)} />,
            },
          },
        ],
        lesson: TEXT.lesson,
      })}
    />
  );
}
