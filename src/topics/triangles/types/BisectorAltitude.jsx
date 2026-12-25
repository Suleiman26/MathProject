'use client';
/* qtype tri-3-9-c "חוצה זווית שאינו גובה" (chapter 3, "הגובה לבסיס"): three angles, then where the altitude is; the altitude is drawn after the answer. Logic: ./bisector-altitude.js */
import React, { useEffect, useRef } from 'react';
import '@/styles/qt-tri-a3.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import GeoFig from '@/components/geo/GeoFig';
import { FillStep } from '@/components/geo/steps';
import { ChoiceFig } from './a3-kit';
import { TEXT, makeDeck } from './bisector-altitude';

/** step 2 is answered from the drawing of step 1: when both fit on the screen, the drawing comes back into sight with it */
function Where(props) {
  const el = useRef(null);
  useEffect(() => {
    const t = setTimeout(() => {
      const card = el.current && el.current.closest('.srn-card'), fig = card && card.querySelector('.gk-figstep-stage'); if (!fig) return;
      const top = fig.getBoundingClientRect().top - 72, end = el.current.getBoundingClientRect().bottom;
      if (top < 0 && end - top <= window.innerHeight - 8) window.scrollBy({ top, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }, 620);
    return () => clearTimeout(t);
  }, []);
  return <div ref={el}><ChoiceFig {...props} /></div>;
}
const view = (it, st) => ({
  title: TEXT.title, lesson: TEXT.lesson,
  head: <p className="srn-story tc-story"><Glued text={it.text} /></p>,
  steps: [
    { kind: 'own', Comp: FillStep, props: { label: TEXT.label1, fig: it.fig, h: 'snug', figLabel: it.figLabel, parts: it.parts, hint: TEXT.hint } },
    { kind: 'own', Comp: Where, props: { step: { label: TEXT.label2, ...it.two }, last: true, before: st[0] === 'done', 
      after: <GeoFig fig={it.fig2} h="snug" states={{ [it.altId]: 'focus' }} label={it.fig2Label} className="tc-after" /> } },
  ],
});
export default function BisectorAltitude() { return <StepRun makeDeck={makeDeck} view={view} cls="tc tc-yes" />; }
