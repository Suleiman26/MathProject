/* node --test src/topics/equation-solver/factor.test.mjs
   "הוציאו גורם משותף" (qtypes es-3-2-a): every exercise is true and keeps its family's rules, k is the
   largest common factor, only the right answer is right (checked before any trap), every message is about
   a box that is not green, notes are never tries, and the deck starts with 6x + 15 and keeps its shares. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { seeded, makeR, gcd } from "../new/core.js";
import { FAMS, make, build, factorDeck, check, read, ready, order, W, ASK, emptyLetter } from "./factor.js";

const N = 5000;
const XS = [-4, -1, 0, 2, 5, 9];
const all = {};
for (const [i, f] of FAMS.entries()) {
  const R = makeR(seeded(9100 + i));
  all[f] = Array.from({ length: N }, () => make(f, R));
}
const BAD_TXT = /undefined|NaN|\{|\}|  |\+ -|- -|\[\[\]\]/;
const textOk = (t) => !BAD_TXT.test(t) && (t.match(/\[\[/g) || []).length === (t.match(/\]\]/g) || []).length;
const v3 = (K, X, Nn) => ({ K: String(K), X: String(X), N: String(Nn) });

test("every exercise is true and keeps its family's rules", () => {
  for (const f of FAMS) for (const it of all[f]) {
    const { k, m, n, A, Bn, s, first } = it;
    const id = `${f} ${it.expr}`;
    for (const x of XS) {
      const lhs = first === "L" ? A * x + s * Bn : Bn + s * A * x;
      const rhs = first === "L" ? k * (m * x + s * n) : k * (n + s * m * x);
      assert.equal(lhs, rhs, id);
    }
    assert.equal(gcd(A, Bn), k, `k is the largest common factor: ${id}`);
    assert.equal(gcd(m, n), 1, id);
    assert.ok(A <= 70 && Bn <= 70, id);
    assert.ok(!(m === 1 && n === 1), id);
    if (f === "G2") assert.equal(m, 1, id);
    if (f === "G3") assert.equal(n, 1, id);
    if (["G1", "G4", "G5"].includes(f)) assert.ok(m >= 2 && n >= 2, id);
    assert.equal(first, f === "G4" ? "N" : "L", id);
    if (f === "G5") assert.ok([4, 6, 8, 9, 10].includes(k), id);
    else assert.ok([2, 3, 5, 7].includes(k), id);
    assert.ok(it.expr.length <= 8, id);
    for (const st of it.steps) assert.ok(textOk(st), st);
  }
});

test("the right answer in every accepted spelling", () => {
  for (const f of FAMS) for (const it of all[f].slice(0, 1000)) {
    for (const w of [(v) => String(v), (v) => ` ${v} `, (v) => `+${v}`, (v) => `0${v}`, (v) => `‎${v}`, (v) => `${v}‏`]) {
      assert.equal(check({ K: w(it.k), X: w(it.m), N: w(it.n) }, it).kind, "ok", it.expr);
    }
  }
});

test("right only when right; every message true for its item and never about a green box", () => {
  let checks = 0;
  for (const f of FAMS) for (const it of all[f].slice(0, 600)) {
    const { k, m, n, A, Bn } = it;
    const cand = [...new Set([0, 1, 2, m, n, A, Bn, A * k, Bn * k, m + 1, n + 1])];
    for (let K = 0; K <= 12; K++) for (const X of cand) for (const Nn of cand) {
      checks++;
      const r = check(v3(K, X, Nn), it);
      const right = K === k && X === m && Nn === n;
      assert.equal(r.kind === "ok", right, `${it.expr} ${K}(${X}, ${Nn})`);
      if (r.kind === "ok") continue;
      assert.ok(textOk(r.msg), r.msg);
      const equal = K * X === A && K * Nn === Bn;
      if (r.kind === "warn") {
        assert.ok(equal, `a note only when the typed form equals the expression: ${r.msg}`);
        assert.ok(r.why === "one" ? K === 1 : K > 1 && K < k && gcd(X, Nn) > 1, r.why);
        continue;
      }
      assert.equal(r.kind, "err");
      assert.deepEqual(r.lock, { K: K === k, X: X === m, N: Nn === n });
      const about = ["zero", "one", "div", "small"].includes(r.why) ? ["K"] : r.why === "swap" ? ["X", "N"] : /X$/.test(r.why) ? ["X"] : ["N"];
      assert.ok(!about.some((b) => r.lock[b]), `${r.why} speaks about a green box`);
      if (r.why === "div") assert.ok(A % K !== 0 || Bn % K !== 0);
      if (r.why === "small") assert.ok(A % K === 0 && Bn % K === 0 && K > 1 && K < k);
    }
  }
  assert.ok(checks > 1e6);
});

test("each message on its sample, with its exact text", () => {
  const g5 = build("G5", { L: "x", s: 1, k: 6, m: 2, n: 3, first: "L" });   // 12x + 18 = 6(2x + 3)
  const g2 = build("G2", { L: "y", s: -1, k: 5, m: 1, n: 4, first: "L" });  // 5y - 20 = 5(y - 4)
  const g3 = build("G3", { L: "x", s: 1, k: 3, m: 3, n: 1, first: "L" });   // 9x + 3 = 3(3x + 1)
  const g1 = build("G1", { L: "x", s: 1, k: 3, m: 2, n: 5, first: "L" });   // 6x + 15
  const g4 = build("G4", { L: "y", s: 1, k: 5, m: 4, n: 7, first: "N" });   // 35 + 20y
  assert.equal(g5.expr, "12x + 18"); assert.equal(g2.expr, "5y - 20"); assert.equal(g4.expr, "35 + 20y");
  const S = [
    [g5, [2, 6, 9], "warn", "smallEq", "פתיחת הסוגריים נותנת שוב [[12x + 18]], אבל את [[6x]] ואת [[9]] שבסוגריים עוד אפשר לחלק באותו מספר. הוציאו גורם משותף גדול יותר."],
    [g5, [1, 12, 18], "warn", "one", "[[1]] מחלק כל מספר, ולכן הוא לא עוזר כאן. לפני הסוגריים כותבים את המספר הגדול ביותר שמחלק גם את [[12]] וגם את [[18]]."],
    [g1, [0, 2, 5], "err", "zero", "כפל ב-[[0]] נותן [[0]]. לפני הסוגריים כותבים את המספר הגדול ביותר שמחלק גם את [[6]] וגם את [[15]]."],
    [g5, [1, 2, 3], "err", "one", "[[1]] מחלק כל מספר, ולכן הוא לא עוזר כאן. לפני הסוגריים כותבים את המספר הגדול ביותר שמחלק גם את [[12]] וגם את [[18]]."],
    [g1, [2, 3, 7], "err", "div", "[[2]] לא מחלק את [[15]]: [[15 : 2]] אינו מספר שלם. לפני הסוגריים כותבים מספר שמחלק גם את [[6]] וגם את [[15]]."],
    [g1, [4, 3, 7], "err", "div", "[[4]] לא מחלק את [[6]] ולא את [[15]]. לפני הסוגריים כותבים מספר שמחלק גם את [[6]] וגם את [[15]]."],
    [g5, [2, 2, 3], "err", "small", "[[2]] מחלק גם את [[12]] וגם את [[18]], אבל יש מספר גדול יותר שמחלק את שניהם."],
    [g5, [6, 3, 2], "err", "swap", "המספרים שבסוגריים התחלפו: בדקו איזה מהם בא מ-[[12x]] ואיזה מ-[[18]]."],
    [g1, [3, 6, 5], "err", "notX", "[[3]] כופל את שני האיברים שבסוגריים, ולכן גם את [[6x]] מחלקים ב-[[3]]."],
    [g1, [3, 18, 5], "err", "mulX", "את [[6x]] מחלקים ב-[[3]], לא כופלים."],
    [g2, [5, 0, 4], "err", "zeroX", "[[5y : 5 = y]], כלומר [[1y]]: לפני [[y]] כותבים [[1]], ולא [[0]]."],
    [g1, [3, 4, 5], "err", "genX", "בדקו את האיבר עם [[x]]: [[3]] כפול איזה מספר נותן [[6]]?"],
    [g1, [3, 2, 15], "err", "notN", "[[3]] כופל את שני האיברים שבסוגריים, ולכן גם את [[15]] מחלקים ב-[[3]]."],
    [g1, [3, 2, 45], "err", "mulN", "את [[15]] מחלקים ב-[[3]], לא כופלים."],
    [g3, [3, 3, 0], "err", "zeroN", "[[3 : 3 = 1]]: מספר שמחלקים בעצמו נותן [[1]], ולא [[0]]."],
    [g1, [3, 2, 4], "err", "genN", "בדקו את המספר החופשי: [[3]] כפול איזה מספר נותן [[15]]?"],
    [g4, [5, 4, 9], "err", "genN", "בדקו את המספר החופשי: [[5]] כפול איזה מספר נותן [[35]]?"],   // the number box is first on screen
    [g4, [4, 1, 1], "err", "div", "[[4]] לא מחלק את [[35]]: [[35 : 4]] אינו מספר שלם. לפני הסוגריים כותבים מספר שמחלק גם את [[35]] וגם את [[20]]."],
  ];
  for (const [it, [K, X, Nn], kind, why, msg] of S) {
    const r = check(v3(K, X, Nn), it);
    assert.equal(r.kind, kind, `${it.expr} ${K}(${X}, ${Nn})`);
    assert.equal(r.why, why, `${it.expr} ${K}(${X}, ${Nn})`);
    assert.equal(r.msg, msg);
  }
});

test("format notes are never tries; empty boxes are partial", () => {
  const it = all.G1[0];
  for (const [v, why] of [["-3", "sign"], ["−3", "sign"], ["-", "sign"], ["3x", "letter"], [it.L, "letter"], ["2.5", "format"], ["1/2", "format"], ["3 1", "format"], ["3,0", "format"]]) {
    const r = check({ K: v, X: String(it.m), N: String(it.n) }, it);
    assert.equal(r.kind, "warn", v); assert.equal(r.why, why, v); assert.equal(r.at, "K");
    assert.equal(r.msg, why === "letter" ? W.letter(it.L) : W[why]);
  }
  // the first problem box in screen order is named
  const g4 = all.G4[0];
  assert.equal(check({ K: String(g4.k), X: "2.5", N: "-1" }, g4).why, "sign");
  assert.equal(check({ K: String(g4.k), X: "2.5", N: "1.5" }, g4).at, "N");
  for (const e of [{ K: "", X: "2", N: "5" }, { K: "3", X: " ", N: "5" }, { K: "3", X: "2", N: "" }]) assert.equal(check(e, all.G1[0]).kind, "partial");
  assert.deepEqual(read("03"), { value: 3 });
  assert.deepEqual(read("+7"), { value: 7 });
});

test("the button waits for all three boxes, or for the empty letter box the student is in", () => {
  assert.equal(ready({ K: "3", X: "2", N: "5" }, "K"), "all");
  assert.equal(ready({ K: "3", X: "", N: "5" }, "X"), "letter");
  assert.equal(ready({ K: "3", X: "", N: "5" }, "N"), null);   // 35 + 20y typed 5, 7: no note
  assert.equal(ready({ K: "3", X: "", N: "" }, "X"), null);
  assert.equal(ready({ K: "", X: "2", N: "5" }, "K"), null);
  assert.equal(emptyLetter("x"), "התיבה שלפני [[x]] ריקה. כש-[[x]] נשאר לבד בסוגריים, כותבים לפניו [[1]].");
  assert.deepEqual(order(all.G4[0]), ["K", "N", "X"]);
  assert.deepEqual(order(all.G1[0]), ["K", "X", "N"]);
  assert.ok(textOk(ASK));
});

test("the deck: 6x + 15 first, the family shares, never the same expression twice in a row", () => {
  const D = factorDeck(seeded(7));
  const first = D();
  assert.equal(first.expr, "6x + 15"); assert.equal(first.answer, "3(2x + 5)");
  const cnt = {}; let prev = first.expr, same = 0; const T = 70000;
  for (let i = 0; i < T; i++) { const it = D(); cnt[it.fam] = (cnt[it.fam] || 0) + 1; if (it.expr === prev) same++; prev = it.expr; }
  assert.equal(same, 0);
  const want = { G1: 2 / 7, G2: 1 / 7, G3: 1 / 7, G4: 1 / 7, G5: 2 / 7 };
  for (const f of FAMS) assert.ok(Math.abs(cnt[f] / T - want[f]) < 0.02, `${f} ${cnt[f] / T}`);
});
