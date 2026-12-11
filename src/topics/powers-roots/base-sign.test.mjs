/* node --test src/topics/powers-roots/base-sign.test.mjs
   "מי הבסיס? סוגריים ומינוס" (qtypes pr-1-1-b): every shown expression is evaluated by an
   independent parser (^ binds tighter than a unary minus) and must agree with the generator;
   the deck keeps its order rules; no trap message fires on a right answer; typed numbers are read
   the way students type them. */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ALLOWED, makeExpr, makePair, baseDeck, readNum, checkBase, checkValue, checkCard, expansion, lesson,
  timesMsg, BASE_MSG, VALUE_MSG, READ_MSG, countLine,
} from "./base-sign.js";

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

/* ── An independent evaluator for "(-3)^2", "-3^2", "(-3^2)" ──────────────
   expr := '-' expr | power ; power := atom ('^' int)? ; atom := int | '(' expr ')'
   Returns { value, base } where base is what the exponent applies to (null if no power). */
function evaluate(src) {
  let i = 0;
  const peek = () => src[i];
  const int = () => { const m = /^\d+/.exec(src.slice(i)); assert.ok(m, `number expected at ${i} in ${src}`); i += m[0].length; return Number(m[0]); };
  let base = null;
  function expr() {
    if (peek() === '-') { i++; return -expr(); }
    return power();
  }
  function power() {
    const a = atom();
    if (peek() === '^') { i++; const n = int(); base = a; return a ** n; }
    return a;
  }
  function atom() {
    if (peek() === '(') { i++; const v = expr(); assert.equal(peek(), ')', src); i++; return v; }
    return int();
  }
  const value = expr();
  assert.equal(i, src.length, `left over in ${src}`);
  return { value, base };
}

function pairs(seed, count) {
  const next = baseDeck(seeded(seed));
  return Array.from({ length: count }, () => next());
}

test("the evaluator itself follows the school convention", () => {
  assert.deepEqual(evaluate("(-3)^2"), { value: 9, base: -3 });
  assert.deepEqual(evaluate("-3^2"), { value: -9, base: 3 });
  assert.deepEqual(evaluate("(-3^2)"), { value: -9, base: 3 });
  assert.deepEqual(evaluate("(-2)^3"), { value: -8, base: -2 });
  assert.deepEqual(evaluate("-2^3"), { value: -8, base: 2 });
});

test("the brief's proofs", () => {
  const e = (k, a, n) => makeExpr(k, a, n);
  assert.deepEqual([e("par", 3, 2).value, e("par", 3, 2).base], [9, -3]);
  assert.deepEqual([e("neg", 3, 2).value, e("neg", 3, 2).base], [-9, 3]);
  assert.deepEqual([e("wrap", 3, 2).value, e("wrap", 3, 2).base], [-9, 3]);
  assert.equal(e("par", 2, 3).value, -8);
  assert.equal(e("neg", 2, 3).value, -8);
  assert.equal(e("par", 2, 6).value, 64);
  assert.equal(e("neg", 10, 3).value, -1000);
});

test("allowed numbers: a ≠ n, a·n ≠ aⁿ, |value| ≤ 1000, no 2²", () => {
  for (const [n, as] of Object.entries(ALLOWED)) {
    for (const a of as) {
      const N = Number(n);
      assert.notEqual(a, N);
      assert.notEqual(a * N, a ** N);
      assert.ok(a ** N <= 1000, `${a}^${N}`);
    }
  }
  assert.ok(!ALLOWED[2].includes(2));
});

test("5,000 pairs: shown strings agree with the evaluator; pair rules hold", () => {
  const all = pairs(7, 5000);
  for (const p of all) {
    const [x, y] = p.items;
    for (const e of p.items) {
      const r = evaluate(e.s);
      assert.equal(r.value, e.value, e.s);
      assert.equal(r.base, e.base, e.s);
      assert.notEqual(e.a, e.n);
      assert.notEqual(e.a * e.n, e.a ** e.n);
      assert.ok(Math.abs(e.value) <= 1000, e.s);
      assert.ok(ALLOWED[e.n].includes(e.a), e.s);
      assert.ok(!/\^|base|בסיס/.test(e.aria) && /[−]/.test(e.aria), e.aria);
    }
    assert.notEqual(x.s, y.s);
    assert.notEqual(x.base, y.base);
    if (p.fam === "E") { assert.ok(p.n % 2 === 0); assert.notEqual(x.value, y.value); }
    if (p.fam === "O") { assert.ok(p.n % 2 === 1); assert.equal(x.value, y.value); }
    if (p.fam === "B") {
      assert.ok([2, 3].includes(p.n));
      assert.deepEqual(p.items.map((e) => e.kind).sort(), ["par", "wrap"]);
    } else {
      assert.deepEqual(p.items.map((e) => e.kind).sort(), ["neg", "par"]);
    }
  }
});

test("on-screen order: each order 40–60%", () => {
  const all = pairs(11, 5000);
  const swapped = all.filter((p) => p.swap).length / all.length;
  assert.ok(swapped >= 0.4 && swapped <= 0.6, String(swapped));
});

test("deck: pairs 1–4 are E with n = 2, pair 5 is O, no B before pair 7, no (a, n) twice in a row, all families", () => {
  for (let seed = 1; seed <= 200; seed++) {
    const all = pairs(seed, 60);
    for (let k = 0; k < 4; k++) { assert.equal(all[k].fam, "E"); assert.equal(all[k].n, 2); }
    assert.equal(all[4].fam, "O");
    for (let k = 0; k < 6; k++) assert.notEqual(all[k].fam, "B", `seed ${seed} pair ${k + 1}`);
    for (let k = 1; k < all.length; k++) assert.ok(!(all[k].a === all[k - 1].a && all[k].n === all[k - 1].n), `seed ${seed} pair ${k + 1}`);
    assert.deepEqual([...new Set(all.map((p) => p.fam))].sort(), ["B", "E", "O"], `seed ${seed}`);
  }
  // the mix after pair 6: about E 45% / O 35% / B 20%
  const tail = pairs(3, 20006).slice(6);
  const share = (f) => tail.filter((p) => p.fam === f).length / tail.length;
  assert.ok(Math.abs(share("E") - 0.45) < 0.02, String(share("E")));
  assert.ok(Math.abs(share("O") - 0.35) < 0.02, String(share("O")));
  assert.ok(Math.abs(share("B") - 0.2) < 0.02, String(share("B")));
});

test("right answers pass; no trap trigger equals the right answer of its box", () => {
  for (const [n, as] of Object.entries(ALLOWED)) {
    for (const a of as) {
      for (const kind of ["par", "neg", "wrap"]) {
        const e = makeExpr(kind, a, Number(n));
        assert.equal(checkBase(e, e.base).ok, true);
        assert.equal(checkValue(e, e.value).ok, true);
        // every base trigger
        for (const v of [a, -a, e.n, -e.n]) { const r = checkBase(e, v); if (v === e.base) assert.ok(r.ok); else assert.ok(!r.ok); }
        // every value trigger
        for (const v of [a * e.n, -a * e.n, a ** e.n, -(a ** e.n)]) { const r = checkValue(e, v); if (v === e.value) assert.ok(r.ok); else assert.ok(!r.ok); }
        assert.ok(![a * e.n, -a * e.n].includes(e.value));
        assert.ok(![e.n, -e.n].includes(e.base));
      }
    }
  }
});

test("each mistake gets its own message", () => {
  const neg = makeExpr("neg", 3, 2), par = makeExpr("par", 3, 2), wrap = makeExpr("wrap", 3, 2), odd = makeExpr("par", 2, 3);
  assert.equal(checkBase(neg, -3).msg, BASE_MSG.neg);
  assert.equal(checkBase(par, 3).msg, BASE_MSG.par);
  assert.equal(checkBase(wrap, -3).msg, BASE_MSG.wrap);
  assert.equal(checkBase(par, 2).msg, BASE_MSG.exp);
  assert.equal(checkBase(neg, -2).msg, BASE_MSG.exp);
  assert.equal(checkBase(neg, 7).msg, BASE_MSG.other);
  assert.equal(checkValue(neg, 6).msg, "[[3^2]] זה [[3 · 3]], ולא [[3 · 2]].");
  assert.equal(checkValue(neg, -6).trap, "times");
  assert.equal(checkValue(par, 6).msg, "[[(-3)^2]] זה [[(-3) · (-3)]], ולא [[(-3) · 2]].");
  assert.equal(checkValue(neg, 9).msg, VALUE_MSG.order);
  assert.equal(checkValue(wrap, 9).msg, VALUE_MSG.order);
  assert.equal(checkValue(par, -9).msg, "[[(-3)^2]] היא מכפלה של [[2]] גורמים, כל אחד [[-3]]. כשמספר הגורמים השליליים זוגי, התוצאה חיובית.");
  assert.equal(checkValue(odd, 8).msg, "[[(-2)^3]] היא מכפלה של [[3]] גורמים, כל אחד [[-2]]. כשמספר הגורמים השליליים אי-זוגי, התוצאה שלילית.");
  assert.equal(checkValue(odd, 7).msg, VALUE_MSG.other);
  assert.equal(timesMsg(makeExpr("par", 2, 4)), "[[(-2)^4]] זה [[-2]] כפול עצמו [[4]] פעמים, ולא [[(-2) · 4]].");
  assert.equal(timesMsg(makeExpr("neg", 3, 4)), "[[3^4]] זה [[3]] כפול עצמו [[4]] פעמים, ולא [[3 · 4]].");
  assert.equal(timesMsg(makeExpr("neg", 2, 3)), "[[2^3]] זה [[2 · 2 · 2]], ולא [[2 · 3]].");
});

test("readNum: the forms students type", () => {
  for (const s of ["-9", "−9", "–9", "(−9)", "(-9)", " - 9 ", "‎-9", "‏−9"]) assert.deepEqual(readNum(s), { v: -9 }, s);
  assert.deepEqual(readNum("+9"), { v: 9 });
  assert.deepEqual(readNum("9"), { v: 9 });
  assert.deepEqual(readNum("1,000"), { v: 1000 });
  assert.deepEqual(readNum("-1,000"), { v: -1000 });
  assert.deepEqual(readNum(""), { err: "empty" });
  assert.deepEqual(readNum("   "), { err: "empty" });
  assert.deepEqual(readNum("9-"), { err: "trail" });
  for (const s of ["-3*3", "3^2", "(-3)^2", "-3·3", "3×3", "-(3*3)"]) assert.deepEqual(readNum(s), { err: "calc" }, s);
  for (const s of ["abc", "תשע", "--9", "9a"]) assert.deepEqual(readNum(s), { err: "num" }, s);
  assert.equal(READ_MSG.num, "כתבו רק מספר אחד, למשל 25");
});

test("checkCard: one press checks both boxes; message about the first wrong box", () => {
  const e = makeExpr("neg", 3, 2);
  assert.deepEqual(checkCard(e, "", "-9"), { empty: true });
  assert.deepEqual(checkCard(e, "3", ""), { empty: true });
  assert.equal(checkCard(e, "3^2", "-9").format, READ_MSG.calc);
  assert.equal(checkCard(e, "3", "9-").format, READ_MSG.trail);
  assert.deepEqual(checkCard(e, "3", "-9"), { ok: true, baseOk: true, valueOk: true, msg: null });
  const both = checkCard(e, "-3", "9");
  assert.equal(both.ok, false); assert.equal(both.baseOk, false); assert.equal(both.valueOk, false);
  assert.equal(both.msg, BASE_MSG.neg);
  const val = checkCard(e, "3", "9");
  assert.equal(val.baseOk, true); assert.equal(val.msg, VALUE_MSG.order);
});

test("expansion lines and the closing lines", () => {
  assert.equal(expansion(makeExpr("par", 3, 2)), "[[(-3) · (-3) = 9]]");
  assert.equal(expansion(makeExpr("neg", 3, 2)), "[[-(3 · 3) = -9]]");
  assert.equal(expansion(makeExpr("wrap", 3, 2)), "[[-(3 · 3) = -9]]");
  assert.equal(expansion(makeExpr("par", 2, 3)), "[[(-2) · (-2) · (-2) = -8]]");
  assert.equal(expansion(makeExpr("par", 2, 6)), "[[(-2)^6 = 64]]");
  assert.equal(expansion(makeExpr("neg", 3, 4)), "[[-3^4 = -81]]");
  assert.equal(lesson(makePair("E", 3, 2)), "[[(-3)^2 = 9]] אבל [[-3^2 = -9]]. בלי סוגריים, המינוס לא שייך לבסיס.");
  assert.equal(lesson(makePair("O", 2, 3)), "לשני הביטויים אותו ערך, [[-8]], אבל הבסיס שונה: ב-[[(-2)^3]] הבסיס הוא [[-2]], וב-[[-2^3]] הבסיס הוא [[2]].");
  assert.equal(lesson(makePair("B", 3, 2)), "ב-[[(-3^2)]] הסוגריים עוטפים את המינוס ואת החזקה יחד, ובכל זאת החזקה חלה רק על [[3]].");
  assert.equal(countLine(1), "פתרתם תרגיל אחד");
  assert.equal(countLine(4), "פתרתם 4 תרגילים");
});
