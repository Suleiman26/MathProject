'use client';
/* /dev/geoctx: every part of the geometry story layer on a real figure (src/components/geo/ctx.js). Local + preview links only.
   ?seed=n: other numbers. */
import React, { useEffect, useMemo, useState } from 'react';
import GeoFig from '@/components/geo/GeoFig';
import CtxLegend, { CtxCuts } from '@/components/geo/CtxLegend';
import { SAMPLES } from '@/components/geo/ctx-samples';
import { rng } from '@/components/geo/geo-core';
import { fit } from '@/components/geo/ctx';

export default function GeoCtxLab() {
  const [seed, setSeed] = useState(null);
  useEffect(() => { setSeed(Number(new URLSearchParams(window.location.search).get('seed') || 0)); }, []);
  const items = useMemo(() => (seed === null ? [] : SAMPLES.map((s) => { const m = s.make(seed ? rng(seed) : () => 0.5); return { ...s, ...m, ...fit(m.fig, m.under) }; })), [seed]);
  return (
    <div id="root" className="gcl">
      <h1>שכבת הסיפור: כל החלקים</h1>
      <div className="gcl-grid">
        {items.map((s) => (
          <figure key={s.id} data-id={s.id}>
            <figcaption>{s.name}{s.used && <small dir="ltr">{s.used}</small>}</figcaption>
            <GeoFig fig={s.fig} h={s.h} under={s.under} label={s.name}>{(L) => <CtxCuts L={L} under={s.under} />}</GeoFig>
            <CtxLegend chips={s.under.chips} />
          </figure>
        ))}
      </div>
      <style>{`.gcl { max-width: 1240px; margin: 0 auto; padding: 16px; } .gcl h1 { font-size: 1.2rem; margin: 0 0 12px; }
        .gcl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 18px 16px; } .gcl figure { margin: 0; min-width: 0; }
        .gcl figcaption { display: flex; justify-content: space-between; font-weight: 700; } .gcl small { color: var(--ink-3); font-weight: 600; }`}</style>
    </div>
  );
}
