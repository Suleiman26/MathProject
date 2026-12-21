'use client';
/* "מחלקים את המעגל" (qtypes cir-2-1-e): chip of tab "תרגול נוסף" in chapter "2. רדיאנים" (list ../more.jsx, key rad;
   link ?ch=2. רדיאנים&sub=תרגול נוסף&type=cir-2-1-e). Frame: CircRun (./circ-ui.jsx); step 1: the shared slider step
   (src/components/slide). CutPic: a circle in the page's own colours, cut into n equal parts, one of them marked; no letters on
   it (r would sit on a line). Logic: ./cut-circle.js. Styles: src/styles/qt-circ-more.css (qcir-cut). */
import React from 'react';
import { CircRun, Ask, Solved, Glued } from './circ-ui';
import { slideStep } from '@/components/slide/SlideStep';
import { makeDeck, TEXT, spec, ask1, ask2, rows2, check2, solved2 } from './cut-circle';

const C = 100, R = 84;
const at = (deg, r) => `${(C + r * Math.cos((deg * Math.PI) / 180)).toFixed(2)} ${(C - r * Math.sin((deg * Math.PI) / 180)).toFixed(2)}`;
export function CutPic({ p }) {
  const { n, ok, angle } = p, a = 360 / n, arc = Math.max(16, Math.min(40, 13 / Math.sin((Math.min(a, 90) * Math.PI) / 360)));
  const big = a > 180 ? 1 : 0;
  return (
    <figure className={`qcir-cut${ok ? ' is-ok' : ''}`}>
      <svg viewBox="8 10 184 180" role="img" aria-label={n === 2 ? 'מעגל מחולק לשני חלקים שווים' : `מעגל מחולק ל-${n} חלקים שווים`}>
        <path className="qcir-part" d={`M${C} ${C}L${at(0, R)}A${R} ${R} 0 ${big} 0 ${at(a, R)}Z`} />
        {Array.from({ length: n }, (_, i) => <path key={i} className={`qcir-ray${i < 2 ? ' is-on' : ''}`} d={`M${C} ${C}L${at(i * a, R)}`} />)}
        <path className="qcir-ang" d={`M${at(0, arc)}A${arc} ${arc} 0 ${big} 0 ${at(a, arc)}`} />
        <circle cx={C} cy={C} r={R} className="qcir-rim" />
        <circle cx={C} cy={C} r="3" className="qcir-o" />
      </svg>
      <figcaption>{angle ? <Glued text={angle} /> : ' '}</figcaption>
    </figure>
  );
}

export default function CutCircle() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it, st) => {
        const { pic, ...set } = spec(it);
        return {
          title: TEXT.title,
          steps: [
            slideStep({ ...set, label: TEXT.label1, ask: ask1(it), stage: (view) => <CutPic p={pic(view)} />, free: !!st[1] }),
            { kind: 'num', label: TEXT.label2, intro: <Ask text={ask2(it)} />, rows: rows2, check: (v) => check2(it, v), solved: <Solved text={solved2(it)} /> },
          ],
          lesson: TEXT.lesson,
        };
      }}
    />
  );
}
