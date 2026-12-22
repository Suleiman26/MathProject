'use client';
/* Screen parts of the quadrilaterals "תרגול נוסף" types (qtypes qd-*). OWNER: batch Q1; READ-ONLY for later batches.
   Logic and figures: ./qd-kit.js. Styles: src/styles/qt-qd-kit.css (prefix qdk-).
     QdRun     the shared StepRun frame: <QdRun makeDeck={makeDeck} view={view} cls="…" />. cls="qdk-3" = three short options in one row;
               "qdk-long" = a title over 20 letters (two lines at 320 beside the count, so its row is that high from the start).
     Head      the exercise text over its drawing: <Head text fig h veil states label under />. h: 'snug' (default: as low
               as the figure allows, up to 200), or the card's own c.h = fitH(fig, 240 | 288) for a tall figure.
     box(n, u) a number row whose name is maths: box('∢BCA', '°') → "∢BCA = [ ] °" (phones: the boxes of a step stand side by side,
               each under its name, so the drawing and the boxes share one screen). Several names: box('∢R = ∢L', '°').
               A Hebrew name needs nothing: { name: 'היקף', unit: 'ס"מ' }.
     Done      the line of a finished step; line = the closing maths line, alone and left to right (25 characters fit at 320),
               under its caption cap (default: the four angles together). */
import React from 'react';
import '@/styles/qt-qd-kit.css';
import StepRun from '../../statistics/more-run';
import { Glued } from '../../statistics/more-ui';
import { M } from '../../new/rich';
import GeoFig from '@/components/geo/GeoFig';

export { Glued };
export const QdRun = ({ cls = '', ...p }) => <StepRun {...p} cls={`qdk ${cls}`} />;
export function Head({ text, fig, h = 'snug', veil, states, label, under, children }) {
  return (
    <>
      <p className="srn-story qdk-story"><Glued text={text} /></p>
      <GeoFig fig={fig} h={h} veil={veil} states={states} label={label} under={under}>{children}</GeoFig>
    </>
  );
}
/* a row's name is drawn AND read aloud (aria-label={name}): an array draws its parts, and says its own words */
export function box(name, unit) {
  const el = [<M key="n" className="qdk-nm" s={`${name.replace(/ /g, ' ')} =`} />];
  el.toString = () => name.replace(/∢/g, 'זווית ').replace(/=/g, 'וגם');
  return { name: el, unit: /[א-ת]/.test(unit || '') ? <span className="qdk-he">{unit}</span> : unit };   // ס"מ stands left of its number, ° right of it
}
export const Done = ({ text, line, cap = 'סכום ארבע הזוויות' }) => (
  <>
    {text && <p className="srn-solved-ln"><Glued text={text} /></p>}
    {line && <p className="qdk-cap">{cap}</p>}
    {line && <p className="qdk-line" dir="ltr"><M s={line} /></p>}
  </>
);
