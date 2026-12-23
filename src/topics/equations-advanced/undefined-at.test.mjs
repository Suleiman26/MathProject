// qtypes ea-3-1-c "מתי השבר לא מוגדר?": node --test src/topics/equations-advanced/undefined-at.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './more-kit.js';
import { makeDeck, KINDS, WEIGHTS, why1, wrong1, msg2, check2, solved2, lesson, OPTS, why3, ask3, rows3, check3, once3, EMPTY3, HALF3, solved3 } from './undefined-at.js';
import { fx, clean, lintW } from './more-testkit.mjs';

const cards = (seed, n) => { const d = makeDeck(seeded(seed)); return Array.from({ length: n }, d); };
const mathOf = (s) => [...String(s ?? '').matchAll(/\[\[([^\]]*)\]\]/g)].map((m) => m[1]);
const parts = (frac) => { const m = /^\{(.*)\|(.*)\}$/.exec(frac); return [m[1], m[2]]; };

test('2000 cards: the values are the zeros of the SHOWN denominator (brute force), kinds, shares, Sulaiman\'s card', () => {
  const cs = cards(61, 2000); const k = Object.fromEntries(KINDS.map((x) => [x, 0])); const cnt = [0, 0, 0];
  for (const it of cs) {
    k[it.kind] += 1; cnt[it.count] += 1;
    const [N, Dn] = parts(it.frac);
    const zeros = []; for (let x = -30; x <= 30; x++) if (fx(Dn)(x) === 0) zeros.push(x);
    assert.deepEqual(zeros, it.roots, it.frac);
    // no other real zero (S: x² + c > 0); a first-degree or factored denominator has at most 2
    if (it.kind === 'S') for (let x = -30; x <= 30; x += 0.25) assert.ok(fx(Dn)(x) > 0);
    if (it.kind === 'P') assert.notEqual(it.roots[0], it.roots[1]);
    assert.doesNotMatch(it.frac, /- -|\+ -/);
    // numerator: its zero is a value only on SHARED cards (D, T)
    const nz = it.kind === 'Q' ? -it.a : -Number(N.replace('x', '').replace(/\s/g, '') || 0);
    assert.equal(fx(N)(nz), 0); assert.equal(it.roots.includes(nz), !!it.shared); if (it.shared) assert.ok(['D', 'T'].includes(it.kind));
    if (!it.hole) for (const m of mathOf(lesson(it))) if (m.includes(' = ') && !m.startsWith('x =')) { const [l, r] = m.split(' = '); if (r !== '0') assert.ok([-2, 1, 4].every((x) => fx(l)(x) === fx(r)(x)), m); }
    assert.doesNotMatch(lesson(it) + solved2(it) + (why1(it) || ''), /\]\]\.|undefined/);
    if (it.count) { assert.ok(check2(it, it.roots.map(String)).ok.every(Boolean)); assert.ok(check2(it, [...it.roots].reverse().map((v) => `+${v}`)).ok.every(Boolean)); }
  }
  const tot = WEIGHTS.reduce((a, b) => a + b, 0);
  KINDS.forEach((x, i) => assert.ok(Math.abs(k[x] / 2000 - WEIGHTS[i] / tot) < 0.03, `${x} ${k[x]}`));
  for (let seed = 1; seed < 80; seed++) assert.ok(cards(seed, 8).some((it) => it.frac === '{x + 2|x^2 - 9}'));
  for (let seed = 1; seed < 80; seed++) assert.equal(cards(seed, 8).filter((it) => it.frac === '{x^2 - 9|x - 3}').length >= 1, true);
  console.log(`  ea-3-1-c answers: none ${(cnt[0] / 20).toFixed(1)}%, one ${(cnt[1] / 20).toFixed(1)}%, two ${(cnt[2] / 20).toFixed(1)}%`);
});

test('shortcuts: "x² → two" ≤ 65%, the numerator\'s zero is never a free value', () => {
  const cs = cards(62, 6000);
  const sq = cs.filter((it) => /x\^2/.test(it.frac.split('|')[1]));
  const two = sq.filter((it) => it.count === 2).length / sq.length;
  assert.ok(two <= 0.65, String(two));
  const lin = cs.filter((it) => !/x\^2/.test(it.frac.split('|')[1]));
  const one = lin.filter((it) => it.count === 1).length / lin.length;
  const blind = Math.max(...[0, 1, 2].map((c) => cs.filter((it) => it.count === c).length)) / cs.length;
  assert.ok(blind < 0.55);
  const numZero = cs.filter((it) => it.count === 1 && !it.shared).length; // a value read off the numerator: right only on SHARED
  console.log(`  ea-3-1-c shortcuts: x² → two ${(two * 100).toFixed(1)}%; no x² → one ${(one * 100).toFixed(1)}% (the rule: first degree; P breaks it); blind best ${(blind * 100).toFixed(1)}%; ${numZero} one-value cards where the numerator's zero is wrong`);
});

test('messages: step 1 never names a value; step 2 messages are true (the substituted value really is not 0)', () => {
  const seen = new Set();
  for (const it of cards(63, 2000)) {
    for (const o of OPTS) {
      if (o.key === it.count) continue;
      const t = wrong1(it, o.key); assert.ok(clean(t)); assert.doesNotMatch(t, /\]\]\./);
      for (const m of mathOf(t).filter((x) => x !== "0")) assert.ok(!it.roots.some((v) => m === String(v) || m === `x = ${v}`), `${t} names a value`);
      seen.add(`${it.kind}-${o.key}-${t.slice(0, 8)}`);
    }
    if (!it.count) continue;
    const [, Dn] = parts(it.frac);
    for (let v = -15; v <= 15; v++) {
      if (it.roots.includes(v)) continue;
      const nums = it.count === 2 ? [v, it.roots[1]] : [v];
      const t = msg2(it, 0, v, nums); assert.ok(clean(t));
      const m = mathOf(t);
      if (/המונה שווה/.test(t)) { assert.equal(v, -it.a); assert.notEqual(fx(Dn)(v), 0); seen.add('num'); }
      else { assert.equal(m[0], `x = ${v}`); assert.equal(Number(m[1]), fx(Dn)(v)); assert.notEqual(fx(Dn)(v), 0); }
    }
    if (it.count === 2) assert.match(check2(it, [String(it.roots[0]), String(it.roots[0])]).msgs[0], /פעמיים/);
    assert.match(msg2(it, 0, 2.5, [2.5]), /הציבו/);
  }
  assert.ok(seen.has('num'));
});

/* ── step 3, "שווים, חוץ ממקום אחד" (qtypes ea-3-1-e) ── */
const typed = (it, n, d = 1) => (rows3(it)[0].frac ? [[String(n), String(d)]] : [String(n / d)]);
test('step 3 comes exactly where a factor cancels: there, and only there, the fraction and the reduced form part', () => {
  let n = 0; const all = cards(64, 4000);
  for (const it of all) {
    const [N, Dn] = parts(it.frac), top = fx(N), bot = fx(Dn), both = it.roots.filter((x) => top(x) === 0);
    assert.equal(!!it.hole, both.length > 0, it.frac);                       // independent: the shown top and bottom are 0 together
    if (!it.hole) { assert.doesNotMatch(lesson(it), /שווים/); continue; }
    n += 1;
    const { at, red } = it.hole, R = fx(red);
    assert.deepEqual(both, [at]);
    for (let x = -20; x <= 20; x += 0.5) if (bot(x) !== 0) assert.ok(Math.abs(top(x) / bot(x) - R(x)) < 1e-9, `${it.frac} vs ${red} at ${x}`);
    assert.ok(Number.isFinite(R(at)) && R(at) !== 0);
    const m = /^מפרקים: \[\[(.*) = (.*)\]\]$/.exec(why3(it)); for (const x of [-3, 1, 4, 9]) assert.equal(fx(m[1])(x) + 0, fx(m[2])(x) + 0);
    assert.ok(ask3(it).includes(`[[${red}]]`) && ask3(it).includes(`x = ${at}]]`));
    // the right value, in every form
    const over = red.startsWith('{'), d = over ? Math.round(1 / R(at)) : 1, good = over ? [1, d] : [R(at), 1];
    assert.deepEqual(check3(it, typed(it, ...good)).ok, [true]);
    if (rows3(it)[0].frac) { assert.deepEqual(check3(it, [['-2', String(-2 * d)]]).ok, [true]); for (const v of [['1', ''], ['', '5']]) assert.deepEqual(check3(it, [v]), { missing: [0], note: HALF3 });
      assert.match(check3(it, [['1', '0']]).note, /המכנה לא/);
      // the sign: the minus may be missing or extra on top OR below, so the line asks for the value and blames neither
      for (const v of [['-1', String(d)], ['1', String(-d)]]) { const m = check3(it, [v]).msgs[0]; assert.match(m, /^בדקו את הסימן: כמה יוצא/); assert.ok(!/של המכנה/.test(m)); } }
    const [l, r] = mathOf(solved3(it))[0].split(' = '); assert.ok(Math.abs(fx(l)(0) - R(at)) < 1e-9 && Math.abs(fx(r)(0) - R(at)) < 1e-9, solved3(it));
    const [u, w] = mathOf(lesson(it)).at(-1).split(' = '); assert.equal(u, red); assert.ok(Math.abs(fx(w)(0) - R(at)) < 1e-9, lesson(it));
    for (const t of [why3(it)]) assert.deepEqual(lintW(t, 32), []);
    for (const t of [ask3(it), solved3(it), lesson(it)]) assert.deepEqual(lintW(t, 22), [], t);
    assert.deepEqual(check3(it, rows3(it)[0].frac ? [['', '']] : ['']), { missing: [0], note: EMPTY3 });
  }
  console.log(`  ea-3-1-e: step 3 on ${(n / 40).toFixed(1)}% of the cards`);
  assert.ok(n / all.length > 0.15 && n / all.length < 0.3);
  for (let seed = 1; seed < 200; seed++) { const s = cards(seed, 40).map((it) => it.sig); assert.ok(s.every((x, i) => !i || x !== s[i - 1])); }
});
test('step 3: every usual slip has its own line, no line writes the answer', () => {
  const seen = {}; const hit = (k, t) => { (seen[k] ||= new Set()).add(t.replace(/\[\[.*?\]\]/g, '#')); };
  for (const it of cards(65, 4000).filter((c) => c.hole)) {
    const { at, q, red } = it.hole, over = red.startsWith('{'), d = at - q;
    const slips = over ? { zero: [0, 1], bottom: [d, 1], sign: [-1, d], x: [1, at], number: [1, -q], other: [1, d + 40] }
      : { zero: [0, 1], x: [at, 1], number: [-q, 1], sign: [-d, 1], minusX: [-at - q, 1], inside: [at + q, 1], times: [-at * q, 1], other: [d + 60, 1] };
    const taken = new Set([String((over ? 1 / d : d))]);
    for (const [k, [n, m]] of Object.entries(slips)) {
      if (m === 0 || taken.has(String(n / m + 0))) continue;                 // two slips with one value: the first line wins
      taken.add(String(n / m + 0));
      const res = check3(it, typed(it, n, m)); assert.deepEqual(res.ok, [false], `${it.frac} ${k}`);
      assert.equal(res.msgs.length, 1); assert.deepEqual(lintW(res.msgs[0]), [], res.msgs[0]);
      hit(`${over ? 'over' : 'line'} ${k}`, res.msgs[0]);
      const said = mathOf(res.msgs[0]).filter((p) => p !== `x = ${at}` && p !== red && p !== '0');
      assert.ok(!said.includes(over ? `{1|${d}}` : String(d)), res.msgs[0]);
    }
  }
  for (const kind of ['over', 'line']) {
    const lines = Object.entries(seen).filter(([k]) => k.startsWith(kind)).map(([, v]) => [...v]);
    const flat = lines.flat(); assert.ok(lines.length >= 6);
    console.log(`  ${kind}: ${lines.length} slips, ${new Set(flat).size} lines`);
    assert.ok(new Set(flat).size >= lines.length);
  }
});
test('step 3: the same wrong value again is a note, not a new try; the first two steps are as they were', () => {
  const it = cards(66, 200).find((c) => c.kind === 'Q');
  assert.deepEqual(once3(it, ['99']).ok, [false]); assert.match(once3(it, [' 99 ']).note, /כבר בדקתם/); assert.deepEqual(once3(it, ['98']).ok, [false]);
  const s = cards(67, 200).find((c) => c.shared && Math.abs(c.hole.d) > 1);
  assert.deepEqual(once3(s, [['1', '60']]).ok, [false]); assert.deepEqual(once3(s, [['1', '600']]).ok, [false]); assert.ok(once3(s, [['1', '60']]).note);
  const a = cards(68, 400).find((c) => c.sig === 'Q|x - 3|3');
  assert.deepEqual(check2(a, ['3']).ok, [true]); assert.match(check2(a, ['-3']).msgs[0], /המונה שווה/); assert.match(wrong1(a, 2), /אין/); assert.match(wrong1(a, 0), /לצמצם/);
  assert.equal(ask3(a), 'אחרי הצמצום נשאר [[x + 3]]: מה הערך של הביטוי הזה כאשר [[x = 3]]?'); assert.equal(solved3(a), '[[3 + 3 = 6]]');
});
