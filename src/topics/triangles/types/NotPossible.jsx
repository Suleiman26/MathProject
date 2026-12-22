'use client';
/* qtype tri-3-1-g "איזה אורך לא ייתכן?" (chapter 3, right triangle): two MultiSteps, each under its own drawing. Logic: ./not-possible.js */
import React from 'react';
import '@/styles/qt-tri-a1.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import GeoFig from '@/components/geo/GeoFig';
import { MultiStep } from '@/components/geo/steps';
import { useArrive } from './a1-kit';
import { TEXT, makeDeck } from './not-possible';

function FigMulti({ part, label, ask, second, onEnd }) {
  const el = useArrive(!!second);   // step 2 brings its own drawing: drawing, lengths and button on one screen
  return (
    <div ref={el}>
      <p className="srn-story tr-story"><Glued text={part.text} /></p>
      <GeoFig fig={part.fig} h="snug" label={part.figLabel} />
      <MultiStep label={label} ask={ask} opts={part.opts} right={part.right} why={part.why} msg={part.msg} onEnd={onEnd} />
    </div>
  );
}
const view = (it) => ({
  title: TEXT.title, lesson: TEXT.lesson, head: null,
  steps: [
    { kind: 'own', Comp: FigMulti, props: { part: it.one, label: TEXT.label1, ask: TEXT.ask1 } },
    { kind: 'own', Comp: FigMulti, props: { part: it.two, label: TEXT.label2, ask: TEXT.ask2, second: true } },
  ],
});
export default function NotPossible() { return <StepRun makeDeck={makeDeck} view={view} cls="tr tr-np" />; }
