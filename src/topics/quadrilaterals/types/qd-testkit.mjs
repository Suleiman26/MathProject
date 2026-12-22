/* Test helpers of the qd-* types (not shipped to the page). Kit: ./qd-kit.js */
import assert from 'node:assert/strict';
import { angleDeg, interiorAngles } from '../../../components/geo/geo-core.js';
import { heightClear } from '../../../components/geo/height.js';
import { lintW } from '../../equations-advanced/more-testkit.mjs';
import { issues, fitH, angId, sideId } from './qd-kit.js';

/** the angle that is really drawn: 'B' (inner) or 'BAC' */
export function measure(fig, n) {
  const P = fig.points;
  if (n.length === 3) return angleDeg(P[n[0]], P[n[1]], P[n[2]]);
  const o = fig.polys[0].pts;
  return interiorAngles(o.map((x) => P[x]))[o.indexOf(n)];
}
export const long = (fig, s) => { const [a, b] = s.match(/_[A-Za-z]+|[A-Z]/g).map((n) => fig.points[n]); return Math.hypot(a[0] - b[0], a[1] - b[1]); };
/** what the drawing shows with this veil: { 'a:B': '100°', … } ('?' where it asks); nothing for what is hidden */
export function shows(fig, veil = {}) {
  const out = {};
  const put = (id, s) => { const v = veil[id]; if (v === 'hide') return; const t = v === 'ask' || v === 'wait' ? '?' : v && v.show ? v.show : s.ask ? '?' : s.expr || s.value; if (t) out[id] = t; };
  for (const a of fig.angles) put(a.id || angId(a.a + a.v + a.b), a);
  for (const s of fig.sides) put(sideId(s.a + s.b), s);
  return out;
}
/** every number written at an angle is the angle that is drawn (also one the veil hides) */
export function anglesTrue(fig) {
  for (const a of fig.angles) if (a.value && /°$/.test(a.value)) {
    const d = angleDeg(fig.points[a.a], fig.points[a.v], fig.points[a.b]);
    assert.ok(Math.abs((a.reflex ? 360 - d : d) - parseFloat(a.value)) < 1e-6, `${a.id} says ${a.value}, drawn ${d}`);
  }
}
/** every number written at a side is its length in one scale (a side with no plain number is left out) */
export function sidesTrue(fig) {
  const l = fig.sides.filter((s) => /^\d+(\.\d+)?$/.test(s.value || '')).map((s) => long(fig, s.a + s.b) / Number(s.value));
  assert.ok(l.every((k) => Math.abs(k - l[0]) < 1e-6 * l[0]), 'a printed length is not the drawn one');
}
/** at h, or at the height Head draws it by itself ("snug"): honest, every text free, and no two texts so near that they read as one (18px between their middles) */
/** opt.heights: [[from, foot, side], …] = the heights inside the shape that must read at a glance (geo/height.js) */
export function figOk(fig, h, { heights = [], ...opt } = {}) {
  const H = h ?? fitH(fig); assert.deepEqual(issues(fig, H, opt), []); anglesTrue(fig); sidesTrue(fig);
  for (const k of heights) assert.ok(heightClear(fig, H, ...k), `the height ${k} does not read at a glance`);
}
export function textOk(...list) { for (const t of list.flat()) assert.deepEqual(lintW(t), [], t); }
/** a step's check that forgets: a repeated wrong answer gives its message again (not the yellow note) */
export const fresh = (check, answers) => (vals) => {
  const r = check(vals);
  return r.note && /^כבר בדקתם/.test(r.note) ? { ok: vals.map((v, i) => Number(v) === answers[i]), msgs: [r.note.replace(/^.*?\. /, '')] } : r;
};
/** every wrong text a step can give for these typed values: clean, and it never names the right number unless it is on the screen.
    check = the step's check (from checkNums), answers, tries = the wrong numbers, seen = the numbers that may be named */
export function wrongTexts(check, answers, tries, seen = []) {
  const out = [], ask = fresh(check, answers);
  answers.forEach((a, i) => {
    for (const v of tries) {
      if (Math.abs(v - a) < 1e-9) continue;
      const r = ask(answers.map((x, k) => String(k === i ? v : x)));
      assert.equal(r.ok.filter((x) => !x).length, 1); assert.equal(r.msgs.length, 1);
      const t = r.msgs[0]; textOk(t); out.push([i, v, t]);
      const nums = [...t.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
      for (const n of nums) assert.ok(n === v || [0, 90, 180, 360, 2, ...seen].includes(n), `names ${n}: ${t}`);
      assert.ok(!nums.includes(a) || seen.includes(a) || [0, 90, 180, 360].includes(a), `gives the answer ${a}: ${t}`);
    }
  });
  return out;
}
/** the number of different cards of a deck */
export const different = (cards) => new Set(cards.map((c) => c.sig)).size;
