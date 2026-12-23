'use client';
/* qtype tri-3-1-d "קטע אחד, שני תפקידים" (chapter 3, right triangle): tap the hypotenuse of the coloured triangle, twice; then one
   segment in two triangles. Logic: ./two-roles.js. Styles: src/styles/qt-tri-b3.css (tb3-) */
import React, { useState } from 'react';
import '@/styles/qt-tri-b3.css';
import StepRun, { ChoiceStep } from '../../statistics/more-run';
import GeoFig from '@/components/geo/GeoFig';
import { geoTaps } from '@/components/geo/GeoTap';
import { useArrive } from './a1-kit';
import { TEXT, makeDeck } from './two-roles';

/** step 3: its drawing stands above the step card (a 288 stage does not fit inside one on a 320 phone) */
function Roles({ it, before, onEnd }) {
  const [res, setRes] = useState(null), el = useArrive();
  return (
    <div ref={el}>
      <div className="gk-figstep-stage"><GeoFig fig={it.last.fig} h={it.h} states={it.last.states} label={`${it.figLabel}. הקטע ${it.asked} מודגש`} /></div>
      <ChoiceStep step={it.choice} res={res} last allGood={before} onEnd={(x) => { setRes(x); onEnd(x); }} />
    </div>
  );
}

const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <p className="tb3-note">{TEXT.note}</p>,
  steps: [
    geoTaps({ fig: it.rounds[0].fig, h: it.h, figLabel: it.figLabel, targets: it.rounds[0].targets, hint: TEXT.hint, empty: TEXT.empty, rounds: it.rounds }),
    { kind: 'own', Comp: Roles, props: { it, before: st[0] === 'done' } },
  ],
});
export default function TwoRoles() { return <StepRun makeDeck={makeDeck} view={view} cls="tb3 tb3-roles" />; }
