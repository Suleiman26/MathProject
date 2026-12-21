'use client';
/* Small screen parts shared by the types of chapters 4 and 5 (qtypes batch ea-5; list ./more.jsx, MORE4 / MORE5):
   the head equation, a solved line, and the lettered template that comes with a number step.
   Styles: src/styles/qt-ea-b5.css (qeb-) + qt-ea-more.css. */
import React from 'react';
import { Glued } from '../statistics/more-ui';
import Slots from './Slots';

export const Eq = ({ line, eq }) => (
  <>
    {line && <p className="qea-line"><Glued text={line} /></p>}
    <p className="qea-eq qeb-eq"><Glued text={`[[${eq}]]`} /></p>
  </>
);
export const Solved = ({ text }) => <p className="srn-solved-ln"><Glued text={text} /></p>;
export const SlotIntro = ({ line, lead, parts, tail, hint }) => (
  <div className="qeb-intro">
    {line && <p className="qea-line"><Glued text={line} /></p>}
    {parts && <Slots lead={lead} parts={parts} tail={tail} />}
    {hint && <p className="qea-hint"><Glued text={hint} /></p>}
  </div>
);
