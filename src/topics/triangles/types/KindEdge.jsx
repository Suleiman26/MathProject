'use client';
/* qtype tri-2-1-e "הגבול בין הסוגים" (chapter 2): onceStep (one slider, the three angles live), then two number steps.
   Logic: ./kind-edge.js. Styles: src/styles/qt-tri-b5.css (tb5-) */
import React from 'react';
import '@/styles/qt-tri-b5.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { onceCheck } from '../../statistics/once-check';
import { onceStep } from '@/components/slide/OnceSlide';
import { LivePic, WasKey, arriveNum } from './b5-kit.jsx';
import { TEXT, makeDeck } from './kind-edge';

const Angles = ({ list }) => <div className="tb5-read" dir="ltr">{list.map(([n, v]) => <span key={n}><em><Glued text={`[[∢${n}]]`} /></em><i>=</i><b>{v}°</b></span>)}</div>;
const Ask = ({ text }) => <p className="srn-ask tb5-ask"><Glued text={text} /></p>;
const view = (it, st) => {
  const [a] = it.l, num = (label, ask, name, unit, key, check, solved) => arriveNum({ label, rows: [{ name, unit }], check: (v) => onceCheck(it, key, v, check), solved: <p><Glued text={solved} /></p>, intro: <Ask text={ask} /> });
  return {
    title: TEXT.title, lesson: TEXT.lesson, head: <p className="srn-story tb5-story"><Glued text={it.text} /></p>,
    steps: [
      onceStep({
        label: TEXT.label1, ask: it.ask1, sliders: [{ label: it.slider, min: it.lo, max: it.hi, start: it.start, fmt: (v) => `${v}°` }], check: it.check1, answer: it.answer, solved: it.solved1,
        stage: ({ v, tested, over }) => (
          <>
            <LivePic at={[v]} draw={([x]) => it.draw(x, { was: over ? null : tested, over, ok: st[0] === 'done' })} label={`משולש. ${it.angles(v).map(([n, x]) => `הזווית ${n}: ${x} מעלות`).join(', ')}`} />
            <Angles list={it.angles(v)} />
            <WasKey text={!over && tested !== null ? `המשולש שבדקתם: [[∢${a} = ${tested}°]]` : null} />
          </>
        ),
      }),
      num(TEXT.label2, it.ask2, 'הזווית', '°', 'edge', it.check2, it.solved2),
      num(TEXT.label3, it.ask3, 'מספר הערכים', '', 'count', it.check3, it.solved3),
    ],
  };
};
export default function KindEdge() { return <StepRun makeDeck={makeDeck} view={view} cls="tb5 tb5-edge" />; }
