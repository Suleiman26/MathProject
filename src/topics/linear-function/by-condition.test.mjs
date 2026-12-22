/* qtypes lf-2-1-b: node --test src/topics/linear-function/by-condition.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { deck, CARDS, FIXED, TEXT, fits, step } from './by-condition.js';
import { checkGraph, lint } from '../../components/graph/graph-testkit.mjs';
import { inside } from '../../components/graph/graph-core.js';
import { seeded, good, deckOk } from './lf3-testkit.mjs';

const WORD = { 'חיובי': (v) => v > 0, 'שלילי': (v) => v < 0 };
/** the condition read back from the Hebrew text */
function read(ask) {
  const t = ask.split('שבה ')[1], tests = [];
  for (const m of t.matchAll(/\[\[([xy])\]\] (חיובי|שלילי)/g)) tests.push((p) => WORD[m[2]](p[m[1] === 'x' ? 0 : 1]));
  const d = /\[\[y\]\] (גדול|קטן) מ-\[\[x\]\] ב-\[\[(\d+)\]\]/.exec(t), s = /הסכום של \[\[x\]\] ו-\[\[y\]\] הוא \[\[(-?\d+)\]\]/.exec(t);
  assert.ok(!!d !== !!s, t); tests.push(d ? (p) => p[1] - p[0] === (d[1] === 'גדול' ? 1 : -1) * Number(d[2]) : (p) => p[0] + p[1] === Number(s[1]));
  return (p) => tests.every((f) => f(p));
}
function truth(m, p) {
  assert.ok(m.startsWith(`ב-[[(${p.join(', ')})]]`), m);
  const z = /ה-\[\[([xy])\]\] הוא \[\[0\]\]/.exec(m); if (z) return p[z[1] === 'x' ? 0 : 1] === 0;
  const s = /ה-\[\[([xy])\]\] (חיובי|שלילי), ולא (חיובי|שלילי)/.exec(m); if (s) return WORD[s[2]](p[s[1] === 'x' ? 0 : 1]) && s[2] !== s[3];
  const u = /הוא \[\[(-?\d+)\]\], ולא \[\[(-?\d+)\]\]/.exec(m); if (u) return p[0] + p[1] === Number(u[1]) && u[1] !== u[2];
  if (/שווים/.test(m)) return p[0] === p[1];
  const d = /ה-\[\[y\]\] (גדול|קטן) מ-\[\[x\]\](?: ב-\[\[(\d+)\]\])?/.exec(m), e = p[1] - p[0];
  return (d[1] === 'גדול' ? e > 0 : e < 0) && (!d[2] || Math.abs(e) === Number(d[2]));
}
const count = (c) => { let n = 0; for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) if (fits(c, [x, y])) n++; return n; };
for (const k of [1, 2]) test(`step ${k}: every point is judged as the text says; no constant point wins`, () => {
  const rnd = seeded(17 + k);
  const out = checkGraph({
    makeDeck: () => { const d = deck(seeded(19)); return () => { const it = d(); if (k === 1) return it; const l = []; for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) if (fits(it.one, [x, y])) l.push([x, y]); const b = l[Math.floor(rnd() * l.length)]; return { ...it, b, sig: `${it.sig}${b}` }; }; },
    spec: (it) => { const p = step(it, k, it.b), f = read(p.ask); return { p, right: ([q]) => f(q), truth }; },
  });
  console.log(`lf-2-1-b step ${k}`, JSON.stringify(out)); assert.ok(out.bestConstant < 20, `${out.bestConstant}`);
});
test('Fable MUST: whatever the first point was, at least two inside points are left; the new sign does not follow from step 1', () => {
  for (const c of [...CARDS, FIXED]) {
    let first = 0; for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) { const p = [x, y]; if (!fits(c.one, p)) continue; first++; assert.ok(count(c.two) - (fits(c.two, p) && inside([[-5, 5], [-5, 5]], p, 1) ? 1 : 0) >= 2, c.sig); const s = step(c, 2, p); assert.ok(fits(c.two, s.answer[0]) && s.answer[0].join() !== p.join()); lint(s.solved(s.answer, true)); }
    assert.ok(first >= 2 && count(c.one) >= 2, c.sig);
  }
  console.log('cards', CARDS.length, 'inside points step 1 / 2:', CARDS.map((c) => `${count(c.one)}/${count(c.two)}`).join(' '));
  good(Object.values(TEXT)); deckOk(deck, FIXED, seeded);
});
