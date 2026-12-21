'use client';
/* Shared screen parts of the quadratic-solver "תרגול נוסף" types (qtypes qs-*; list: ../more.jsx).
   QsRun = the statistics StepRun frame (src/topics/statistics/more-run.jsx, imported, not copied) with the math styles
   of the "חדש" module (NW_CSS: chapters 2–5 of this topic do not load them by themselves). Slots, Glued: imported too.
   Styles: src/styles/qt-qs-kit.css (classes qsk-*, eas-*). Logic: ./qs-kit.js */
import React from 'react';
import '@/styles/qt-qs-kit.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import Slots from '../../equations-advanced/Slots';
import { NW_CSS } from '../../new/engine-css.js';

export { Glued, Slots };
/** the rows of a template with two lettered boxes */
export const AB = [{ name: 'א' }, { name: 'ב' }];

export function QsRun(props) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: NW_CSS }} />
      <StepRun {...props} cls={`qsk ${props.cls || ''}`} />
    </>
  );
}
/** what to do, then the equation */
export function EqHead({ line, eq }) {
  return (
    <>
      {line && <p className="qsk-line"><Glued text={line} /></p>}
      <p className="qsk-eq"><Glued text={`[[${eq}]]`} /></p>
    </>
  );
}
/** a story: the question, then "נסמן ב-x …" */
export function StoryHead({ text, mark }) {
  return (
    <>
      <p className="srn-story"><Glued text={text} /></p>
      <p className="qsk-line"><Glued text={mark} /></p>
    </>
  );
}
export const Hint = ({ text }) => <p className="qsk-hint"><Glued text={text} /></p>;
export const Solved = ({ text }) => <p className="srn-solved-ln"><Glued text={text} /></p>;
/** a solved equation that may wrap only at its (last) "=" */
export function SolvedEq({ eq }) {
  const k = eq.lastIndexOf(' = ');
  return <div className="qsk-solved"><Slots lead={eq.slice(0, k)} parts={[eq.slice(k + 1)]} /></div>;
}
/** the line above a template with lettered boxes, the template, and how to type */
export function Fill({ line, hint, ...slots }) {
  return (
    <div className="qsk-intro">
      {line && <p className="qsk-line"><Glued text={line} /></p>}
      <Slots {...slots} />
      {hint && <Hint text={hint} />}
    </div>
  );
}
