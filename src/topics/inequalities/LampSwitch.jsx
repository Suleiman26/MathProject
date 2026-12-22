'use client';
/* "איפה הנורה נדלקת?" (qtypes ineq-1-1-e): a chip of tab "תרגול נוסף" in chapter "1. אי-שוויון פשוט" (list ./more.jsx).
   Head: the inequality, the lamp over the axis (LampRow) and the shared slider that only shows facts (SlideHead); then a number step
   and a choice step. The lamp walks with the slider; lit = rays and yellow, dark = grey, and the words say it too. The boundary and
   the ray come only after their steps, drawn with the parts of the shared number line (src/components/line/MarkLine.jsx).
   Logic: ./lamp-switch.js. Styles: qt-line.css + src/styles/qt-ineq-1-1-e.css (q11e-). */
import React, { useState } from 'react';
import '@/styles/qt-line.css';
import '@/styles/qt-ineq-1-1-e.css';
import { Axis, Parts, Ring, scaleOf } from '@/components/line/MarkLine';
import { SlideHead } from '@/components/slide/SlideStep';
import { M } from '../new/rich';
import { IQRun, Glued, LtrAsk, Solved } from './iq-ui';
import { makeDeck, TEXT, MIN, MAX, given, head, sliders, line, walk, pic, ask1, rows1, check1, solved1, ask2, opts2, wrong2, why2, lesson } from './lamp-switch';

const X0 = 14, X1 = 274, RAY = 64, AX = 88, CFG = { min: MIN, max: MAX, x0: X0, x1: X1 };
/** a lamp about 34 high, its foot at (0, 0) */
function Lamp({ on }) {
  return (
    <g className={`q11e-lamp${on ? ' is-on' : ''}`}>
      {on && <path className="q11e-rays" d="M-18 -20h-6M18 -20h6M-14 -33l-4.5 -4M14 -33l4.5 -4M0 -39v-6" />}
      <path className="q11e-glass" d="M-5 -8c0 -4 -7 -6.500 -7 -14a12 12 0 0 1 24 0c0 7.500 -7 10 -7 14z" />
      <path className="q11e-base" d="M-4.500 -4.500h9M-3 -1h6" />
    </g>
  );
}
export function LampRow({ p }) {
  const s = scaleOf(CFG, X0, X1), hot = p.edge === null ? [] : [p.edge];
  return (
    <figure className="q11e-fig">
      <svg className="qln-svg" viewBox="0 0 288 114" role="img" aria-label={`ציר מספרים. ${TEXT[p.on ? 'on' : 'off']} במספר ${p.v}`}>
        <Axis c={CFG} s={s} y={AX} x0={X0} x1={X1} hot={hot} />
        {p.edge !== null && <line className="q11e-edge" x1={s.toX(p.edge)} x2={s.toX(p.edge)} y1={RAY} y2={AX + 6} />}
        {p.dots.map((d) => <circle key={d.x} className={`q11e-dot${d.on ? ' is-on' : ''}`} cx={s.toX(d.x)} cy={AX} r="5.5" />)}
        {p.ray && <g className="q11e-ray"><Parts value={p.ray} s={s} y={RAY} x0={X0} x1={X1} /><Ring x={s.toX(p.edge)} y={RAY} full={p.ray.ends[0].full} r={8} /></g>}
        <g className="q11e-at" style={{ transform: `translate(${s.toX(p.v)}px, 50px)` }}><Lamp on={p.on} /></g>
      </svg>
      <figcaption className={`q11e-say${p.on ? ' is-on' : ''}`} aria-live="polite">{TEXT[p.on ? 'on' : 'off']}</figcaption>
    </figure>
  );
}

export default function LampSwitch() {
  const [w, setW] = useState(null);
  return (
    <IQRun
      makeDeck={makeDeck}
      cls="q11e"
      view={(it, st) => {
        const at = walk(w, it);
        return {
          title: TEXT.title,
          head: (
            <>
              <p className="iqk-given"><M s={given(it)} /></p>
              <p className="srn-ask"><Glued text={head} /></p>
              <SlideHead sliders={sliders(it)} value={at.v} onChange={(v) => setW((o) => walk(o, it, v))} line={line(it, at.v)}><LampRow p={pic(it, at, !!st[0], !!st[1])} /></SlideHead>
            </>
          ),
          steps: [
            { kind: 'num', label: TEXT.label1, intro: <LtrAsk text={ask1} />, rows: rows1, check: (v) => check1(it, v), solved: <Solved text={solved1(it)} /> },
            { kind: 'choice', label: TEXT.label2, ask: ask2, opts: opts2(it), right: it.rel, why: why2(it), wrong: (said) => wrong2(it, said) },
          ],
          lesson: lesson(it),
        };
      }}
    />
  );
}
