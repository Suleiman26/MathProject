/* node --test src/topics/equation-solver/swapMachines.test.mjs
   "מכונות מתחלפות" (qtypes es-3-2-d): every pair of machines keeps its family's rules; the right number makes the
   two outputs equal at every x 0–10 and any other number at none; check finds the right number before any trap,
   each trap only on its own number, and the gap message tells the true gap at every x; notes are never tries;
   every text is true for its item; the deck starts with the idea's machines and keeps its shares.
   The machines are also run straight from the chips printed on screen (it.A / it.B), not only from the formulas,
   and the repo's own parser (words.js) judges every [[a = b]]. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { seeded, makeR } from "../new/core.js";
import { parse, evalAst } from "./words.js";
import { FAMS, X_MIN, X_MAX, make, build, swapDeck, outA, outB, read, liveB, check, ASK, WIN, W, T, BAG } from "./swapMachines.js";

const N = 5000;
const all = {};
for (const [i, f] of FAMS.entries()) {
  const R = makeR(seeded(52300 + i));
  all[f] = Array.from({ length: N }, () => make(f, R));
}
const XR = Array.from({ length: X_MAX - X_MIN + 1 }, (_, i) => X_MIN + i);
const plain = (t) => String(t).replace(/\[\[|\]\]/g, "");
const near = (a, b) => Math.abs(a - b) < 1e-9;
const same = (p, q) => [0, 1, 2, 5, -3, 7.5].every((x) => near(evalAst(p, x), evalAst(q, x)));
function textOk(t) {
  if (/undefined|NaN|\{|\}|  |\+ -|- -/.test(t)) return false;
  if ((t.match(/\[\[/g) || []).length !== (t.match(/\]\]/g) || []).length) return false;
  for (const m of t.matchAll(/\[\[(.*?)\]\]/g)) {
    const sides = m[1].split("=").map((p) => p.trim());
    const asts = sides.map((p) => parse(p));
    if (asts.some((p) => !p.ok)) return false;
    for (let i = 1; i < asts.length; i++) if (!same(asts[0].ast, asts[i].ast)) return false;
  }
  return true;
}
// run a machine from its printed chips ("+ 4", "× 3", "− 4", "+ ?")
const run = (chips, x, v) => chips.reduce((acc, c) => {
  const m = /^([+−×]) (\?|\d+)$/.exec(c);
  assert.ok(m, `chip ${c}`);
  const n = m[2] === "?" ? v : +m[2];
  return m[1] === "+" ? acc + n : m[1] === "−" ? acc - n : acc * n;
}, x);

test("families keep their rules; chips = formulas; a ≠ k", () => {
  for (const f of FAMS) for (const it of all[f]) {
    assert.notEqual(it.a, it.k);
    if (f === "P1") assert.ok(it.k >= 2 && it.k <= 9 && it.a >= 2 && it.a <= 9);
    else assert.ok(it.k >= 2 && it.k <= 6 && (f === "P2" ? it.a >= 2 && it.a <= 5 : it.a >= 2 && it.a <= 9));
    assert.equal(it.c, it.k * it.a);
    assert.equal(it.right, f === "P3" ? it.a : it.k * it.a);
    assert.equal(it.hole, f === "P3" ? 0 : 1);
    assert.ok(it.B[it.hole].endsWith("?"));
    for (const x of XR) {
      assert.equal(run(it.A, x), outA(it, x));
      for (const v of [0, 1, it.right, 37]) assert.equal(run(it.B, x, v), outB(it, x, v));
    }
    assert.ok(outA(it, it.start) > 0, "the start x gives a positive output");
  }
});

test("the right number: equal at every x; any other 0–200: equal at no x", () => {
  for (const f of FAMS) for (const it of all[f].slice(0, 1500)) {
    for (let v = 0; v <= 200; v++) {
      const eq = XR.filter((x) => outA(it, x) === outB(it, x, v)).length;
      assert.equal(eq, v === it.right ? XR.length : 0, `${f} k${it.k} a${it.a} v${v}`);
    }
  }
});

test("check: the right answer in every written form", () => {
  for (const f of FAMS) for (const it of all[f].slice(0, 500)) {
    const r = String(it.right);
    for (const s of [r, ` ${r} `, `+${r}`, `0${r}`, `‎${r}`, `${r}‏`, `⁦${r}⁩`]) {
      assert.equal(check(s, it).kind, "ok", `${f} ${JSON.stringify(s)}`);
    }
  }
});

test("check: 0–200 right only when right; traps only on their own numbers, with their texts", () => {
  const kinds = {};
  for (const f of FAMS) for (const it of all[f].slice(0, 1500)) {
    for (let v = 0; v <= 200; v++) {
      const r = check(String(v), it);
      assert.equal(r.kind === "ok", v === it.right);
      if (r.kind !== "err") continue;
      kinds[r.why] = (kinds[r.why] || 0) + 1;
      assert.equal(r.v, v);
      if (f === "P3") {
        if (r.why === "same") { assert.equal(v, it.c); assert.equal(r.msg, `מכונה ב מוסיפה לפני הכפל, ולכן גם [[${it.c}]] יוכפל ב-[[${it.k}]].`); }
        if (r.why === "sub") { assert.equal(v, it.c - it.k); assert.equal(r.msg, `[[${it.c - it.k}]] הוא [[${it.c} - ${it.k}]]. חפשו מספר שכפול [[${it.k}]] נותן [[${it.c}]].`); }
        assert.ok(r.why !== "sum");
      } else {
        const verb = f === "P1" ? "מוסיפה" : "מחסרת";
        if (r.why === "same") { assert.equal(v, it.a); assert.equal(r.msg, `מכונה א ${verb} [[${it.a}]] לפני הכפל, ולכן גם [[${it.a}]] מוכפל ב-[[${it.k}]].`); }
        if (r.why === "sum") { assert.equal(v, it.a + it.k); assert.equal(r.msg, `[[${it.a + it.k}]] הוא [[${it.a} + ${it.k}]], אבל במכונה א ה-[[${it.a}]] מוכפל ב-[[${it.k}]].`); }
        assert.ok(r.why !== "sub");
      }
      if (r.why === "diff") {
        assert.notEqual(r.d, 0);
        for (const x of [0, 5, 10]) assert.equal(outA(it, x) - outB(it, x, v), r.d);
        assert.equal(r.msg, `עם [[${v}]] מכונה ב מוציאה [[${Math.abs(r.d)}]] ${r.d > 0 ? "פחות" : "יותר"} ממכונה א, בכל [[x]]. הזיזו את [[x]] ובדקו.`);
      }
    }
  }
  for (const k of ["same", "sum", "sub", "diff"]) assert.ok(kinds[k] > 0, `kind ${k} seen`);
});

test("the proof's samples (k 3, a 4)", () => {
  const p1 = build("P1", { k: 3, a: 4 }), p2 = build("P2", { k: 3, a: 4 }), p3 = build("P3", { k: 3, a: 4 });
  assert.deepEqual([p1.A, p1.B, p1.right], [["+ 4", "× 3"], ["× 3", "+ ?"], 12]);
  assert.deepEqual([p2.A, p2.B, p2.right], [["− 4", "× 3"], ["× 3", "− ?"], 12]);
  assert.deepEqual([p3.A, p3.B, p3.right], [["× 3", "+ 12"], ["+ ?", "× 3"], 4]);
  assert.equal(check("4", p1).why, "same");
  assert.equal(check("7", p1).why, "sum");
  assert.equal(check("9", p1).msg, "עם [[9]] מכונה ב מוציאה [[3]] פחות ממכונה א, בכל [[x]]. הזיזו את [[x]] ובדקו.");
  assert.equal(check("17", p1).msg, "עם [[17]] מכונה ב מוציאה [[5]] יותר ממכונה א, בכל [[x]]. הזיזו את [[x]] ובדקו.");
  assert.equal(check("9", p2).msg, "עם [[9]] מכונה ב מוציאה [[3]] יותר ממכונה א, בכל [[x]]. הזיזו את [[x]] ובדקו.");
  assert.equal(check("12", p3).why, "same");
  assert.equal(check("9", p3).why, "sub");
  assert.equal(check("7", p3).msg, "עם [[7]] מכונה ב מוציאה [[9]] יותר ממכונה א, בכל [[x]]. הזיזו את [[x]] ובדקו.");
  assert.equal(outA(p1, 2), 18); assert.equal(liveB(p1, 2, "4"), 10);
  assert.equal(outA(p2, 0), -12);
});

test("notes: sign, letter, format; never a try; the window shows ?", () => {
  const it = build("P1", { k: 3, a: 4 });
  for (const [s, why] of [["-12", "sign"], ["−12", "sign"], ["12x", "letter"], ["x", "letter"], ["2.5", "format"], ["1 2", "format"], ["1/2", "format"], ["3,0", "format"], ["+", "format"]]) {
    const r = check(s, it);
    assert.equal(r.kind, "warn", s); assert.equal(r.why, why, s); assert.equal(r.msg, W[why]);
    assert.equal(liveB(it, 2, s), "?");
  }
  assert.equal(check("", it).kind, "empty"); assert.equal(check("  ", it).kind, "empty");
  assert.equal(liveB(it, 2, ""), "?");
  assert.deepEqual(read("‏012"), { value: 12 });
});

test("deck: the idea first; shares; never the same machines twice in a row", () => {
  const D = swapDeck(seeded(9));
  const first = D();
  assert.equal(first.fam, "P1"); assert.equal(first.k, 3); assert.equal(first.a, 4); assert.equal(first.right, 12); assert.equal(first.n, 1);
  const M = 70000; const fam = {}; let prev = first, rep = 0;
  for (let i = 0; i < M; i++) {
    const it = D(); fam[it.fam] = (fam[it.fam] || 0) + 1;
    assert.equal(it.n, i + 2);
    if (it.fam === prev.fam && it.k === prev.k && it.a === prev.a) rep++;
    prev = it;
  }
  assert.equal(rep, 0);
  for (const f of FAMS) {
    const want = BAG.filter((b) => b === f).length / BAG.length;
    assert.ok(Math.abs(fam[f] / M - want) < 0.02, `${f} ${fam[f] / M}`);
  }
});

test("texts: true, tidy, short", () => {
  for (const t of [ASK, WIN, ...Object.values(W)]) assert.ok(textOk(t), t);
  let long = 0;
  for (const f of FAMS) for (const it of all[f].slice(0, 800)) {
    for (const s of it.steps) assert.ok(textOk(s), s);
    for (const v of [it.a, it.a + it.k, it.c, it.c - it.k, 0, 1, 99, 999]) {
      const r = check(String(v), it);
      if (!r.msg) continue;
      assert.ok(textOk(r.msg), r.msg);
      long = Math.max(long, plain(r.msg).length);
    }
  }
  // the longest possible gap message: 999 typed, gap 5982 (P3, k 6)
  const worst = T.diff(-5982, 999);
  assert.ok(plain(worst).length <= 70, worst);
  assert.ok(long <= 70, `longest ${long}`);
});
