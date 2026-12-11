/* node --test src/topics/equation-solver/twoLetters.test.mjs
   "שתי אותיות" (qtypes es-2-2-a): every exercise keeps the brief's rules, the question equals its
   answer by value, the usual mistakes are refused with their own message, every right way of
   writing the short expression is accepted and format problems are warnings (not tries). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { seeded, makeR, sum } from "../new/core.js";
import {
  PAIRS, FAMS, BAG, makeTwo, twoDeck, famOrder, grouped, letterApart, read, check, traps, W, T,
} from "./twoLetters.js";

const N = 4000;
const SHAPE = { T1: [2, 2, 0], T2: [2, 2, 1], T3: [2, 2, 2], T4: [2, 2, 1], T5: [3, 2, 1] };
const valueAt = (terms, L, M, l, m) => terms.reduce((s, [c, v]) => s + c * (v === L ? l : v === M ? m : 1), 0);
const all = {};
for (const [i, f] of FAMS.entries()) {
  const R = makeR(seeded(1000 + i));
  all[f] = Array.from({ length: N }, () => makeTwo(f, R));
}

test("each family: its shape, sizes, first term positive, a minus, never grouped, A/B/C rules", () => {
  for (const f of FAMS) {
    for (const ex of all[f]) {
      const { L, M, terms, A, B, C } = ex;
      const id = `${f} ${ex.question}`;
      assert.ok(PAIRS.some(([p, q]) => p === L && q === M), id);
      const n = (v) => terms.filter(([, s]) => s === v).length;
      assert.deepEqual([n(L), n(M), n("")], SHAPE[f], id);
      for (const [c, v] of terms) {
        assert.ok(Number.isInteger(c) && c !== 0, id);
        if (v) assert.ok(Math.abs(c) >= 1 && Math.abs(c) <= 9, id);
        else assert.ok(Math.abs(c) >= 1 && Math.abs(c) <= 12, id);
      }
      assert.ok(terms[0][0] > 0, `first term positive: ${id}`);
      assert.ok(terms.some(([c]) => c < 0), `a minus: ${id}`);
      assert.ok(letterApart(terms), `a letter apart: ${id}`);
      assert.ok(!grouped(terms), `not grouped: ${id}`);
      assert.notEqual(B, 0, id);
      if (f === "T4") {
        assert.equal(A, 0, id);
        const lt = terms.filter(([, s]) => s === L).map(([c]) => c);
        assert.equal(lt[0], -lt[1], id);
      } else assert.notEqual(A, 0, id);
      assert.notEqual(A, B, id);
      assert.ok(Math.abs(A) <= 15 && Math.abs(B) <= 15, id);
      if (f === "T1") { assert.equal(C, 0, id); assert.equal(ex.hasNum, false, id); }
      else assert.notEqual(C, 0, id);
      if (f === "T2") assert.equal(terms.filter(([c, s]) => s && Math.abs(c) === 1).length, 1, `exactly one bare term: ${id}`);
    }
  }
});

test("the question equals the answer by value at 5 random points, and is never already short", () => {
  const rnd = seeded(77);
  for (const f of FAMS) {
    for (const ex of all[f]) {
      const ans = [[ex.A, ex.L], [ex.B, ex.M], [ex.C, ""]];
      for (let k = 0; k < 5; k++) {
        const l = (rnd() - 0.5) * 20, m = (rnd() - 0.5) * 20;
        assert.ok(Math.abs(valueAt(ex.terms, ex.L, ex.M, l, m) - valueAt(ans, ex.L, ex.M, l, m)) < 1e-9, ex.question);
      }
      assert.equal(ex.answer, sum(ans), ex.question);
      assert.notEqual(ex.question, ex.answer);
      // typing the question itself is a warning, never right
      const q = check(ex.question, ex);
      assert.equal(q.format, true, ex.question);
      assert.equal(q.msg, T.question(ex));
      // typing the answer is right
      assert.deepEqual(check(ex.answer, ex), { ok: true }, ex.question);
    }
  }
});

test("negative letter coefficient in 30–50% of the answers of every family", () => {
  for (const f of FAMS) {
    const share = all[f].filter((ex) => ex.A < 0 || ex.B < 0).length / N;
    assert.ok(share >= 0.3 && share <= 0.5, `${f}: ${share}`);
  }
});

test("the deck: T1, T2, T2, then bags; T4 never twice within 4; the letter pair never twice in a row", () => {
  for (let s = 0; s < 60; s++) {
    const order = famOrder(makeR(seeded(s)), 3 + BAG.length * 12);
    assert.deepEqual(order.slice(0, 3), ["T1", "T2", "T2"]);
    for (let b = 0; b < 12; b++) assert.deepEqual([...order.slice(3 + b * 8, 11 + b * 8)].sort(), [...BAG].sort());
    const t4 = order.map((x, i) => (x === "T4" ? i : -1)).filter((i) => i >= 0);
    for (let i = 1; i < t4.length; i++) assert.ok(t4[i] - t4[i - 1] >= 4, `seed ${s}: ${t4}`);
    const next = twoDeck(seeded(s));
    let last = null;
    const fams = [];
    for (let i = 0; i < 120; i++) {
      const ex = next();
      assert.notEqual(ex.pair, last);
      last = ex.pair;
      fams.push(ex.fam);
    }
    const d4 = fams.map((x, i) => (x === "T4" ? i : -1)).filter((i) => i >= 0);
    for (let i = 1; i < d4.length; i++) assert.ok(d4[i] - d4[i - 1] >= 4, `deck seed ${s}: ${d4}`);
    assert.deepEqual(fams.slice(0, 3), ["T1", "T2", "T2"]);
  }
});

test("traps (swap, merged, sign ignored, bare term, no number, number sign, left-over) are never the answer and get their own message", () => {
  const seen = {};
  for (const f of FAMS) {
    for (const ex of all[f]) {
      const list = traps(ex);
      const typed = list.map(([, s]) => s);
      assert.equal(new Set(typed).size, typed.length, "a trap equal to an earlier one is dropped");
      for (const [why, s] of list) {
        assert.notEqual(s, ex.answer);
        const r = check(s, ex);
        assert.equal(r.ok, false, `${ex.question}: ${why} ${s}`);
        assert.ok(!r.format, `${ex.question}: ${why} ${s}`);
        assert.equal(r.why, why, `${ex.question}: ${why} ${s} → ${r.why}`);
        seen[why] = (seen[why] || 0) + 1;
      }
    }
  }
  for (const why of ["swap", "merged", "sign", "bare", "noNum", "numSign", "left"]) assert.ok(seen[why] > 50, `${why}: ${seen[why]}`);
});

/* the brief's example: 3a + 2b − a + 5b − 4 → 2a + 7b − 4 */
const EX = (() => {
  const terms = [[3, "a"], [2, "b"], [-1, "a"], [5, "b"], [-4, ""]];
  return { fam: "T2", L: "a", M: "b", pair: "ab", terms, A: 2, B: 7, C: -4, hasNum: true, question: sum(terms), answer: "2a + 7b - 4" };
})();

test("right, in any order and any spelling", () => {
  for (const s of ["2a+7b-4", "7b+2a-4", "-4+2a+7b", "2a + 7b − 4", "+2a+7b-4", "2*a+7·b-4", "2A+7B-4", "2a×1+7b-4".replace("×1", ""), "‎2a+7b–4"]) {
    assert.deepEqual(check(s, EX), { ok: true }, s);
  }
  const ex2 = { ...EX, A: 1, B: -3, C: 0, hasNum: false, terms: [[4, "a"], [-3, "a"], [2, "b"], [-5, "b"]], answer: "a - 3b" };
  for (const s of ["a-3b", "1a-3b", "-3b+a", "+a-3b", "-3b+1a"]) assert.deepEqual(check(s, ex2), { ok: true }, s);
});

test("wrong answers: a try, each with its text", () => {
  const want = {
    "4a+7b-4": T.sign(EX, "a", "האיברים עם [[b]] והמספרים החופשיים נכונים."),
    "7a+2b-4": T.swap,
    "2a+7b": T.noNum,
    "2a+7b+4": T.numSign,
    "9a-4": T.merged(EX),
    "9b-4": T.merged(EX),
    "3a+7b-4": T.bare("a", -1),
    "2a+6b-4": T.letter("b", "האיברים עם [[a]] והמספרים החופשיים נכונים."),
    "2a+7b-5": T.numOther("האיברים עם [[a]] ועם [[b]] נכונים."),
    "3a+6b-4": T.many(EX),
  };
  for (const [s, msg] of Object.entries(want)) {
    const r = check(s, EX);
    assert.equal(r.ok, false, s);
    assert.ok(!r.format, s);
    assert.equal(r.msg, msg, s);
  }
  assert.equal(T.bare("a", -1), "בדקו שוב את האיברים עם [[a]]: [[-a]] הוא [[-1a]], גם לו יש מקדם.");
});

test("texts without numbers when the exercise has none (T1), and T4's vanished letter", () => {
  const t1 = { fam: "T1", L: "x", M: "y", pair: "xy", terms: [[6, "y"], [8, "x"], [3, "y"], [-5, "x"]], A: 3, B: 9, C: 0, hasNum: false, answer: "3x + 9y" };
  assert.equal(check("3x+9y+2", t1).msg, T.numNone);
  assert.equal(check("3x+9y+2", t1).msg, "בביטוי הזה אין מספר חופשי.");
  assert.equal(check("3x+8y", t1).msg, "האיברים עם [[x]] נכונים. בדקו שוב את האיברים עם [[y]].");
  assert.equal(check("13x+9y", t1).msg, "האיברים עם [[y]] נכונים. בדקו שוב את האיברים עם [[x]]: הסימן שלפני כל איבר שייך לאיבר.");
  assert.equal(check("4x+8y", t1).msg, "בדקו כל חלק לחוד: קודם האיברים עם [[x]], אחר כך עם [[y]].");
  assert.equal(check("6y+8x+3y-5x", t1).msg, "זה עדיין הביטוי מהשאלה. חברו את האיברים עם [[x]] ואת האיברים עם [[y]].");
  assert.equal(check("3x+4y+5y", t1).msg, "הביטוי שווה, אבל אפשר לקצר אותו עוד: כל אות פעם אחת.");
  for (const ex of [t1, ...all.T1.slice(0, 200)]) {
    assert.ok(!/המספרים/.test(ex.text) && !/מספר/.test(T.many(ex)) && !/מספר/.test(T.question(ex)), ex.question);
  }
  const t4 = { fam: "T4", L: "a", M: "b", pair: "ab", terms: [[5, "a"], [3, "b"], [-5, "a"], [2, ""], [1, "b"]], A: 0, B: 4, C: 2, hasNum: true, answer: "4b + 2" };
  assert.deepEqual(check("4b+2", t4), { ok: true });
  assert.deepEqual(check("2+4b", t4), { ok: true });
  assert.equal(check("10a+4b+2", t4).msg, "בדקו שוב את האיברים עם [[a]]: [[5a - 5a]] זה 0.");
  assert.equal(check("0a+4b+2", t4).msg, "את [[0a]] לא כותבים: זה אפס.");
  assert.equal(check("4b-2", t4).msg, T.numSign);
  assert.equal(check("3b+2", t4).msg, T.bare("b", 1));
  assert.equal(check("6b+2", t4).msg, "המספרים החופשיים נכונים. בדקו שוב את האיברים עם [[b]].");
});

test("format problems are warnings (not tries), with their texts", () => {
  const want = {
    "": W.empty,
    "   ": W.empty,
    "2a+7b-4=": W.equals,
    "3a+2b-a+5b-4": T.question(EX),
    "2a+3b+4b-4": T.shorter(EX),
    "0a+7b-4": "את [[0a]] לא כותבים: זה אפס.",
    "2a+7b-4+0": "את [[0]] לא כותבים: זה אפס.",
    "2ab": W.product,
    "2a*b+7b": W.product,
    "a^2+7b": W.product,
    "a²+7b": W.product,
    "√a+7b": W.product,
    "a2": W.after("2", "a"),
    "2a+b7-4": W.after("7", "b"),
    "2(a+b)": W.frac,
    "2a/3+7b": W.frac,
    "2.5a+7b": W.frac,
    "2,5a+7b": W.frac,
    "2c+7b-4": W.letters("a", "b"),
    "2x+7b-4": W.letters("a", "b"),
    "2a+-7b": W.double("a", "b"),
    "2a--7b": W.double("a", "b"),
    "2a7b-4": W.glued,
    "2a 7b -4": W.glued,
    "2a+": W.syntax,
    "2a+7b-": W.syntax,
    "2a+*b": W.syntax,
    "2a+7b-4!": W.syntax,
    "2a+7ב": W.syntax,
  };
  for (const [s, msg] of Object.entries(want)) {
    const r = check(s, EX);
    assert.equal(r.format, true, JSON.stringify(s));
    assert.equal(r.msg, msg, JSON.stringify(s));
  }
  assert.equal(W.glued, "חסר סימן + או − בין האיברים.");
  assert.equal(W.double("a", "b"), "יש כאן שני סימנים צמודים. כתבו למשל [[2a - 3b]] ולא [[2a+-3b]]");
});

test("the reader keeps the typed order and reads bare letters as 1 / -1", () => {
  assert.deepEqual(read("-a+3-b+12a", EX).terms, [[-1, "a"], [3, ""], [-1, "b"], [12, "a"]]);
  assert.deepEqual(read("+7·b", EX).terms, [[7, "b"]]);
});

test("the steps: each letter, the free numbers, the answer (T4 says the letter vanishes)", () => {
  const R = makeR(seeded(5));
  const t2 = makeTwo("T2", R);
  assert.equal(t2.steps.length, 4);
  assert.ok(t2.steps[0].startsWith(`האיברים עם [[${t2.L}]]: [[`));
  assert.ok(t2.steps[2].startsWith("המספרים החופשיים: [["));
  assert.equal(t2.steps[3], `התשובה: [[${t2.answer}]]`);
  const t1 = makeTwo("T1", R);
  assert.equal(t1.steps.length, 3);
  const t4 = makeTwo("T4", R);
  assert.match(t4.steps[0], /= 0\]\], ולכן \[\[[a-z]\]\] לא נשאר בביטוי\.$/);
  const t3 = makeTwo("T3", R);
  assert.match(t3.steps[2], /^המספרים החופשיים: \[\[.+ = -?\d+\]\]$/);
});
