'use client';
/* Shared screen parts of batch B6 (moving and folding: CompleteRect, SixAround, FoldAltitude, NineTypes). Styles: src/styles/qt-tri-b6.css (tb6-) */
import React, { useState } from 'react';
import { RUN_TEXT } from '../../statistics/more-run';
import { Glued, NumStep } from '../../statistics/more-ui';
import GeoFig from '@/components/geo/GeoFig';
import { useArrive } from './a1-kit';

export const r1 = (n) => Math.round(n * 10) / 10;
export const pts = (P) => P.map((q) => q.map(r1).join(',')).join(' ');
/** Enter on a moved piece presses the real "בדיקה" of its step (so a repeat is dropped before the page counts it) */
export function pressCheck(el) { const st = el && el.closest('.gk-figstep-stage'), b = st && st.nextElementSibling && st.nextElementSibling.querySelector('.gk-check'); if (b) b.click(); }
/** a number step under its own question; with a drawing: part = the id of what is asked (it shows the value once the step is over), over(L, how) = more drawing; still = the first step of a card, so the page does not move to it */
export function NumFig({ label, ask, fig, h = 'snug', pad, figLabel, part, over, still, rows, check, solved, onEnd }) {
  const [how, setHow] = useState(null);
  const el = useArrive(!still);
  return (
    <div ref={el} className={`tb6-part${how ? '' : ' is-open'}`}>
      <p className="tb6-ask"><Glued text={ask} /></p>
      {fig && <GeoFig fig={fig} h={h} pad={pad} veil={part ? { [part]: how === 'done' ? 'found' : how ? 'shown' : 'ask' } : undefined} label={figLabel}>{over && ((L) => over(L, how))}</GeoFig>}
      <NumStep label={label} rows={rows} check={check} solved={<p><Glued text={solved} /></p>} texts={RUN_TEXT} onEnd={(x) => { setHow(x); onEnd(x); }} />
    </div>
  );
}
export const numFig = (props) => ({ kind: 'own', Comp: NumFig, props });
