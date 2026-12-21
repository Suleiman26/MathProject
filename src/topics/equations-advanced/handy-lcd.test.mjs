// qtypes ea-4-1-b "המכנה הנוח": node --test src/topics/equations-advanced/handy-lcd.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, make, PAIRS, TEXT, opts1, right1, wrong1, line2, check2, solved2, check3, solved3, lesson } from './handy-lcd.js';
import { fx, lintW, pieces } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const side = (e, i) => fx(e.split(' = ')[i]);

test('3000 cards: the SHOWN equation, one right option, step 2 = the equation × L, every wrong value has a true message', () => {
  const cs = cards(11, 3000), n = cs.length, cnt = { small: 0, mid: 0, big: 0, xL: 0, prod: 0, maxDen: 0, DIV: 0, COP: 0, SHARE: 0 };
  const seen = new Set();
  let last = '';
  for (const it of cs) {
    assert.notEqual(it.sig, last); last = it.sig; seen.add(it.sig);
    const L = side(it.eq, 0), R = side(it.eq, 1);
    assert.ok(Number.isInteger(it.x) && it.x >= 1 && it.x <= 60); assert.ok(Math.abs(L(it.x) - R(it.x)) < 1e-9, it.eq);
    // step 1: exactly one option is the smallest common multiple among the common multiples shown
    const os = opts1(it).map((o) => Number(o.key)); assert.equal(new Set(os).size, 3);
    const [a, b] = [...it.eq.matchAll(/\{x\|(\d+)\}/g)].map((m) => Number(m[1]));
    const good = os.filter((v) => v % a === 0 && v % b === 0);
    assert.equal(Math.min(...good), Number(right1(it)));
    let m = 1; while (m % a || m % b) m += 1; assert.equal(m, Number(right1(it)));
    const rank = [...os].sort((p, q) => p - q).indexOf(m); cnt[['small', 'mid', 'big'][rank]] += 1;
    for (const v of os) if (v !== m) {
      const w = wrong1(it, String(v)); assert.deepEqual(lintW(w), [], w);
      if (good.includes(v)) { assert.match(w, /קטן יותר/); assert.ok(v > m); } else { const [p, d] = pieces(w).map(Number); assert.ok(p === v && v % d !== 0); }
    }
    if (os.includes(a * b) && a * b === m) cnt.prod += 1;
    if (b === m) cnt.maxDen += 1; cnt[it.type] += 1; if (it.x === m) cnt.xL += 1;
    // step 2
    for (const x of [-2, 1, 5]) { assert.ok(Math.abs(side(it.mult, 0)(x) - m * L(x)) < 1e-9); assert.equal(side(it.mult, 1)(x), m * R(x)); }
    const right = [m / a, m / b, it.c * m];
    assert.ok(check2(it, right.map(String)).ok.every(Boolean));
    for (let i = 0; i < 3; i++) for (const v of [right[i] + 1, it.c, m, 1]) { if (v === right[i]) continue; const t = [...right]; t[i] = v; const r = check2(it, t.map(String)); assert.equal(r.ok[i], false); for (const q of r.msgs) assert.deepEqual(lintW(q), [], q); }
    // step 3: the value in the message is the shown left side
    assert.ok(check3(it, [String(it.x)]).ok[0]);
    for (const v of [it.x + 1, m, it.c, -3, 0, 2.5]) { if (v === it.x) continue; const [q] = check3(it, [String(v)]).msgs; assert.deepEqual(lintW(q), [], q); if (Number.isInteger(v)) { const p = pieces(q); assert.ok(Math.abs(fx(p[1])(0) - L(v)) < 1e-9 && p[1] !== p[2], q); } }
    for (const t of [`[[${it.eq}]]`, solved2(it), lesson(it)]) assert.deepEqual(lintW(t, 22), [], t);
    for (const t of [TEXT.ask1, TEXT.why1, line2(it), solved3(it), ...opts1(it).map((o) => o.text)]) assert.deepEqual(lintW(t), [], t);
    assert.doesNotMatch(solved2(it), /\[\[x = /);
  }
  const pc = (v) => Math.round((100 * v) / n);
  console.log(`  ea-4-1-b: smallest ${pc(cnt.small)}%, middle ${pc(cnt.mid)}%, largest ${pc(cnt.big)}%; types ${pc(cnt.DIV)}/${pc(cnt.COP)}/${pc(cnt.SHARE)}; bigger denominator ${pc(cnt.maxDen)}%; product ${pc(cnt.prod)}%; x = L ${pc(cnt.xL)}%; cards ${seen.size}`);
  assert.ok(Math.abs(cnt.small / n - 0.4) < 0.03 && Math.abs(cnt.mid / n - 0.4) < 0.03 && Math.abs(cnt.big / n - 0.2) < 0.03);
  for (const t of ['DIV', 'COP', 'SHARE']) assert.ok(Math.abs(cnt[t] / n - 1 / 3) < 0.03);
  assert.ok(cnt.xL / n <= 0.21, String(cnt.xL / n)); assert.ok(seen.size > 230);
});
test('his own card is dealt early; every kind can be made', () => {
  for (let s = 1; s < 60; s++) assert.ok(cards(s, 8).some((it) => it.eq === '{x|4} + {x|6} = 5' && it.x === 12));
  for (const t of ['DIV', 'COP', 'SHARE']) for (const o of ['ALL', 'MID', 'TOP']) { const r = seeded(3); for (let i = 0; i < 50; i++) { const it = make(r, `${t}|${o}`); assert.ok(it.type === t && it.okind === o); } }
  assert.equal(PAIRS.length, 37);
});
