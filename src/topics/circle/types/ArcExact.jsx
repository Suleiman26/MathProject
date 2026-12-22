'use client';
/* "קשת במידה מדויקת" (qtypes cir-5-1-d): chip of tab "תרגול נוסף" in chapter "5. קשת" (list ../more.jsx; link
   ?ch=5. קשת&sub=תרגול נוסף&type=cir-5-1-d). Frame: CircRun; step 1: the shared slider step (src/components/slide, onceStep).
   ArcPic: his circle as in "בונים זווית" (classes qcl-, qt-circ-fig.css: blue circle, red radii, light blue sector, small orange
   angle arc) + the arc itself in his thick orange. A checked angle stays as a dashed grey radius with its own number.
   TwoArcs: the finished picture of step 2, both circles to one scale: the two orange arcs are equally long.
   Logic: ./arc-exact.js. Styles: src/styles/qt-cir-5-1-d.css (q51d-). */
import React from 'react';
import '@/styles/qt-circ-fig.css';
import '@/styles/qt-cir-5-1-d.css';
import { CircRun, Ask, Solved, DEG } from './circ-ui';
import { onceStep } from '@/components/slide/OnceSlide';
import { on, at } from './pick-core';
import { makeDeck, TEXT, spec, ask1, ask2, check2, solved2, lesson } from './arc-exact';

const C = [144, 116], R = 84;
const big = (a) => (a > 180 ? 1 : 0);
const rim = (c, r, a) => `M${at(on(c, r, 0))}A${r} ${r} 0 ${big(a)} 0 ${at(on(c, r, a))}`;
const wedge = (c, r, a) => `M${at(c)}L${at(on(c, r, 0))}A${r} ${r} 0 ${big(a)} 0 ${at(on(c, r, a))}Z`;
/** a text beside the circle, `half` = half of its width: clear of the rim in every direction */
const beside = (a, half) => { const t = (a * Math.PI) / 180; return on(C, R + 10 + half * Math.abs(Math.cos(t)) + 7 * Math.abs(Math.sin(t)), a); };
const wide = (s) => String(s).length * 4.6;

function Angle({ a }) {
  const r = a < 60 ? 32 : 22, end = on(C, r, a), d = (a * Math.PI) / 180, u = [-Math.sin(d), -Math.cos(d)], v = [Math.cos(d), -Math.sin(d)];
  const tip = (k, w) => at([end[0] - k * u[0] + w * v[0], end[1] - k * u[1] + w * v[1]]);
  return <g className="qcl-arc"><path d={rim(C, r, a)} /><path d={`M${tip(6, 4.5)}L${at(end)}L${tip(6, -4.5)}`} /></g>;
}
export function ArcPic({ p }) {
  const { r, a, tested, ok, arc } = p, t = tested && beside(tested, wide(`${tested}°`)), l = arc && beside(a / 2, wide(arc));
  return (
    <div className="qcl-box q51d" data-mp-keep="">
      <svg className="qcl-svg" viewBox="0 0 288 232" direction="ltr" role="img" aria-label={`גזרה של ${a} מעלות במעגל שהרדיוס שלו ${r}`}>
        <path className={`qcl-wedge${ok ? ' is-right' : ''}`} d={wedge(C, R, a)} />
        <circle className="qcl-rim" cx={C[0]} cy={C[1]} r={R} />
        {tested && <path className="q51d-was" d={`M${at(on(C, 40, tested))}L${at(on(C, R + 5, tested))}`} />}
        <Angle a={a} />
        <path className={`q51d-arc${ok ? ' is-right' : ''}`} d={rim(C, R, a)} />
        <path className="qcl-rad" d={`M${at(on(C, R, 0))}L${at(C)}L${at(on(C, R, a))}`} />
        <circle className="qcl-o" cx={C[0]} cy={C[1]} r="3" />
        <text className="q51d-r" x={C[0] + R - 6} y={C[1] + 17}>r = {r}</text>
        {tested && <text className="q51d-was-t" x={t[0]} y={t[1] + 5}>{tested}°</text>}
        {arc && <text className="qcl-deg" x={l[0]} y={l[1] + 5.5}>{arc}</text>}
      </svg>
    </div>
  );
}

const S = 84;
export function TwoArcs({ it }) {
  const u = S / Math.max(it.r, it.r2), pair = [[it.r, it.a], [it.r2, it.a2]].map(([r, a]) => ({ r, a, px: r * u }));
  const xs = pair[0].px > pair[1].px ? [92, 238] : [50, 196];
  return (
    <svg className="qcl-svg q51d-two" data-mp-keep="" viewBox="0 0 288 206" direction="ltr" role="img" aria-label={`שתי קשתות באותו אורך: ${it.a} מעלות ברדיוס ${it.r}, ${it.a2} מעלות ברדיוס ${it.r2}`}>
      {pair.map(({ r, a, px }, i) => {
        const c = [xs[i], 8 + 2 * S - px];
        return (
          <g key={i}>
            <path className="qcl-wedge" d={wedge(c, px, a)} />
            <circle className="qcl-rim q51d-thin" cx={c[0]} cy={c[1]} r={px} />
            <path className="qcl-rad q51d-thin" d={`M${at(on(c, px, 0))}L${at(c)}L${at(on(c, px, a))}`} />
            <path className="q51d-arc" d={rim(c, px, a)} />
            <text className="q51d-cap" x={c[0]} y={2 * S + 30}>r = {r}, {a}°</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function ArcExact() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it, st) => {
        const { pic, ...set } = spec(it);
        return {
          title: TEXT.title,
          steps: [
            onceStep({ ...set, label: TEXT.label1, ask: ask1(it), stage: (view) => <ArcPic p={pic(view)} />, free: !!st[1] }),
            { kind: 'num', label: TEXT.label2, intro: <Ask text={ask2(it)} />, rows: [{ name: TEXT.row, unit: DEG }], check: (v) => check2(it, v), solved: <><Solved text={solved2(it)} /><TwoArcs it={it} /></> },
          ],
          lesson: lesson(it),
        };
      }}
    />
  );
}
