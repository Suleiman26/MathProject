/* node --test src/topics/powers-roots/mul-div.test.mjs
   "כפל וחילוק באותו תרגיל" (qtypes pr-2-2-g): every row, solved line, closing line and message is read back
   by an independent evaluator (exact BigInt fractions; "{A|B}" is A over B; · and ÷ left to right) and must
   say only true things; the deck keeps its rules (incl. the Lead's thinning of heavy numbers); right answers
   pass in every accepted form; each mistake gets its own text, never on a right answer. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ITEMS, BASES, IDEA, makeDeck, trapVals, trap1, check, exercise, rowText, rowAria, line1, line2, lesson,
  asks, value, TEXT, countLine,
} from './mul-div.js';
import { bigOk, msg3 } from './hidden-base.js';

function seeded(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
const B = (x) => BigInt(x);
const th = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/* ── independent evaluator ── */
const gcd = (x, y) => { x = x < 0n ? -x : x; y = y < 0n ? -y : y; while (y) [x, y] = [y, x % y]; return x; };
const R = (p, q = 1n) => { if (q < 0n) { p = -p; q = -q; } const g = gcd(p, q) || 1n; return { p: p / g, q: q / g }; };
const mul = (x, y) => R(x.p * y.p, x.q * y.q), div = (x, y) => R(x.p * y.q, x.q * y.p);
const add = (x, y) => R(x.p * y.q + y.p * x.q, x.q * y.q), sub = (x, y) => R(x.p * y.q - y.p * x.q, x.q * y.q);
const eq = (x, y) => x.p === y.p && x.q === y.q;
const powR = (b, e) => (e >= 0n ? R(b.p ** e, b.q ** e) : R(b.q ** -e, b.p ** -e));
function evalMath(s) {
  const t = s.replace(/,/g, '');
  let i = 0;
  const skip = () => { while (t[i] === ' ') i++; };
  function num() { skip(); let neg = false; if (t[i] === '-') { neg = true; i++; } const m = /^\d+/.exec(t.slice(i)); if (!m) throw new Error(`num in ${s}`); i += m[0].length; return R(neg ? -B(m[0]) : B(m[0])); }
  function expo() { if (t[i] === '{') { i++; const v = sum(); skip(); i++; return v; } return num(); }
  function atom() {
    skip(); let v;
    if (t[i] === '{') { i++; const nu = sum(); skip(); if (t[i] !== '|') throw new Error(`| in ${s}`); i++; const de = sum(); skip(); if (t[i] !== '}') throw new Error(`} in ${s}`); i++; v = div(nu, de); }
    else v = num();
    if (t[i] === '^') { i++; const e = expo(); v = powR(v, e.p); }
    return v;
  }
  function prod() { let v = atom(); for (;;) { skip(); if (t[i] === '·') { i++; v = mul(v, atom()); } else if (t[i] === '÷') { i++; v = div(v, atom()); } else return v; } }
  function sum() { let v = prod(); for (;;) { skip(); if (t[i] === '+') { i++; v = add(v, prod()); } else if (t[i] === '-') { i++; v = sub(v, prod()); } else return v; } }
  const v = sum(); skip();
  if (i !== t.length) throw new Error(`rest in ${s}`);
  return v;
}
const chain = (m) => { const ps = m.split(' = ').map(evalMath); return ps.every((x) => eq(x, ps[0])) ? ps[0] : null; };
const maths = (text) => [...text.matchAll(/\[\[(.*?)\]\]/g)].map((x) => x[1]);
function claims(text) {
  const errs = [];
  for (const m of maths(text)) { try { if (chain(m) === null) errs.push(`false chain ${m}`); } catch (e) { errs.push(e.message); } }
  for (const m of text.matchAll(/\[\[([^\]]*?)\]\] (?:לבד )?הוא \[\[([^\]]*?)\]\]/g)) if (!eq(chain(m[1]), chain(m[2]))) errs.push(`הוא ${m[0]}`);
  for (const m of text.matchAll(/\[\[([^\]]*?)\]\] זה \[\[(\d+)\]\] כפול עצמו \[\[(\d+)\]\] פעמים/g)) if (!eq(chain(m[1]), powR(R(B(m[2])), B(m[3])))) errs.push(`כפול עצמו ${m[0]}`);
  return errs;
}
function hebrewOk(s) {
  const e = [];
  if (/undefined|NaN|null/.test(s)) e.push('undefined/NaN');
  if (/ {2}/.test(s)) e.push('double space');
  if (/[—–]/.test(s)) e.push('dash');
  if ((s.match(/\[\[/g) || []).length !== (s.match(/\]\]/g) || []).length) e.push('[[ ]] unbalanced');
  if (/[{}]/.test(s.replace(/\[\[.*?\]\]/g, ''))) e.push('{} outside math');
  if (/\]\]\s*[.:;,]\s*\[\[/.test(s)) e.push('punctuation between two math pieces');
  if (/\]\]\s+\[\[/.test(s)) e.push('only a space between two math pieces');
  if (/÷/.test(s)) e.push('÷');
  return e;
}
/** every plain-number exponent on screen (^7, ^{10}); sums like ^{4+5-7} are worked steps, not shown powers */
const shownExps = (s) => [...s.matchAll(/\^(?:\{(\d+)\}|(\d+))/g)].map((m) => Number(m[1] || m[2]));
const all = () => ITEMS.flatMap((it) => BASES.map((a) => ({ ...it, a })));

test('items: F1 243 + 82, F3 15 + 36; every exercise = a^e; e never shown; no trap value = e; one bare at most', () => {
  const n = (f, bare) => ITEMS.filter((i) => i.f === f && i.bare === bare).length;
  assert.deepEqual([n('F1', false), n('F1', true), n('F3', false), n('F3', true)], [243, 82, 15, 36]);
  for (const it of all()) {
    assert.ok(eq(evalMath(exercise(it)), powR(R(B(it.a)), B(it.e))), exercise(it));
    assert.ok(![it.p, it.q, it.r].includes(it.e));
    assert.ok(!Object.values(trapVals(it.f, it.p, it.q, it.r)).flat().includes(it.e));
    assert.ok([it.p, it.q, it.r].filter((x) => x === 1).length <= 1);
    assert.equal(it.bare, [it.p, it.q, it.r].includes(1));
    assert.ok(Math.max(it.p, it.q, it.r) <= 10 && it.e >= 2 && it.e <= 8);
  }
  assert.ok(bigOk(2, 16) && !bigOk(2, 17) && bigOk(10, 6) && !bigOk(10, 7));
});

test('rows, solved lines and closing lines are true; no "÷"; no shown exponent above 10', () => {
  for (const it of all()) {
    const row = rowText(it), l1 = line1(it), L = lesson(it);
    assert.ok(chain(l1) !== null, l1);
    for (const m of maths(L)) assert.ok(chain(m) !== null, L);
    assert.deepEqual(hebrewOk(L), [], L);
    assert.deepEqual(hebrewOk(`[[${row}]] ו-[[${l1}]]`), [], row);
    if (asks(it)) { assert.ok(chain(line2(it)) !== null); assert.ok(L.includes(`= ${th(value(it))}]]`)); }
    else assert.ok(!L.includes(`= ${th(value(it))}`));
    for (const x of [...shownExps(row), ...shownExps(l1), ...shownExps(L)]) assert.ok(x <= 10, `exponent ${x}: ${L}`);
    assert.ok(!/undefined|NaN/.test(rowAria(it)));
  }
  for (const s of [TEXT.title, TEXT.intro, TEXT.big, TEXT.noteExp, TEXT.noteVal, countLine(1), countLine(7)]) assert.deepEqual(hebrewOk(s), [], s);
});

test('the idea: first card only with the flag; its traps and texts', () => {
  assert.deepEqual(makeDeck(seeded(1), { idea: true })(), { ...IDEA });
  const d = makeDeck(seeded(1));
  for (let i = 0; i < 200; i++) { const c = d(); assert.ok(!(c.a === 3 && c.f === 'F1' && c.p === 4 && c.q === 5 && c.r === 7 && i === 0)); }
  const it = { ...IDEA };
  assert.equal(exercise(it), '{3^4 · 3^5|3^7}');
  assert.equal(lesson(it), 'במונה מחברים את המעריכים, ואת המעריך שבמכנה מחסרים: [[{3^4 · 3^5|3^7} = 3^{4+5-7} = 3^2 = 9]].');
  assert.equal(check(it, 1, '16').msg, '[[3^7]] נמצא במכנה, ולכן מחסרים את המעריך [[7]], ולא מחברים אותו.');
  assert.equal(check(it, 1, '13').msg, 'בכפל חזקות עם אותו בסיס מחברים את המעריכים, ולא כופלים אותם.');
  assert.equal(check(it, 1, '9').msg, 'גם [[3^7]] שבמכנה נכנס לחשבון: מחלקים בו, ולכן מחסרים את המעריך שלו.');
  assert.equal(check(it, 1, '3', 0).msg, 'בדקו שוב: מה עושים עם המעריכים בכפל חזקות, ומה בחילוק?');
  assert.equal(check(it, 1, '3', 1).msg, 'במונה מחברים את המעריכים, ואת המעריך שבמכנה מחסרים: [[4 + 5 - 7]].');
  assert.ok(check(it, 1, ' +2 ').ok && check(it, 1, '02').ok);
  assert.equal(check(it, 1, '2.0').note, 'כתבו בתיבה רק את המעריך, מספר שלם אחד.');
  assert.ok(check(it, 1, '  ').empty);
  assert.equal(check(it, 2, '6').msg, '[[3^2]] זה [[3]] כפול עצמו [[2]] פעמים, ולא [[3 · 2]].');
  assert.equal(check(it, 2, '27').msg, '[[27]] הוא [[3^3]]: יש כפל אחד ב-[[3]] יותר מדי.');
  assert.equal(check(it, 2, '3').msg, '[[3]] הוא [[3^1]]: חסר כפל אחד ב-[[3]].');
  assert.equal(check(it, 2, '8').msg, 'בדקו שוב את החישוב: [[3^2]] זה [[3]] כפול עצמו [[2]] פעמים.');
  assert.equal(check(it, 2, '3^2').note, 'כתבו מספר שלם אחד, בלי פעולות חשבון.');
  assert.ok(check(it, 2, '9').ok);
});

test('other forms: F3 den / prod (negative x) / all with the bare note; bare above and below the bar', () => {
  const f3 = { a: 2, f: 'F3', p: 9, q: 2, r: 4, e: 3, bare: false };
  assert.ok(ITEMS.some((i) => i.f === 'F3' && i.p === 9 && i.q === 2 && i.r === 4));
  assert.equal(check(f3, 1, '7').msg, 'במכנה יש כפל: [[2^2 · 2^4 = 2^{2+4} = 2^6]]. מחלקים בכל המכנה, ולכן מחסרים את שני המעריכים.');
  assert.equal(check(f3, 1, '1').trap, 'prod'); // 9 − 2·4
  assert.equal(check(f3, 1, '−1').trap, 'generic'); // a negative x is a counted try like any other
  const neg = { a: 2, f: 'F3', p: 8, q: 3, r: 3, e: 2, bare: false };
  assert.ok(ITEMS.some((i) => i.f === 'F3' && i.p === 8 && i.q === 3 && i.r === 3));
  assert.equal(check(neg, 1, '−1').trap, 'prod'); // 8 − 3·3, typed with the keypad's minus
  assert.equal(check(f3, 1, '15').msg, '[[2^2 · 2^4]] נמצא במכנה, ולכן מחסרים את שני המעריכים, ולא מחברים אותם.');
  const below = ITEMS.find((i) => i.f === 'F3' && i.bare && i.r === 1 && i.p === 6 && i.q === 2);
  const b = { ...below, a: 5 };
  assert.equal(lesson(b), '[[5]] לבד הוא [[5^1]], ולכן מחשבים כך: [[{5^6|5^2 · 5} = 5^{6-2-1} = 5^3 = 125]].');
  assert.equal(check(b, 1, '4').trap, 'bare');
  assert.equal(check(b, 1, '9').msg, '[[5^2 · 5]] נמצא במכנה, ולכן מחסרים את שני המעריכים, ולא מחברים אותם. שימו לב: [[5]] לבד הוא [[5^1]].');
  const above = { ...ITEMS.find((i) => i.f === 'F1' && i.bare && i.p === 1), a: 3 };
  assert.equal(check(above, 1, String(above.e - 1)).msg, '[[3]] לבד הוא [[3^1]]: גם המעריך [[1]] נכנס לחשבון.');
  const step2 = { a: 10, f: 'F1', p: 3, q: 10, r: 7, e: 6, bare: false };
  for (const s of ['1,000,000', '1000000', '1 000 000']) assert.ok(check(step2, 2, s).ok, s);
  assert.ok(check({ a: 9, e: 5 }, 2, '59,049').ok && check({ a: 10, e: 3 }, 2, '1 000').ok);
});

test('prod / divx only when x is not one of the card\'s own exponents (advisor fix 2)', () => {
  let moved = 0;
  for (const it of ITEMS) {
    const tv = trapVals(it.f, it.p, it.q, it.r);
    for (const k of ['prod', 'divx']) for (const x of tv[k] || []) {
      const t = trap1(it, x);
      if ([it.p, it.q, it.r].includes(x)) { assert.ok(t !== 'prod' && t !== 'divx'); moved++; }
    }
  }
  assert.ok(moved > 0);
  const c = ITEMS.find((i) => i.f === 'F1' && i.p === 2 && i.q === 7 && i.r === 3);
  assert.ok(c);
  assert.equal(trap1(c, 3), 'generic');
});

test('fuzz: right exactly when right; every message true, never shows e, 1st generic without math', () => {
  const IN1 = []; for (let x = -30; x <= 120; x++) IN1.push(String(x));
  IN1.push('', ' ', '+5', '05', '−3', '2.0', '3^2', 'x', '1/2', '2 3');
  let n = 0;
  for (const it of all()) {
    for (const src of IN1) for (const wb of [0, 1]) {
      const r = check(it, 1, src, wb);
      if (r.empty || r.note) continue;
      n++;
      const x = Number(src.replace('−', '-').trim());
      assert.equal(!!r.ok, x === it.e, `${exercise(it)} ${src}`);
      if (r.ok) continue;
      assert.ok(!eq(powR(R(B(it.a)), B(x)), evalMath(exercise(it))));
      assert.deepEqual(claims(r.msg), [], r.msg);
      assert.deepEqual(hebrewOk(r.msg), [], r.msg);
      for (const m of maths(r.msg)) assert.ok(m.trim() !== String(it.e) || m.trim() === String(it.a), `answer shown: ${r.msg}`);
      if (r.trap === 'generic' && wb === 0) assert.ok(!/\[\[/.test(r.msg));
      if (r.trap === 'generic' && wb === 1) assert.ok(eq(evalMath(maths(r.msg)[0]), R(B(it.e))));
      for (const v of shownExps(r.msg)) assert.ok(v <= 10, r.msg);
    }
    if (!asks(it)) continue;
    const V = value(it);
    const IN2 = new Set([String(it.a * it.e), th(V / B(it.a)), th(V * B(it.a)), String(V + 1n), String(V - 1n), '0', '1', '-9']);
    for (let v = 0; v <= 300; v++) IN2.add(String(v));
    for (const src of IN2) {
      const r = check(it, 2, src);
      if (r.empty || r.note) continue;
      assert.equal(!!r.ok, B(src.replace(/,/g, '')) === V, src);
      if (r.ok) continue;
      assert.equal(r.msg, msg3({ a: it.a, s: it.e }, B(src.replace(/,/g, ''))));
      assert.deepEqual(claims(r.msg), [], r.msg);
      assert.deepEqual(hebrewOk(r.msg), [], r.msg);
      for (const v of shownExps(r.msg)) assert.ok(v <= 10, r.msg);
    }
  }
  assert.ok(n > 900000);
});

test('deck: forms, bare, exponents, bases, no repeats; heavy numbers thinned (Lead ruling)', () => {
  const S = 20, N = 5000;
  let tot = 0, f3 = 0, bare = 0, heavy = 0, asked = 0;
  const es = {}, bases = {};
  for (let s = 1; s <= S; s++) {
    const d = makeDeck(seeded(s * 104729));
    let prev = null; const win = [];
    for (let i = 0; i < N; i++) {
      const c = d(); tot++;
      if (c.f === 'F3') f3++;
      if (c.bare) bare++;
      if (asks(c)) { asked++; if (c.a !== 10 && value(c) > 10000n) heavy++; } // base 10 is only zeros
      es[c.e] = (es[c.e] || 0) + 1; bases[c.a] = (bases[c.a] || 0) + 1;
      if (prev) assert.notEqual(prev.a, c.a);
      const k = `${c.f},${c.p},${c.q},${c.r}`;
      assert.ok(!win.includes(k));
      win.push(k); if (win.length > 10) win.shift();
      prev = c;
    }
  }
  assert.ok(Math.abs(f3 / tot - 0.27) <= 0.02, `F3 ${f3 / tot}`);
  assert.ok(Math.abs(bare / tot - 0.2) <= 0.01, `bare ${bare / tot}`);
  // the thinning moves weight to small exponents: e 2–4 measured 20.1–20.8% (16.4–16.8% without it)
  for (const [e, k] of Object.entries(es)) assert.ok(k / tot <= 0.215, `e ${e} ${k / tot}`);
  for (const k of Object.values(bases)) assert.ok(k / tot > 0.09 && k / tot < 0.13);
  assert.ok(heavy / tot < 0.065, `heavy ${heavy / tot}`);  // asked and above 10,000: 5.4% (11.9% without the thinning)
  assert.ok(asked / tot > 0.75, `asked ${asked / tot}`);
});
