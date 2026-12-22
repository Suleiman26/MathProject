'use client';
/* TapLayer: tap a part of a figure (qtypes geometry plan v2 §3, K0b; prefix gk-tp-; the TF ideas).
   Parts: points 'p:A', sides / segments 's:AB', angles (their id), regions / polygons (their id), numbers in the figure
   't:<for>' (a value's `for`, e.g. 't:s:AB'). Every part answers 22px around itself (a 44px band); a region only when
   nothing else is near. A tap that could mean two or more parts opens the "איזה?" chooser UNDER the stage (one 44px
   button per part; the parts it could mean light up), never a guess. Keyboard: Tab walks the parts in the given order
   (focus = the part's halo), Enter / Space picks, Esc closes the chooser. Taps never block the page's scroll.
   Props: fig, h, pad, targets [{ id, name }] (name: what the chooser and a screen reader say: 'AB', '∢ABC', 'B'),
   picked (id | [ids]), onPick(id), states (the exercise's own ok / bad per part), locked, label, paper,
   ambig (px: below it a tap between two parts asks "איזה?"; the kit's AMBIG_PX when not given),
   look ({ focus: id } | { choose: [ids], at: [x, y] }: the dev sheet forces a state), children(L) (more SVG).
   Uses GeoFig's states for sides / angles / regions; draws its own ring for points and a chip for numbers. */
import React, { useMemo, useRef, useState } from 'react';
import '@/styles/qt-geo-kit.css';
import GeoFig from './GeoFig';
import { svgPoint } from './Handle';
import { tapMeaning } from './interact-core';
import { badgeSpot } from './geo-core';

const r1 = (n) => Math.round(n * 10) / 10;

function Shape({ L, id }) {
  if (id.startsWith('p:')) { const P = L.pts[id.slice(2)]; return P ? <circle cx={r1(P[0])} cy={r1(P[1])} r="22" /> : null; }
  if (id.startsWith('t:')) {
    const t = L.texts.find((x) => `t:${x.for}` === id);
    if (!t) return null;
    const w = Math.max(t.w + 10, 44), h = Math.max(t.h + 8, 44);
    return <rect x={r1(t.x - w / 2)} y={r1(t.y - h / 2)} width={r1(w)} height={r1(h)} rx="10" />;
  }
  const hit = L.hits.find((x) => x.id === id);
  if (!hit) return null;
  if (hit.shape === 'line') return <line x1={hit.x1} y1={hit.y1} x2={hit.x2} y2={hit.y2} strokeWidth="44" />;
  if (hit.shape === 'wedge') return <path d={hit.d} />;
  return <polygon points={hit.pts.map((q) => q.map(r1).join(',')).join(' ')} />;
}

function Badge({ at, s }) {
  return (
    <g className={`gk-badge is-${s}`} transform={`translate(${r1(at[0])} ${r1(at[1])})`} aria-hidden="true">
      <circle r="8.5" /><path d={s === 'ok' ? 'M-3.6 0.2l2.4 2.4 4.8-5' : 'M-3 -3l6 6M3 -3l-6 6'} />
    </g>
  );
}

/* points and numbers carry their own look (GeoFig draws sides / angles / regions) */
function Mark({ L, id, s }) {
  if (!s) return null;
  if (id.startsWith('p:')) {
    const P = L.pts[id.slice(2)];
    if (!P) return null;
    // a small dot on the point (its letter sits ≥ 10px away, so it is never covered); ok / bad also get ✓ / ✕
    const at = (s === 'ok' || s === 'bad') && badgeSpot(L, id.slice(2));
    return (
      <>
        <circle className={`gk-tp-pt is-${s}`} cx={r1(P[0])} cy={r1(P[1])} r={s === 'focus' ? 9 : 6.5} />
        {at && <Badge at={at} s={s} />}
      </>
    );
  }
  if (id.startsWith('t:')) {
    const t = L.texts.find((x) => `t:${x.for}` === id);
    if (!t) return null;
    const at = (s === 'ok' || s === 'bad') && [t.x + t.w / 2 + 12, t.y - t.h / 2 - 2];
    return (
      <>
        <rect className={`gk-tp-chip is-${s}`} x={r1(t.x - t.w / 2 - 5)} y={r1(t.y - t.h / 2 - 4)} width={r1(t.w + 10)} height={r1(t.h + 8)} rx="8" />
        <text className={`gk-t gk-t--${t.kind} gk-tp-num`} x={r1(t.x)} y={r1(t.y)} textAnchor="middle" dominantBaseline="central">{t.text}</text>
        {at && <Badge at={at} s={s} />}
      </>
    );
  }
  return null;
}

export default function TapLayer({
  fig, h = 240, pad, paper, targets, picked, onPick, states = {}, locked, label, look, ambig, children,
}) {
  const ids = useMemo(() => targets.map((t) => t.id), [targets]);
  const nameOf = (id) => (targets.find((t) => t.id === id) || {}).name || id;
  const [focus, setFocus] = useState(null);
  const [hover, setHover] = useState(null);
  const [ask, setAsk] = useState(null);                   // { ids, at }
  const box = useRef(null);
  const pickedSet = new Set(Array.isArray(picked) ? picked : picked ? [picked] : []);
  const shownAsk = (look && look.choose ? { ids: look.choose, at: look.at } : null) || ask;
  const focusId = (look && look.focus) || focus || hover;

  const all = { ...states };
  for (const id of pickedSet) if (!all[id]) all[id] = 'selected';
  if (focusId && !all[focusId]) all[focusId] = 'focus';
  if (shownAsk) for (const id of shownAsk.ids) if (!all[id]) all[id] = 'focus';
  if (locked) for (const id of ids) if (!all[id]) all[id] = 'dim';

  const pick = (id) => { setAsk(null); if (!locked && onPick) onPick(id); };
  const tap = (e, L) => {
    if (locked || look) return;
    const q = svgPoint(e.currentTarget, e.clientX, e.clientY);
    if (!q) return;
    const m = tapMeaning(L, q, ids, undefined, ambig);
    if (m.pick) pick(m.pick);
    else if (m.choose) setAsk({ ids: m.choose, at: q });
    else setAsk(null);
  };
  const hoverAt = (e, L) => {
    if (e.pointerType !== 'mouse' || locked || look) return;
    const q = svgPoint(e.currentTarget, e.clientX, e.clientY);
    const m = q && tapMeaning(L, q, ids, undefined, ambig);
    setHover(m && m.pick ? m.pick : null);
  };

  return (
    <div className={`gk-tp${locked ? ' is-locked' : ''}`} ref={box} onKeyDown={(e) => { if (e.key === 'Escape' && ask) setAsk(null); }}>
      <GeoFig fig={fig} h={h} pad={pad} paper={paper} states={all} label={label}>
        {(L) => (
          <>
            {ids.map((id) => <Mark key={`m${id}`} L={L} id={id} s={all[id]} />)}
            {typeof children === 'function' ? children(L) : children}
            <rect
              className="gk-tp-catch" x="0" y="0" width={L.W} height={L.H}
              onClick={(e) => tap(e, L)} onPointerMove={(e) => hoverAt(e, L)} onPointerLeave={() => setHover(null)}
            />
            <g className="gk-tp-keys">
              {targets.map((t) => (
                <g
                  key={t.id} className="gk-tp-key" role="button" tabIndex={locked || look ? -1 : 0} aria-label={t.name}
                  aria-pressed={pickedSet.has(t.id)} data-part={t.id}
                  onFocus={() => setFocus(t.id)} onBlur={() => setFocus((f) => (f === t.id ? null : f))}
                  onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); pick(t.id); } }}
                >
                  <Shape L={L} id={t.id} />
                </g>
              ))}
            </g>
          </>
        )}
      </GeoFig>
      {shownAsk && (
        <div className="gk-tp-ask" role="group" aria-label="איזה?">
          <span className="gk-tp-q">איזה?</span>
          {shownAsk.ids.map((id) => (
            <button key={id} type="button" className="gk-tp-opt" dir="ltr" onClick={() => pick(id)}
              onPointerEnter={() => setHover(id)} onPointerLeave={() => setHover(null)}
            >{nameOf(id)}</button>
          ))}
          <button type="button" className="gk-tp-x" aria-label="סגירה" onClick={() => setAsk(null)}>✕</button>
        </div>
      )}
    </div>
  );
}
