'use client';
/* Shared screen parts of the circle "תרגול נוסף" types (qtypes cir-*, plan-circle-1.md §2).
   CircRun   the statistics StepRun frame (imported, not copied) + the math styles of the "חדש" module (not on this page).
   Pic       Sulaiman's own CircleSVG (../Topic.jsx, read-only): showDiam + dVal, or rVal.
   PI / DEG  the unit of a number box: drawn right after the number, left to right ("26 π"), see qt-circ-more.css.
   Head / Solved / Lines: one text line above the steps, a finished step's line, numbered solution lines.
   Styles: src/styles/qt-circ-more.css (prefix qcir-), loaded by ../more.jsx. Logic: ./circ-kit.js */
import React from 'react';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { NW_CSS } from '../../new/engine-css.js';
import { CircleSVG } from '../Topic';

export { Glued };
export function CircRun(props) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: NW_CSS }} />
      <StepRun {...props} cls={`qcir ${props.cls || ''}`} />
    </>
  );
}
export const Pic = (props) => <div className="graph-wrap qcir-pic"><CircleSVG {...props} /></div>;
export const PI = <span className="qcir-u">π</span>;
export const DEG = <span className="qcir-u">°</span>;
/** no unit, in a step whose other rows have one: keeps the boxes in one column */
export const NO_UNIT = <span className="qcir-u" />;
export const CM = 'ס"מ';
/** Glued text in which a number and its unit stay on one line (with a "ב-" before it and the punctuation after it) */
const WITH_UNIT = /((?:\S*-)?\[\[[^\]]*\]\] (?:ס"מ|סמ"ר|מטר)[.,:;?]?)/;
const Txt = ({ text }) => String(text).split(WITH_UNIT).map((t, i) => (i % 2 ? <span className="stn-glue" key={i}><Glued text={t} /></span> : <Glued text={t} key={i} />));
export const Head = ({ text }) => <p className="srn-story qcir-q"><Txt text={text} /></p>;
export const Note = ({ text }) => <p className="qcir-note"><Glued text={text} /></p>;
export const Ask = ({ text }) => <p className="srn-ask"><Glued text={text} /></p>;
export const Solved = ({ text }) => <p className="srn-solved-ln"><Txt text={text} /></p>;
export function Lines({ items, name = 'שורה' }) {
  return (
    <ol className="qcir-lines">
      {items.map((t, i) => <li key={i}><span className="qcir-ln">{name} {i + 1}</span><span className="qcir-lm"><Glued text={`[[${t}]]`} /></span></li>)}
    </ol>
  );
}
