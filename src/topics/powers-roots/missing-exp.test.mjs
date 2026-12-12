/* node --test src/topics/powers-roots/missing-exp.test.mjs
   "המעריך החסר" (qtypes pr-2-2-b): every row, solved line, closing line and message is read back by an
   independent evaluator (exact BigInt fractions; "{A|B}" is A over B) and must say only true things;
   the deck keeps its rules; right answers pass in every accepted form; each mistake gets its own text. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  POOL, BASES, IDEA, makeDeck, answerOf, shownOf, isBare, rowText, rowParts, rowAria, solvedLine, lesson,
  check, evalText, ruleTail, TEXT, countLine, powB,
} from './missing-exp.js';

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const B = (x) => BigInt(x);

/* ── an independent evaluator of the [[math]]: rationals, {A|B}, ^, + and - ── */
const gcd = (x, y) => { x = x < 0n ? -x : x; y = y < 0n ? -y : y; while (y) [x, y] = [y, x % y]; return x; };
const R = (p, q = 1n) => { if (q < 0n) { p = -p; q = -q; } const g = gcd(p, q) || 1n; return { p: p / g, q: q / g }; };
const div = (x, y) => R(x.p * y.q, x.q * y.p);
const add = (x, y) => R(x.p * y.q + y.p * x.q, x.q * y.q);
const sub = (x, y) => R(x.p * y.q - y.p * x.q, x.q * y.q);
const eq = (x, y) => x.p === y.p && x.q === y.q;
const lt = (x, y) => x.p * y.q < y.p * x.q;
const powR = (b, e) => (e >= 0n ? R(b.p ** e, b.q ** e) : R(b.q ** -e, b.p ** -e));
const ONE = R(1n);
function evalMath(s) {
  const t = s;
  let i = 0;
  const skip = () => { while (t[i] === ' ') i++; };
  function num() { skip(); const m = /^\d+/.exec(t.slice(i)); if (!m) throw new Error(`num in ${s}`); i += m[0].length; return R(B(m[0])); }
  function atom() {
    skip();
    let v;
    if (t[i] === '{') { i++; const a = sum(); skip(); if (t[i] !== '|') throw new Error(`| in ${s}`); i++; const b = sum(); skip(); if (t[i] !== '}') throw new Error(`} in ${s}`); i++; v = div(a, b); }
    else v = num();
    if (t[i] === '^') {
      i++;
      let e;
      if (t[i] === '{') { i++; e = sum(); if (t[i] !== '}') throw new Error(`exp } in ${s}`); i++; } else e = num();
      v = powR(v, e.p);
    }
    return v;
  }
  function sum() { let v = atom(); for (;;) { skip(); if (t[i] === '+') { i++; v = add(v, atom()); } else if (t[i] === '-') { i++; v = sub(v, atom()); } else return v; } }
  const v = sum(); skip();
  if (i !== t.length) throw new Error(`rest in ${s}`);
  return v;
}
const chain = (m) => { const p = m.split(' = ').map(evalMath); for (let k = 1; k < p.length; k++) if (!eq(p[0], p[k])) return null; return p[0]; };
const maths = (text) => [...text.matchAll(/\[\[(.*?)\]\]/g)].map((x) => x[1]);
function claims(text) {
  const errs = [];
  for (const m of maths(text)) { try { if (chain(m) === null) errs.push(`false chain ${m}`); } catch (e) { errs.push(e.message); } }
  for (const m of text.matchAll(/\[\[([^\]]*?)\]\], ולא \[\[([^\]]*?)\]\]/g)) if (eq(chain(m[1]), chain(m[2]))) errs.push(`ולא equal ${m[0]}`);
  for (const m of text.matchAll(/\[\[([^\]]*?)\]\] קטן מ-1/g)) if (!lt(chain(m[1]), ONE)) errs.push(`not < 1 ${m[0]}`);
  for (const m of text.matchAll(/\[\[([^\]]*?)\]\] גדול מ-1/g)) if (!lt(ONE, chain(m[1]))) errs.push(`not > 1 ${m[0]}`);
  for (const m of text.matchAll(/\[\[([^\]]*?)\]\] לבד הוא \[\[([^\]]*?)\]\]/g)) if (!eq(chain(m[1]), chain(m[2]))) errs.push(`לבד ${m[0]}`);
  return errs;
}
function hebrewOk(s) {
  const e = [];
  if (/undefined|NaN|null/.test(s)) e.push('undefined/NaN');
  if (/ {2}/.test(s)) e.push('double space');
  if (/[—–]/.test(s)) e.push('dash');
  if ((s.match(/\[\[/g) || []).length !== (s.match(/\]\]/g) || []).length) e.push('[[ ]]');
  if (/[{}]/.test(s.replace(/\[\[.*?\]\]/g, ''))) e.push('{} outside math');
  if (/\]\]\s*[.:;,]\s*\[\[/.test(s)) e.push('punctuation between two math pieces');
  if (/\]\]\s+\[\[/.test(s)) e.push('two math pieces with only a space between');
  if (/÷/.test(s)) e.push('÷');
  return e;
}

const ALL = [];
for (const fam of ['DV', 'DS']) for (const k of ['plain', 'bare']) for (const t of POOL[fam][k]) for (const a of BASES) for (const flip of [false, true]) ALL.push({ ...t, a, fam, flip, bare: k === 'bare' });

test('items: 68 DV triples (52 + 16), 40 DS (32 + 8); the law holds; shown exponents 1–10', () => {
  assert.equal(POOL.DV.plain.length, 52); assert.equal(POOL.DV.bare.length, 16);
  assert.equal(POOL.DS.plain.length, 32); assert.equal(POOL.DS.bare.length, 8);
  for (const it of ALL) {
    assert.equal(powB(it.a, it.n), powB(it.a, it.m) * powB(it.a, it.r));
    assert.notEqual(it.m, it.r);
    const shown = shownOf(it);
    assert.ok(!shown.includes(answerOf(it)), `answer shown ${rowText(it)}`);
    assert.ok(shown.every((e) => e >= 1 && e <= 10), `no shown exponent above 10: ${rowText(it)}`);
    assert.equal(it.bare, isBare(it.fam, it));
  }
});

test('only the answer makes the row true (x 1–999)', () => {
  for (const it of ALL) {
    const ans = answerOf(it);
    for (let x = 1; x <= 999; x++) {
      const [L, Rr] = rowText(it).replace('?', `{${x}}`).split(' = ');
      assert.equal(eq(evalMath(L), evalMath(Rr)), x === ans, `${rowText(it)} x=${x}`);
      if (x > 40) x += 11;
    }
    assert.ok(check(it, String(ans), 0).ok);
  }
});

test('row parts, aria, solved line and closing line', () => {
  for (const it of ALL) {
    const p = rowParts(it);
    assert.equal(p.num === null, it.fam === 'DV');
    assert.equal(p.den === null, it.fam === 'DS');
    assert.ok(chain(solvedLine(it)) !== null, solvedLine(it));
    const ls = lesson(it);
    const last = maths(ls).pop().split(' = ');
    assert.equal(Number(last[last.length - 1]), answerOf(it), ls);
    assert.deepEqual(claims(ls), [], ls);
    assert.deepEqual(hebrewOk(ls), [], ls);
    assert.equal(/לבד הוא/.test(ls), isBare(it.fam, it), ls);
    assert.ok(!/÷/.test(rowText(it)) && !/÷/.test(solvedLine(it)));
    assert.ok(!/undefined|NaN/.test(rowAria(it)), rowAria(it));
  }
  assert.equal(rowAria(IDEA), 'שבר: במונה 5 בחזקת מעריך חסר, במכנה 5 בחזקת 4. השבר שווה 5 בחזקת 9');
  assert.equal(rowAria({ a: 5, n: 9, m: 2, r: 7, fam: 'DS', flip: false }), 'שבר: במונה 5 בחזקת 9, במכנה 5 בחזקת מעריך חסר. השבר שווה 5 בחזקת 7');
  assert.equal(rowText({ a: 10, n: 10, m: 4, r: 6, fam: 'DS', flip: true }), '10^6 = {10^{10}|10^?}');
  assert.equal(solvedLine(IDEA), '{5^{13}|5^4} = 5^{13-4} = 5^9');
  assert.equal(lesson(IDEA), 'מהמעריך החסר מחסרים [[4]] ונשאר [[9]], ולכן הוא [[9 + 4 = 13]].');
  assert.equal(lesson({ a: 5, n: 9, m: 2, r: 7, fam: 'DS' }), 'מ-[[9]] מחסרים את המעריך החסר ונשאר [[7]], ולכן הוא [[9 - 7 = 2]].');
  assert.equal(lesson({ a: 5, n: 5, m: 1, r: 4, fam: 'DV' }), '[[5]] לבד הוא [[5^1]]: מהמעריך החסר מחסרים [[1]] ונשאר [[4]], ולכן הוא [[4 + 1 = 5]].');
  assert.equal(lesson({ a: 5, n: 5, m: 4, r: 1, fam: 'DV' }), '[[5]] לבד הוא [[5^1]]: מהמעריך החסר מחסרים [[4]] ונשאר [[1]], ולכן הוא [[1 + 4 = 5]].');
});

test('the idea card: texts verbatim', () => {
  assert.equal(check(IDEA, '5', 0).msg, '[[{5^5|5^4} = 5^{5-4} = 5^1]], ולא [[5^9]].');
  assert.equal(check(IDEA, '9', 1).msg, '[[{5^9|5^4} = 5^{9-4} = 5^5]], ולא [[5^9]]. צריך מעריך שאם מחסרים ממנו [[4]], נשאר [[9]].');
  assert.equal(check(IDEA, '4', 0).msg, '[[{5^4|5^4} = 1]], ולא [[5^9]].');
  assert.equal(check(IDEA, '2', 0).msg, '[[{5^2|5^4}]] קטן מ-1, אבל [[5^9]] גדול מ-1.');
  assert.deepEqual(check(IDEA, '0', 0), { note: TEXT.pos });
  assert.deepEqual(check(IDEA, '-3', 0), { note: TEXT.pos });
  assert.deepEqual(check(IDEA, '2^3', 0), { note: TEXT.note });
  for (const s of ['1.5', '1/2', '13x', '1 3']) assert.deepEqual(check(IDEA, s, 0), { note: TEXT.note }, s);
  assert.deepEqual(check(IDEA, '', 0), { empty: true });
  assert.deepEqual(check(IDEA, '   ', 2), { empty: true });
  for (const s of ['13', ' 13 ', '+13', '013', '‎13‏']) assert.ok(check(IDEA, s, 0).ok, s);
  const ds = { a: 5, n: 7, m: 4, r: 3, fam: 'DS' };
  assert.equal(check(ds, '10', 0).msg, '[[{5^7|5^{10}}]] קטן מ-1, אבל [[5^3]] גדול מ-1.');
  assert.equal(check(ds, '2', 1).msg, '[[{5^7|5^2} = 5^{7-2} = 5^5]], ולא [[5^3]]. צריך מעריך שאם מחסרים אותו מ-[[7]], נשאר [[3]].');
});

test('bare cards: the bare trap, and the rule line followed by the bare note', () => {
  const dvM1 = { a: 2, n: 3, m: 1, r: 2, fam: 'DV' };   // {2^□|2} = 2^2, typed r
  assert.equal(check(dvM1, '2', 0).msg, '[[{2^2|2} = 2^{2-1} = 2^1]], ולא [[2^2]]. שימו לב: [[2]] לבד הוא [[2^1]].');
  const dvR1 = { a: 2, n: 3, m: 2, r: 1, fam: 'DV' };   // {2^□|2^2} = 2, typed m
  assert.equal(check(dvR1, '2', 0).msg, '[[{2^2|2^2} = 1]], ולא [[2]]. שימו לב: [[2]] לבד הוא [[2^1]].');
  const dsR1 = { a: 2, n: 3, m: 2, r: 1, fam: 'DS' };   // {2^3|2^□} = 2, typed n
  assert.equal(check(dsR1, '3', 0).msg, '[[{2^3|2^3} = 1]], ולא [[2]]. שימו לב: [[2]] לבד הוא [[2^1]].');
  assert.equal(check(dsR1, '3', 2).msg, check(dsR1, '3', 0).msg, 'a bare trap never carries the rule');
  const b = { a: 5, n: 5, m: 1, r: 4, fam: 'DV' };
  assert.equal(check(b, '7', 1).msg, '[[{5^7|5} = 5^{7-1} = 5^6]], ולא [[5^4]]. צריך מעריך שאם מחסרים ממנו [[1]], נשאר [[4]]. שימו לב: [[5]] לבד הוא [[5^1]].');
});

test('fuzz: every verdict, every text true, no answer in an error text, the rule never on the 1st try', () => {
  const INPUTS = [];
  for (let x = -30; x <= 120; x++) INPUTS.push(String(x));
  INPUTS.push('999', '−3', '+7', '07', ' 13 ', '', '  ', '1.5', '2^3', '13x', '1/2', '٣', '1 3');
  const traps = {};
  for (const it of ALL) {
    const ans = answerOf(it);
    for (const src of INPUTS) {
      for (const wb of [0, 1, 2]) {
        const r = check(it, src, wb);
        if (r.empty || r.note) continue;
        const x = Number(String(src).replace('−', '-').trim());
        assert.equal(!!r.ok, x === ans, `${rowText(it)} x=${src}`);
        if (r.ok) continue;
        traps[r.trap] = (traps[r.trap] || 0) + 1;
        assert.deepEqual(claims(r.msg), [], r.msg);
        assert.deepEqual(hebrewOk(r.msg), [], r.msg);
        // the first math piece is the student's own fraction with his x
        const his = it.fam === 'DV' ? div(powR(R(B(it.a)), B(x)), powR(R(B(it.a)), B(it.m))) : div(powR(R(B(it.a)), B(it.n)), powR(R(B(it.a)), B(x)));
        assert.ok(eq(evalMath(maths(r.msg)[0].split(' = ')[0]), his), r.msg);
        assert.ok(!eq(his, powR(R(B(it.a)), B(it.r))), 'a wrong verdict on a true side');
        assert.ok(!maths(r.msg).some((s) => s.trim() === String(ans) && s.trim() !== String(it.a)), `answer shown: ${r.msg}`);
        if (wb === 0) assert.ok(!/צריך מעריך/.test(r.msg), r.msg);
        if (r.trap !== 'eval') assert.ok(isBare(it.fam, it));
        if (r.trap === 'eval') assert.equal(r.msg, evalText(it, x) + (wb ? ruleTail(it) + (isBare(it.fam, it) ? ` שימו לב: [[${it.a}]] לבד הוא [[${it.a}^1]].` : '') : ''));
      }
    }
  }
  assert.ok(traps.eval > 0 && traps.bareRes > 0 && traps.bareDiv > 0);
});

test('fixed texts', () => {
  for (const s of [TEXT.title, TEXT.intro, TEXT.label, TEXT.note, TEXT.pos, countLine(1), countLine(7)]) assert.deepEqual(hebrewOk(s), [], s);
  assert.equal(TEXT.intro, 'השלימו את המעריך החסר, כך שהשוויון יהיה נכון.');
  assert.equal(countLine(1), 'פתרתם תרגיל אחד');
  assert.equal(countLine(3), 'פתרתם 3 תרגילים');
});

test('deck: idea first only with the flag; mix, no repeats, no answer above 15%', () => {
  const d0 = makeDeck(seeded(3), { idea: true })();
  assert.deepEqual({ ...d0 }, { ...IDEA });
  let forced = 0;
  for (let s = 1; s <= 200; s++) { const c = makeDeck(seeded(s))(); if (c.a === 5 && c.n === 13 && c.m === 4 && c.fam === 'DV' && !c.flip) forced++; }
  assert.ok(forced < 5, 'the idea card is not forced without the flag');
  const st = { dv: 0, bare: 0, flip: 0, ans: {}, tot: 0, big: 0 };
  for (let s = 1; s <= 20; s++) {
    const deck = makeDeck(seeded(s * 7919), { idea: s === 1 });
    let prev = null; const win = [];
    for (let i = 0; i < 5000; i++) {
      const it = deck(); st.tot++;
      if (it.fam === 'DV') st.dv++;
      if (it.bare) st.bare++;
      if (it.flip) st.flip++;
      if (shownOf(it).some((e) => e > 10)) st.big++;
      const a = answerOf(it); st.ans[a] = (st.ans[a] || 0) + 1;
      assert.equal(it.bare, isBare(it.fam, it));
      if (prev) assert.notEqual(prev.a, it.a, 'same base twice');
      const key = `${it.fam},${it.n},${it.m}`;
      assert.ok(!win.includes(key), 'repeat within 8');
      win.push(key); if (win.length > 8) win.shift();
      prev = it;
    }
  }
  const pc = (v) => v / st.tot;
  assert.ok(Math.abs(pc(st.dv) - 0.5) < 0.01, `DV ${pc(st.dv)}`);
  assert.ok(Math.abs(pc(st.bare) - 0.2) < 0.01, `bare ${pc(st.bare)}`);
  assert.ok(Math.abs(pc(st.flip) - 0.25) < 0.015, `flip ${pc(st.flip)}`);
  assert.equal(st.big, 0, 'no shown exponent above 10');
  assert.ok(Math.max(...Object.values(st.ans)) / st.tot <= 0.15, 'an answer above 15%');
});
