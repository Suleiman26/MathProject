/* node --test src/topics/equation-solver/checkExpr.test.mjs
   "בדקו את הביטוי של עומר" (qtypes es-1-2-b): every template, over many seeds, must give
   whole numbers that make sense, a real mistake when Omer is wrong (and the same expression
   when he is right), and the correction must be checked by value. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { parse, evalAst, sameValue, plain } from "./words.js";
import {
  CHECKS, makeCheck, checkDeck, readNumber, substitute, orderTip, valueAt,
  checkStory, checkOmer, checkVerdict, checkFix,
} from "./checkExpr.js";

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const same = (a, b) => sameValue(parse(a).ast, parse(b).ast);
const isWhole = (v) => Number.isFinite(v) && Math.abs(v - Math.round(v)) < 1e-9;
const mathOk = (text, where) => {
  for (const m of String(text).matchAll(/\[\[(.*?)\]\]/g)) {
    for (const side of m[1].split("=")) assert.ok(parse(side).ok, `math "${m[1]}" in: ${where}`);
  }
};

test("a real pool: at least 16 templates, each with its own id and subject", () => {
  assert.ok(CHECKS.length >= 16, `only ${CHECKS.length}`);
  assert.equal(new Set(CHECKS.map((t) => t[0])).size, CHECKS.length);
  assert.equal(new Set(CHECKS.map((t) => t[1])).size, CHECKS.length);
});

test("every template's expressions: right forms are the same expression, mistakes really differ", () => {
  for (let i = 0; i < CHECKS.length; i++) {
    for (let seed = 1; seed <= 200; seed++) {
      const r = seeded(seed * 104729 + i);
      const s = CHECKS[i][2]({
        int: (a, b) => a + Math.floor(r() * (b - a + 1)),
        pick: (arr) => arr[Math.floor(r() * arr.length)],
        people: (n) => Array.from({ length: n }, (_, k) => ({ n: ["נועה", "דניאל", "תמר"][k], f: k !== 1 })),
      });
      const where = `${CHECKS[i][0]} seed ${seed}`;
      assert.ok(parse(s.ans).ok, where);
      assert.ok(s.alts.length >= 1 && s.wrong.length >= 3, where);
      for (const e of s.alts) {
        assert.ok(parse(e).ok, `${e}: ${where}`);
        assert.ok(same(e, s.ans), `alt ${e} must equal ${s.ans}: ${where}`);
        assert.notEqual(e.replace(/\s/g, ""), s.ans.replace(/\s/g, ""), `alt written differently: ${where}`);
        for (const x of [1, 2, 3, 5, 7, 10, 23]) assert.ok(Math.abs(valueAt(e, x) - valueAt(s.ans, x)) < 1e-9, where);
      }
      s.wrong.forEach(([e, why], k) => {
        assert.ok(parse(e).ok, `${e}: ${where}`);
        assert.ok(!same(e, s.ans), `mistake ${e} equals the answer ${s.ans}: ${where}`);
        assert.ok(why && !/undefined|NaN/.test(why), where);
        mathOk(why, where);
        s.wrong.forEach(([e2], k2) => { if (k2 > k) assert.ok(!same(e, e2), `mistakes ${e} and ${e2} are the same: ${where}`); });
      });
      assert.ok(s.xs.length >= 3, `xs: ${where}`);
      mathOk(s.tale, where); mathOk(s.fix, where); mathOk(s.story(s.xs[0]), where);
    }
  }
});

test("every exercise over many seeds: whole numbers, sensible story, honest right/wrong", () => {
  let n = 0, rights = 0;
  for (let i = 0; i < CHECKS.length; i++) {
    for (let seed = 1; seed <= 300; seed++) {
      for (const right of [true, false]) {
        const ex = makeCheck(i, seeded(seed * 7919 + i * 31 + (right ? 1 : 0)), right);
        const where = `${ex.id} (seed ${seed}, ${right ? "right" : "wrong"}, x=${ex.x}, Omer ${ex.omer}): ${plain(ex.tale)}`;
        n++; if (ex.right) rights++;
        assert.equal(ex.right, right, where);
        // text: no leftovers, no fractions, Omer never inside the story, short
        for (const t of [ex.tale, ex.aim, ex.q, ex.storyHint, ex.fixHint]) {
          assert.ok(t && !/undefined|NaN|null|\$\{|\[object/.test(t), where);
          mathOk(t, where);
        }
        assert.ok(!/עומר/.test(ex.tale), "the story's people are never עומר: " + where);
        assert.ok(ex.tale.includes("[[x]]"), where);
        assert.ok(!/\d[.,]\d/.test(ex.tale), "whole numbers in the story: " + where);
        assert.ok(plain(ex.tale).length <= 220, "short story: " + where);
        assert.ok(ex.aim.startsWith("ל"), where);
        // numbers: the story value is a positive whole number; Omer's value is whole
        assert.ok(isWhole(ex.storyVal) && ex.storyVal > 0, `story value ${ex.storyVal}: ` + where);
        assert.ok(isWhole(ex.omerVal), `Omer's value ${ex.omerVal}: ` + where);
        assert.equal(ex.storyVal, valueAt(ex.ans, ex.x), where);
        assert.equal(ex.omerVal, valueAt(ex.omer, ex.x), where);
        assert.ok(Number.isInteger(ex.x) && ex.x > 0, where);
        if (ex.right) {
          // the same expression: equal at the given number AND at several others
          assert.equal(ex.omerVal, ex.storyVal, where);
          for (const x of [1, 4, 9, 13, 37, 101]) assert.ok(Math.abs(valueAt(ex.omer, x) - valueAt(ex.ans, x)) < 1e-9, where);
          assert.ok(same(ex.omer, ex.ans), where);
          assert.notEqual(ex.omer, ex.ans, "written differently: " + where);
          assert.equal(ex.why, null, where);
        } else {
          // a real mistake: different at the given number, so substituting reveals it
          assert.notEqual(ex.omerVal, ex.storyVal, where);
          assert.ok(!same(ex.omer, ex.ans), where);
          assert.ok(ex.why && ex.why.length > 10, where);
          // the correction: right in any equivalent form, Omer's own expression refused with its own message
          assert.deepEqual(checkFix(ex.ans, ex), { ok: true }, where);
          assert.deepEqual(checkFix(`(${ex.ans})+0`, ex), { ok: true }, where);
          assert.deepEqual(checkFix(`0+${ex.ans}`, ex), { ok: true }, where);
          const back = checkFix(ex.omer, ex);
          assert.equal(back.ok, false, where);
          assert.match(back.msg, /^זה הביטוי של עומר\./, where);
          ex.traps.forEach(([e, hint]) => {
            const t = checkFix(e, ex);
            assert.equal(t.ok, false, where);
            assert.equal(t.msg, hint, `trap ${e}: ` + where);
          });
          assert.equal(checkFix(String(ex.storyVal), ex).ok, false, "a plain number is not an expression: " + where);
        }
        // steps 1-3
        assert.deepEqual(checkStory(String(ex.storyVal), ex), { ok: true }, where);
        assert.deepEqual(checkOmer(String(ex.omerVal).replace("-", "−"), ex), { ok: true }, where);
        assert.deepEqual(checkVerdict(ex.right, ex), { ok: true }, where);
        assert.equal(checkVerdict(!ex.right, ex).ok, false, where);
        assert.equal(checkStory(String(ex.storyVal + 1), ex).ok, false, where);
        assert.equal(checkOmer(String(ex.omerVal + 1), ex, 1).ok, false, where);
        // the substitution drawn in the 2nd hint computes Omer's value
        assert.equal(evalAst(parse(substitute(ex.omer, ex.x)).ast, 0), ex.omerVal, where);
        assert.ok(orderTip(ex.omer).length > 5, where);
      }
    }
  }
  assert.ok(n > 10000 && rights * 2 === n, `${rights}/${n}`);
});

test("the approved example (cinema, 3 tickets, 10 off, x = 40)", () => {
  // build it from the template with fixed numbers
  const nums = [3];                                        // m
  const r = () => 0;
  const pickFirst = { int: (a) => nums.shift() ?? a, pick: (arr) => (arr.includes(10) ? 10 : arr.includes(40) ? 40 : arr[0]), people: () => [{ n: "נועה", f: true }] };
  const s = CHECKS.find((t) => t[0] === "cinema")[2](pickFirst);
  assert.equal(plain(s.tale), "כרטיס לסרט עולה x שקלים. נועה קנתה 3 כרטיסים וקיבלה 10 שקלים הנחה על כל הקנייה.");
  assert.equal(s.ans, "3x-10");
  assert.ok(s.wrong.some(([e]) => e === "3(x-10)"));
  assert.equal(valueAt(s.ans, 40), 110);
  assert.equal(valueAt("3(x-10)", 40), 90);
  assert.equal(s.story(40), "חשבו שוב את הסיפור: 3 כרטיסים ב-40 שקלים, ואז ההנחה.");
  void r;
});

test("Omer is right about 1 in 4 times, and the deck shows every story before repeating", () => {
  const next = checkDeck(seeded(11));
  const seen = [];
  for (let k = 0; k < CHECKS.length * 6; k++) seen.push(next());
  const rights = seen.filter((e) => e.right).length;
  assert.equal(rights, seen.length / 4);
  for (let round = 0; round < 6; round++) {
    const ids = seen.slice(round * CHECKS.length, (round + 1) * CHECKS.length).map((e) => e.id);
    assert.equal(new Set(ids).size, CHECKS.length);
  }
  for (let k = 1; k < seen.length; k++) assert.notEqual(seen[k].id, seen[k - 1].id);
  // never more than 2 "right" in a row (bags of 4 with one right)
  let run = 0;
  for (const e of seen) { run = e.right ? run + 1 : 0; assert.ok(run <= 2); }
});

test("numbers: what a student may type", () => {
  assert.deepEqual(readNumber("110"), { v: 110 });
  assert.deepEqual(readNumber(" 110 "), { v: 110 });
  assert.deepEqual(readNumber("−20"), { v: -20 });
  assert.deepEqual(readNumber("-20"), { v: -20 });
  assert.deepEqual(readNumber("110 שקלים"), { v: 110 });
  assert.deepEqual(readNumber("110 ש\"ח"), { v: 110 });
  assert.deepEqual(readNumber("12.5"), { v: 12.5 });
  assert.equal(readNumber("").err, "empty");
  assert.equal(readNumber("   ").err, "empty");
  assert.equal(readNumber("3*40-10").err, "calc");
  assert.equal(readNumber("3(40-10)").err, "calc");
  assert.equal(readNumber("120-10").err, "calc");
  assert.equal(readNumber("abc").err, "num");
  assert.equal(readNumber("x").err, "num");
});

test("hints: helpful, and never give the answer away before a try", () => {
  const ex = makeCheck("cinema", seeded(5), false);
  // typing Omer's value in the story step, or the story's value in Omer's step, is explained
  assert.match(checkStory(String(ex.omerVal), ex).msg, /בביטוי של עומר/);
  assert.match(checkOmer(String(ex.storyVal), ex).msg, /זה מה שיצא בסיפור/);
  // the first hint for Omer's value does not show the substitution, the second does
  const h1 = checkOmer("1", ex, 0).msg, h2 = checkOmer("1", ex, 1).msg;
  assert.ok(!h1.includes(substitute(ex.omer, ex.x)));
  assert.ok(h2.includes(`[[${substitute(ex.omer, ex.x)}]]`));
  // no hint holds the story value, Omer's value or the correct expression
  for (const m of [checkStory("1", ex).msg, h1, h2]) {
    assert.ok(!new RegExp(`(^|\\D)${ex.storyVal}(\\D|$)`).test(m), m);
  }
  assert.ok(!ex.fixHint.includes(`[[${ex.ans}]]`));
  // a wrong correction says what it gives at the number, compared with the story
  const fx = checkFix("5x", ex);
  assert.equal(fx.ok, false);
  assert.match(fx.msg, /בדקו את הביטוי שלכם/);
  // an expression that only happens to fit at the given number is caught
  const lucky = `x+${ex.storyVal - ex.x}`;
  if (!same(lucky, ex.ans)) assert.match(checkFix(lucky, ex).msg, /במספרים אחרים/);
  // not real tries
  for (const s of ["", "3x-", "y", "3x=110"]) assert.equal(checkFix(s, ex).format, true, s);
  assert.equal(checkStory("", ex).format, true);
  assert.equal(checkOmer("3*40", ex).format, true);
});

test("negative values: Omer's swapped subtraction gives a negative number, and the sign slip is explained", () => {
  const ex = makeCheck("pages", seeded(3), false);
  let found = null;
  for (let s = 1; s < 400 && !found; s++) { const e = makeCheck("pages", seeded(s), false); if (e.omerVal < 0) found = e; }
  assert.ok(found, "a swapped subtraction case exists");
  assert.match(checkOmer(String(-found.omerVal), found).msg, /הסימן/);
  void ex;
});
