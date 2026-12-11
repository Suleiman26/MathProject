/* node --test src/topics/powers-roots/special-bases.test.mjs
   "בסיסים מיוחדים" (qtypes pr-1-2-a): every shown power is evaluated by an independent parser
   with exact BigInt fractions and must agree with the generator; the deck keeps its rules;
   right answers pass in every accepted form; each mistake gets its own message. */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ITEMS, BAG, makeItem, specialDeck, readQ, checkValue, trapOf, timesValues, MSG, NOTE, TEXT,
  result, resultRest, lesson, countLine, frac, feq,
} from "./special-bases.js";

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const ALL = Object.values(ITEMS).flat();
const item = (fam, x, n) => makeItem(fam, x, n);

/* ── An independent evaluator for "(1/2)^3", "0.3^2", "10^6", "1^100", "0^5" ── */
function evaluate(src) {
  const m = /^(?:\((\d+)\/(\d+)\)|(\d+)(?:\.(\d+))?)\^(\d+)$/.exec(src);
  assert.ok(m, `cannot read ${src}`);
  let p, q;
  if (m[1]) { p = BigInt(m[1]); q = BigInt(m[2]); }
  else { const d = m[4] || ""; p = BigInt(m[3] + d); q = 10n ** BigInt(d.length); }
  const n = BigInt(m[5]);
  assert.ok(n >= 2n, `exponent below 2 in ${src}`);
  return { p: p ** n, q: q ** n, n: Number(n), zeroBase: p === 0n };
}
const same = (a, b) => a.p * b.q === b.p * a.q;

function run(seed, count) { const next = specialDeck(seeded(seed)); return Array.from({ length: count }, () => next()); }

test("the table: 20 F, 17 D, 8 T, 9 One, 12 Zero; never (1/2)², 0⁰ or an exponent below 2", () => {
  assert.deepEqual(Object.fromEntries(Object.entries(ITEMS).map(([k, v]) => [k, v.length])), { F: 20, D: 17, T: 8, One: 9, Zero: 12 });
  for (const it of ALL) {
    assert.ok(it.n >= 2, it.plain);
    assert.notEqual(it.plain, "(1/2)^2");
    assert.ok(new Set(ALL.map((x) => x.id)).size === ALL.length);
  }
});

test("the brief's proofs", () => {
  assert.equal(result(item("F", [1, 2], 3)), "[[({1|2})^3 = {1|2} · {1|2} · {1|2} = {1|8}]]");
  assert.equal(result(item("D", 3, 2)), "[[0.3^2 = 0.3 · 0.3 = 0.09]]");
  assert.equal(result(item("F", [1, 2], 5)), "[[({1|2})^5 = {1|32}]]");
  assert.equal(result(item("T", null, 6)), "[[10^6 = 1,000,000]]");
  assert.equal(result(item("One", null, 100)), "[[1^{100} = 1]]");
  assert.equal(result(item("Zero", null, 5)), "[[0^5 = 0]]");
  assert.equal(item("D", 1, 2).valueTx, "0.01");
  assert.equal(item("D", 2, 3).valueTx, "0.008");
  assert.equal(item("D", 5, 3).valueTx, "0.125");
  assert.equal(item("D", 11, 2).valueTx, "1.21");
  assert.equal(item("D", 15, 2).valueTx, "2.25");
  assert.equal(item("F", [3, 4], 3).valueTx, "{27|64}");
  assert.equal(item("F", [1, 10], 3).valueTx, "{1|1000}");
  assert.equal(item("T", null, 9).valueTx, "1,000,000,000");
  assert.equal(item("F", [1, 2], 3).aria, "(1/2)³");
  assert.equal(item("D", 1, 2).aria, "0.1²");
  assert.equal(item("T", null, 6).aria, "10⁶");
});

test("every item: the shown power agrees with the independent evaluator", () => {
  for (const it of ALL) {
    const r = evaluate(it.plain);
    assert.ok(same(r, it.value), it.plain);
    assert.ok(!(r.zeroBase && r.n === 0), it.plain);
    // the [[…]] form shows the same numbers
    const rich = it.s.replace(/\(\{(\d+)\|(\d+)\}\)/, "($1/$2)").replace(/\^\{(\d+)\}/, "^$1");
    assert.equal(rich, it.plain);
    // the written value is the value
    const shown = it.valueTx.replace(/^\{(\d+)\|(\d+)\}$/, "$1/$2");
    assert.ok(feq(readQ(shown).v, it.value), `${it.plain} = ${it.valueTx}`);
  }
});

test("every D value has exactly n digits after the point and does not end in 0", () => {
  for (const it of ITEMS.D) {
    const [, dec] = it.valueTx.split(".");
    assert.equal(dec.length, it.n, it.plain);
    assert.ok(!/0$/.test(dec), it.plain);
  }
});

test("deck, 20 seeds × 5,000: shares, never the same family twice in a row, no item twice within 10", () => {
  const want = { F: 0.3, D: 0.3, T: 0.2, One: 0.1, Zero: 0.1 };
  assert.deepEqual(BAG.slice().sort(), ["D", "D", "D", "F", "F", "F", "One", "T", "T", "Zero"]);
  for (let seed = 1; seed <= 20; seed++) {
    const all = run(seed, 5000);
    for (const [f, w] of Object.entries(want)) {
      const share = all.filter((it) => it.fam === f).length / all.length;
      assert.ok(Math.abs(share - w) <= 0.03, `seed ${seed} ${f} ${share}`);
    }
    for (let k = 1; k < all.length; k++) assert.notEqual(all[k].fam, all[k - 1].fam, `seed ${seed} item ${k}`);
    for (let k = 0; k < all.length; k++) {
      for (let j = Math.max(0, k - 9); j < k; j++) assert.notEqual(all[k].id, all[j].id, `seed ${seed} item ${k}`);
    }
    // every item turns up
    assert.equal(new Set(all.map((it) => it.id)).size, ALL.length, `seed ${seed}`);
  }
});

test("readQ: the forms students type", () => {
  const v = (s) => { const r = readQ(s); if (!r.v) assert.fail(`${s} → ${r.err}`); return r.v; };
  const eq = (s, p, q = 1) => assert.ok(feq(v(s), frac(p, q)), s);
  eq("1/8", 1, 8); eq(" 1 / 8 ", 1, 8); eq("(1/8)", 1, 8); eq(".125", 1, 8); eq("0.1250", 1, 8);
  eq("1,000,000", 1000000); eq("1 000 000", 1000000); eq("−1/8", -1, 8); eq("–0.09", -9, 100);
  eq("\u200f1/8\u200e", 1, 8); eq("+1/8", 1, 8); eq("2 1/4", 9, 4); eq("1 21/100", 121, 100);
  eq("1 11/25", 36, 25); eq("9/100", 9, 100); eq("2/16", 1, 8); eq("100", 100); eq("5.", 5); eq("0", 0);
  eq("-(1/8)", -1, 8); eq("(-1/8)", -1, 8); eq("1\u00a0000", 1000);
  assert.deepEqual(readQ(""), { err: "empty" });
  assert.deepEqual(readQ("   "), { err: "empty" });
  for (const s of ["0,125", "1,5", "10,00", "1,00,000", "0,09"]) assert.deepEqual(readQ(s), { err: "comma" }, s);
  for (const s of ["1/2*1/2", "10^6", "0.3·0.3", "1/2/2", "0.3*0.3", "(1/2)^3", "10³", "2×2", "1/2 · 1/2"]) assert.deepEqual(readQ(s), { err: "calc" }, s);
  for (const s of ["0.5/2", "1/0", "abc", "1.2.3", "1 2", "1/", "x"]) assert.deepEqual(readQ(s), { err: "num" }, s);
});

test("right answers pass in every accepted form; no trap fires on a right answer", () => {
  for (const it of ALL) {
    const forms = [it.valueTx.replace(/^\{(\d+)\|(\d+)\}$/, "$1/$2")];
    const { p, q } = it.value;
    forms.push(`${p}/${q}`, `(${p}/${q})`, ` ${p} / ${q} `, `${p * 3n}/${q * 3n}`, `+${p}/${q}`);
    // a terminating decimal (q = 2ᵃ5ᵇ): the decimal form too
    let r = q; while (r % 2n === 0n) r /= 2n; while (r % 5n === 0n) r /= 5n;
    if (r === 1n) {
      let k = 0n; while ((10n ** k) % q !== 0n) k++;
      const digits = String((p * 10n ** k) / q).padStart(Number(k) + 1, "0");
      const dec = k === 0n ? digits : `${digits.slice(0, -Number(k))}.${digits.slice(-Number(k))}`;
      forms.push(dec, k === 0n ? dec : dec + "0");
    }
    if (p > q && q > 1n) forms.push(`${p / q} ${p % q}/${q}`);
    for (const f of forms) {
      const r = checkValue(it, f);
      assert.deepEqual(r, { ok: true }, `${it.plain}: ${f}`);
    }
    // no trap trigger equals the right value
    for (const v of timesValues(it)) if (feq(v, it.value)) assert.equal(it.fam, "Zero");
  }
  assert.deepEqual(checkValue(item("F", [1, 2], 3), "0.125"), { ok: true });
  assert.deepEqual(checkValue(item("D", 3, 2), "9/100"), { ok: true });
  assert.deepEqual(checkValue(item("T", null, 6), "1,000,000"), { ok: true });
  assert.deepEqual(checkValue(item("D", 15, 2), "2 1/4"), { ok: true });
  assert.deepEqual(checkValue(item("Zero", null, 5), "-0"), { ok: true });
  assert.deepEqual(checkValue(item("F", [1, 2], 3), "0,125"), { format: NOTE.comma });
  assert.deepEqual(checkValue(item("F", [1, 2], 3), ""), { empty: true });
});

test("each mistake gets its own message, in the advisor's order", () => {
  const trap = (it, s) => checkValue(it, s).trap;
  const h3 = item("F", [1, 2], 3);
  assert.equal(trap(h3, "-1/8"), "sign");
  assert.equal(trap(h3, "1/2"), "asis");
  assert.equal(trap(h3, "1/6"), "times");
  assert.equal(trap(h3, "3/2"), "times");
  assert.equal(trap(h3, "8"), "flip");
  assert.equal(trap(h3, "0.6"), "small");
  assert.equal(trap(h3, "1/9"), "other");
  const t23 = item("F", [2, 3], 3);
  assert.equal(trap(t23, "8/3"), "numOnly");
  assert.equal(trap(t23, "2/27"), "numOnly");
  assert.equal(trap(t23, "27/8"), "flip");
  // advisor: the collisions go to the likelier diagnosis
  assert.equal(trap(item("F", [2, 3], 2), "4/3"), "numOnly");
  assert.equal(trap(item("F", [2, 5], 2), "4/5"), "numOnly");
  assert.equal(trap(item("D", 2, 2), "0.4"), "point");
  const d3 = item("D", 3, 2);
  assert.equal(trap(d3, "0.9"), "point");
  assert.equal(trap(d3, "9"), "point");
  assert.equal(trap(d3, "0.6"), "times");
  assert.equal(trap(d3, "0.3"), "asis");
  assert.equal(trap(d3, "-0.09"), "sign");
  assert.equal(trap(d3, "0.5"), "small");
  assert.equal(trap(d3, "0.08"), "other");
  const d15 = item("D", 15, 2);
  assert.equal(trap(d15, "22.5"), "point");
  assert.equal(trap(d15, "3"), "times");
  assert.equal(trap(d15, "1.2"), "large");
  const t6 = item("T", null, 6);
  assert.equal(trap(t6, "60"), "times");
  assert.equal(trap(t6, "100000"), "zeros");
  assert.equal(trap(t6, "10"), "asis");
  assert.equal(trap(t6, "5"), "large");
  assert.equal(trap(t6, "123456"), "other");
  assert.equal(trap(t6, "-1,000,000"), "sign");
  const o = item("One", null, 100);
  assert.equal(trap(o, "100"), "times");
  assert.equal(trap(o, "-1"), "sign");
  assert.equal(trap(o, "0"), "one");
  const z = item("Zero", null, 5);
  assert.equal(trap(z, "5"), "zero");
  assert.equal(trap(z, "1"), "zero");
  // the texts, filled with this item's numbers
  assert.equal(checkValue(h3, "1/2").msg, "זה הבסיס עצמו. בחזקה כופלים את הבסיס בעצמו: [[3]] גורמים, כל אחד [[{1|2}]].");
  assert.equal(checkValue(h3, "1/6").msg, "[[({1|2})^3]] זה [[{1|2} · {1|2} · {1|2}]], ולא כפל ב-[[3]].");
  assert.equal(checkValue(item("F", [1, 2], 5), "1/10").msg, "[[({1|2})^5]] זה [[{1|2}]] כפול עצמו [[5]] פעמים, ולא כפל ב-[[5]].");
  assert.equal(checkValue(d3, "0.9").msg, "הספרות נכונות, אבל הנקודה לא במקום. כל כפל ב-[[0.3]] מוסיף ספרה אחת אחרי הנקודה.");
  assert.equal(checkValue(t6, "100000").msg, "[[10^6]] זה 10 כפול עצמו [[6]] פעמים, וכל כפל ב-10 מוסיף אפס אחד. ספרו שוב את האפסים.");
  assert.equal(checkValue(o, "0").msg, "[[1^{100}]] זה 1 כפול עצמו [[100]] פעמים. מה יוצא כשכופלים 1 ב-1?");
  assert.equal(checkValue(z, "5").msg, "[[0^5]] זה 0 כפול עצמו [[5]] פעמים. מה יוצא בכל כפל ב-0?");
  assert.equal(checkValue(h3, "0.6").msg, "[[{1|2}]] קטן מ-1, ולכן כשכופלים אותו בעצמו התוצאה קטנה ממנו, ולא גדולה ממנו.");
  assert.equal(checkValue(d15, "1.2").msg, "[[1.5]] גדול מ-1, ולכן החזקה שלו גדולה ממנו.");
  // every trap kind is reachable, each with its own text
  const msgs = new Set();
  for (const k of Object.keys(MSG)) msgs.add(k === "times" ? null : MSG[k]);
  assert.equal(msgs.size, Object.keys(MSG).length);
});

test("closing lines and solved lines", () => {
  assert.equal(lesson(item("F", [1, 2], 3)), "[[{1|8}]] קטן מ-[[{1|2}]]: כשכופלים מספר שבין 0 ל-1 בעצמו, התוצאה קטנה ממנו.");
  assert.equal(lesson(item("D", 3, 2)), "כל כפל ב-[[0.3]] מוסיף ספרה אחת אחרי הנקודה, ולכן ב-[[0.09]] יש [[2]] ספרות אחרי הנקודה.");
  assert.equal(lesson(item("D", 15, 2)), "[[1.5]] גדול מ-1, ולכן החזקה שלו גדולה ממנו: [[2.25]].");
  assert.equal(lesson(item("T", null, 6)), "ב-[[10^6]] המעריך סופר את האפסים: [[1,000,000]] הוא 1 ואחריו 6 אפסים.");
  assert.equal(lesson(item("One", null, 7)), "1 כפול 1 הוא תמיד 1, ולכן כל חזקה של 1 שווה 1.");
  assert.equal(lesson(item("Zero", null, 5)), "כל כפל ב-0 נותן 0, ולכן [[0^5 = 0]].");
  assert.equal(resultRest(item("D", 1, 4)), "= 0.0001");
  assert.equal(countLine(1), "פתרתם תרגיל אחד");
  assert.equal(countLine(4), "פתרתם 4 תרגילים");
});

test("Hebrew: no stray braces, undefined, NaN or double spaces; every [[…]] reads", () => {
  const texts = [...Object.values(NOTE), ...Object.values(TEXT)];
  const samples = ["-1", "0", "1", "2", "8", "10", "100", "0.5", "1/6", "3/2", "4/3", "0.9", "123", "1/1000"];
  for (const it of ALL) {
    texts.push(lesson(it), result(it));
    for (const s of samples) { const r = checkValue(it, s); if (r.msg) texts.push(r.msg); }
  }
  for (const t of texts) {
    assert.ok(!/undefined|NaN|null/.test(t), t);
    assert.ok(!/ {2}/.test(t), t);
    const outside = t.replace(/\[\[.*?\]\]/g, "");
    assert.ok(!/[{}[\]|^]/.test(outside), t);
    for (const [, m] of t.matchAll(/\[\[(.*?)\]\]/g)) {
      let d = 0; for (const c of m) { if (c === "{") d++; if (c === "}") d--; assert.ok(d >= 0, t); }
      assert.equal(d, 0, t);
    }
  }
});
