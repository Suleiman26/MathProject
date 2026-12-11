/* node --test src/topics/proofs-v3/content/angles.test.mjs
   Angles audit (2026-12-11): every angle in every chapter is a real, sensible angle, and the drawings say only what is
   true about angles. content.test.mjs already measures every given / mark / line / answer claim on its drawing; this
   file adds what lives outside those claims:
   · every angle value anywhere (facts, marks, lines, steps, answers) is a whole number of degrees, > 0° and < 180°;
   · no drawing (proof, calculation, question, card, counter-example) has a corner that LOOKS right but is not
     (within 6° of 90°): a student reads it as a right angle;
   · every worked line in the texts ("∢ACD = 180° − 65° = 115°", "∢B + ∢C = 140°") holds on the nearest drawing. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { BUILT } from './index.js';
import { measure } from '../model/geo-check.js';
import { ang } from '../model/claims.js';
import { angle } from '../../new/chapters/geometry/geo.js';

/** Visits every object of every chapter with the nearest drawing above it (a counter-example has its own drawing). */
function visit(fn) {
  for (const ch of BUILT) {
    const seen = new Set();
    const walk = (o, fig, where, key) => {
      if (!o || typeof o !== 'object' || seen.has(o)) return;
      seen.add(o);
      if (o.points && o.segs) return;                            // a drawing itself
      const f = o.fig && o.fig.points ? o.fig : key === 'counter' ? null : fig;
      const w = o.id ? `${where}/${o.id}` : where;
      fn(o, f, w);
      for (const [k, v] of Object.entries(o)) {
        if (k === 'fig') continue;
        if (typeof v === 'string') fn(null, f, `${w}.${k}`, v, k, o);
        else walk(v, f, `${w}.${k}`, k);
      }
    };
    walk(ch, null, ch.id, '');
  }
}

test('every angle value is a whole number of degrees between 0° and 180°', () => {
  const bad = []; let n = 0;
  const check = (x, v, w) => {
    if (!x || x.t !== 'ang' || v == null) return;
    n++;
    if (!(v > 0 && v < 180) || v !== Math.round(v)) bad.push(`${w}: ∢${x.p} = ${v}°`);
  };
  visit((o, fig, w) => {
    if (!o) return;
    if (o.k === 'val') check(o.x, o.v, w);
    if (o.k === 'eq' && o.v != null) check(o.x, o.v, w);
    if (o.kind === 'num' && o.of && o.of.t === 'ang') check(o.of, o.answer, `${w} (answer)`);
  });
  assert.ok(n > 300, `only ${n} angle values found — is the walk broken?`);
  assert.deepEqual(bad, []);
});

test('no drawing has a corner that looks right but is not', () => {
  const bad = [], figs = new Set();
  visit((o, fig, w) => {
    if (!o) return;
    for (const f of [o.fig, o.counter && o.counter.fig]) {
      if (!f || !f.points || figs.has(f)) continue;
      figs.add(f);
      for (const a of f.angles || []) {
        const P = f.points, x = angle(P[a.r[0]], P[a.v], P[a.r[1]]);
        if (Math.abs(x - 90) > 0.01 && Math.abs(x - 90) < 6) bad.push(`${w}: ∢${a.r[0]}${a.v}${a.r[1]} = ${x.toFixed(1)}° looks right — move a point`);
      }
    }
  });
  assert.ok(figs.size > 300, `only ${figs.size} drawings found`);
  assert.deepEqual(bad, []);
});

/** "∢B + ∢C = 180° − 40° = 140°": each side a sum of angles (measured) and numbers; null when it is not that. */
function side(e, fig) {
  const t = e.replace(/\s+/g, '');
  if (!t || !/^(?:[+\-−]?(?:\d+·)?(?:∢[A-Z]{1,3}|\d+°))+$/.test(t)) return null;
  let sum = 0, angles = 0;
  for (const m of t.matchAll(/([+\-−]?)(?:(\d+)·)?(?:∢([A-Z]{1,3})|(\d+)°)/g)) {
    if (m[3] && m[3].length === 1 && new Set(fig.segs.filter((g) => g.includes(m[3])).map((g) => g.replace(m[3], ''))).size > 2) throw new Error('∢' + m[3] + ': a corner with more than two sides');
    const v = m[3] ? (angles++, measure(fig, ang(m[3]))) : +m[4];
    sum += (m[1] === '-' || m[1] === '−' ? -1 : 1) * (m[2] ? +m[2] : 1) * v;
  }
  return { sum, angles };
}

test('every worked line about angles in the texts holds on its drawing', () => {
  const bad = []; let n = 0;
  const SKIP = new Set(['choices', 'wrongText', 'wrong', 'wrongs']);   // wrong answers are wrong on purpose
  visit((o, fig, w, s, key, parent) => {
    if (o || !fig || !s.includes('∢') || !s.includes('°')) return;
    if (SKIP.has(key) || /\.(choices|wrong|wrongText)\./.test(w)) return;
    if (parent && Array.isArray(parent) && /choices$/.test(w.replace(/\.\d+$/, ''))) return;
    for (const mm of s.matchAll(/[∢A-Z\d°+\-−·=\s]+/g)) {
      {
        const ch = mm[0], next = s.slice(mm.index + ch.length).trimStart()[0], prev = s.slice(0, mm.index).trimEnd().slice(-1);
        if (next === '/' || prev === '/' || prev === '½') continue;      // "72° / 2", "½AB": not a plain sum
        const parts = ch.split('=').map((x) => x.trim()).filter(Boolean);
        if (parts.length < 2 || !ch.includes('∢')) continue;
        let vals;
        try { vals = parts.map((x) => side(x, fig)); } catch { continue; }     // a one-letter name the drawing cannot place
        if (vals.some((v) => v === null) || !vals.some((v) => v.angles)) continue;
        n++;
        if (vals.some((v) => Math.abs(v.sum - vals[0].sum) > 0.5)) bad.push(`${w}: "${ch.trim()}" measures ${vals.map((v) => +v.sum.toFixed(1)).join(' | ')}`);
      }
    }
  });
  assert.ok(n > 250, `only ${n} worked lines found`);
  assert.deepEqual(bad, []);
});
