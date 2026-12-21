'use client';
/* Small screen parts shared by the types of chapters 4 and 5 (qtypes batches ea-5, ea-7; list ./more.jsx, MORE4 / MORE5):
   the head equation, a solved line, the lettered template that comes with a number step, and TapGuard.
   Styles: src/styles/qt-ea-b5.css (qeb-) + qt-ea-more.css. */
import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { Glued, now } from '../statistics/more-ui';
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
/* Goes in the head of a type whose choice step comes right after the EqBox step: the tool closes, the page moves up and a
   double tap on its ✓ would answer the question. on = the choice step is there; its buttons ignore taps for 450ms.
   Window capture listener: mp-runtime listens on the document in the capture phase. */
export function TapGuard({ on }) {
  const at = useRef(-1e9);
  useLayoutEffect(() => { if (on) at.current = now(); }, [on]);
  useEffect(() => {
    const stop = (e) => {
      if (now() - at.current > 450 || !e.target || !e.target.closest || !e.target.closest('.srn-opt')) return;
      e.stopPropagation(); e.preventDefault();
    };
    window.addEventListener('click', stop, true);
    return () => window.removeEventListener('click', stop, true);
  }, []);
  return null;
}
