'use client';
/* The ✓ / ✕ of a tapped angle stands inside that angle (qtypes tri-1-1-e, tri-4-1-f). GeoFig draws the badge at its own place, on the far side
   of the corner; this moves it, before the browser paints. Use: geoTap({ …, draw: angleBadge }). The place: insideSpot in ./b3-kit.js */
import React, { useLayoutEffect, useRef } from 'react';
import { insideSpot } from './b3-kit';

function AngleBadge({ L }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const svg = ref.current && ref.current.closest('svg');
    if (!svg) return;
    // the tinted part of a checked angle tells which one it is; without one the badge belongs to a line and stays where it is
    const tint = svg.querySelector('.gk-sector.is-ok, .gk-sector.is-bad'), badge = svg.querySelector('.gk-badge');
    const an = tint && badge && L.angles.find((a) => a.sector === tint.getAttribute('d')), p = an && insideSpot(L, an.id);
    if (p) badge.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`);
  });
  return <g ref={ref} />;
}
export const angleBadge = (L) => <AngleBadge L={L} />;
