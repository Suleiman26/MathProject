// qtypes ea-7-1-c "איזו שורה?": node --test src/topics/equations-advanced/next-line.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, ask1, why1, wrong1, PARTS2, tail2, check2, solved2, check3, solved3, lesson } from './next-line.js';
import { fx, lintW, pieces } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const strip = (t) => t.replace(/^\[\[|\]\]$/g, '');
const sides = (eq) => eq.split(' = ').map(fx);
const same = (eq, k, eq2) => { const [l, r] = sides(eq), [a, b] = sides(eq2); return [-3, 0, 2, 7].every((v) => Math.abs(k * l(v) - a(v)) < 1e-9 && Math.abs(k * r(v) - b(v)) < 1e-9); };

test('3000 cards from the shown text: one right line, messages true, step lines equal', () => {
  const cs = cards(61, 3000), n = cs.length, pos = [0, 0, 0, 0], seen = new Set(); let zero = 0;
  for (const it of cs) {
    seen.add(it.sig); if (it.x === 0) zero += 1;
    const [L, R] = sides(it.eq);
    // the only solution, from the shown equation
    const sols = []; for (let v = -60; v <= 60; v++) if (Math.abs(L(v) - R(v)) < 1e-9) sols.push(v);
    assert.deepEqual(sols, [it.x], it.eq); assert.ok(Math.abs(it.x) <= 10);
    // step 1: exactly one option is the equation × d, and only it holds at x
    const texts = it.opts.map((o) => strip(o.text)); assert.equal(new Set(texts).size, 4);
    const ok = it.opts.filter((o) => same(it.eq, it.d, strip(o.text))); assert.equal(ok.length, 1); assert.equal(ok[0].key, 'R');
    if (it.opts.some((o) => o.key.length === 2)) {
      for (const o of it.opts) if (o.key !== 'R') { const [a, b] = sides(strip(o.text)); assert.ok(Math.abs(a(it.x) - b(it.x)) > 1e-9, o.text); }
      // balanced: every half of the right line stands in exactly two options
      const [rl, rr] = strip(ok[0].text).split(' = '), sq = rl.split(')^2 ')[0], tail = rl.split(')^2 ')[1];
      assert.equal(texts.filter((t) => t.startsWith(`${sq})^2`)).length, 2); assert.equal(texts.filter((t) => t.endsWith(` = ${rr}`)).length, 2);
      assert.equal(texts.filter((t) => t.split(' = ')[0].endsWith(` ${tail}`)).length, 2, texts.join(' | '));
    }
    pos[it.opts.findIndex((o) => o.key === 'R')] += 1;
    for (const o of it.opts) {
      assert.deepEqual(lintW(o.text, 24), [], o.text);
      if (o.key === 'R') continue;
      const w = wrong1(it, o.key), t = strip(o.text); assert.deepEqual(lintW(w), [], w);
      if (/^גם את/.test(w)) { const [m, d] = pieces(w).map(Number); assert.ok(new RegExp(`[-+] ${m} = `).test(t) && d === it.d && !new RegExp(`[-+] ${m * d} = `).test(t)); }
      else if (/האמצעי/.test(w)) assert.ok(t.startsWith(pieces(w)[1]) && !t.startsWith('('));
      else assert.notEqual(t.split(' = ')[1], strip(ok[0].text).split(' = ')[1]);
    }
    // step 2
    const right = [it.A, it.B]; assert.ok(check2(it, right.map(String)).ok.every(Boolean));
    assert.ok(same(it.eq, it.d, it.open));
    const { p, m, d } = it, md = m * d;
    for (const [i, v] of [[0, p], [0, -p], [0, -2 * p], [0, p * p], [0, 0], [0, 2.5], [1, p * p], [1, p * p + md], [1, -md], [1, md], [1, 0], [1, p * p - m]]) {
      if (v === right[i]) continue; const t = [...right]; t[i] = v;
      const res = check2(it, t.map(String)); assert.equal(res.msgs.length, 1); assert.deepEqual(lintW(res.msgs[0]), [], res.msgs[0]);
      if (/חסר עוד/.test(res.msgs[0])) assert.equal(v + Number(pieces(res.msgs[0])[0]), it.B);
      if (/חסר הריבוע/.test(res.msgs[0])) assert.equal(v + Number(pieces(res.msgs[0])[0]) ** 2, it.B);
      if (/המכפלה של/.test(res.msgs[0]) && /זו/.test(res.msgs[0])) assert.equal(Math.abs(v), Number(pieces(res.msgs[0])[1]));
    }
    // the square forgotten (-md) is never called a sign slip
    if (-md !== it.B) assert.doesNotMatch(check2(it, [it.A, -md].map(String)).msgs[0], /לסימן/);
    // step 3
    assert.ok(check3(it, [String(it.x)]).ok[0]);
    for (const v of [it.x + 1, -it.x, 0, 12, 1.5]) {
      if (v === it.x) continue; const [q] = check3(it, [String(v)]).msgs; assert.deepEqual(lintW(q), [], q);
      const ps = pieces(q); if (ps.length) { assert.equal(fx(ps[1])(v), Number(ps[2])); assert.equal(Number(ps[3]), -it.q); assert.notEqual(ps[2], ps[3]); }
    }
    for (const t of [ask1(it), why1(it), solved3(it), lesson(it)]) assert.deepEqual(lintW(t), [], t);
    assert.deepEqual(lintW(solved2(it), 24), []); assert.deepEqual(lintW(`[[${it.eq}]]`, 24), []);
    const [a, b] = sides(pieces(lesson(it)).find((s) => s.includes('x = ') && !s.startsWith('x = '))); assert.ok(Math.abs(a(it.x) - b(it.x)) < 1e-9);
    assert.equal([...PARTS2, ...tail2(it)].filter((s) => /^[א-ת]$/.test(s)).length, 2);
  }
  const pc = (v) => Math.round((100 * v) / n);
  console.log(`  ea-7-1-c: the right line by place ${pos.map(pc).join('/')}%; x = 0 ${pc(zero)}%; cards ${seen.size}`);
  for (const p of pos) assert.ok(Math.abs(p / n - 0.25) < 0.04);
});
test('his own card, with his own four lines, is dealt early', () => {
  for (let s = 1; s < 60; s++) {
    const it = cards(s, 8).find((c) => c.eq === '{(x + 2)^2|4} - 1 = {x^2 - 4|4}' && c.opts[0].key === '1');
    assert.ok(it); assert.deepEqual(it.opts.map((o) => strip(o.text)), ['(x + 2)^2 - 1 = x^2 - 4', '(x + 2)^2 - 4 = x^2 - 4', 'x^2 + 4 - 4 = x^2 - 4', '(x + 2)^2 - 4 = x^2 - 16']);
    assert.equal(it.x, -1); assert.ok(check2(it, ['4', '0']).ok.every(Boolean)); assert.ok(check2(it, ['4', '-0']).ok.every(Boolean));
  }
});
