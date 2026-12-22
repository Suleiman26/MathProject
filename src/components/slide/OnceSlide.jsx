'use client';
/* onceStep(props) = slideStep(props) (./SlideStep.jsx, same props, stage needed) + one rule: "בדיקה" on a value that was already
   marked wrong is never one more wrong try in the student's statistics. mp-runtime counts the message that still stands as a new
   try, so the click stops here (window, before its document listener) and goes to the step as the slider's own Enter: the step
   answers as always (the ✕ comes back, or its yellow note). The same rule as in the number line step and in the circle's FigFrame. */
import React, { useEffect, useRef } from 'react';
import SlideStep from './SlideStep';
import { sameValue } from './slide-core';

function OnceSlide({ stage, ...rest }) {
  const wrap = useRef(null), now = useRef(null), wrong = useRef([]);
  useEffect(() => {
    const guard = (e) => {
      const t = e.target && e.target.closest && e.target.closest('.gk-check'), s = now.current;
      if (!t || !s || s.over || !wrap.current || !wrap.current.contains(t) || !wrong.current.some((w) => sameValue(w, s.v))) return;
      const box = wrap.current.querySelector('.gk-sl-in:not(:disabled)');
      if (!box) return;
      e.stopPropagation(); e.preventDefault();
      box.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);
  const seen = (view) => {
    now.current = view;
    if (view.tested !== null && !wrong.current.some((w) => sameValue(w, view.tested))) wrong.current.push(view.tested);
    return stage(view);
  };
  return <div ref={wrap}><SlideStep {...rest} stage={seen} /></div>;
}
export const onceStep = (props) => ({ kind: 'own', Comp: OnceSlide, props });
export default OnceSlide;
