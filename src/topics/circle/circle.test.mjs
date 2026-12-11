// Tests for the circle topic (improve2, 2026-12-11). Run: node --test src/topics/circle/circle.test.mjs
// Loads Sulaiman's Topic.jsx code (between BEGIN/END ORIGINAL) with Next's own SWC, like ratio-percent's tests.
// 1) every generator gives right, whole-number answers (and their checkers accept them);
// 2) the angles are evenly mixed (180° used to be ~40% of the arc exercises);
// 3) "θ in radians" accepts 2.5 and 5/2; "simplify" accepts π/3 with the box above π left empty;
// 4) the sector → radius hint never says "multiply by 2.4";
// 5) drawings: "π/3" is a stacked fraction, O never sits on the second radius.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = fileURLToPath(new URL('.', import.meta.url));
const src = readFileSync(here + 'Topic.jsx', 'utf8');
const mid = src.split('// ===== BEGIN ORIGINAL =====')[1].split('// ===== END ORIGINAL =====')[0];
const names = ['gcd', 'pt', 'turnPart', 'pickAngleR', 'numOrFrac', 'genCh1', 'genCh2', 'genCh3', 'genCh4', 'genCh5', 'genCh5More',
  'CH5_MORE', 'ch5StepOk', 'parsePiAns', 'piMatches', 'genCh6', 'radVals', 'CircleSVG'];
const swc = require('next/dist/build/swc/index.js');
await swc.loadBindings();
const { code } = await swc.transform(mid + `\n;module.exports={${names.join(',')}};`,
  { jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'classic' } } }, module: { type: 'commonjs' } });
const React = require('react');
const { renderToStaticMarkup: html } = require('react-dom/server');
const mod = { exports: {} };
new Function('React', 'ReactDOM', 'module', 'exports', 'require', 'Root', 'EqBox', 'EQ', code)(React, {}, mod, mod.exports, require, () => null, () => null, {});
const T = mod.exports;
const N = 600;
const count = (gen, key, n = N * 4) => { const c = {}; for (let i = 0; i < n; i++) { const e = gen(); if (e) c[key(e)] = (c[key(e)] || 0) + 1; } return c; };

test('every generator gives right whole-number answers', () => {
  for (let i = 0; i < N; i++) {
    const a = T.genCh1(); if (a.type === 'radDiam') assert.equal(a.d, 2 * a.r); else assert.ok(a.opts.includes(a.target));
    const b = T.genCh2(); assert.equal(b.circCoeff, 2 * b.r);
    const c = T.genCh3(); if (c.sub === 'sector') { assert.equal(c.sectorArea * 360, c.angle * c.r * c.r); assert.ok(Number.isInteger(c.sectorArea)); } else assert.equal(c.area, c.r * c.r);
    const d = T.genCh4(); assert.equal(d.arcCoeff * 180, d.angle * d.r); assert.ok(Number.isInteger(d.arcCoeff)); assert.equal(d.fullCircCoeff, 2 * d.r);
    const e = T.genCh5();
    if (e.steps) for (const st of e.steps) if (st.ans != null) {
      assert.ok(T.ch5StepOk(st, st.ans + (st.unit || ''), st.ans2 != null ? String(st.ans2) : ''), e.sub);
      assert.ok(!T.ch5StepOk(st, String(st.ans + 1), st.ans2 != null ? String(st.ans2) : ''), e.sub);
    }
    if (e.sub === 'sectorToR') { assert.equal(e.sectorArea * 360, e.angle * e.r * e.r); assert.ok(Number.isInteger(e.sectorArea)); }
    if (e.sub === 'annulus') assert.equal(e.annulusArea, e.R * e.R - e.r * e.r);
    for (const part of [0, 1, 2]) {
      const f = T.genCh6(part);
      if (f.sub === 'arcRad') { assert.equal(f.arcCoeff * f.den, f.r * f.num); assert.ok(Number.isInteger(f.arcCoeff)); assert.equal(f.deg * f.den, 180 * f.num); }
      if (f.sub === 'thetaArc') assert.ok(Math.abs(f.L - f.r * f.theta) < 1e-9);
      if (f.sub === 'degToRad' || f.sub === 'radToDeg') { assert.equal(f.deg * f.den, 180 * f.num); assert.equal(T.gcd(f.num, f.den), 1); }
    }
  }
});

test('the angles are evenly mixed (no half circle in 40% of arcs)', () => {
  const share = (c) => Math.max(...Object.values(c)) / Object.values(c).reduce((s, x) => s + x, 0);
  const arc = count(T.genCh4, e => e.angle);
  assert.equal(Object.keys(arc).length, 7); assert.ok(share(arc) < 0.2, JSON.stringify(arc));
  const sec = count(() => { const e = T.genCh3(); return e.sub === 'sector' ? e : null; }, e => e.angle);
  assert.ok(share(sec) < 0.2, JSON.stringify(sec));
  const rad = count(() => { const e = T.genCh6(1); return e.sub === 'arcRad' ? e : null; }, e => e.deg);
  assert.ok(share(rad) < 0.22, JSON.stringify(rad));
  const more = count(() => T.genCh5More('arcLen'), e => e.angle);
  assert.ok(share(more) < 0.2, JSON.stringify(more));
});

test('pickAngleR only gives pairs that work', () => {
  for (let i = 0; i < N; i++) {
    const { angle, r } = T.pickAngleR([30, 45, 60, 90, 120, 150, 180], 2, 12, (a, r) => (a * r * r) % 360 === 0);
    assert.ok(r >= 2 && r <= 12 && (angle * r * r) % 360 === 0);
  }
});

test('θ in radians: 2.5, 2,5 and 5/2 are the same answer', () => {
  assert.equal(T.numOrFrac('2.5'), 2.5); assert.equal(T.numOrFrac('2,5'), 2.5); assert.equal(T.numOrFrac('5/2'), 2.5);
  assert.equal(T.numOrFrac(' 20 / 8 '), 2.5); assert.equal(T.numOrFrac('3'), 3); assert.equal(T.numOrFrac('.5'), 0.5);
  assert.ok(Number.isNaN(T.numOrFrac(''))); assert.ok(Number.isNaN(T.numOrFrac('5/0'))); assert.ok(Number.isNaN(T.numOrFrac('abc')));
  for (let i = 0; i < N; i++) { const e = T.genCh6(1); if (e.sub === 'thetaArc') assert.ok(Math.abs(T.numOrFrac(`${e.L}/${e.r}`) - e.theta) < 1e-9); }
});

test('sector → radius: the hint multiplies by a whole number that clears the fraction', () => {
  for (let i = 0; i < N * 4; i++) {
    const e = T.genCh5(); if (e.sub !== 'sectorToR') continue;
    const { p, q } = T.turnPart(e.angle);
    assert.ok(Number.isInteger(q));                 // "הכפל ב-q" (150° used to say "2.4")
    assert.equal(p * e.rSquared, q * e.sectorArea);  // p·r² = q·S: the equation the student gets after ×q
  }
});

const texts = (m) => [...m.matchAll(/<text x="([\d.-]+)" y="([\d.-]+)"[^>]*>([^<]*)<\/text>/g)].map(x => ({ x: +x[1], y: +x[2], t: x[3] }));
test('drawings: "π/3" is stacked, O is never on the second radius', () => {
  const m = html(React.createElement(T.CircleSVG, { rVal: 6, sectorAngle: 60, arcHighlight: [0, 60], label: 'π/3' }));
  const ts = texts(m).map(x => x.t);
  assert.ok(ts.includes('π') && ts.includes('3') && !ts.some(t => t.includes('/')), ts.join(' '));
  for (const a of [30, 45, 57.3, 60, 90, 120, 135, 150, 180, 240, 270, 300]) {
    const o = texts(html(React.createElement(T.CircleSVG, { sectorAngle: a }))).find(x => x.t === 'O');
    // distance from O's centre to both rays (0° and a°) of the sector, in the drawing's units
    const ray = (deg) => { const u = [Math.cos(deg * Math.PI / 180), -Math.sin(deg * Math.PI / 180)], v = [o.x - 150, o.y - 130];
      const along = v[0] * u[0] + v[1] * u[1]; return along < 0 ? Math.hypot(...v) : Math.abs(v[0] * u[1] - v[1] * u[0]); };
    assert.ok(ray(0) > 6 && ray(a) > 6, `O too close to a radius at ${a}°: ${ray(0).toFixed(1)}, ${ray(a).toFixed(1)}`);
  }
});
