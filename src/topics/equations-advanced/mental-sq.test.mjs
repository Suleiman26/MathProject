// qtypes ea-6-2-a "חשבון בראש עם נוסחה": node --test src/topics/equations-advanced/mental-sq.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, head, wrong1, why1, formula, parts, check2, msg2, solved2, joinText, check3, msg3, solved3, lessonOf, task, rows2 } from './mental-sq.js';
import { ev, clean } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };

test('options: only the right one equals the target, kinds balanced, right position uniform', () => {
  const cs = cards(21, 2400);
  const pos = [0, 0, 0, 0], kinds = {};
  for (const it of cs) {
    kinds[it.kind] = (kinds[it.kind] || 0) + 1;
    assert.equal(ev(task(it)), it.target);
    assert.equal(it.opts.length, 4); assert.equal(new Set(it.opts.map((o) => o.text)).size, 4);
    it.opts.forEach((o, i) => {
      const v = ev(o.text);
      if (o.key === 'right') { assert.equal(v, it.target, o.text); pos[i] += 1; } else assert.notEqual(v, it.target, `${o.text} ≠ ${task(it)}`);
    });
    if (it.kind !== 'prod') assert.ok(it.n >= 17 && it.n <= 103);
  }
  for (const k of ['up', 'down', 'prod']) assert.equal(kinds[k], 800);
  for (const p of pos) assert.ok(p / cs.length > 0.22 && p / cs.length < 0.28, `pos ${p}`);
});
test('messages true for their kind; parts and results add up', () => {
  for (const it of cards(22, 900)) {
    for (const o of it.opts.filter((x) => x.key !== 'right')) {
      const m = wrong1(it, o.key); assert.ok(clean(m), m);
      if (it.kind === 'prod') assert.doesNotMatch(m, /האמצעי/);
      for (const [, a, b] of m.matchAll(/\[\[([^\]]*?) הוא \[\[|\[\[([^\]]*)\]\] הוא \[\[([^\]]*)\]\]/g)) if (a && b) assert.equal(ev(a), ev(b));
      const iz = /\[\[([^\]]*)\]\] הוא \[\[([^\]]*)\]\], לא \[\[([^\]]*)\]\]/.exec(m);
      if (iz) { assert.equal(ev(iz[1]), ev(iz[2]), m); assert.notEqual(ev(iz[1]), ev(iz[3]), m); }
    }
    const w = /\[\[(.*?)\]\]/g; for (const [, s] of why1(it).matchAll(w)) { const [l, r] = s.split(' = '); assert.equal(ev(l), ev(r)); }
    const f = /\[\[(.*) = (.*)\]\]/.exec(formula(it)); assert.equal(ev(f[1]), ev(f[2])); assert.equal(ev(f[2]), it.target);
    const p = parts(it); assert.equal(rows2(it).length, p.length);
    assert.equal(it.kind === 'prod' ? p[0] - p[1] : it.kind === 'up' ? p[0] + p[1] + p[2] : p[0] - p[1] + p[2], it.target);
    assert.equal(ev(joinText(it)), it.target);
    assert.deepEqual(check2(it, p.map(String)).ok, p.map(() => true));
    assert.deepEqual(check3(it, [String(it.target)]).ok, [true]);
    if (it.target >= 1000) assert.deepEqual(check3(it, [String(it.target).replace(/(\d)(\d{3})$/, '$1,$2')]).ok, [true]);
    const { R, d } = it;
    if (it.kind === 'up') assert.match(msg3(it, R * R + d * d), /שכחתם/);
    if (it.kind === 'down') { assert.match(msg3(it, R * R + 2 * R * d + d * d), /מחסירים/); assert.match(msg3(it, R * R + d * d), /שכחתם/); }
    if (it.kind === 'prod') { assert.match(msg3(it, R * R + d * d), /מחסירים/); assert.doesNotMatch(msg3(it, 1), /\+/); }
    if (it.kind === 'down') assert.doesNotMatch(msg3(it, 1), /\d \+ \d+ \+/);
    for (const s of [head(it), ...solved2(it), solved3(it), lessonOf(it), msg2(it, 0, 1), msg2(it, 1, 1)]) assert.ok(clean(s), s);
    for (const [, s] of solved2(it).join(' ').matchAll(w)) { const [l, r] = s.split(' = '); assert.equal(ev(l), ev(r)); }
    const sv = /\[\[(.*) = (.*) = (.*)\]\]/.exec(solved3(it)); assert.equal(ev(sv[1]), ev(sv[3])); assert.equal(ev(sv[2]), ev(sv[3]));
  }
});
