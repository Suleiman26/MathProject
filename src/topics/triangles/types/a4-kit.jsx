'use client';
/* Screen parts of batch A4 (tri-2-1-h, 3-8-g, 3-10-i, 3-11-h, 3-11-g). Logic: ./a4-kit.js. Styles: src/styles/qt-tri-a4.css (prefix te-).
     eqStep(it)       step 1: the kit's EqStep with the card's own options, drawn as maths (italic x, a real minus)
     Head             the exercise text over its drawing; over = the numbers the student found took the place of the expressions (green)
     mathRow(s, say)  a number row whose name is maths ("AB = 2x - 1"); say = what is read aloud
     Done             the line of a finished step; line = the closing maths line, alone and left to right */
import React from 'react';
import '@/styles/qt-tri-a4.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { EqStep } from '@/components/geo/steps';
import GeoFig from '@/components/geo/GeoFig';
import { M } from '../../new/rich';
import { ASK, LABEL1 } from './a4-kit.js';

export { Glued };
/* EqStep draws an option as it is and knows it by identity: each option becomes one array (its maths) that still reads as its text */
const drawn = new WeakMap();
function pickView(pick) {
  if (!drawn.has(pick)) {
    const nodes = pick.opts.map((s) => { const el = [<M key="m" s={s} />]; el.toString = () => s; return el; });
    drawn.set(pick, { opts: nodes, right: nodes[pick.opts.indexOf(pick.right)], msg: (el) => pick.msg(String(el)) });
  }
  return drawn.get(pick);
}
export const eqStep = (it) => ({
  kind: 'own', Comp: EqStep,
  props: { label: LABEL1, ask: it.ask || ASK, pick: pickView(it.pick), equation: it.equation, answer: it.x, solvedText: `[[x = ${it.x}]]`, shownText: `[[x = ${it.x}]]`, box: { hint: false } },
});
/** how the values stand in the drawing after the last step: found by the student (green) or shown */
export const HOW = { done: 'found', shown: 'shown' };
export const Run = ({ cls = '', ...p }) => <StepRun {...p} cls={`te ${cls}`} />;
export const Story = ({ text }) => <p className="srn-story te-story"><Glued text={text} /></p>;
export const Head = ({ text, fig, veil, label, over }) => (
  <div className={over ? 'te-over' : undefined}>
    <Story text={text} />
    <GeoFig fig={fig} h="snug" veil={veil} label={label} />
  </div>
);
export function mathRow(s, say, unit) {
  const el = [<Glued key="n" text={s} />];
  el.toString = () => say;
  return { name: el, unit };
}
export const Done = ({ text, line }) => (
  <>
    {text && <p className="te-done"><Glued text={text} /></p>}
    {line && <p className="te-line" dir="ltr"><M s={line} /></p>}
  </>
);
