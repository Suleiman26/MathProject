/* The checks every number line type runs in its own test (qtypes numline plan 2026-12-21 + Fable review).
     checkLine({ makeDeck, specs, fits, n })   specs(it) → [the props given to lineStep], fits(it, k) → (x) => does x belong,
       RECOMPUTED from the text the student reads. For every different card, over EVERY drawing (all ends, circles, coloured parts
       and buttons, ~1,400): exactly the drawings of the right set pass, and every message is true for that drawing (`truth`).
       says(it, k) = the texts of the right answer no message may hold. The open picture has no card in it: its props are the
       same for every card of a step (given: what the card itself shows, e.g. the old points).
     The first 200 different cards meet every drawing, the others every 7th one (another seventh each time).
     drawings(p)   every full drawing a student can make */
import assert from 'node:assert/strict';
import { lint } from '../sort/sort-testkit.mjs';
import { cfgOf, blank, has, BTN, sameSet, witness, missing, canon, tapAt, moveEnd } from './line-core.js';
export { lint };

const bits = (n) => Array.from({ length: 2 ** n }, (_, k) => Array.from({ length: n }, (_, i) => !!(k & (1 << i))));
export function drawings(p) {
  const c = cfgOf(p), vs = []; for (let v = c.lo; v <= c.hi + 1e-9; v += c.step) vs.push(Number(v.toFixed(6)));
  const sets = vs.map((v) => [v]);
  if (c.ends > 1) for (const a of vs) for (const b of vs) if (b - a >= c.gap) sets.push([a, b]);
  const out = [];
  for (const s of sets) {
    if (c.parts === 'none') { out.push({ ends: s.map((v) => ({ v, full: true })), on: Array(s.length + 1).fill(false), btn: null }); continue; }
    for (const f of bits(s.length)) for (const on of bits(s.length + 1)) if (on.some(Boolean)) out.push({ ends: s.map((v, i) => ({ v, full: f[i] })), on, btn: null });
  }
  return [...out, ...(p.extra || []).map((b) => BTN[b])];
}
const MARKS = Array.from({ length: 49 }, (_, i) => -6 + i / 4);
const ineq = (t) => (x) => { const q = t.split(/\s*(<=|<)\s*/), v = (s) => (s === 'x' ? x : Number(s)); for (let i = 1; i < q.length; i += 2) if (!(q[i] === '<' ? v(q[i - 1]) < v(q[i + 1]) : v(q[i - 1]) <= v(q[i + 1]))) return false; return true; };
const OPEN = ['min', 'max', 'step', 'ends', 'need', 'dots', 'parts', 'extra', 'nudge', 'gap', 'color', 'label', 'ask'];

/** is the message true for this drawing? Read from its words and numbers alone */
export function truth(msg, val, fits) {
  const ps = [...msg.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]), x = Number(ps[0]);
  assert.ok(ps.length && !Number.isNaN(x), msg);
  assert.ok(x >= -6 && x <= 6, `outside the line: ${msg}`);
  const said = has(val, x), end = val.ends.find((e) => e.v === x);
  assert.notEqual(said, fits(x), `nothing wrong with ${x}: ${msg}`);
  if (/^בחרתם/.test(msg)) { assert.ok(val.btn); assert.equal(/כל מספר/.test(msg), val.btn === 'all', msg); } else assert.ok(!val.btn, `a button answer: ${msg}`);
  if (/צבוע/.test(msg)) assert.equal(!/לא צבוע/.test(msg), said, msg);
  if (/עליו ריק/.test(msg)) assert.ok(end && !end.full && fits(x), msg);
  if (/העיגול על .* מלא/.test(msg)) assert.ok(end && end.full && !fits(x), msg);
  if (/לא מתאים/.test(msg)) assert.ok(!fits(x), msg); else if (/מתאים|^גם/.test(msg)) assert.ok(fits(x), msg);
  const at = /(לא )?מקיים את \[\[(.*?)\]\]/.exec(msg);
  if (at) assert.equal(ineq(at[2])(x), !at[1], msg);
  const cmp = /(לא )?(גדול|קטן) (?:מ-|מהמספר )\[\[(-?\d+)\]\]/.exec(msg);
  if (cmp) assert.equal(cmp[2] === 'גדול' ? x > Number(cmp[3]) : x < Number(cmp[3]), !cmp[1], msg);
  if (/מספר חיובי/.test(msg)) assert.ok(x > 0, msg);
  if (/מספר שלילי/.test(msg)) assert.ok(x < 0, msg);
}

export function checkLine({ makeDeck, specs, fits, says = () => [], more, n = 3000 }) {
  const deal = makeDeck(), seen = new Map(), linted = new Set();
  let open = null; const kinds = {}, book = [];
  for (let t = 0; t < n; t++) {
    const it = deal(), ps = specs(it);
    kinds[it.kind] = (kinds[it.kind] || 0) + 1;
    const face = JSON.stringify(ps.map((p) => OPEN.map((k) => p[k])));
    open = open || face; assert.equal(face, open, 'the open step is not the same for every card');
    if (seen.has(it.sig)) continue;
    seen.set(it.sig, it);
    const thin = seen.size > 200 ? seen.size % 7 : -1;
    ps.forEach((p, k) => {
      const ok = fits(it, k), c = cfgOf(p);
      for (const e of p.truth.ends) assert.ok(e.v >= c.lo && e.v <= c.hi && Number.isInteger(e.v), 'an end off the line');
      for (const x of MARKS) assert.equal(has(p.truth, x), ok(x), `${it.sig}: ${x}`);
      if (p.solved) lint(p.solved);
      assert.ok(missing(blank(), c, p)); assert.equal(missing(p.truth, c, p), null);
      let right = witness(p.truth, p.truth, c) ? 0 : 1;
      const all = (book[k] = book[k] || drawings(p));
      for (const d of thin < 0 ? all : all.filter((_, i) => i % 7 === thin)) {
        const w = witness(d, p.truth, c);
        assert.equal(!w, sameSet(d, p.truth));
        if (!w) { right += 1; for (const x of MARKS) assert.equal(has(d, x), ok(x)); continue; }
        const msg = p.say(w, d);
        if (!linted.has(msg)) { linted.add(msg); lint(msg, { fb: true }); assert.doesNotMatch(msg, /-\[\[-/, `two dashes: ${msg}`); }
        truth(msg, d, ok);
        for (const s of says(it, k)) assert.ok(!msg.includes(s), `the message holds the answer: ${msg}`);
        if (more) more(msg, w, d, it, k);
      }
      assert.ok(right >= (thin < 0 ? 2 : 1), 'no drawing is right');
    });
  }
  return { rounds: n, cards: seen.size, messages: linted.size, kinds, list: [...seen.values()] };
}
export { canon, sameSet, tapAt, moveEnd, witness, has };
