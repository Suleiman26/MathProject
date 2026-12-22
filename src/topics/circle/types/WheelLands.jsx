'use client';
/* "איפה הגלגל נוחת?" (qtypes cir-3-1-f): chip of tab "תרגול נוסף" in chapter "3. היקף" (list ../more.jsx; link
   ?ch=3. היקף&sub=תרגול נוסף&type=cir-3-1-f). Frame: CircRun (./circ-ui.jsx); both steps: the shared number line with a flag
   (src/components/line). The wheel is drawn at the axis' own scale and rolls only once the step is over (a wrong check must not show
   the landing); reduced motion = it is there at once. Logic: ./wheel-lands.js. Styles: src/styles/qt-circ-more.css (qcir-wh). */
import React, { useEffect, useState } from 'react';
import { CircRun, Head } from './circ-ui';
import { lineStep } from '@/components/line/LineStep';
import { Axis, scaleOf } from '@/components/line/MarkLine';
import { cfgOf } from '@/components/line/line-core';
import { makeDeck, head, spec1, spec2, TEXT } from './wheel-lands';
import { dec } from './circ-kit';

/** a wheel of radius R standing on (x, ax), turned clockwise by a (radians) from "the mark is at the bottom" */
function Wheel({ x, ax, R, a = 0 }) {
  const cy = ax - R, p = (t, k = 1) => [x - k * R * Math.sin(t), cy + k * R * Math.cos(t)];
  const m = p(a);
  return (
    <g className="qcir-wh">
      <circle className="qcir-wh-rim" cx={x} cy={cy} r={R - 1.25} />
      {[0, 1, 2, 3].map((i) => { const [u, v] = p(a + (i * Math.PI) / 2, 0.86); return <line key={i} x1={x} y1={cy} x2={u} y2={v} />; })}
      <circle className="qcir-wh-hub" cx={x} cy={cy} r="2.4" />
      <circle className="qcir-wh-mark" cx={m[0]} cy={m[1]} r="4.4" />
    </g>
  );
}
const H = 108, AX = 78, MS = 1500;
/** the end of a step: the wheel rolls from 0 to its place; the way it made is the thick line; the student's flag stays, grey */
function Rolled({ g, flag, c }) {
  const [t, setT] = useState(0);
  useEffect(() => {
    let id = 0, from = 0, calm = false;
    try { calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* old engines */ }
    if (calm) { setT(1); return undefined; }
    const go = (n) => { if (!from) from = n; const k = Math.min(1, (n - from) / MS); setT(k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)); if (k < 1) id = requestAnimationFrame(go); };
    id = requestAnimationFrame(go);
    return () => cancelAnimationFrame(id);
  }, []);
  const s = scaleOf(c), u = s.toX(1) - s.toX(0), d = g.at * t, x = s.toX(d), end = s.toX(g.at), fx = s.toX(flag), half = dec(g.at).length * 3.7 + 4;   // half the width of the sign with the exact place
  return (
    <div className="qln-box is-locked" data-mp-keep="">{/* mp-runtime must not slide this frame: the axis stands where it stood while working */}
      <svg className="qln-svg" viewBox={`0 0 288 ${H}`} direction="ltr" role="img" aria-label={`הגלגל התגלגל מ-0 עד ${dec(g.at)}`}>
        <Axis c={c} s={s} y={AX} clear={t === 1 ? [end - half, end + half] : undefined} />
        <g className="qcir-wh-flag"><line x1={fx} y1={AX} x2={fx} y2={AX - 31} /><polygon points={`${fx},${AX - 32} ${fx + 14},${AX - 26} ${fx},${AX - 20}`} /></g>
        <line className="qcir-wh-way" x1={s.toX(0)} y1={AX} x2={x} y2={AX} />
        <Wheel x={x} ax={AX} R={g.r * u} a={2 * Math.PI * g.turns * t} />
        {t === 1 && <g className="qcir-wh-end"><rect x={end - half} y={AX + 8} width={2 * half} height="18" rx="6" /><text stroke="none" x={end} y={AX + 21.5}>{dec(g.at)}</text></g>}
      </svg>
    </div>
  );
}
const withWheel = (spec, g) => ({ ...spec, scene: ({ toX, ax }) => <Wheel x={toX(0)} ax={ax} R={g.r * (toX(1) - toX(0))} />, done: (v) => <Rolled g={g} flag={v.ends[0].v} c={cfgOf(spec)} /> });

export default function WheelLands() {
  return (
    <CircRun
      makeDeck={makeDeck}
      view={(it) => ({ title: TEXT.title, head: <Head text={head(it)} />, steps: [lineStep(withWheel(spec1(it), it.one)), lineStep(withWheel(spec2(it), it.two))], lesson: TEXT.lesson })}
    />
  );
}
