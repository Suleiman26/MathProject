/* node --test src/topics/equation-solver/coef.test.mjs
   "מה המקדם?" (qtypes es-2-1-c): every exercise keeps the brief's rules, the usual mistakes are refused
   with their own message (never the right answer), every right way of typing the coefficient is accepted,
   and format problems are warnings (not tries). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { seeded, makeR } from "../new/core.js";
import { FAMS, makeCoef, coefDeck, build, pieces, check, traps, read, W } from "./coef.js";

const N = 5000;
const A = Math.abs;
const all = {};
for (const [i, f] of FAMS.entries()) {
  const R = makeR(seeded(7000 + i));
  all[f] = Array.from({ length: N }, () => makeCoef(f, R));
}

test("each family keeps its rules", () => {
  for (const f of FAMS) {
    for (const ex of all[f]) {
      const id = `${f} ${ex.text} (${ex.asked})`;
      const lt = ex.terms.filter(([, s]) => s);
      const nums = ex.ns;
      for (const [c] of ex.terms) assert.ok(Number.isInteger(c) && c !== 0, id);
      for (const n of nums) assert.ok(A(n) >= 2 && A(n) <= 12, id);
      for (const [c] of lt) assert.ok(A(c) >= 1 && A(c) <= 9, id);
      assert.equal(ex.terms.filter(([, s]) => s === ex.asked).length, 1, `asked term once: ${id}`);
      assert.equal(ex.coef, ex.terms[ex.pos][0], id);
      if (f === "C1") {
        assert.equal(lt.length, 1, id);
        assert.ok(["x", "a", "y"].includes(ex.asked), id);
        assert.ok(nums.length === 1 || nums.length === 2, id);
        assert.ok(nums.every((n) => A(n) !== A(ex.coef)), id);
        if (nums.length === 2) {
          const S = nums[0] + nums[1];
          assert.equal(ex.S, S, id);
          assert.notEqual(A(nums[0]), A(nums[1]), id);
          assert.notEqual(S, 0, id);
          assert.ok(![A(ex.coef), A(nums[0]), A(nums[1])].includes(A(S)), id);
        } else assert.equal(ex.S, null, id);
      } else {
        assert.equal(lt.length, 2, id);
        assert.ok(nums.length <= 1, id);
        const [c1, c2] = lt.map(([c]) => c);
        assert.notEqual(A(c1), A(c2), id);
        assert.ok(nums.every((n) => A(n) !== A(c1) && A(n) !== A(c2)), id);
        const syms = lt.map(([, s]) => s).sort().join(",");
        if (f === "C2") assert.ok(["x,y", "a,b"].includes(syms), id);
        else {
          assert.equal(syms, "x,x^2", id);
          if (ex.asked === "x^2") assert.ok(![A(c1), A(c2), ...nums.map(A)].includes(2), id);
        }
        assert.ok(ex.other && ex.other.sym !== ex.asked, id);
      }
    }
  }
});

test("the expression's text holds every number (and nothing else)", () => {
  for (const f of FAMS) {
    for (const ex of all[f]) {
      const shown = (ex.text.replace(/\^2/g, "").match(/\d+/g) || []).map(Number).sort((a, b) => a - b);
      const want = ex.terms.filter(([c, s]) => !s || A(c) !== 1).map(([c]) => A(c)).sort((a, b) => a - b);
      assert.deepEqual(shown, want, ex.text);
      // the split view's pieces put back together give the same text
      assert.equal(pieces(ex).map((p) => p.s).join(" "), ex.text);
      assert.equal(pieces(ex).filter((p) => p.asked).length, 1);
    }
  }
});

test("no trap value equals the answer or an earlier trap; each trap gets its own message", () => {
  for (const f of FAMS) {
    for (const ex of all[f]) {
      const seen = new Set([ex.coef]);
      for (const [why, vals] of traps(ex)) {
        for (const v of vals) assert.ok(!seen.has(v), `${ex.text} ${why} ${v}`);
        for (const v of vals) seen.add(v);
        for (const v of vals) {
          const r = check(String(v), ex);
          assert.equal(r.kind, "err", `${ex.text} typed ${v}`);
          assert.equal(r.why, why, `${ex.text} typed ${v}`);
        }
      }
      assert.equal(check(String(ex.coef), ex).kind, "ok", ex.text);
    }
  }
});

test("the asked term's position is spread (each place at least 15% within its length)", () => {
  for (const f of FAMS) {
    const by = {};
    for (const ex of all[f]) {
      const L = ex.terms.length;
      by[L] = by[L] || Array(L).fill(0);
      by[L][ex.pos]++;
    }
    for (const [L, counts] of Object.entries(by)) {
      const tot = counts.reduce((s, v) => s + v, 0);
      for (const c of counts) assert.ok(c / tot >= 0.15, `${f} length ${L}: ${counts}`);
    }
  }
});

test("C1: a bare coefficient (±1) in 35–50%", () => {
  const share = all.C1.filter((ex) => A(ex.coef) === 1).length / N;
  assert.ok(share >= 0.35 && share <= 0.5, String(share));
});

test("the deck: first 3 cards, shares, no repeats", () => {
  for (let s = 0; s < 40; s++) {
    const d = coefDeck(seeded(500 + s));
    const first = [d(), d(), d()];
    assert.ok(first.every((ex) => ex.fam === "C1"));
    const kinds = first.map((ex) => (A(ex.coef) === 1 ? ex.coef : "w")).sort();
    assert.deepEqual(kinds, [-1, 1, "w"].sort());
  }
  const d = coefDeck(seeded(99));
  const cards = Array.from({ length: 2000 }, () => d());
  const pm1 = cards.filter((ex) => A(ex.coef) === 1).length / cards.length;
  const m1 = cards.filter((ex) => ex.coef === -1).length / cards.length;
  const neg = cards.filter((ex) => ex.coef < 0).length / cards.length;
  assert.ok(pm1 >= 0.28 && pm1 <= 0.42, `±1 ${pm1}`);
  assert.ok(m1 >= 0.12 && m1 <= 0.22, `−1 ${m1}`);
  assert.ok(neg >= 0.45 && neg <= 0.55, `negative ${neg}`);
  for (let i = 1; i < cards.length; i++) {
    assert.notEqual(cards[i].text, cards[i - 1].text, `twice in a row: ${cards[i].text}`);
    if (i >= 2) assert.ok(!(cards[i].coef === cards[i - 1].coef && cards[i].coef === cards[i - 2].coef), `same answer 3 times at ${i}`);
  }
});

test("checker on 7 - x + 4 (answer −1)", () => {
  const ex = build("C1", [[7, ""], [-1, "x"], [4, ""]], "x");
  assert.equal(ex.text, "7 - x + 4");
  for (const s of ["-1", "−1", " - 1 ", "‎-1", "–1", "-01"]) assert.equal(check(s, ex).kind, "ok", s);
  const why = (s) => check(s, ex).why;
  assert.equal(why("1"), "sign");
  assert.equal(check("1", ex).msg, "לפני [[x]] כתוב מינוס, והוא שייך לאיבר: המקדם שלילי.");
  assert.equal(why("0"), "bare0");
  assert.match(check("0", ex).msg, /ועם איזה סימן\?$/);
  for (const s of ["7", "-7", "4"]) assert.equal(why(s), "free", s);
  assert.equal(check("-7", ex).msg, "[[7]] הוא מספר חופשי, בלי [[x]]. המקדם שייך לאיבר עם [[x]].");
  assert.equal(why("11"), "sumfree");
  assert.equal(check("11", ex).msg, "[[11]] הוא סכום המספרים החופשיים. שואלים על האיבר עם [[x]].");
  assert.equal(why("5"), "other7");
  assert.equal(check("5", ex).msg, "חפשו את האיבר עם [[x]]. לא כתוב לפניו מספר: כמה [[x]] יש כאן, ועם איזה סימן?");
  for (const s of ["-x", "x", "-1x", "X"]) assert.deepEqual(check(s, ex), { kind: "warn", why: "letter", msg: W.letter("x") }, s);
  assert.equal(check("abc", ex).msg, W.letters);
  for (const s of ["-", "+", " − "]) assert.equal(check(s, ex).msg, W.sign("x"), s);
  for (const s of ["1/2", "2.5", "?", "+-1", "1-"]) assert.equal(check(s, ex).msg, W.format, s);
  for (const s of ["", "   ", "‏"]) assert.equal(check(s, ex).kind, "empty", JSON.stringify(s));
});

test("checker: -x - 6 - 7x^2 asking x² (answer −7)", () => {
  const ex = build("C3", [[-1, "x"], [-6, ""], [-7, "x^2"]], "x^2", "x");
  assert.equal(ex.text, "-x - 6 - 7x^2");
  assert.equal(check("-7", ex).kind, "ok");
  assert.equal(check("2", ex).why, "expo");
  assert.equal(check("2", ex).msg, "ה-[[2]] הקטן למעלה הוא החזקה, לא המקדם. המקדם כתוב לפני [[x^2]], לא מעליו.");
  for (const s of ["1", "-1"]) {
    assert.equal(check(s, ex).why, "other", s);
    assert.equal(check(s, ex).msg, "[[-x]] לבדו הוא [[-1x]], אבל שואלים על המקדם של [[x^2]].");
  }
  assert.equal(check("7", ex).why, "sign");
  assert.equal(check("6", ex).why, "free");
  assert.equal(check("6", ex).msg, "[[-6]] הוא מספר חופשי, בלי [[x^2]]. המקדם שייך לאיבר עם [[x^2]].");
  assert.equal(check("x", ex).msg, W.letter("x"));
  assert.equal(check("7x^2", ex).msg, W.letter("x^2"));
});

test("checker: the sign trap names a minus only when there is one", () => {
  const plain = build("C1", [[7, ""], [3, "x"]], "x");
  assert.equal(check("-3", plain).msg, "לפני [[3x]] כתוב פלוס, ולכן המקדם חיובי.");
  const withMinus = build("C1", [[-7, ""], [3, "x"]], "x");
  assert.equal(check("-3", withMinus).msg, "לפני [[3x]] כתוב פלוס, ולכן המקדם חיובי. המינוס שבביטוי שייך לאיבר אחר.");
  const lead = build("C1", [[3, "x"], [-7, ""]], "x");
  assert.equal(check("-3", lead).msg, "[[3x]] הוא האיבר הראשון ואין לפניו מינוס, ולכן המקדם חיובי.");
  const negLead = build("C1", [[-1, "a"], [7, ""]], "a");
  assert.equal(negLead.coef, -1);
  assert.equal(check("1", negLead).msg, "לפני [[a]] כתוב מינוס, והוא שייך לאיבר: המקדם שלילי.");
});

test("checker: C2 other term written or bare; C3 not alike", () => {
  const ex = build("C2", [[12, ""], [-3, "b"], [-1, "a"]], "b", "a");
  assert.equal(check("1", ex).msg, "[[-a]] לבדו הוא [[-1a]], אבל שואלים על המקדם של [[b]].");
  const ex2 = build("C2", [[12, ""], [-3, "b"], [-1, "a"]], "a", "b");
  assert.equal(check("3", ex2).msg, "המספר הזה שייך לאיבר עם [[b]]. שואלים על המקדם של [[a]].");
  assert.equal(check("12", ex2).why, "free");
  const ex3 = build("C3", [[5, "x^2"], [-4, "x"]], "x", "x^2");
  assert.equal(check("5", ex3).msg, "המספר הזה שייך לאיבר עם [[x^2]]. [[x^2]] ו-[[x]] אינם איברים דומים: שואלים על [[x]].");
  assert.equal(ex3.steps[0], "האיבר עם [[x]] (בלי חזקה) הוא [[-4x]], יחד עם הסימן שלפניו.");
});

test("steps", () => {
  const ex = build("C1", [[7, ""], [-1, "x"], [4, ""]], "x");
  assert.deepEqual(ex.steps, [
    "האיבר עם [[x]] הוא [[-x]], יחד עם הסימן שלפניו.",
    "כשלא כתוב מספר לפני [[x]], הכוונה ל-1: [[-x]] זה [[-1x]].",
    "המקדם של [[x]] הוא [[-1]].",
  ]);
  const first = build("C1", [[3, "y"], [-7, ""]], "y");
  assert.deepEqual(first.steps, ["האיבר עם [[y]] הוא [[3y]].", "המקדם של [[y]] הוא [[3]]."]);
  const plus = build("C1", [[-7, ""], [1, "y"]], "y");
  assert.equal(plus.steps[1], "כשלא כתוב מספר לפני [[y]], הכוונה ל-1: [[y]] זה [[1y]].");
});

test("reader", () => {
  assert.deepEqual(read("-0"), { value: 0 });
  assert.deepEqual(read("007"), { value: 7 });
  assert.deepEqual(read("+3"), { value: 3 });
  assert.equal(read("x²").bad, "letter");
  assert.equal(read("7²").bad, "format");
});

test("checker: the generic hint (x² without 'יחד')", () => {
  const ex = build("C3", [[5, "x^2"], [-4, "x"]], "x^2", "x");
  assert.equal(check("88", ex).msg, "חפשו את האיבר עם [[x^2]]: המקדם הוא המספר שלפני [[x^2]], עם הסימן שלפני האיבר.");
  const ex1 = build("C1", [[5, "x"], [-4, ""]], "x");
  assert.equal(check("88", ex1).msg, "חפשו את האיבר עם [[x]]: המקדם הוא המספר שלפני [[x]], יחד עם הסימן שלפני האיבר.");
});
