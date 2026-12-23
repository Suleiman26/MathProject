'use client';
/* qtype tri-3-2-e "שלושה משולשים, שטח אחד" (chapter 3, "ישר זווית", group "שטח המשולש"): onceStep with two sliders, three times.
   A finished step folds into the list above the picture, so the picture stays where it is. Logic: ./three-areas.js. Styles: src/styles/qt-tri-b5.css (tb5-) */
import React, { useRef } from 'react';
import '@/styles/qt-tri-b5.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { onceStep } from '@/components/slide/OnceSlide';
import { LivePic, WasKey } from './b5-kit.jsx';
import { TEXT, judge, makeDeck, nextOf, scene, slidersOf } from './three-areas';

const Finds = ({ it, found, st }) => (
  <ol className="tb5-finds" aria-label="המשולשים שנמצאו">
    {TEXT.labels.map((_, i) => (
      <li key={i} className={st[i] === 'done' ? 'is-found' : st[i] ? 'is-shown' : undefined}>
        {st[i] ? <Glued text={`[[${found[i][0]}]] ו-[[${found[i][1]}]]`} /> : <span aria-label={TEXT.empty}>?</span>}
      </li>
    ))}
  </ol>
);
export default function ThreeAreas() {
  const mine = useRef({});                                  // the legs that were right, by exercise and step
  const view = (it, st) => {
    const found = [];                                       // of the steps that are over: the student's own triangle, or the one that was shown
    st.forEach((x, i) => { const v = x === 'done' ? mine.current[`${it.key}-${i}`] : nextOf(it, found); found.push([v.a, v.b]); });
    const step = (i) => {
      const before = found.slice(0, i);
      return onceStep({
        label: TEXT.labels[i], sliders: slidersOf(it, before[i - 1] || it.start), answer: st.length < i ? { a: 2, b: 2 } : nextOf(it, before), solved: it.solved[i],
        check: (v) => { const res = judge(it, before, v); if (res.ok) mine.current[`${it.key}-${i}`] = v; return res; },
        stage: ({ v, tested, over }) => (
          <>
            <LivePic at={[v.a, v.b]} draw={(at) => scene(it, at, { was: over ? null : tested, over, ok: st[i] === 'done' })} label={`משולש ישר זווית, הניצבים ${v.a} ו-${v.b}`} />
            <WasKey text={!over && tested ? `המשולש שבדקתם: שטח [[${(tested.a * tested.b) / 2}]]` : null} />
          </>
        ),
      });
    };
    return { title: TEXT.title, lesson: TEXT.lesson, head: <><p className="srn-story tb5-story"><Glued text={it.text} /></p><Finds it={it} found={found} st={st} /></>, steps: [0, 1, 2].map(step) };
  };
  return <StepRun makeDeck={makeDeck} view={view} cls="tb5 tb5-three" />;
}
