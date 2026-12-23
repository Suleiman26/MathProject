'use client';
/* qtype tri-3-3-e "שלשות בזוגות" (chapter 3, right triangle): the shared sorting step, four boxes; the time and the number of mistakes stand in
   one line, only at the end. Logic: ./triple-pairs.js. Styles: src/styles/qt-tri-b4.css */
import React, { useRef, useState } from 'react';
import '@/styles/qt-tri-b4.css';
import StepRun from '../../statistics/more-run';
import SortStep from '@/components/sort/SortStep';
import { Glued, now } from '../../statistics/more-ui';
import { TEXT, makeDeck, spec, endLine } from './triple-pairs';

/** SortStep asks `why` once for every counted wrong check: that is the number of mistakes */
function Timed({ why, onEnd, ...props }) {
  const from = useRef(null), wrong = useRef(0), [line, setLine] = useState('');
  if (from.current === null) from.current = now();
  const count = (...a) => { wrong.current += 1; return why(...a); };
  const end = (how) => { if (how === 'done') setLine(endLine(now() - from.current, wrong.current)); onEnd(how); };
  return <><SortStep {...props} why={count} onEnd={end} />{line && <p className="tb4-time"><Glued text={line} /></p>}</>;
}
const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  steps: [{ kind: 'own', Comp: Timed, props: { label: TEXT.label, ask: TEXT.ask, hint: TEXT.hint, ...spec(it) } }],
});
export default function TriplePairs() { return <StepRun makeDeck={makeDeck} view={view} cls="tb4 tb4-pairs" />; }
