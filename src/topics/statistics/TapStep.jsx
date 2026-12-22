'use client';
/* One tap between two StepRun steps (qtypes ea-6-1-d "move the strip", st-3-1-d "roll the die"): a full-width button, NOT
   a question: no .step-card, no feedback class, so mp-runtime counts nothing. In a type's steps:
     { kind: 'own', Comp: TapStep, props: { text, onTap, done: !!st[i], after? } }
   onTap runs in the click handler (never in render: the die is rolled there), then onEnd('done') opens the next step and
   the button goes (`after`, if given, stands in its place: e.g. the table of the rolls). Double taps (window capture listener: mp-runtime listens on the document in the capture phase):
   the button ignores taps for 400ms after it appears ("בדיקה" of the step before stood there), and the answers of the next
   step ignore taps for 450ms after the button was pressed. Styles: src/styles/qt-tap-step.css (tps-*). */
import React, { useEffect, useRef } from 'react';
import '@/styles/qt-tap-step.css';
import { Glued, now, AGAIN_MS } from './more-ui';

export default function TapStep({ text, onTap, done, after = null, onEnd }) {
  const born = useRef(-1e9);
  const tapped = useRef(-1e9);
  const btn = useRef(null);
  useEffect(() => {
    born.current = now();
    const guard = (e) => {
      const t = e.target && e.target.closest ? e.target : null;
      if (!t) return;
      const early = btn.current && btn.current.contains(t) && now() - born.current < AGAIN_MS;
      const after = now() - tapped.current < 450 && t.closest('.srn-opt, .stn-check');
      if (early || after) { e.stopPropagation(); e.preventDefault(); }
    };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);
  if (done) return after || <i className="tps-gone" hidden />;
  const go = () => {
    if (now() - tapped.current < AGAIN_MS) return;
    tapped.current = now();
    if (onTap) onTap();
    onEnd('done');
  };
  return <button type="button" className="btn bp tps-btn" ref={btn} onClick={go}><Glued text={text} /></button>;
}
