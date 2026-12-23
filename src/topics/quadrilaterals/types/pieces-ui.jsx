'use client';
/* Screen parts of the quadrilaterals "pieces" types (qtypes batch P1). Rules: ./pieces-kit.js. Styles: src/styles/qt-qd-pieces.css (qdp-).
   Why not the kit's Pieces.jsx: it always shows its "סיבוב" button, turns in one jump and paints a finished piece grey; here a piece keeps
   its colour, and every change of its place that is not under the finger is one calm glide (CSS; none with "reduce motion").
     MovePiece  one piece inside a GeoFig (its child function gives L): drag it (only the piece stops the page's scroll), or arrows on the
                keyboard. onPose(pose, 'drag' | 'drop'). right = the corner with a right angle (its mark moves with the piece); arcs = [n at
                corner 0, 1, 2]: 1-3 arcs in its corners. tone: ok | bad (✓ / ✕ in its middle) | calm (lighter: it waits). A piece never carries a number, so none can cross a line.
     TopTexts   the numbers of the figure once more ABOVE the pieces, so a piece passes under them
     Bar        what to do now, under the drawing: one line and one or two buttons (main = the blue one). Its place is as high for every
                phase, and a button that has just come ignores taps for 400ms (the one before it stood there). Nothing here is counted. */
import React, { useEffect, useRef } from 'react';
import '@/styles/qt-qd-pieces.css';
import { useDrag } from '@/components/geo/Handle';
import { arcPath } from '@/components/geo/geo-core';
import { centroid } from '@/components/geo/interact-core';
import { Glued } from './qd-ui';
import { now, AGAIN_MS } from '../../statistics/more-ui';
import { boundPose } from './pieces-kit';

const r1 = (n) => Math.round(n * 10) / 10;
const unit = (a, b) => { const d = [b[0] - a[0], b[1] - a[1]], n = Math.hypot(...d); return [d[0] / n, d[1] / n]; };
const BADGE = { ok: 'M-3.6 0.2l2.4 2.4 4.8-5', bad: 'M-3 -3l6 6M3 -3l-6 6' };
/** the marks of a piece, in px from its middle */
function Marks({ q, right, arcs }) {
  const at = (i) => [q[i], unit(q[i], q[(i + 1) % q.length]), unit(q[i], q[(i + q.length - 1) % q.length])];
  const out = [];
  if (right != null) { const [v, a, b] = at(right), k = 9; out.push(`M${r1(v[0] + a[0] * k)} ${r1(v[1] + a[1] * k)}l${r1(b[0] * k)} ${r1(b[1] * k)}l${r1(-a[0] * k)} ${r1(-a[1] * k)}`); }
  (arcs || []).forEach((n, i) => { const [v, a, b] = at(i); for (let j = 0; j < n; j++) out.push(arcPath(v, a, b, 18 + 4 * j)); });
  return out.map((d, i) => <path key={i} className="gk-mark gk-arc" d={d} />);
}
export function MovePiece({ L, pts, pose, onPose, locked, label, right, arcs, tone = '', step = 1 }) {
  const g = useRef(null), live = useRef({}), from = useRef(null);
  live.current = { L, pts, pose, onPose };
  const held = useDrag(g, {
    enabled: !locked,
    onStart: (q) => { from.current = q && { q, d: live.current.pose.d, moved: false }; },
    onMove: (q) => {
      const f = from.current, { L: l, pts: p, pose: at, onPose: go } = live.current; if (!f) return;
      if (!f.moved && Math.hypot(q[0] - f.q[0], q[1] - f.q[1]) < 3) return;       // a tap is not a move
      f.moved = true;
      go(boundPose(l, p, { ...at, d: [f.d[0] + (q[0] - f.q[0]) / l.fit.s, f.d[1] - (q[1] - f.q[1]) / l.fit.s] }), 'drag');
    },
    onEnd: () => { const f = from.current; from.current = null; if (f && f.moved) live.current.onPose(live.current.pose, 'drop'); },
  });
  const keys = (e) => {
    const a = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!a || locked) return;
    e.preventDefault();
    onPose(boundPose(L, pts, { ...pose, d: [pose.d[0] + a[0] * step, pose.d[1] + a[1] * step] }), 'drop');
  };
  const c = centroid(pts), s = L.fit.s, q = pts.map((p) => [(p[0] - c[0]) * s, (c[1] - p[1]) * s]);
  const x = L.fit.ox + (c[0] + pose.d[0] - L.fit.x0) * s, y = L.fit.oy + (L.fit.y1 - c[1] - pose.d[1]) * s, line = q.map((p) => p.map(r1).join(',')).join(' ');
  return (
    <g
      ref={g} className={`qdp-pc${held ? ' is-held' : ''}${locked ? ' is-locked' : ''}${tone ? ` is-${tone}` : ''}`} style={{ transform: `translate(${r1(x)}px, ${r1(y)}px) rotate(${-(pose.turn || 0)}deg)` }}
      role={locked ? 'img' : 'button'} tabIndex={locked ? undefined : 0} aria-label={label} onKeyDown={keys}
    >
      {!locked && <polygon className="qdp-hit" points={line} />}
      <polygon className="qdp-shape" points={line} />
      <Marks q={q} right={right} arcs={arcs} />
      {BADGE[tone] && <g className={`gk-badge is-${tone}`} transform={`rotate(${pose.turn || 0})`} aria-hidden="true"><circle r="8.5" /><path d={BADGE[tone]} /></g>}
    </g>
  );
}
/** where a piece belongs (after a first miss): a dashed outline */
export const Spot = ({ L, pts }) => <polygon className="qdp-spot" points={pts.map((p) => [r1(L.fit.ox + (p[0] - L.fit.x0) * L.fit.s), r1(L.fit.oy + (L.fit.y1 - p[1]) * L.fit.s)].join(',')).join(' ')} />;

export const TopTexts = ({ L }) => L.texts.filter((t) => t.kind === 'value').map((t) => <text key={t.for} className="gk-t gk-t--value qdp-top" x={r1(t.x)} y={r1(t.y)} textAnchor="middle" dominantBaseline="central" aria-hidden="true">{t.text}</text>);

export function Bar({ text, buttons }) {
  const box = useRef(null), born = useRef(-1e9), key = buttons.map((b) => b.text).join('|');
  useEffect(() => { born.current = now(); }, [key]);
  useEffect(() => {
    const guard = (e) => { const t = e.target && e.target.closest && e.target.closest('.qdp-btn'); if (t && box.current && box.current.contains(t) && now() - born.current < AGAIN_MS) { e.stopPropagation(); e.preventDefault(); } };
    window.addEventListener('click', guard, true);
    return () => window.removeEventListener('click', guard, true);
  }, []);
  return (
    <div className="qdp-bar" ref={box}>
      <p className="qdp-say" aria-live="polite"><Glued text={text} /></p>
      <div className="qdp-go">{buttons.map((b) => <button key={b.text} type="button" className={`btn qdp-btn${b.main ? ' bp' : ''}`} onClick={b.go}><Glued text={b.text} /></button>)}</div>
    </div>
  );
}
