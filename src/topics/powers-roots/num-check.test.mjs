import test from 'node:test';
import assert from 'node:assert/strict';
import { FAMS, params, row, rootOf, eq, show, counter, rightLine, wrongText, makeDeck, TEXT, X_MIN, X_MAX } from './num-check.js';

const B = BigInt;
const seeded = (s) => () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
const clean = (t) => { assert.ok(t && !/undefined|NaN|null|  |\]\]\./.test(t), t); assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length); };
/* an independent exact value: compare by squares — (q√s)² = q²·s */
const sq = (V) => V.q * V.q * V.s;

test('rootOf is exact: (q√s)² = n and s square-free', () => {
  for (let n = 0n; n < 3000n; n++) {
    const r = rootOf(n);
    assert.equal(sq(r), n);
    for (let k = 2n; k * k <= r.s; k++) assert.notEqual(r.s % (k * k), 0n);
  }
});

test('truth: true rows equal at every x in 0–8, false rows differ at some x in 2–8 (compared by squares)', () => {
  for (const fam of FAMS) for (const truth of [true, false]) {
    const ps = params(fam, truth);
    assert.ok(ps.length >= 2, `${fam} ${truth}`);
    for (const p of ps) {
      const rw = { ...row(fam, truth, p), truth };
      let differ = 0;
      for (let x = B(X_MIN); x <= B(X_MAX); x++) {
        const l = rw.L(x), r = rw.R(x);
        assert.equal(eq(l, r), sq(l) === sq(r), 'eq ⇔ equal squares (both sides ≥ 0)');
        if (sq(l) !== sq(r)) differ++;
      }
      if (truth) assert.equal(differ, 0, rw.s); else assert.ok(differ >= 5, rw.s);
      // the left side is what the shown math says, at x = 3 (an independent formula per family)
      const x = 3n;
      const L = rw.L(x);
      const want = {
        POW: () => x ** B(truth ? 2 * p.k : p.k * p.k),
        ROOTX: () => x ** B(2 * p.k),
        COEF: () => B(p.c * p.c) * x ** B(2 * p.k),
        SUM: () => (truth ? (x + B(p.c)) ** 2n : x * x + B(p.c * p.c)),
        PROD: () => x ** B(p.a + p.b),
      }[fam]();
      assert.equal(sq(L), want, `${rw.s} left side squared at 3`);
      if (!truth) { const cx = counter(rw); assert.ok(cx >= 2n && !eq(rw.L(cx), rw.R(cx))); clean(rightLine(rw)); clean(wrongText(rw)); }
      else { clean(rightLine(rw)); clean(wrongText(rw)); }
    }
  }
});

test('show: whole numbers grouped, others ≈ rounded exactly', () => {
  assert.equal(show(rootOf(512n * 512n)), '512');
  assert.equal(show(rootOf(2n ** 48n)), '16,777,216');
  assert.equal(show(rootOf(512n)), '≈ 22.63');
  assert.equal(show(rootOf(2n)), '≈ 1.41');
  assert.equal(show(rootOf(0n)), '0');
});

test('the example of the idea: √(x^9) = x^3 fails at x = 4 with 512 against 64', () => {
  const rw = { ...row('POW', false, { k: 3 }), truth: false };
  assert.equal(counter(rw), 4n);
  assert.ok(rightLine(rw).includes('512') && rightLine(rw).includes('64'));
});

test('cards: four families, 1–3 true, half true overall, look rules near chance', () => {
  const d = makeDeck(seeded(9));
  let t = 0, n = 0;
  const rules = {
    startsRoot: [(rw) => rw.s.startsWith('√('), true],
    hasRootX: [(rw) => rw.s.includes('(√x)'), true],
    hasPlus: [(rw) => rw.s.includes('+'), false],
    rhsCoef: [(rw) => /= \d/.test(rw.s), true],
    rhsRoot: [(rw) => /= √/.test(rw.s), false],
  };
  const hit = Object.fromEntries(Object.keys(rules).map((k) => [k, [0, 0]]));
  const seen = [];
  for (let i = 0; i < 4000; i++) {
    const c = d();
    const k = JSON.stringify(c.spec);
    assert.ok(!seen.slice(-10).includes(k));
    seen.push(k);
    assert.equal(new Set(c.rows.map((r) => r.fam)).size, 4);
    const nt = c.rows.filter((r) => r.truth).length;
    assert.ok(nt >= 1 && nt <= 3);
    for (const rw of c.rows) {
      n++; if (rw.truth) t++;
      for (const [name, [f, says]] of Object.entries(rules)) if (f(rw)) { hit[name][1]++; if (says === rw.truth) hit[name][0]++; }
    }
  }
  assert.ok(Math.abs(t / n - 0.5) < 0.02, `true share ${t / n}`);
  for (const [name, [h, m]] of Object.entries(hit)) { const rate = h / m; assert.ok(rate > 0.35 && rate < 0.65, `${name} ${rate}`); }
  clean(TEXT.lesson);
});
