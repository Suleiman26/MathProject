/* qtypes st-2-3-g "נכון או לא נכון על ממוצע": node --test src/topics/statistics/mean-tf.test.mjs
   Every claim is checked by an independent predicate: a true kind must hold on thousands of random data sets
   (whole, negative and decimal numbers, 1–8 values); a false kind must fail on the counterexample it shows.
   Every "(a + b + …) : n = m" in a text is recomputed. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { claim, makeDeck, TRUE_KINDS, FALSE_KINDS, nf, TEXT } from './mean-tf.js';

const seeded = (seed) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const avg = (xs) => { let s = 0; for (const x of xs) s += x; return s / xs.length; };
const eq = (a, b) => Math.abs(a - b) < 1e-9;

/* the claim itself, for one data set (k, add: the claim's own numbers) */
const HOLDS = {
  BETWEEN: (xs) => avg(xs) >= Math.min(...xs) - 1e-9,
  SUM: (xs) => eq(xs.reduce((s, v) => s + v, 0), avg(xs) * xs.length),
  ADDK: (xs, { k }) => eq(avg(xs.map((v) => v + k)), avg(xs) + k),
  SUBK: (xs, { k }) => eq(avg(xs.map((v) => v - k)), avg(xs) - k),
  MULK: (xs, { k }) => eq(avg(xs.map((v) => v * k)), avg(xs) * k),
  ADDMEAN: (xs) => eq(avg([...xs, avg(xs)]), avg(xs)),
  ADDBIG: (xs, { add }) => !(add > avg(xs)) || avg([...xs, add]) > avg(xs),
  INDATA: (xs) => xs.some((x) => eq(x, avg(xs))),
  ZERO: (xs) => eq(avg([...xs, 0]), avg(xs)),
  ABOVE: (xs) => xs.some((x) => x > avg(xs) + 1e-9),
  HALF: (xs) => { const m = avg(xs); return xs.filter((x) => x > m + 1e-9).length * 2 === xs.length && xs.filter((x) => x < m - 1e-9).length * 2 === xs.length; },
  ONEKN: (xs, { k }) => eq(avg([xs[0] + k, ...xs.slice(1)]), avg(xs) + k / xs.length),
  ONEK: (xs, { k }) => eq(avg([xs[0] + k, ...xs.slice(1)]), avg(xs) + k),
  MULADD: (xs, { k }) => eq(avg(xs.map((v) => v * k)), avg(xs) + k),
};

test('true kinds hold on 3000 random data sets each', () => {
  const r = seeded(7);
  for (const kind of TRUE_KINDS) {
    for (let t = 0; t < 3000; t++) {
      const n = 1 + Math.floor(r() * 8);
      const dec = r() < 0.3;
      const xs = Array.from({ length: n }, () => { const v = Math.floor(r() * 71) - 20; return dec ? v + Math.floor(r() * 10) / 10 : v; });
      const k = 1 + Math.floor(r() * 12), add = avg(xs) + 0.5 + r() * 20;
      assert.ok(HOLDS[kind](xs, { k, add }), `${kind} failed on ${xs} (k ${k}, add ${add})`);
    }
  }
});

test('false kinds: every shown counterexample breaks the claim; true kinds hold on their own example', () => {
  const r = seeded(11);
  for (const kind of [...TRUE_KINDS, ...FALSE_KINDS]) {
    for (let t = 0; t < 400; t++) {
      const c = claim(kind, r);
      const { xs, k, add } = c.data;
      assert.equal(c.truth, TRUE_KINDS.includes(kind));
      assert.equal(HOLDS[kind](xs, { k, add }), c.truth, `${kind} example ${xs} k ${k}`);
      if (kind === 'ADDBIG') assert.ok(add > avg(xs));
      if (kind === 'SUBK') assert.ok(xs.every((v) => v - k > 0), 'no negative values after subtracting');
      assert.ok(xs.every((v) => v >= 0), 'data are not negative');
      // the claim's own number in the text is the k of the data
      if (k != null) assert.ok(c.text.includes(`[[${k}]]`), `${kind}: k in the text`);
      // the explanation starts with the verdict
      assert.ok(c.why.startsWith(c.truth ? 'נכון' : 'לא נכון'), `${kind} why starts with the verdict`);
    }
  }
});

test('every "(a + b + …) : n = m" and every "m · n = s" in the texts is right', () => {
  const r = seeded(3), d = makeDeck(r);
  let seen = 0;
  for (let t = 0; t < 3000; t++) {
    for (const c of d().rows) {
      const s = c.why.replace(/ /g, ' ');
      for (const m of s.matchAll(/\(([\d.+ ]+)\) : (\d+) = ([\d.]+)/g)) {
        const xs = m[1].split('+').map((x) => Number(x.trim()));
        assert.equal(xs.length, Number(m[2]), s);
        assert.equal(nf(avg(xs)), m[3], s);
        seen++;
      }
      for (const m of s.matchAll(/([\d.]+) · (\d+) = (\d+)/g)) assert.ok(eq(Number(m[1]) * Number(m[2]), Number(m[3])), s);
      // ONEK / MULADD: "the mean grew only by …" is the real difference
      if (c.kind === 'ONEK') { const { xs, k } = c.data; assert.ok(s.endsWith(`רק ב-[[${nf(k / xs.length)}]].`), s); }
      if (c.kind === 'MULADD') { const { xs, k } = c.data; assert.ok(s.endsWith(`כלומר ב-[[${nf(avg(xs) * (k - 1))}]].`), s); assert.notEqual(avg(xs) * (k - 1), k); }
      if (c.kind === 'ONEKN') { const { xs, k } = c.data; assert.ok(c.text.includes(`מתוך [[${xs.length}]] נתונים, הממוצע גדל ב-[[${nf(k / xs.length)}]].`), c.text); }
      if (c.kind === 'HALF') { const m = avg(c.data.xs); assert.notEqual(c.data.xs.filter((x) => x > m).length, c.data.xs.filter((x) => x < m).length); }
    }
  }
  assert.ok(seen > 3000);
});

test('cards: three different kinds, 50% true, ADDK and SUBK never together, no kind twice in a row', () => {
  const d = makeDeck(seeded(5));
  let tr = 0, all = 0, prev = new Set();
  const nTrue = [0, 0, 0, 0];
  for (let t = 0; t < 4000; t++) {
    const c = d();
    const kinds = c.rows.map((x) => x.kind);
    assert.equal(new Set(kinds).size, 3);
    assert.ok(!(kinds.includes('ADDK') && kinds.includes('SUBK')));
    for (const k of kinds) assert.ok(!prev.has(k), `kind ${k} twice in a row`);
    prev = new Set(kinds);
    const n = c.rows.filter((x) => x.truth).length;
    nTrue[n]++; tr += n; all += 3;
  }
  const share = tr / all;
  assert.ok(share > 0.47 && share < 0.53, `true share ${share}`);
  assert.ok(nTrue.every((x) => x > 200), `all true counts appear ${nTrue}`);
});

test('look rules stay near chance (no shortcut wins)', () => {
  const d = makeDeck(seeded(9));
  const rules = {
    always: (c) => c.text.includes('תמיד'),
    adding: (c) => c.text.startsWith('אם מוסיפים'),
    number: (c) => c.text.includes('[['),
    times: (c) => c.text.includes('פי'),
    long40: (c) => c.text.replace(/\[\[|\]\]/g, '').length > 40,
    long43: (c) => c.text.replace(/\[\[|\]\]/g, '').length > 43,
    growsBy: (c) => c.text.includes('גדל ב-'),
    negative: (c) => /אינו|אף/.test(c.text),
  };
  const st = Object.fromEntries(Object.keys(rules).map((k) => [k, [0, 0]]));
  for (let t = 0; t < 6000; t++) {
    for (const c of d().rows) for (const [k, f] of Object.entries(rules)) if (f(c)) { st[k][1]++; if (c.truth) st[k][0]++; }
  }
  for (const [k, [a, b]] of Object.entries(st)) {
    const share = a / b;
    // text length is a weak cue (a student does not count letters): a wider band for it
    const band = k.startsWith('long') ? [0.33, 0.67] : [0.35, 0.65];
    assert.ok(share > band[0] && share < band[1], `${k}: true share ${share.toFixed(2)}`);
  }
});

test('texts are clean', () => {
  const d = makeDeck(seeded(13));
  for (let t = 0; t < 2000; t++) {
    for (const c of d().rows) {
      for (const s of [c.text, c.why]) {
        assert.ok(!/undefined|NaN|null|Infinity/.test(s), s);
        assert.ok(!/ {2}/.test(s), s);
        assert.equal((s.match(/\[\[/g) || []).length, (s.match(/\]\]/g) || []).length, s);
        assert.ok(!/\]\]\. \[\[/.test(s), s);
      }
    }
  }
  assert.ok(Object.values(TEXT).every((x) => typeof x === 'string' && x.length));
});
