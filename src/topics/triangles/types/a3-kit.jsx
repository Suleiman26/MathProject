'use client';
/* Shared screen parts of batch A3 (one segment in a triangle: OneGivesThree, NameToMark, NameToNumber, BisectorAltitude, HalfBase,
   TwoHalves). Styles: src/styles/qt-tri-a3.css (tc-) */
import React, { useState } from 'react';
import { ChoiceStep, RUN_TEXT } from '../../statistics/more-run';
import { Glued, NumStep } from '../../statistics/more-ui';
import GeoFig from '@/components/geo/GeoFig';
import { useArrive } from './a1-kit';

export const Lines = ({ lines }) => lines.map((t, i) => <p key={i}><Glued text={t} /></p>);

/** a choice step with something above its card (`head`, or head(res) with the answer) and a drawing that comes after the answer (`after`);
    before = every step before it was right at the first tap (only the last step needs it); second = not the first step: brought into view */
export function ChoiceFig({ step, head = null, after = null, last = false, before = false, second = false, onEnd }) {
  const [res, setRes] = useState(null);
  const el = useArrive(second);
  return (
    <div ref={el} className="tc-part">
      {typeof head === 'function' ? head(res) : head}
      <ChoiceStep step={step} res={res} last={last} allGood={before && !!res && res.ok} onEnd={(x) => { setRes(x); onEnd(x); }} />
      {res && after}
    </div>
  );
}
/** a number step under its own text and drawing. veil = the drawing's veil while the question is open; part = the id of what is asked */
export function FigNum({ cls = '', label, text, ask, fig, figLabel, veil, part, rows, check, solved, second = false, onEnd }) {
  const [how, setHow] = useState(null);
  const el = useArrive(second);
  return (
    <div ref={el} className={`tc-part ${cls}`}>
      <p className="srn-story tc-story"><Glued text={text} /><br /><b className="tc-q"><Glued text={ask} /></b></p>
      <GeoFig fig={fig} h="snug" veil={how ? { [part]: how === 'done' ? 'found' : 'shown' } : veil} label={figLabel} className={how ? '' : 'tc-open'} />
      <NumStep label={label} rows={rows} check={check} solved={solved} texts={RUN_TEXT} onEnd={(x) => { setHow(x); onEnd(x); }} />
    </div>
  );
}
/** what is given, large, on the accent panel */
export function Given({ tag, title, sub }) {
  return (
    <div className="tc-given">
      <span className="tc-given-tag">{tag}</span>
      <p className="tc-given-t"><Glued text={title} /></p>
      <p className="tc-given-s"><Glued text={sub} /></p>
    </div>
  );
}
