'use client';
/* The frame of the four story types of the quadrilaterals chapters (batch S2): the kit's QdRun + Head with a story under the figure
   and its words, and the solved lines. Styles: src/styles/qt-geo-story.css (gst-, any topic) and
   qt-qd-story.css (qst-, what only these four draw).
   On phones a step's box and "בדיקה" share one line and a solved step is one short row, so the drawing, the box and the message are
   in sight together over the keypad. */
import React from 'react';
import '@/styles/qt-geo-story.css';
import '@/styles/qt-qd-story.css';
import CtxLegend from '@/components/geo/CtxLegend';
import { QdRun, Head, Glued } from './qd-ui';

export const StoryRun = ({ cls = '', ...p }) => <QdRun {...p} cls={`gst qst ${cls}`} />;
export const Story = ({ it, veil, children }) => (
  <>
    <Head text={it.text} fig={it.fig} h={it.h} under={it.under} label={it.figLabel} veil={veil}>{children}</Head>
    <CtxLegend chips={it.under.chips} />
  </>
);
export const lines = (list, text) => (
  <>
    {list.map((s) => <p className="gst-eq" dir="ltr" key={s}><Glued text={`[[${s}]]`} /></p>)}
    {text ? <p className="gst-say"><Glued text={text} /></p> : null}
  </>
);
/** a number step with one box */
export const numStep = (label, name, unit, check, solved) => ({ kind: 'num', label, rows: [{ name, unit }], check, solved });
