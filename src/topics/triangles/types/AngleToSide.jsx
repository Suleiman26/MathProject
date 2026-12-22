'use client';
/* qtype tri-3-5-h "קודם מחשבים זווית" (chapter 3, "הגדרות ותכונות"): third angle → the equal side → its length. Logic: ./angle-to-side.js */
import React from 'react';
import '@/styles/qt-tri-a2.css';
import StepRun, { RUN_TEXT } from '../../statistics/more-run';
import { Glued, NumStep } from '../../statistics/more-ui';
import { onceCheck } from '../../statistics/once-check';
import GeoFig from '@/components/geo/GeoFig';
import { Lines, Parts, Pick } from './a2-kit.jsx';
import { TEXT, makeDeck } from './angle-to-side';

const Whole = ({ it }) => <GeoFig fig={it.fig} h="snug" label={it.figLabel} className="tt-after" />;
/* the last number step: once it is over, the triangle put together is drawn under it */
function LenStep({ it, onEnd }) {
  const [over, setOver] = React.useState(false);
  return (
    <>
      <p className="srn-story tt-story tt-next"><Glued text={it.len.ask} /></p>
      <NumStep label={TEXT.label3} rows={it.len.rows} check={(v) => onceCheck(it, 'len', v, it.len.check)} solved={<Lines lines={[it.len.solved]} />} texts={RUN_TEXT} onEnd={(x) => { setOver(true); onEnd(x); }} />
      {over && <Whole it={it} />}
    </>
  );
}
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: (
    <>
      <p className="srn-story tt-story"><Glued text={it.text} /></p>
      <Parts corners={it.corners(st[0])} stick={it.stick} label={it.partsLabel} />
    </>
  ),
  steps: [
    { kind: 'num', label: TEXT.label1, rows: it.rows1, check: (v) => onceCheck(it, 'third', v, it.check1), solved: <Lines lines={[it.solved1]} /> },
    { kind: 'own', Comp: Pick, props: { step: it.two, last: false } },
    it.eq ? { kind: 'own', Comp: Pick, props: { step: it.eq, before: st[0] === 'done' && !!(st[1] && st[1].ok), after: <Whole it={it} /> } } : { kind: 'own', Comp: LenStep, props: { it } },
  ],
});
export default function AngleToSide() { return <StepRun makeDeck={makeDeck} view={view} cls="tt tt-deg tt-three" />; }
