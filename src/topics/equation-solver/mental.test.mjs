/* node --test src/topics/equation-solver/mental.test.mjs
   "חשבון בראש" (qtypes es-3-1-b): every exercise is true (n = R ± d, a·n = a·R ± a·d) and keeps its family's
   rules and the ≤ 999 limit; only the right answer is right (checked before any trap); every text is true for
   its item and value; notes are notes; the deck starts with 7 · 98 and keeps its shares. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { seeded, makeR } from "../new/core.js";
import { FAMS, make, build, mentalDeck, check1, check2, read1, read2, W1, W2, LABELS, FIN } from "./mental.js";

const N = 5000;
const TENS = [20, 30, 40, 50, 60, 70, 80, 90], HUND = [100, 200, 300];
const all = {};
for (const [i, f] of FAMS.entries()) {
  const R = makeR(seeded(31100 + i));
  all[f] = Array.from({ length: N }, () => make(f, R));
}
const BAD_TXT = /undefined|NaN|\{|\}|  |\+ -|- -|\[\[\]\]/;
const textOk = (t) => !BAD_TXT.test(t) && (t.match(/\[\[/g) || []).length === (t.match(/\]\]/g) || []).length;
const F1 = build("F1", { a: 7, R: 100, d: 2, s: -1, ask: "small" });   // 7 · 98 = 7 · 100 − 7 · ?
const F1r = build("F1", { a: 7, R: 100, d: 2, s: -1, ask: "round" });  // 7 · 98 = 7 · ? − 7 · 2
const F2 = build("F2", { a: 6, R: 30, d: 4, s: 1, ask: "round" });     // 6 · 34 = 6 · ? + 6 · 4
const F3 = build("F3", { a: 3, R: 100, d: 24, s: 1, ask: "small" });   // 3 · 124 = 3 · 100 + 3 · ?

test("every exercise is true and keeps its family's rules", () => {
  for (const f of FAMS) for (const it of all[f]) {
    const { a, R, d, s, n, P } = it;
    const id = `${f} ${it.line1}`;
    assert.equal(n, R + s * d, id);
    assert.equal(a * n, a * R + s * a * d, id);
    assert.equal(P, a * n, id);
    assert.ok(P <= 999 && a * R < 1000 && a >= 3 && a <= 9 && n >= 11, id);
    if (f === "F1") assert.ok(s < 0 && d >= 1 && d <= 3 && (TENS.includes(R) || HUND.includes(R)), id);
    if (f === "F2") assert.ok(s > 0 && TENS.includes(R) && d >= 1 && d <= 9, id);
    if (f === "F3") assert.ok(s > 0 && HUND.includes(R) && d >= 1 && d < 40 && d % 10 !== 0, id);
    assert.equal(it.right1, it.ask === "small" ? d : R, id);
    for (const t of it.steps) assert.ok(textOk(t), t);
    assert.ok(!/undefined|NaN/.test(it.pre1 + it.post1), id);
  }
});

test("step 1: the right answer in every spelling, and only it", () => {
  for (const f of FAMS) for (const it of all[f].slice(0, 400)) {
    const r1 = it.right1;
    for (const v of [String(r1), ` ${r1} `, `+${r1}`, `0${r1}`, `‏${r1}`, `‎${r1}`]) assert.equal(check1(v, it).kind, "ok", `${it.line1} ${v}`);
    for (let v = 0; v <= 1200; v++) {
      const r = check1(String(v), it);
      assert.equal(r.kind === "ok", v === r1, `${it.line1} typed ${v}`);
      if (r.kind !== "err") continue;
      assert.ok(textOk(r.msg), r.msg);
      if (r.why === "whole") assert.equal(v, it.n);
      if (r.why === "product") assert.equal(v, it.a * (it.ask === "small" ? it.d : it.R));
      if (r.why === "gen") {
        const m = /= (-?\d+)\]\], ולא \[\[(\d+)\]\]/.exec(r.msg);
        const w = +m[1], want = it.ask === "small" ? it.R + it.s * v : v + it.s * it.d;
        assert.equal(w, want, r.msg); assert.notEqual(w, it.n, r.msg); assert.equal(+m[2], it.n);
      }
    }
  }
});

test("step 1: the three samples get their exact texts", () => {
  assert.equal(check1("14", F1).msg, "[[14]] הוא כבר המכפלה [[7 * 2]]. בתיבה כותבים את המספר שכופלים ב-[[7]], לא את המכפלה.");
  assert.equal(check1("98", F1).msg, "[[98]] הוא המספר שמפרקים. כמה צריך לחסר מ-[[100]] כדי לקבל [[98]]?");
  assert.equal(check1("3", F1).msg, "[[100 - 3 = 97]], ולא [[98]]. כמה צריך לחסר מ-[[100]] כדי לקבל [[98]]?");
  assert.equal(check1("700", F1r).msg, "[[700]] הוא כבר המכפלה [[7 * 100]]. בתיבה כותבים את המספר שכופלים ב-[[7]], לא את המכפלה.");
  assert.equal(check1("180", F2).msg, "[[180]] הוא כבר המכפלה [[6 * 30]]. בתיבה כותבים את המספר שכופלים ב-[[6]], לא את המכפלה.");
  assert.equal(check1("34", F2).msg, "[[34]] הוא המספר שמפרקים. איזה מספר ועוד [[4]] נותן [[34]]?");
  assert.equal(check1("31", F2).msg, "[[31 + 4 = 35]], ולא [[34]]. איזה מספר ועוד [[4]] נותן [[34]]?");
  assert.equal(check1("98", F1r).msg, "[[98]] הוא המספר שמפרקים. איזה מספר פחות [[2]] נותן [[98]]?");
  assert.equal(check1("72", F3).msg, "[[72]] הוא כבר המכפלה [[3 * 24]]. בתיבה כותבים את המספר שכופלים ב-[[3]], לא את המכפלה.");
  assert.equal(check1("124", F3).msg, "[[124]] הוא המספר שמפרקים. כמה צריך להוסיף ל-[[100]] כדי לקבל [[124]]?");
  assert.equal(check1("25", F3).msg, "[[100 + 25 = 125]], ולא [[124]]. כמה צריך להוסיף ל-[[100]] כדי לקבל [[124]]?");
});

test("step 1: the whole number is tested before the product (6 · 24: 24 = 6 · 4)", () => {
  const it = build("F2", { a: 6, R: 20, d: 4, s: 1, ask: "small" });
  assert.equal(it.n, 24); assert.equal(it.a * it.d, 24);
  assert.equal(check1("24", it).why, "whole");
});

test("step 1: notes (not tries), the round box's own sign note, empty", () => {
  for (const it of [F1, F3]) {
    for (const [v, why] of [["-2", "sign"], ["−2", "sign"], ["2x", "letter"], ["2.5", "format"], ["2 0", "format"], ["1/2", "format"]]) {
      const r = check1(v, it); assert.equal(r.kind, "warn", v); assert.equal(r.why, why, v);
    }
    assert.equal(check1("-2", it).msg, W1.sign);
  }
  for (const it of [F1r, F2]) {
    assert.equal(check1("-100", it).msg, "בתיבה כותבים מספר בלי סימן.");
    assert.equal(check1("−100", it).msg, "בתיבה כותבים מספר בלי סימן.");
  }
  assert.equal(check1("", F1).kind, "empty"); assert.equal(check1("  ", F1).kind, "empty");
  assert.equal(read1("‏").empty, true);
});

test("step 2: the right answer, and only it; every trap is true", () => {
  for (const f of FAMS) for (const it of all[f].slice(0, 400)) {
    const { a, R, d, s, n, P } = it;
    for (const v of [String(P), ` ${P} `, `+${P}`, `‎${P}`]) assert.equal(check2(v, it).kind, "ok", `${it.line2} ${v}`);
    for (let v = -20; v <= 1500; v++) {
      const r = check2(String(v), it);
      assert.equal(r.kind === "ok", v === P, `${it.line2} typed ${v}`);
      if (r.kind !== "err") continue;
      assert.ok(textOk(r.msg), r.msg);
      const ok = { onlyFirst: v === a * R + s * d, sign: v === a * R - s * a * d, forgot: v === a * R, second: v === a * d, added: v === a + n, gen: true }[r.why];
      assert.ok(ok && v !== P, `${it.line2} ${v} ${r.why}`);
      if (r.why === "sign") assert.ok(s < 0 ? n < R && P < a * R : n > R && P > a * R);
    }
  }
});

test("step 2: the traps on the samples, notes, empty", () => {
  assert.equal(check2("698", F1).msg, "[[698]] הוא [[700 - 2]]: הכפלתם ב-[[7]] רק את [[100]]. לפי חוק הפילוג כופלים ב-[[7]] גם את [[2]].");
  assert.equal(check2("714", F1).msg, "[[98]] קטן מ-[[100]], ולכן [[7 * 98]] קטן מ-[[700]]: את [[7 * 2]] מחסרים, לא מוסיפים.");
  assert.equal(check2("700", F1).msg, "[[700]] הוא רק [[7 * 100]]. עוד צריך לחסר את [[7 * 2]].");
  assert.equal(check2("14", F1).msg, "[[14]] הוא רק [[7 * 2]]. התוצאה היא [[7 * 100]] פחות [[7 * 2]].");
  assert.equal(check2("105", F1).msg, "[[105]] הוא [[7 + 98]], אבל כאן כופלים: [[7 * 98]].");
  assert.equal(check2("690", F1).msg, "בדקו שוב: כמה זה [[7 * 100]]? כמה זה [[7 * 2]]? ואז מחסרים.");
  assert.equal(check2("180", F2).msg, "[[180]] הוא רק [[6 * 30]]. עוד צריך להוסיף את [[6 * 4]].");
  assert.equal(check2("156", F2).msg, "[[34]] גדול מ-[[30]], ולכן [[6 * 34]] גדול מ-[[180]]: את [[6 * 4]] מוסיפים, לא מחסרים.");
  assert.equal(check2("-5", F1).kind, "err");
  for (const v of ["700-14", "700 − 14", "7·98", "6.5", "6,86", "x"]) { const r = check2(v, F1); assert.equal(r.kind, "warn", v); assert.equal(r.msg, W2.op, v); }
  assert.equal(check2("6 86", F1).msg, W2.space);
  assert.equal(check2("", F1).kind, "empty"); assert.equal(read2(" ").empty, true);
});

test("the deck: 7 · 98 first, family and small/round shares, never the same number twice in a row", () => {
  const D = mentalDeck(seeded(3));
  const first = D();
  assert.equal(first.line1, "7 * 98 = 7 * 100 - 7 * ?"); assert.equal(first.P, 686); assert.equal(first.ask, "small"); assert.equal(first.no, 1);
  const M = 14000, fam = {}, ask = {}; let prev = first.n, same = 0;
  for (let i = 0; i < M; i++) {
    const it = D(); fam[it.fam] = (fam[it.fam] || 0) + 1; ask[it.ask] = (ask[it.ask] || 0) + 1;
    if (it.n === prev) same++; prev = it.n;
    assert.equal(it.no, i + 2);
  }
  assert.ok(Math.abs(fam.F1 / M - 3 / 7) < 0.02 && Math.abs(fam.F2 / M - 2 / 7) < 0.02 && Math.abs(fam.F3 / M - 2 / 7) < 0.02, JSON.stringify(fam));
  assert.ok(Math.abs(ask.small / M - 0.5) < 0.02, JSON.stringify(ask));
  assert.equal(same, 0);
});

test("texts: labels, the closing line, the solution lines", () => {
  assert.equal(LABELS[1], "שלב 1: מפרקים"); assert.equal(LABELS[2], "שלב 2: מחשבים"); assert.equal(FIN, "התוצאה נכונה.");
  assert.deepEqual(F1.steps, ["מפרקים: [[98 = 100 - 2]]", "לפי חוק הפילוג: [[7 * (100 - 2) = 7 * 100 - 7 * 2]]", "מחשבים בראש: [[700 - 14 = 686]]"]);
  assert.equal(F1.pre1, "= 7 * 100 - 7 *"); assert.equal(F1.post1, "");
  assert.equal(F2.pre1, "= 6 *"); assert.equal(F2.post1, "+ 6 * 4");
});
