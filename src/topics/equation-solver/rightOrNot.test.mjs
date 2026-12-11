/* node --test src/topics/equation-solver/rightOrNot.test.mjs
   "כינוס נכון או לא?" (qtypes es-2-1-b): true rows equal their left side by value and false rows do not,
   the cards keep the brief's mix, no look of a statement predicts its verdict (look-groups 30–70%),
   the advisor's rules for S3 / S4 / S5 hold, and every reason text is filled with its own row's numbers. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { seeded, makeR, sum } from "../new/core.js";
import { KINDS, MAX, makeRow, makeCard, firstCard, cardDeck, endText, sizeClass } from "./rightOrNot.js";

/* the value of a term list ([[coef, sym]]) at given letter values; sym '' / 'x' / 'x^2' / 'x^3' / 'ab' */
const val = (terms, env) => terms.reduce((s, [c, sym]) => {
  if (!sym) return s + c;
  if (/^[a-z]{2}$/.test(sym)) return s + c * env[sym[0]] * env[sym[1]];
  const m = sym.match(/^([a-z])(?:\^(\d))?$/);
  return s + c * env[m[1]] ** Number(m[2] || 1);
}, 0);
function sameAt5(a, b, R) {
  for (let k = 0; k < 5; k++) {
    const env = { x: R.rand() * 7 - 3.3, y: R.rand() * 5 + 1.7, a: R.rand() * 9 - 4.1, b: R.rand() * 3 + 0.9 };
    if (Math.abs(val(a, env) - val(b, env)) > 1e-9) return false;
  }
  return true;
}

const N = 5000;
const rows = {};
for (const [i, kd] of KINDS.entries()) {
  for (const t of [true, false]) {
    if (kd === "S6" && t) continue;
    const R = makeR(seeded(500 + i * 2 + (t ? 1 : 0)));
    rows[`${kd} ${t}`] = Array.from({ length: N }, () => makeRow(kd, t, R));
  }
}
const all = Object.values(rows).flat();

test("5,000 statements per kind and verdict: true rows equal the left side at 5 points, false rows differ", () => {
  const R = makeR(seeded(9));
  for (const r of all) {
    assert.equal(sameAt5(r.left, r.right, R), r.truth, `${r.kind} ${r.truth}: ${r.text}`);
    assert.ok(sameAt5(r.left, r.good, R), `the true right side: ${r.kind} ${r.text}`);
    if (!r.truth) assert.ok(r.mis, r.text);
  }
});

test("right coefficients non-zero and at most 18; the statement text is clean", () => {
  for (const r of all) {
    for (const [c] of r.right) assert.ok(Number.isInteger(c) && c !== 0 && Math.abs(c) <= MAX, r.text);
    assert.ok(!/(^|[^0-9])1[a-z]/.test(r.text), `no 1x: ${r.text}`);
    for (const bad of ["+ -", "- -", "--", "NaN", "undefined", "+ +"]) assert.ok(!r.text.includes(bad), `${bad}: ${r.text}`);
    assert.equal(r.text, `${sum(r.left)} = ${sum(r.right)}`);
  }
});

test("S6 is never true; S3's right side is always positive (advisor 1)", () => {
  assert.throws(() => makeRow("S6", true, makeR(seeded(1))));
  for (const r of [...rows["S3 true"], ...rows["S3 false"]]) {
    assert.ok(r.right.every(([c]) => c > 0), `S3 right positive: ${r.text}`);
    const [[p], [q], [rr]] = r.left;
    assert.ok(q < 0 && p + q - rr >= 1, `p − q − r ≥ 1 (q is stored with its minus): ${r.text}`);
  }
});

test("S4 / S5: a minus r is smaller than p, so the collected coefficient stays positive (advisor 2)", () => {
  for (const kd of ["S4", "S5"]) {
    for (const r of [...rows[`${kd} true`], ...rows[`${kd} false`]]) {
      const [[p], , [rr]] = r.left;
      assert.notEqual(Math.abs(rr), p, r.text);
      if (rr < 0) assert.ok(-rr < p, `|r| < p: ${r.text}`);
      assert.ok(r.good[0][0] > 0, r.text);
    }
  }
});

test("S2 ranges (advisor 3): a1 2–9, a2 = −a1 or ±(1–9 other than a1), a number ±2–9, two orders", () => {
  const orders = new Set();
  for (const r of [...rows["S2 true"], ...rows["S2 false"]]) {
    const ls = r.left.filter(([, s]) => s), ns = r.left.filter(([, s]) => !s);
    assert.equal(ls.length, 2, r.text); assert.equal(ns.length, 1, r.text);
    const [a1, a2] = ls.map(([c]) => c), n = ns[0][0];
    assert.ok(a1 >= 2 && a1 <= 9, r.text);
    assert.ok(a2 === -a1 || (Math.abs(a2) >= 1 && Math.abs(a2) <= 9 && Math.abs(a2) !== a1), r.text);
    assert.ok(Math.abs(n) >= 2 && Math.abs(n) <= 9, r.text);
    assert.equal(r.left[0][0], a1, r.text);
    orders.add(r.left.map(([, s]) => (s ? "L" : "n")).join(""));
  }
  assert.deepEqual([...orders].sort(), ["LLn", "LnL"]);
});

test("the idea's three examples are judged as the idea says", () => {
  const R = makeR(seeded(2));
  assert.equal(sameAt5([[3, "x"], [2, ""]], [[5, "x"]], R), false);
  assert.equal(sameAt5([[4, "a"], [-1, "a"]], [[3, "a"]], R), true);
  assert.equal(sameAt5([[2, "x"], [3, "x"]], [[5, "x^2"]], R), false);
});

/* 20,000 cards */
const R = makeR(seeded(77));
const cards = Array.from({ length: 20000 }, () => makeCard(R));

test("20,000 cards: 4 different kinds, 1–3 true rows (about 25 / 50 / 25%), S6 never true, no two rows alike", () => {
  const k = [0, 0, 0, 0, 0];
  for (const c of cards) {
    assert.equal(c.length, 4);
    assert.equal(new Set(c.map((r) => r.kind)).size, 4);
    assert.equal(new Set(c.map((r) => r.text)).size, 4);
    const t = c.filter((r) => r.truth).length;
    assert.ok(t >= 1 && t <= 3, `true rows ${t}`);
    k[t]++;
    for (const r of c) if (r.kind === "S6") assert.equal(r.truth, false);
  }
  assert.ok(Math.abs(k[1] / cards.length - 0.25) < 0.02, `1 true ${k[1]}`);
  assert.ok(Math.abs(k[2] / cards.length - 0.5) < 0.02, `2 true ${k[2]}`);
  assert.ok(Math.abs(k[3] / cards.length - 0.25) < 0.02, `3 true ${k[3]}`);
});

test("true share per slot 45–55%", () => {
  for (let j = 0; j < 4; j++) {
    const s = cards.filter((c) => c[j].truth).length / cards.length;
    assert.ok(s >= 0.45 && s <= 0.55, `slot ${j}: ${s}`);
  }
});

test("no look of a statement predicts its verdict: true share 30–70% inside each look-group", () => {
  const g = {};
  const add = (f, t) => { g[f] = g[f] || [0, 0]; g[f][0] += t ? 1 : 0; g[f][1]++; };
  for (const c of cards) {
    for (const r of c) {
      const rs = sum(r.right);
      add(`left ${r.left.length} terms`, r.truth);
      add(`right ${r.right.length} terms`, r.truth);
      add(`right has a power ${/\^/.test(rs)}`, r.truth);
      add(`right is a plain number ${!/[a-z]/.test(rs)}`, r.truth);
      add(`right has a minus ${/-/.test(rs)}`, r.truth);
      add(`letter ${r.L}`, r.truth);
      add(`length ${r.text.length <= 15 ? "<= 15" : "> 15"}`, r.truth);
    }
  }
  for (const [f, [t, n]] of Object.entries(g)) {
    assert.ok(n > 500, `${f}: n ${n}`);
    const s = t / n;
    assert.ok(s >= 0.3 && s <= 0.7, `${f}: true share ${s.toFixed(3)}`);
  }
});

test("the first card: S6 false, S1m true, S1p false (power), S3; shuffled", () => {
  const firsts = new Set();
  for (let i = 0; i < 300; i++) {
    const c = firstCard(makeR(seeded(3000 + i)));
    const by = Object.fromEntries(c.map((r) => [r.kind, r]));
    assert.deepEqual(Object.keys(by).sort(), ["S1m", "S1p", "S3", "S6"]);
    assert.equal(by.S6.truth, false); assert.equal(by.S1m.truth, true);
    assert.equal(by.S1p.truth, false); assert.equal(by.S1p.mis, "power");
    firsts.add(c[0].kind);
  }
  assert.equal(firsts.size, 4, "the order is shuffled");
  const d = cardDeck(seeded(5));
  assert.deepEqual(d().map((r) => r.kind).sort(), ["S1m", "S1p", "S3", "S6"]);
});

test("the deck: no statement comes back within 3 cards", () => {
  const d = cardDeck(seeded(41));
  const seen = [];
  for (let i = 0; i < 3000; i++) {
    const c = d();
    const prev = seen.slice(-3).flat();
    for (const r of c) assert.ok(!prev.includes(r.text), `repeat: ${r.text}`);
    seen.push(c.map((r) => r.text));
  }
});

test("every reason text is filled and holds its own row's numbers", () => {
  const nums = (s) => (s.match(/\d+/g) || []).map(Number);
  for (const r of all) {
    for (const t of [r.why, r.fix]) {
      assert.ok(t && !/[{}]|undefined|NaN/.test(t.replace(/\[\[|\]\]/g, "")), `${r.kind}: ${t}`);
      assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length, t);
    }
    assert.ok(r.why.startsWith(r.truth ? "זה נכון:" : "זה לא נכון:"), r.why);
    // the numbers of the true right side and of the left side all show up in the reason
    const goal = sum(r.good);
    const ws = nums(r.why);
    const must = [...r.good];
    if (["S1p", "S1m", "S1s", "S3"].includes(r.kind)) must.push(...r.left);               // the reason computes them all
    if (r.mis === "sign" && r.kind !== "S1s" && r.kind !== "S3") must.push(r.kind === "S2" ? r.left.find(([c, sy]) => sy && c < 0) : r.left[2]); // the term whose minus it names
    for (const [c] of must) if (Math.abs(c) !== 1) assert.ok(ws.includes(Math.abs(c)), `${c} in ${r.why}`);
    if (!r.truth) assert.ok(r.kind === "S6" ? r.fix.includes(`[[${sum(r.left)}]]`) : r.fix === `הכינוס הנכון: [[${goal}]]`, r.fix);
  }
});

test("long statements get a smaller size; the end line by the number of right rows", () => {
  assert.equal(sizeClass("3x + 5x = 8x"), "");
  assert.ok(sizeClass("8x^2 + 6x - 7x^2 = 15x^2 + 6x").length > 0);
  assert.match(endText(3), /ב-3 מתוך 4\. .*בשורה האדומה\.$/);
  assert.match(endText(2), /ב-2 מתוך 4\. .*בשורות האדומות\.$/);
  assert.match(endText(1), /בשורה אחת מתוך 4\. .*בשורות האדומות\.$/);
  assert.match(endText(0), /^הפעם לא צדקתם באף שורה\./);
});
