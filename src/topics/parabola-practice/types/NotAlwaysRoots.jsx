'use client';
/* "לא תמיד יש שורשים" (qtypes pp-11-1-a): chip of tab "תרגול נוסף" in chapter "11. חקירה מלאה" (list ../more.jsx FULL_MORE;
   link ?ch=11. חקירה מלאה&sub=תרגול נוסף&type=pp-11-1-a). A whole investigation of a function with no root, one root or
   half roots: how many roots, (the roots), the vertex, the sign, the rising and falling ranges.
   Frame: PPRun (./pp-ui.jsx). Logic: ./not-always-roots.js; ranges: ./RangeStep.jsx with the messages of "בלי גרף" */
import React, { useRef } from 'react';
import '@/styles/qt-pp-5.css';
import { PPRun, Glued } from './pp-ui';
import RangeStep from './RangeStep';
import { useSlashKey } from './HalfVertex';
import { rangeMsg, solved as solvedRange } from './mono-no-graph';
import {
  makeDeck, TEXT, COUNT, head, formula, wrongCount, whyCount, rows2, check2, solved2, rows3, check3, solved3, ask4, wrong4, why4,
} from './not-always-roots';

const Ask = ({ t }) => <p className="srn-ask"><Glued text={t} /></p>;
const Solved = ({ t }) => <p className="srn-solved-ln"><Glued text={t} /></p>;

export default function NotAlwaysRoots() {
  const box = useRef(null);
  useSlashKey(box);
  return (
    <div ref={box}>
      <PPRun
        makeDeck={makeDeck}
        cls="pp5"
        view={(it) => ({
          title: TEXT.title,
          head: <><p className="srn-story"><Glued text={head} /></p><p className="pp5-f"><Glued text={formula(it)} /></p></>,
          steps: [
            { kind: 'choice', label: TEXT.label1, ask: TEXT.ask1, opts: COUNT, wide: true, right: it.count, why: whyCount(it), wrong: wrongCount },
            ...(it.kind === 'H' ? [{
              kind: 'num', label: TEXT.label2, rows: rows2, check: (v) => check2(it, v), intro: <Ask t={TEXT.ask2} />, solved: <Solved t={solved2(it)} />,
            }] : []),
            { kind: 'num', label: TEXT.label3, rows: rows3, check: (v) => check3(it, v), intro: <Ask t={TEXT.ask3} />, solved: <Solved t={solved3(it)} /> },
            { kind: 'choice', label: TEXT.label4, ask: ask4(it), opts: it.opts4, right: it.right4, why: why4(it), wrong: (said) => wrong4(it, said) },
            {
              kind: 'own', Comp: RangeStep,
              props: { label: TEXT.label5, a: it.a, h: it.h, msg: (res, R, F) => rangeMsg(it, res, R, F), solved: <Solved t={solvedRange(it)} /> },
            },
          ],
          lesson: TEXT.lesson,
        })}
      />
    </div>
  );
}
