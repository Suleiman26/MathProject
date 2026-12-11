/* node --test src/topics/powers-roots/hidden-base.test.mjs
   "בסיס מוסתר" (qtypes pr-2-1-b): every shown exercise is evaluated by an independent BigInt reader of
   the shown string and must equal a^(n+k); the deck keeps its rules; right answers pass in every accepted
   form; each mistake gets its own text; no text has holes. */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ITEMS, PAIRS, BAG, makeDeck, bigOk, maxExp, waysOf, exercise, exerciseAria, factors, rowHead, doneLine, lesson,
  readInt, check, trap1, trap2, trap3, msg1, msg2, msg3, asksValue, value, TEXT, NOTE, countLine, th,
} from "./hidden-base.js";

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const ALL = [...ITEMS.P, ...ITEMS.W];
const find = (a, N, n, numLeft) => ALL.find((i) => i.a === a && i.N === N && i.n === n && i.numLeft === numLeft);
const B = (x) => BigInt(x);

/* ── An independent reader of "2^5 · 8", "10,000 · 10^{5}", "2^5 · 2^3 = 2^{5+3} = 2^8 = 256" ── */
function term(src) {
  const m = /^(\d{1,3}(?:,\d{3})*|\d+)(?:\^(?:\{([\d+]+)\}|(\d)))?$/.exec(src.trim());
  assert.ok(m, `cannot read "${src}"`);
  const base = B(m[1].replace(/,/g, ""));
  const e = m[2] ? m[2].split("+").reduce((x, y) => x + B(y), 0n) : B(m[3] || "1");
  if (m[2] && !m[2].includes("+")) assert.ok(m[2].length > 1, `braces around one digit in ${src}`);
  return base ** e;
}
const product = (src) => src.split("·").map(term).reduce((v, x) => v * x, 1n);
const mathOf = (text) => [...text.matchAll(/\[\[(.*?)\]\]/g)].map((m) => m[1]);
function clean(t) {
  assert.ok(typeof t === "string" && t.length, "empty text");
  assert.ok(!/undefined|NaN|null|\{\}| {2}/.test(t), `hole in: ${t}`);
  assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length, `[[ ]] in: ${t}`);
}

test("the table: 88 P + 68 W items; one way / two ways; the exclusions", () => {
  assert.equal(ITEMS.P.length, 88);
  assert.equal(ITEMS.W.length, 68);
  assert.equal(new Set(ALL.map((i) => i.id)).size, ALL.length);
  for (const [fam, a, N] of PAIRS) {
    const ways = waysOf(N);
    if (fam === "P") assert.equal(ways.length, 1, `${N} one way`); else assert.ok(ways.length >= 2, `${N} two ways`);
    assert.ok(ways.some(([b]) => b === a), `${N} is a power of ${a}`);
  }
  for (const it of ALL) {
    assert.equal(B(it.a) ** B(it.k), B(it.N), it.id);
    assert.ok(it.k >= 2, it.id);
    assert.ok(!(it.n === 2 && it.k === 2), `n = k = 2: ${it.id}`);
    assert.notEqual(it.n * it.k, it.n + it.N, `n·k = n + N: ${it.id}`);
    // the shown exercise, read back exactly
    assert.equal(product(exercise(it)), B(it.a) ** B(it.n + it.k), exercise(it));
    assert.equal(product(factors(it)), B(it.a) ** B(it.s), factors(it));
  }
  for (const [a, N, n] of [[2, 4, 4], [2, 8, 4], [2, 32, 8]]) assert.ok(!ALL.some((i) => i.a === a && i.N === N && i.n === n), `${a},${N},${n} out`);
  assert.equal(ALL.filter((i) => i.numLeft).length, ALL.length / 2);
});

test("bigOk is the chapter's rule (Topic.jsx:220-221)", () => {
  assert.ok(bigOk(2, 16)); assert.ok(!bigOk(2, 17));
  assert.ok(bigOk(10, 6)); assert.ok(!bigOk(10, 7));
  assert.ok(bigOk(7, 5)); assert.ok(!bigOk(7, 6));
  assert.equal(maxExp(10), 6); assert.equal(maxExp(2), 16);
  const asked = ALL.filter(asksValue);
  assert.ok(asked.every((i) => value(i) <= 1000000n));
  const max = asked.reduce((m, i) => (value(i) > m ? value(i) : m), 0n);
  assert.equal(max, 1000000n);
});

test("the idea's two examples are items and read as in the idea", () => {
  const e1 = find(2, 8, 5, false), e2 = find(3, 9, 4, true);
  assert.ok(e1 && e2);
  assert.equal(exercise(e1), "2^5 · 8");
  assert.equal(exercise(e2), "9 · 3^4");
  assert.equal(lesson(e1), "[[8]] הוא [[2^3]], ולכן [[2^5 · 8 = 2^5 · 2^3 = 2^8 = 256]].");
  assert.equal(lesson(e2), "[[9]] הוא [[3^2]], ולכן [[9 · 3^4 = 3^2 · 3^4 = 3^6 = 729]].");
  assert.equal(doneLine(e1, 1), "8 = 2^3");
  assert.equal(doneLine(e1, 2), "2^5 · 2^3 = 2^{5+3} = 2^8");
  assert.equal(doneLine(e1, 3), "2^8 = 256");
  assert.equal(doneLine(e2, 2), "3^2 · 3^4 = 3^{2+4} = 3^6");
  assert.equal(exerciseAria(e1), "2 בחזקת 5 כפול 8");
  const big = find(10, 10000, 5, false);
  assert.ok(!asksValue(big));
  assert.equal(exercise(big), "10^5 · 10,000");
  assert.equal(lesson(big), "[[10,000]] הוא [[10^4]], ולכן [[10^5 · 10,000 = 10^5 · 10^4 = 10^9]].");
});

test("every line is exact: the solved lines and the closing line read back to the same number", () => {
  for (const it of ALL) {
    const want = B(it.a) ** B(it.s);
    const d1 = doneLine(it, 1).split(" = ");
    assert.equal(term(d1[0]), term(d1[1]), doneLine(it, 1));
    for (const side of doneLine(it, 2).split(" = ")) assert.equal(product(side), want, doneLine(it, 2));
    if (asksValue(it)) for (const side of doneLine(it, 3).split(" = ")) assert.equal(product(side), want, doneLine(it, 3));
    const L = lesson(it); clean(L);
    const chain = mathOf(L)[2].split(" = ");
    for (const side of chain) assert.equal(product(side), want, L);
    assert.equal(chain.length, asksValue(it) ? 4 : 3, L);
    for (const s of [1, 2, 3]) clean(rowHead(it, s));
  }
});

test("deck: 20 seeds × 5,000 — P 60%, sides 50%, guessing stays low, no repeats", () => {
  const T = 20 * 5000;
  let P = 0, left = 0, k2 = 0, kEqN = 0, rep = 0, same = 0;
  for (let sd = 1; sd <= 20; sd++) {
    const next = makeDeck(seeded(sd));
    const last = []; let prev = null;
    for (let i = 0; i < 5000; i++) {
      const it = next();
      if (it.fam === "P") P++;
      if (it.numLeft) left++;
      if (it.k === 2) k2++;
      if (it.k === it.n) kEqN++;
      if (last.includes(it.id)) rep++;
      last.push(it.id); if (last.length > 9) last.shift();
      if (prev && prev.a === it.a && prev.N === it.N) same++;
      prev = it;
    }
  }
  assert.ok(Math.abs(P / T - 0.6) < 0.01, `P ${P / T}`);
  assert.ok(Math.abs(left / T - 0.5) < 0.01, `left ${left / T}`);
  assert.ok(k2 / T <= 0.40, `"always 2" ${k2 / T}`);
  assert.ok(kEqN / T <= 0.25, `"copy n" ${kEqN / T}`);
  assert.equal(rep, 0, "an item twice within 10");
  assert.equal(same, 0, "the same number twice in a row");
  assert.deepEqual([...BAG].sort(), ["P", "P", "P", "W", "W"]);
  // step 2 "add the two numbers you see" is never right
  assert.ok(ALL.every((i) => i.n + i.N !== i.s));
});

test("reading: accepted forms, format notes, empty", () => {
  assert.equal(readInt("3").v, 3n);
  assert.equal(readInt(" 3 ").v, 3n);
  assert.equal(readInt("+3").v, 3n);
  assert.equal(readInt("03").v, 3n);
  assert.equal(readInt("‎3‏").v, 3n);
  assert.equal(readInt("−2").v, -2n);
  assert.equal(readInt("16,384", true).v, 16384n);
  assert.equal(readInt("16 384", true).v, 16384n);
  assert.equal(readInt("1,000,000", true).v, 1000000n);
  assert.ok(readInt("16,384").format, "no groups in an exponent box");
  for (const s of ["2^3", "2³", "3.0", "1/2", "3+5", "10,00", "x"]) {
    assert.ok(readInt(s, true).format, s);
  }
  assert.ok(readInt("").empty); assert.ok(readInt("   ").empty);
  const it = find(2, 8, 5, false);
  assert.deepEqual(check(it, 1, ""), { empty: true });
  assert.equal(check(it, 1, "2^3").format, NOTE.exp);
  assert.equal(check(it, 2, "5+3").format, NOTE.exp);
  assert.equal(check(it, 3, "2·128").format, NOTE.value);
  assert.equal(check(it, 3, "10,00").format, NOTE.value);
});

test("right answers pass in every accepted form, on every item", () => {
  for (const it of ALL) {
    for (const f of [String(it.k), ` ${it.k} `, `+${it.k}`, `0${it.k}`]) assert.ok(check(it, 1, f).ok, `${it.id} step 1 ${f}`);
    for (const f of [String(it.s), `+${it.s}`, `0${it.s}`]) assert.ok(check(it, 2, f).ok, `${it.id} step 2 ${f}`);
    if (asksValue(it)) {
      const v = value(it);
      for (const f of [String(v), th(v), th(v).replace(/,/g, " "), ` ${v} `]) assert.ok(check(it, 3, f).ok, `${it.id} step 3 ${f}`);
    }
  }
});

test("step-1 mistakes: exact texts on 2^5 · 8, 16 · 4^3, 10^5 · 10,000; other base only for j ≥ 2", () => {
  const a = find(2, 8, 5, false);
  assert.equal(check(a, 1, "8").msg, "[[8]] הוא המספר עצמו. המעריך אומר כמה פעמים כופלים את [[2]] בעצמו כדי לקבל [[8]].");
  assert.equal(check(a, 1, "-3").msg, "[[2]] בחזקה שלילית קטן מ-1, אבל [[8]] גדול מ-1.");
  assert.equal(check(a, 1, "4").msg, "[[2^4 = 2 · 2 · 2 · 2 = 16]], ולא [[8]]. כמה פעמים כופלים את [[2]] בעצמו כדי לקבל [[8]]?");
  assert.equal(check(a, 1, "1").msg, "[[2^1 = 2]], ולא [[8]]. כמה פעמים כופלים את [[2]] בעצמו כדי לקבל [[8]]?");
  assert.equal(check(a, 1, "1").trap, "generic");
  assert.equal(check(a, 1, "6").msg, "[[2^6 = 64]], ולא [[8]]. כמה פעמים כופלים את [[2]] בעצמו כדי לקבל [[8]]?");
  const w = find(4, 16, 3, true);
  assert.equal(check(w, 1, "4").msg, "נכון ש-[[16 = 2^4]], אבל כאן הבסיס הוא [[4]]. כתבו את [[16]] כחזקה של [[4]].");
  assert.equal(check(w, 1, "1").trap, "generic", "j = 1 is never 'another base' (16 = 16^1)");
  assert.equal(check(w, 1, "1").msg, "[[4^1 = 4]], ולא [[16]]. כמה פעמים כופלים את [[4]] בעצמו כדי לקבל [[16]]?");
  const w64 = find(2, 64, 3, false);
  assert.equal(check(w64, 1, "3").msg, "נכון ש-[[64 = 4^3]], אבל כאן הבסיס הוא [[2]]. כתבו את [[64]] כחזקה של [[2]].");
  assert.equal(check(w64, 1, "2").msg, "נכון ש-[[64 = 8^2]], אבל כאן הבסיס הוא [[2]]. כתבו את [[64]] כחזקה של [[2]].");
  const big = find(10, 10000, 5, false);
  assert.equal(check(big, 1, "2").msg, "נכון ש-[[10,000 = 100^2]], אבל כאן הבסיס הוא [[10]]. כתבו את [[10,000]] כחזקה של [[10]].");
  assert.equal(check(big, 1, "0").msg, "[[10^0 = 1]], ולא [[10,000]]. כמה פעמים כופלים את [[10]] בעצמו כדי לקבל [[10,000]]?");
  assert.equal(check(big, 1, "40").msg, "[[10^{40}]] גדול בהרבה מ-[[10,000]]. כמה פעמים כופלים את [[10]] בעצמו כדי לקבל [[10,000]]?");
  assert.equal(check(big, 1, "999999").trap, "generic");
  // every item: other base only for j ≥ 2, never on the right answer; the number itself before it
  for (const it of ALL) {
    assert.equal(trap1(it, it.N), "itself");
    assert.equal(trap1(it, 1), "generic");
    for (const [b, j] of it.ways) if (b !== it.a) { assert.ok(j >= 2); assert.equal(trap1(it, j), "otherBase", `${it.id} j=${j}`); }
    for (const j of [it.N, -1, 0, 1, it.k + 1, 40, ...it.ways.map(([, j]) => j)]) if (j !== it.k) clean(msg1(it, j));
  }
});

test("step-2 mistakes: exact texts; no mistake on a right answer", () => {
  const a = find(2, 8, 5, false);
  assert.equal(check(a, 2, "15").msg, "הבסיסים זהים, ולכן מחברים את המעריכים ולא כופלים אותם.");
  assert.equal(check(a, 2, "13").msg, "את [[8]] כבר כתבתם כ-[[2^3]]: מחברים את המעריך [[3]], ולא את [[8]].");
  assert.equal(check(a, 2, "5").msg, "שני הגורמים נכנסים לחשבון: מחברים את שני המעריכים.");
  assert.equal(check(a, 2, "3").msg, "שני הגורמים נכנסים לחשבון: מחברים את שני המעריכים.");
  assert.equal(check(a, 2, "9").msg, "בדקו שוב את החיבור: מחברים את [[5]] ו-[[3]].");
  const l = find(3, 9, 4, true);
  assert.equal(check(l, 2, "7").msg, "בדקו שוב את החיבור: מחברים את [[2]] ו-[[4]].", "the row's order");
  for (const it of ALL) {
    for (const x of [it.n * it.k, it.n + it.N, it.n, it.k]) assert.notEqual(trap2(it, x), "right", it.id);
    assert.equal(trap2(it, it.n * it.k), "product");
    assert.equal(trap2(it, it.n + it.N), "addNumber");
    for (const x of [it.n * it.k, it.n + it.N, it.n, it.k, it.s + 1]) clean(msg2(it, x));
  }
});

test("step-3 mistakes: exact texts; the 1,000,000 message", () => {
  const a = find(2, 8, 5, false);
  assert.equal(check(a, 3, "16").msg, "[[2^8]] זה [[2]] כפול עצמו [[8]] פעמים, ולא [[2 · 8]].");
  assert.equal(check(a, 3, "128").msg, "[[128]] הוא [[2^7]]: חסר כפל אחד ב-[[2]].");
  assert.equal(check(a, 3, "512").msg, "[[512]] הוא [[2^9]]: יש כפל אחד ב-[[2]] יותר מדי.");
  assert.equal(check(a, 3, "250").msg, "בדקו שוב את החישוב: [[2^8]] זה [[2]] כפול עצמו [[8]] פעמים.");
  const t = find(10, 100, 3, false);
  assert.equal(check(t, 3, "1,000,000").msg, "[[1,000,000]] הוא [[10^6]]: יש כפל אחד ב-[[10]] יותר מדי.");
  assert.equal(check(t, 3, "10,000").msg, "[[10,000]] הוא [[10^4]]: חסר כפל אחד ב-[[10]].");
  for (const it of ALL.filter(asksValue)) {
    const { a: b, s } = it;
    for (const v of [B(b * s), B(b) ** B(s - 1), B(b) ** B(s + 1), 7n]) {
      assert.notEqual(trap3(it, v), "right", it.id);
      clean(msg3(it, v));
    }
    assert.equal(trap3(it, B(b * s)), "aTimesS");
    assert.equal(trap3(it, B(b) ** B(s - 1)), "oneLess");
    assert.equal(trap3(it, B(b) ** B(s + 1)), "oneMore");
  }
});

test("Hebrew: titles and notes", () => {
  for (const t of [TEXT.title, TEXT.intro, TEXT.big, NOTE.exp, NOTE.value, ...Object.values(TEXT.labels), countLine(1), countLine(7)]) clean(t);
  assert.equal(countLine(1), "פתרתם תרגיל אחד");
  assert.equal(countLine(3), "פתרתם 3 תרגילים");
});
