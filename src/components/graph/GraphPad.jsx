'use client';
/* The plane of the shared graph step (./GraphStep.jsx) and, without `hands`, a still picture (GraphPicture). Drawn from the topic's
   own colours (LOOK: lf = linear-function's Grid, mini = the small graphs of parabola-practice, ix = those of intersection,
   dots = a grid of dots without axes and numbers, with the tones sq / sq-ok / cut / box of qt-graph.css), 288 wide = 1:1 on a 320 phone,
   always left to right. Where the numbers and letters stand: ./graph-core.js texts().
     items   given things, they never move: { kind: 'point', at, name?, tone? } · the shapes of graph-core pieces() + { tone, dash, arrow, step }
             tone: 'given' (dark) · 'own' (what the student's points give: neutral grey) · 'ok' (green) · 'bad' (a line judged wrong: red, one ✕
             on it) · 'start' (a ring) · 'was' (a place left empty) · color: the topic's own colour of a given line or curve
             arrow + step = k: the shape draws itself as the k-th move of a path (at once with reduced motion)
     rail    the points stand on the x axis only, the y axis has no numbers · roles: the first point is the turning point of a parabola (a diamond, no
             numbers in the points) · hollow: the student's points are drawn as rings
     value   the student's points (order = with their numbers), bad = { p, i }: the ✕ (it goes when that point moves), state: 'open' | 'ok' | 'shown'
     hands   { onTap(p), onDrag(i, p), onCheck }: the crossing nearest to the finger. A finger that moved less than 8px on a point is a tap
             on the nearest crossing; only the 44px circles of the points stop the page from scrolling.
   Keyboard: the plane is one Tab stop with a cross: arrows, Enter / Space puts or deletes; a screen reader hears where the cross is.
   A sighted student never sees coordinates while placing: only the two dashed guides of the last point. */
import React, { useRef, useState } from 'react';
import '@/styles/qt-graph.css';
import { useDrag, svgPoint } from '../geo/Handle';
import { W, DOT, frame, texts, guides, pieces, same, placed, markOn } from './graph-core';

const LOOK = {
  lf: { bg: '#f0fdfa', grid: '#d5dde7', axis: '#134e4a', num: '#475569', dot: '#0d9488', given: '#134e4a' },
  mini: { bg: '#fcfcff', grid: '#dfe3ee', axis: '#1e293b', num: '#475569', dot: '#ea580c', given: '#1e293b' },
  ix: { bg: '#f8fbfd', grid: '#dbe3ec', axis: '#134e4a', num: '#475569', dot: '#0d9488', given: '#134e4a' },
  dots: { dots: true, bg: '#fdfcff', grid: '#ece9f8', axis: '#4c1d95', num: '#475569', dot: '#7c3aed', given: '#1e1b4b' },   // a grid of dots: no axes, no numbers
};
const r1 = (n) => Math.round(n * 10) / 10;
const say = (v) => String(v).replace('-', '−');
export const DIAMOND = (r) => `M0 ${-r}L${r} 0L0 ${r}L${-r} 0Z`;
const now = () => performance.now();
const TWICE = 350, SLIP = 8;                                    // a double tap; a finger that hardly moved

function Shape({ s, f }) {
  const runs = pieces(s, f.win).map((r) => r.map(([x, y]) => [f.X(x), f.Y(y)]));
  const cls = `qgp-shape is-${s.tone || 'given'}${s.dash ? ' is-dash' : ''}${s.step !== undefined ? ' is-move' : ''}`;
  return runs.map((r, i) => {
    let pts = r, head = null;
    if (s.arrow) {                                              // the head stops at the rim of the point it reaches
      const [a, b] = r.slice(-2), n = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / n, (b[1] - a[1]) / n], back = (k, o = 0) => [b[0] - u[0] * k - u[1] * o, b[1] - u[1] * k + u[0] * o];
      const tip = s.arrow === 'dot' ? DOT + 2.5 : 1;
      pts = [...r.slice(0, -1), back(tip + 7)]; head = [back(tip), back(tip + 9, 5), back(tip + 9, -5)];
    }
    return (
      <g key={i} className={cls} style={s.step !== undefined ? { '--qgp-k': s.step } : s.color ? { '--qgp-given': s.color } : undefined}>
        <path d={pts.map((p, k) => `${k ? 'L' : 'M'}${r1(p[0])} ${r1(p[1])}`).join('')} pathLength={s.step !== undefined ? 1 : undefined} />
        {head && <polygon points={head.map((p) => p.map(r1).join(',')).join(' ')} />}
      </g>
    );
  });
}

export default function GraphPad({ win = [[-5, 5], [-5, 5]], look = 'lf', items = [], value = [], order, bad, state = 'open', hands, label, still, rail, roles, hollow }) {
  const f0 = frame(win), f = rail ? { ...f0, snap: (q) => [f0.snap(q)[0], 0], clamp: (q) => [f0.clamp(q)[0], 0] } : f0, L = LOOK[look], open = !!hands && state === 'open';
  if (L.dots) still = 'off';
  const [[x0, x1], [y0, y1]] = win;
  const g = useRef(null), svg = useRef(null), grab = useRef(null), putAt = useRef(-1e9), cutAt = useRef(-1e9);
  const [last, setLast] = useState(null);                       // the point touched last (its guides show)
  const [held, setHeld] = useState(null);
  const [hover, setHover] = useState(null);
  const [cross, setCross] = useState(() => f.clamp([1, 1]));
  const [keys, setKeys] = useState(false);
  const shapes = items.filter((s) => s.kind !== 'point'), dots = items.filter((s) => s.kind === 'point');
  const mine = placed(value);
  const drawn = [...dots.map((d) => d.at), ...mine];
  const marks = shapes.filter((s) => s.tone === 'bad').map((s) => markOn(f, s, drawn, still, rail)).filter(Boolean);
  const T = texts(f, { shapes, dots: drawn, named: dots.filter((d) => d.name), marks, still, rail });

  const wrong = (p, i) => !!bad && same(p, bad.p) && (!order || i === bad.i);

  const press = (p) => {
    const on = value.findIndex((q) => same(p, q));
    if (on >= 0 && now() - putAt.current < TWICE) return;       // the second tap of a double tap never deletes
    if (on < 0 && now() - cutAt.current < TWICE) return;        // … nor puts the deleted point back
    const did = hands.onTap(p);
    if (did === 'put' || did === 'move') { putAt.current = now(); setLast(p); }
    if (did === 'drop') { cutAt.current = now(); setLast(null); }
  };
  const dragging = useDrag(g, {
    enabled: open,
    onStart: (q) => {
      if (!q) return;
      let i = -1, best = 1e9;
      value.forEach((p, k) => { const d = p ? Math.hypot(f.X(p[0]) - q[0], f.Y(p[1]) - q[1]) : 1e9; if (d < best) { best = d; i = k; } });
      if (i >= 0) grab.current = { i, q, off: [q[0] - f.X(value[i][0]), q[1] - f.Y(value[i][1])], moved: false };
    },
    onMove: (q) => {
      const s = grab.current; if (!s) return;
      if (!s.moved && Math.hypot(q[0] - s.q[0], q[1] - s.q[1]) < SLIP) return;
      s.moved = true; setHeld(s.i);
      const p = f.snap([q[0] - s.off[0], q[1] - s.off[1]]);
      if (!same(p, value[s.i]) && hands.onDrag(s.i, p)) setLast(p); else if (!held) setLast(value[s.i]);
    },
    onEnd: (q, e) => {
      const s = grab.current; grab.current = null; setHeld(null);
      if (s && !s.moved && q && e.type === 'pointerup') press(f.snap(q));
    },
  });
  const onKey = (e) => {
    const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (d) { e.preventDefault(); setKeys(true); setCross((c) => f.clamp([c[0] + d[0], c[1] + d[1]])); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setKeys(true); if (!e.repeat) { putAt.current = cutAt.current = -1e9; press(cross); } }
  };
  const where = (e) => { const q = svgPoint(svg.current, e.clientX, e.clientY); return q ? f.snap(q) : null; };
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const guide = open && last && !L.dots && mine.some((p) => same(p, last)) ? guides(f, last, T.nums) : [];
  const crossOn = mine.some((p) => same(p, cross)) ? ', מסומנת' : dots.some((d) => same(d.at, cross)) ? ', נתונה' : '';
  const ring = open && hover && dragging === false && !mine.some((p) => same(p, hover)) && !dots.some((d) => same(d.at, hover)) ? hover : null;
  return (
    <>
      <svg
        ref={svg} className={`qgp-svg is-${state}${open ? ' is-open' : ''}${still ? ` is-still is-${look}` : ''}${hollow ? ' is-hollow' : ''}`} viewBox={`0 0 ${W} ${r1(f.H)}`} direction="ltr" role={hands ? 'group' : 'img'} aria-label={label || 'מערכת צירים'}
        style={{ '--qgp-bg': L.bg, '--qgp-grid': L.grid, '--qgp-axis': L.axis, '--qgp-num': L.num, '--qgp-dot': L.dot, '--qgp-given': L.given }}
      >
        <rect
          className="qgp-catch" width={W} height={f.H} rx="16" tabIndex={open ? 0 : undefined} role={open ? 'application' : undefined}
          aria-label={open ? 'רשת הנקודות: החצים מזיזים, אנטר מסמן או מוחק' : undefined}
          onClick={open ? (e) => { const p = where(e); if (p) press(p); } : undefined} onKeyDown={open ? onKey : undefined}
          onFocus={(e) => { let v = false; try { v = e.currentTarget.matches(':focus-visible'); } catch { /* old engines */ } setKeys(v); }} onBlur={() => setKeys(false)}
          onPointerMove={open ? (e) => { if (e.pointerType !== 'mouse') return; const p = where(e); setHover((h) => (same(p, h) ? h : p)); } : undefined} onPointerLeave={() => setHover(null)}
        />
        <g className="qgp-draw">
          <g className="qgp-grid">
            {range(x0, x1).map((v) => <line key={`x${v}`} x1={r1(f.X(v))} x2={r1(f.X(v))} y1={f.Y(y1)} y2={f.Y(y0)} />)}
            {range(y0, y1).map((v) => <line key={`y${v}`} y1={r1(f.Y(v))} y2={r1(f.Y(v))} x1={f.X(x0)} x2={f.X(x1)} />)}
          </g>
          {L.dots && <g className="qgp-pegs">{range(x0, x1).flatMap((x) => range(y0, y1).map((y) => <circle key={`${x},${y}`} cx={r1(f.X(x))} cy={r1(f.Y(y))} r="2.6" />))}</g>}
          {!L.dots && <g className="qgp-axis">
            <path d={`M${r1(f.X(x0))} ${r1(f.Y(0))}H${r1(f.X(x1) + 5)}M${r1(f.X(0))} ${r1(f.Y(y0))}V${r1(f.Y(y1) - 5)}`} />
            <polygon points={`${f.X(x1) + 12},${f.Y(0)} ${f.X(x1) + 3},${f.Y(0) - 4.5} ${f.X(x1) + 3},${f.Y(0) + 4.5}`} /><polygon points={`${f.X(0)},${f.Y(y1) - 12} ${f.X(0) - 4.5},${f.Y(y1) - 3} ${f.X(0) + 4.5},${f.Y(y1) - 3}`} />
            <text className="qgp-name" x={f.X(x1) + 5} y={f.Y(0) - 8}>x</text><text className="qgp-name" x={f.X(0) + (still === 'right' ? -12 : 12)} y={f.Y(y1) - 2}>y</text>
          </g>}
          {guide.map(([a, b], i) => <line key={i} className="qgp-guide" x1={r1(a[0])} y1={r1(a[1])} x2={r1(b[0])} y2={r1(b[1])} />)}
          {shapes.map((s, i) => <Shape key={s.key || i} s={s} f={f} />)}
          {still && open && value.map((p, i) => p && <g key={`u${i}`} className={`qgp-under${wrong(p, i) ? ' is-wrong' : ''}${held === i ? ' is-held' : ''}`}><circle className="qgp-halo" cx={r1(f.X(p[0]))} cy={r1(f.Y(p[1]))} r="10" /></g>)}
          {T.nums.map((n) => <text key={n.axis + n.v} className="qgp-num" x={r1(n.x)} y={r1(n.y)}>{say(n.v)}</text>)}
          {ring && <circle className="qgp-hover" cx={f.X(ring[0])} cy={f.Y(ring[1])} r="7" />}
          {dots.map((d) => <circle key={d.at.join()} className={`qgp-dot is-${d.tone || 'given'}`} cx={f.X(d.at[0])} cy={f.Y(d.at[1])} r={DOT} />)}
          {marks.map((q) => <g key={q.join()} className="qgp-mark" transform={`translate(${r1(q[0])} ${r1(q[1])})`}><circle r="7.5" /><path className="qgp-x" d="M-3 -3l6 6M3 -3l-6 6" /></g>)}
          {T.letters.map((l) => <text key={l.name} className="qgp-letter" x={r1(l.x)} y={r1(l.y)}>{l.name}</text>)}
          {value.map((p, i) => p && (
            <g key={i} className={`qgp-mine${wrong(p, i) ? ' is-wrong' : ''}${held === i ? ' is-held' : ''}`} transform={`translate(${r1(f.X(p[0]))} ${r1(f.Y(p[1]))})`}>
              {open && !still && <circle className="qgp-halo" r="10" />}
              {roles && !i ? <path className="qgp-pt" d={DIAMOND(DOT + 1.5)} /> : <circle className="qgp-pt" r={!still && (order || wrong(p, i)) ? 8 : DOT} />}
              {wrong(p, i) ? <path className="qgp-x" d="M-3 -3l6 6M3 -3l-6 6" /> : order && !roles && <text className="qgp-k" stroke="none" y="3.7">{i + 1}</text>}
            </g>
          ))}
          {open && keys && <path className="qgp-cross" d="M-13 0h7M6 0h7M0 -13v7M0 6v7" transform={`translate(${r1(f.X(cross[0]))} ${r1(f.Y(cross[1]))})`} />}
        </g>
        <g ref={g} className="qgp-hits">
          {open && value.map((p, i) => p && <circle key={i} className="qgp-hit" cx={f.X(p[0])} cy={f.Y(p[1])} r="22" />)}
        </g>
      </svg>
      {open && <p className="qgp-sr" aria-live="polite">{keys ? `(${cross[0]}, ${cross[1]})${crossOn}` : ''}</p>}
    </>
  );
}

/** a still picture in the same frame; children = the line under it */
export function GraphPicture({ children, ...p }) {
  return <figure className="qgp-box is-still"><GraphPad {...p} />{children && <figcaption className="qgp-line">{children}</figcaption>}</figure>;
}
