'use client';
/* Screen parts of batch A5 (congruence: MatchValue, LetterOrder, WhatMissing). Logic: ./a5-kit.js. Styles: src/styles/qt-tri-a5.css (tg-); the
   steps, the panel and the number step under a drawing are batch A3's (./a3-kit.jsx, qt-tri-a3.css: tc-).
     Facts    equalities as tiles, in one row: { eq: '[[AB = DE]]', val?: '[[8]] ס"מ', el?, v? }. With el + v: the part itself above the words,
              a side at its length or an angle at its size. isNew = the one that has just been added
     Drawn    a drawing that comes with an answer, with its caption
     named(s, say)  a row name that is maths, and what is read aloud */
import React from 'react';
import '@/styles/qt-tri-a3.css';
import '@/styles/qt-tri-a5.css';
import { Glued } from '../../statistics/more-ui';
import GeoFig from '@/components/geo/GeoFig';

const r1 = (v) => Math.round(v * 10) / 10;
function Bit({ el, v }) {
  const W = 72, H = 36;
  if (el[0] === 's') { const w = 12 + 2.3 * v; return <svg className="tg-bit" viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true"><line x1={(W - w) / 2} y1={H / 2} x2={(W + w) / 2} y2={H / 2} /><circle cx={(W - w) / 2} cy={H / 2} r="3" /><circle cx={(W + w) / 2} cy={H / 2} r="3" /></svg>; }
  const t = (v * Math.PI) / 180, c = Math.cos(t), s = Math.sin(t), R = Math.min(30, 30 / s), x = W / 2 - (R * (1 + Math.min(c, 0))) / 2 - Math.min(c, 0) * R * 0.5, y = H - 3, k = 11;
  return (
    <svg className="tg-bit" viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true">
      <path className="tg-arc" d={`M${r1(x + k)} ${y}A${k} ${k} 0 0 0 ${r1(x + k * c)} ${r1(y - k * s)}`} />
      <path d={`M${r1(x + R * c)} ${r1(y - R * s)}L${r1(x)} ${y}L${r1(x + R)} ${y}`} />
    </svg>
  );
}
export function Facts({ facts, isNew = null, label }) {
  return (
    <div className="tg-facts" role="group" aria-label={label}>
      {[...facts, ...(isNew ? [isNew] : [])].map((f, i) => (
        <div className={`tg-fact${f === isNew ? ' is-new' : ''}`} key={i}>
          {f.el && <Bit el={f.el} v={f.v} />}
          <span className="tg-eq"><Glued text={f.eq} /></span>
          {f.val && <span className="tg-val"><Glued text={f.val} /></span>}
        </div>
      ))}
    </div>
  );
}
export const Drawn = ({ fig, h = 'snug', label, cap, veil }) => (
  <figure className="tg-fig tc-after">
    <GeoFig fig={fig} h={h} label={label} veil={veil} />
    {cap && <figcaption><Glued text={cap} /></figcaption>}
  </figure>
);
export function named(s, say) { const el = [<Glued key="n" text={s} />]; el.toString = () => say; return el; }
