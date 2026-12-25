'use client';
/* The painted scenes behind the right triangles of tri-3-1-c and tri-3-2-c. Where everything stands: ./scenes.js (pure, tested); colours:
   src/styles/qt-tri-scenes.css (prefix ths-). A scene never shows a number, a word or a right angle: those belong to the figure. */
import React, { useId } from 'react';
import '@/styles/qt-tri-scenes.css';
import { picSrc, placeOf } from './scenes';

const f1 = (n) => Math.round(n * 10) / 10;
const P = (pts) => pts.map((p) => p.map(f1).join(',')).join(' ');
const D = (pts) => `M${pts.map((p) => p.map(f1).join(' ')).join('L')}`;
/** a picture in a box; flip = looks the other way */
function Pic({ pic, box: [x, y, w, h], flip, cls }) {
  return <image className={cls} href={picSrc(pic)} x={f1(x)} y={f1(y)} width={f1(w)} height={f1(h)} preserveAspectRatio="none" transform={flip ? `translate(${f1(2 * x + w)} 0) scale(-1 1)` : undefined} />;
}
const Shade = ({ x, y, rx, ry = 3 }) => <ellipse className="ths-shade" cx={f1(x)} cy={f1(y)} rx={f1(rx)} ry={ry} />;
const Under = ({ box: [x, y, w, h], k = 0.44 }) => <Shade x={x + w / 2} y={y + h - 1.5} rx={w * k} ry={3.2} />;
const Cloud = ({ x, y, k = 1 }) => <path className="ths-cloud" transform={`translate(${f1(x)} ${f1(y)}) scale(${k})`} d="M-21 7a7.5 7.5 0 0 1 2.5 -14.500a11 11 0 0 1 20.5 -2.500a8.5 8.5 0 0 1 14 5.500a6 6 0 0 1 1 11.500z" />;

/** outdoors, seen from the side: sky, soft hills, grass; y = the ground */
function Outdoors({ L, y, id, clouds = [] }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" className="ths-sky-a" /><stop offset="1" className="ths-sky-b" /></linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" className="ths-grass-a" /><stop offset="1" className="ths-grass-b" /></linearGradient>
      </defs>
      <rect width={L.W} height={L.H} fill={`url(#${id}s)`} />
      {clouds.map(([x, cy, k]) => <Cloud key={`${x}${cy}`} x={x} y={cy} k={k} />)}
      <path className="ths-hill" d={`M0 ${f1(y - 16)}Q${L.W * 0.2} ${f1(y - 36)} ${L.W * 0.47} ${f1(y - 14)}T${L.W} ${f1(y - 20)}V${f1(y)}H0Z`} />
      <rect y={f1(y)} width={L.W} height={f1(Math.max(0, L.H - y))} fill={`url(#${id}g)`} />
      <line className="ths-turf-edge" x1="0" y1={f1(y)} x2={L.W} y2={f1(y)} />
    </>
  );
}
/** the triangle lights up a little, so it is the first thing the eye finds */
const Lit = ({ pts, cls = '' }) => <polygon className={`ths-lit ${cls}`} points={P(pts)} />;
/** clouds stand in the empty half, beside the slanted side */
const sky = (g, W) => {
  const room = g.dx > 0 ? W - g.Q[0] : g.Q[0], y = Math.max(20, g.P[1]);
  return room > 80 ? [[g.Q[0] + g.dx * room * 0.55, y + 18, 1], [g.Q[0] + g.dx * (room * 0.55 - 52), y - 2, 0.6]] : [[g.Q[0] - g.dx * g.w * 0.13, y + g.up * 0.12, 0.95], [g.Q[0] - g.dx * g.w * 0.46, y - 4, 0.6]];
};

const DRAW = {
  cable({ L, g, id }) {
    const o = g.out, x = Math.min(g.R[0], g.R[0] + o * g.pole), [fx, fy, fw, fh] = g.flag, sx = o > 0 ? fx : fx + fw, wave = (k) => sx + o * fw * k;
    return (
      <>
        <Outdoors L={L} y={g.R[1]} id={id} clouds={sky(g, L.W)} />
        <defs>
          <linearGradient id={`${id}m`}><stop offset="0" className="ths-steel-a" /><stop offset=".45" className="ths-steel-b" /><stop offset="1" className="ths-steel-c" /></linearGradient>
          <linearGradient id={`${id}f`} x1={o > 0 ? 0 : 1} x2={o > 0 ? 1 : 0}><stop offset="0" className="ths-flag-a" /><stop offset=".35" className="ths-flag-b" /><stop offset=".68" className="ths-flag-a" /><stop offset="1" className="ths-flag-b" /></linearGradient>
        </defs>
        <Lit pts={[g.R, g.P, g.Q]} />
        <path d={`M${f1(sx)} ${f1(fy)}C${f1(wave(0.3))} ${f1(fy - 5)} ${f1(wave(0.55))} ${f1(fy + 6)} ${f1(wave(1))} ${f1(fy + 1)}V${f1(fy + fh - 1)}C${f1(wave(0.55))} ${f1(fy + fh + 4)} ${f1(wave(0.3))} ${f1(fy + fh - 7)} ${f1(sx)} ${f1(fy + fh - 2)}Z`} fill={`url(#${id}f)`} />
        <Shade x={g.R[0] + o * 4} y={g.R[1] + 2.5} rx={13} />
        <rect x={f1(x)} y={f1(g.P[1] - 5)} width={g.pole} height={f1(g.up + 5)} fill={`url(#${id}m)`} />
        <rect className="ths-foot" x={f1(x - 4)} y={f1(g.R[1] - 5)} width={g.pole + 8} height="7" rx="2" />
        <circle className="ths-gold" cx={f1(x + g.pole / 2)} cy={f1(g.P[1] - 8)} r="4.6" />
        <g transform={`translate(${f1(g.Q[0])} ${f1(g.Q[1])}) scale(${g.dx} 1)`}><path className="ths-peg" d="M2.5 -8.500l6 1.800l-4.3 16.500l-3.6 3.200l-1.3 -4.600z" /><path className="ths-peg-top" d="M2.5 -8.500l6 1.800l-.8 3l-6 -1.800z" /></g>
      </>
    );
  },
  ladder({ L, g, id }) {
    const o = g.out, y = g.R[1], bricks = [], bh = 11, bw = 25, wallW = o > 0 ? L.W - g.R[0] : g.R[0];
    for (let r = 0; r * bh < y; r++) for (let c = -1; c * bw < wallW; c++) { const a = Math.max(0, c * bw + (r % 2 ? bw / 2 : 0)), b = Math.min(wallW, (c + 1) * bw + (r % 2 ? bw / 2 : 0) - 1.6); if (b - a > 2) bricks.push([o > 0 ? g.R[0] + a : g.R[0] - b, y - (r + 1) * bh + 0.8, b - a, bh - 1.6, (r * 7 + c * 5) % 3]); }
    const rail = (a, b) => <><line className="ths-rail" x1={f1(a[0])} y1={f1(a[1])} x2={f1(b[0])} y2={f1(b[1])} /><line className="ths-rail-hi" x1={f1(a[0])} y1={f1(a[1])} x2={f1(b[0])} y2={f1(b[1])} /></>;
    return (
      <>
        <defs><linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" className="ths-room-a" /><stop offset="1" className="ths-room-b" /></linearGradient></defs>
        <rect width={L.W} height={L.H} fill={`url(#${id}r)`} />
        <rect className="ths-mortar" x={f1(o > 0 ? g.R[0] : 0)} width={f1(wallW)} height={f1(y)} />
        {bricks.map(([x, by, w, h, k], i) => <rect key={i} className={`ths-brick is-${k}`} x={f1(x)} y={f1(by)} width={f1(w)} height={f1(h)} rx="1.5" />)}
        <rect className="ths-floor" y={f1(y)} width={L.W} height={f1(L.H - y)} />
        {[13, 29].filter((k) => y + k < L.H).map((k) => <line key={k} className="ths-plank" x1="0" x2={L.W} y1={f1(y + k)} y2={f1(y + k)} />)}
        <line className="ths-floor-edge" x1="0" x2={L.W} y1={f1(y)} y2={f1(y)} />
        <Lit pts={[g.R, g.P, g.Q]} cls="is-room" />
        <Shade x={(g.Q[0] + g.foot[0]) / 2} y={y + 2.5} rx={13} />
        {g.rungs.map(([a, b], i) => <line key={i} className="ths-rung" x1={f1(a[0])} y1={f1(a[1])} x2={f1(b[0])} y2={f1(b[1])} />)}
        {rail(g.foot, g.top)}{rail(g.Q, g.P)}
        <Under box={g.box} /><Pic pic="toolbox" box={g.box} />
      </>
    );
  },
  ramp({ L, g, id }) {
    const o = g.out, y = g.R[1], x = o > 0 ? g.R[0] : 0, w = o > 0 ? L.W - g.R[0] : g.R[0], { kid } = g, u = [(g.P[0] - g.Q[0]) / g.len, (g.P[1] - g.Q[1]) / g.len];
    return (
      <>
        <Outdoors L={L} y={y} id={id} clouds={[[g.Q[0] - g.dx * 26, Math.max(20, g.P[1] + 6), 0.82]]} />
        <defs>
          <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" className="ths-wood-a" /><stop offset="1" className="ths-wood-b" /></linearGradient>
          <clipPath id={`${id}c`}><polygon points={P([g.R, g.P, g.Q])} /></clipPath>
        </defs>
        <rect className="ths-stage" x={f1(x)} y={f1(g.P[1])} width={f1(w)} height={f1(g.up)} />
        {[0.34, 0.67].map((k) => <line key={k} className="ths-stage-line" x1={f1(x)} x2={f1(x + w)} y1={f1(g.P[1] + g.up * k)} y2={f1(g.P[1] + g.up * k)} />)}
        <rect className="ths-deck" x={f1(x)} y={f1(g.P[1] - 1)} width={f1(w)} height="6" />
        <polygon points={P([g.R, g.P, g.Q])} fill={`url(#${id}w)`} />
        <line className="ths-ramp-top" clipPath={`url(#${id}c)`} x1={f1(g.Q[0])} y1={f1(g.Q[1])} x2={f1(g.P[0])} y2={f1(g.P[1])} />
        <image
          href={picSrc('skate')} x={f1(-kid.w / 2)} y={f1(-kid.h)} width={f1(kid.w)} height={f1(kid.h)} preserveAspectRatio="none"
          transform={`translate(${f1(kid.c[0])} ${f1(kid.c[1])}) rotate(${f1((Math.atan2(u[1] * o, u[0] * o) * 180) / Math.PI)})${kid.flip ? ' scale(-1 1)' : ''}`}
        />
      </>
    );
  },
  zip({ L, g, id }) {
    const o = g.out, y = g.R[1], a = g.R[0], b = a + o * g.tw, t = g.P[1], bays = Math.max(2, Math.round(g.up / 34)), mid = (k) => t + 4 + ((g.up - 4) * k) / bays, x = Math.min(a, b);
    return (
      <>
        <Outdoors L={L} y={y} id={id} clouds={sky(g, L.W)} />
        <Lit pts={[g.R, g.P, g.Q]} />
        <Shade x={(a + b) / 2} y={y + 2.5} rx={g.tw * 0.7} />
        {Array.from({ length: bays }, (_, i) => <path key={i} className="ths-brace" d={`M${f1(a + o * 3)} ${f1(mid(i))}L${f1(b - o * 3)} ${f1(mid(i + 1))}M${f1(b - o * 3)} ${f1(mid(i))}L${f1(a + o * 3)} ${f1(mid(i + 1))}`} />)}
        {[a + o * 2.5, b - o * 2.5].map((px) => <line key={px} className="ths-post" x1={f1(px)} x2={f1(px)} y1={f1(t)} y2={f1(y)} />)}
        {[a + o * 2, (a + b) / 2, b - o * 2].map((px) => <line key={px} className="ths-bar" x1={f1(px)} x2={f1(px)} y1={f1(t - 17)} y2={f1(t)} />)}
        <line className="ths-bar" x1={f1(a + o * 1)} x2={f1(b - o * 1)} y1={f1(t - 17)} y2={f1(t - 17)} /><line className="ths-bar is-thin" x1={f1(a + o * 1)} x2={f1(b - o * 1)} y1={f1(t - 9)} y2={f1(t - 9)} />
        <rect className="ths-deck" x={f1(x - (o > 0 ? 0 : 3))} y={f1(t - 1)} width={g.tw + 3} height="6" rx="1.5" />
        <rect className="ths-mat" x={f1(g.dx > 0 ? g.Q[0] : g.Q[0] - 27)} y={f1(y - 6)} width="27" height="7" rx="2.5" />
        <Pic pic="zip" box={g.kid.box} flip={g.kid.flip} />
      </>
    );
  },
  yard({ L, g, id }) {
    const [x, y, w, h] = g.court, cx = x + w / 2, cy = y + h / 2, r = Math.min(h * 0.2, 9), quad = [g.R, g.P, g.S, g.Q];
    return (
      <>
        <defs><clipPath id={`${id}c`}><polygon points={P(quad)} /></clipPath></defs>
        <rect className="ths-lawn" width={L.W} height={L.H} />
        <polygon className="ths-pave" points={P(quad)} />
        <polygon className="ths-pave-lit" points={P([g.R, g.P, g.Q])} />
        <g>
          <rect className="ths-court" x={f1(x)} y={f1(y)} width={f1(w)} height={f1(h)} rx="2" />
          <path className="ths-court-line" d={`M${f1(x + 3)} ${f1(y + 3)}h${f1(w - 6)}v${f1(h - 6)}h${f1(6 - w)}zM${f1(cx)} ${f1(y + 3)}v${f1(h - 6)}M${f1(cx - r)} ${f1(cy)}a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0M${f1(x + 3)} ${f1(cy - r)}a${f1(r)} ${f1(r)} 0 0 1 0 ${f1(2 * r)}M${f1(x + w - 3)} ${f1(cy - r)}a${f1(r)} ${f1(r)} 0 0 0 0 ${f1(2 * r)}`} />
        </g>
        <g clipPath={`url(#${id}c)`}><path className="ths-way-edge" d={D([g.P, g.Q])} /><path className="ths-way" d={D([g.P, g.Q])} /></g>
        {g.tops.map((b, i) => <g key={i}><Shade x={b[0] + b[2] / 2 + 2} y={b[1] + b[3] / 2 + 3} rx={b[2] / 2} ry={b[3] / 2} /><Pic pic="tree-top" box={b} /></g>)}
      </>
    );
  },
  park({ L, g }) {
    const ring = `${D(g.pts)}Z`;
    return (
      <>
        <rect className="ths-lawn" width={L.W} height={L.H} />
        <polygon className="ths-lawn-lit" points={P(g.pts)} />
        <path className="ths-way-edge" d={ring} /><path className="ths-way" d={ring} />
        {g.grown.map((p) => <Pic key={p.box.join()} {...p} />)}
        {g.tops.map((b, i) => <g key={i}><Shade x={b[0] + b[2] / 2 + 2} y={b[1] + b[3] / 2 + 4} rx={b[2] / 2} ry={b[3] / 2} /><Pic pic="tree-top" box={b} /></g>)}
      </>
    );
  },
  bags: (a) => <Plot {...a} ground="ths-lawn" bed="ths-soil" />,
  soil: (a) => <Plot {...a} ground="ths-lawn" bed="ths-soil" />,
  rolls: (a) => <Plot {...a} ground="ths-stone" bed="ths-turf" />,
  paint({ L, g, id }) {
    const y = g.R[1], bricks = [], bh = 11, bw = 25, top = Math.min(...g.pts.map((p) => p[1]));
    for (let r = 0; y - r * bh > top; r++) for (let c = -1; c * bw < L.W; c++) bricks.push([c * bw + (r % 2 ? bw / 2 : 0), y - (r + 1) * bh + 0.7]);
    return (
      <>
        <defs>
          <clipPath id={`${id}c`}><polygon points={P(g.pts)} /></clipPath>
          <linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" className="ths-room-a" /><stop offset="1" className="ths-room-b" /></linearGradient>
        </defs>
        <rect width={L.W} height={L.H} fill={`url(#${id}r)`} />
        <rect className="ths-floor" y={f1(y)} width={L.W} height={f1(L.H - y)} /><line className="ths-floor-edge" x1="0" x2={L.W} y1={f1(y)} y2={f1(y)} />
        <g clipPath={`url(#${id}c)`}><rect className="ths-paint" width={L.W} height={L.H} />{bricks.map(([x, by], i) => <rect key={i} className="ths-paint-brick" x={f1(x)} y={f1(by)} width={bw - 1.6} height={bh - 1.6} rx="1.5" />)}</g>
        <Under box={g.can.box} /><Pic {...g.can} />
      </>
    );
  },
};
/** a plot seen from above: the bed is the triangle, its plants stand in it, the thing we buy beside it */
function Plot({ L, g, ground, bed }) {
  const specks = [];
  for (let i = 0; i < 150; i++) { const x = (i * 61.8) % L.W, y = (i * 37.7 + ((i * i) % 13)) % L.H; specks.push([x, y]); }
  const id = `${bed}${Math.round(g.pts[0][0])}${Math.round(g.pts[0][1])}`;
  return (
    <>
      <defs><clipPath id={id}><polygon points={P(g.pts)} /></clipPath></defs>
      <rect className={ground} width={L.W} height={L.H} />
      <polygon className={bed} points={P(g.pts)} />
      <path clipPath={`url(#${id})`} className={`${bed}-bits`} d={specks.map(([x, y]) => (bed === 'ths-turf' ? `M${f1(x - 2.4)} ${f1(y - 3.4)}l1.6 4l.8 -5.600l.8 5.600l1.6 -4` : `M${f1(x)} ${f1(y)}h.01`)).join('')} />
      {g.grown.map((p) => <g key={p.box.join()}><Under box={p.box} k={0.3} /><Pic {...p} /></g>)}
      {g.thing && <><Under box={g.thing.box} /><Pic {...g.thing} /></>}
    </>
  );
}
function Scene({ kind, names, L }) {
  const id = `ths${useId().replace(/[^a-zA-Z0-9]/g, '')}`, Draw = DRAW[kind];
  return <Draw L={L} g={placeOf(kind, L, names)} id={id} />;
}
/** → GeoFig `scene` */
export const sceneOf = (kind, names) => (L) => <Scene kind={kind} names={names} L={L} />;
