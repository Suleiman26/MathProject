/* node --test src/topics/powers-roots/kilo-mega.test.mjs
   "קילו, מגה, גיגה" (qtypes pr-2-1-g): every item is checked against the units in BigInt bytes
   (1 קילו-בייט = 10³ בייט, SI); every solved line is read back independently; the deck keeps its rules;
   the reader and each mistake text behave as the brief says; no text has holes. */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ITEMS, IDEA, BAG, NAMES, U, P, makeDeck, story, question, unitOf, answer, doneLine, lesson,
  readExp, check, trapsOf, judge, genericText, TEXT, NOTE, countLine,
} from "./kilo-mega.js";

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const B = (x) => BigInt(x);
const BYTES = [1n, 1000n, 1000000n, 1000000000n];
const p10 = (e) => 10n ** B(e);
const ALL = [...ITEMS.F, ...ITEMS.D];
const named = (it) => ({ ...it, name: "נועה" });
const clean = (t) => {
  assert.ok(typeof t === "string" && t.length, "empty text");
  assert.ok(!/undefined|NaN|null|\{\}| {2}/.test(t.replace(/\[\[.*?\]\]/g, "M")), `hole in: ${t}`);
  assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length, `unbalanced: ${t}`);
  assert.ok(!/\{(?!\d)/.test(t.replace(/\[\[.*?\]\]/g, "M")), `placeholder left: ${t}`);
};

/* an independent reader of "10^3 · 10 = 10^{3+1} = 10^4" */
function term(src) {
  const m = /^10(?:\^(?:\{([\d+]+)\}|(\d)))?$/.exec(src.trim());
  assert.ok(m, `cannot read "${src}"`);
  if (m[1] && !m[1].includes("+")) assert.ok(m[1].length > 1, `braces around one digit in ${src}`);
  const e = m[1] ? m[1].split("+").reduce((x, y) => x + B(y), 0n) : B(m[2] || "1");
  return 10n ** e;
}
const product = (src) => src.split("·").map(term).reduce((v, x) => v * x, 1n);

test("the table: 25 F + 21 D, c = 2 with s = 2 left out, every answer true in bytes", () => {
  assert.equal(ITEMS.F.length, 25);
  assert.equal(ITEMS.D.length, 21);
  assert.ok(!ITEMS.F.some((i) => i.c === 2 && i.s === 2));
  for (const it of ITEMS.F) {
    // count × size, in the thing's unit, then in bytes / the target unit
    const bytes = p10(it.c) * p10(it.s) * BYTES[it.from];
    assert.equal(p10(it.c) * p10(it.s), p10(it.x1), it.id);
    assert.equal(bytes % BYTES[it.to], 0n);
    assert.equal(bytes / BYTES[it.to], p10(it.x2), it.id);
    assert.equal(it.to, it.from - it.j);
  }
  for (const it of ITEMS.D) {
    const one = p10(it.s) * BYTES[3];
    assert.equal(one / BYTES[it.to], p10(it.x1), it.id);
    assert.equal(one * p10(it.c) / BYTES[it.to], p10(it.x2), it.id);
  }
  // the idea: 1 MB = 10^6 B, 1 GB = 10^9 B
  assert.equal(BYTES[2] / BYTES[0], p10(IDEA.x1));
  assert.equal(BYTES[3] / BYTES[0], p10(IDEA.x2));
  for (let i = 1; i < 4; i++) assert.equal(BYTES[i] / BYTES[i - 1], 1000n);
  const x1 = ALL.map((i) => i.x1), x2 = ALL.map((i) => i.x2);
  assert.deepEqual([Math.min(...x1), Math.max(...x1), Math.min(...x2), Math.max(...x2)], [2, 12, 5, 14]);
});

test("every solved line reads back to its answer; the product never equals the sum", () => {
  for (const it of [...ALL, IDEA]) for (const step of [1, 2]) {
    const line = doneLine(it, step);
    const parts = line.split(" = ");
    assert.equal(parts.length, 3, line);
    const v = product(parts[0]);
    assert.equal(v, p10(answer(it, step)), line);
    assert.equal(term(parts[1]), v, line);
    assert.equal(term(parts[2]), v, line);
    assert.ok(!/10\^1\b/.test(parts[0]), `10^1 written: ${line}`);
    const f = step === 1 ? it.f1 : it.f2;
    assert.notEqual(f.reduce((a, b) => a * b, 1), answer(it, step), `product = sum in ${it.id}`);
  }
});

test("the idea's example is the first exercise, word for word", () => {
  for (let sd = 1; sd <= 5; sd++) {
    const deck = makeDeck(seeded(sd));
    const it = deck();
    assert.equal(it.fam, "L");
    assert.equal(story(it), "במגה-בייט יש [[10^3]] קילו-בייט, ובקילו-בייט יש [[10^3]] בייט.");
    assert.equal(question(it, 1), "כמה בייט יש במגה-בייט?");
    assert.equal(question(it, 2), "ובגיגה-בייט, שהוא [[10^3]] מגה-בייט?");
    assert.equal(doneLine(it, 1), "10^3 · 10^3 = 10^{3+3} = 10^6");
    assert.equal(doneLine(it, 2), "10^3 · 10^6 = 10^{3+6} = 10^9");
    assert.equal(unitOf(it, 1), "בייט");
    assert.equal(unitOf(it, 2), "בייט");
    for (let n = 0; n < 50; n++) assert.notEqual(deck().fam, "L");
  }
});

test("a later visit: no idea's example", () => {
  const deck = makeDeck(seeded(3), { idea: false });
  for (let n = 0; n < 200; n++) assert.notEqual(deck().fam, "L");
});

test("deck: F 60%, no item twice within 10, never the same thing twice in a row, answers spread", () => {
  const N = 5000, SEEDS = 20;
  let tot = 0, F = 0, plus3 = 0, nameRow = 0;
  const a1 = {}, a2 = {};
  for (let sd = 1; sd <= SEEDS; sd++) {
    const deck = makeDeck(seeded(sd * 7919));
    deck(); // the idea
    const hist = [];
    for (let n = 0; n < N; n++) {
      const it = deck();
      tot++;
      if (it.fam === "F") F++;
      assert.ok(!hist.slice(-9).some((h) => h.id === it.id), "same item within 10");
      if (hist.length) assert.notEqual(hist[hist.length - 1].key, it.key, "same thing twice in a row");
      if (hist.length && hist[hist.length - 1].name === it.name) nameRow++;
      a1[it.x1] = (a1[it.x1] || 0) + 1;
      a2[it.x2] = (a2[it.x2] || 0) + 1;
      if (it.x2 === it.x1 + 3) plus3++;
      assert.ok(NAMES.includes(it.name));
      hist.push(it);
    }
  }
  assert.ok(Math.abs(F / tot - 0.6) < 0.01, `F ${F / tot}`);
  assert.equal(nameRow, 0);
  assert.ok(Math.max(...Object.values(a1)) / tot <= 0.25, "q1 best single answer");
  assert.ok(Math.max(...Object.values(a2)) / tot <= 0.25, "q2 best single answer");
  assert.ok(plus3 / tot <= 0.40, `q2 = q1 + 3: ${plus3 / tot}`);
  assert.deepEqual(BAG, ["F", "F", "F", "D", "D"]);
});

test("reader", () => {
  for (const s of ["6", " 6 ", "+6", "06", "‎6"]) assert.deepEqual(readExp(s), { v: 6 }, s);
  assert.deepEqual(readExp("−2"), { v: -2 });
  assert.deepEqual(readExp("-2"), { v: -2 });
  for (const s of ["1000000", "1,000,000", "1 000 000", "100", "-100", "1 000"]) assert.deepEqual(readExp(s), { whole: true }, s);
  for (const s of ["10^6", "10⁶", "6.0", "x", "1/2", "6 6", "--6"]) assert.deepEqual(readExp(s), { format: true }, s);
  for (const s of ["", "  ", null]) assert.deepEqual(readExp(s), { empty: true });
  const it = IDEA;
  assert.deepEqual(check(it, 1, "1,000,000"), { note: NOTE.whole });
  assert.deepEqual(check(it, 1, "10^6"), { note: NOTE.exp });
  assert.deepEqual(check(it, 1, ""), { empty: true });
  assert.deepEqual(check(it, 1, "6"), { ok: true });
  assert.deepEqual(check(it, 2, "+09"), { ok: true });
});

test("each named mistake on a sample item, with its exact text", () => {
  const F = (key, c, j) => named(ITEMS.F.find((i) => i.key === key && i.c === c && i.j === j));
  const D = (key, j, c) => named(ITEMS.D.find((i) => i.key === key && i.j === j && i.c === c));
  const t = (it, step, v) => check(it, step, String(v));
  // the idea
  assert.equal(t(IDEA, 1, 0).msg, "בייט הוא יחידה קטנה יותר, ולכן המספר גדל: בכל מגה-בייט יש [[10^3 · 10^3]] בייט.");
  assert.equal(t(IDEA, 1, 3).msg, "ממגה-בייט לבייט כופלים פעמיים ב-[[10^3]]: [[10^3 · 10^3]].");
  assert.equal(t(IDEA, 1, 9).trap, "prod");
  assert.equal(t(IDEA, 2, 3).msg, "גם התשובה של שאלה 1 נכנסת לחשבון: במגה-בייט יש [[10^6]] בייט.");
  assert.equal(t(IDEA, 2, 6).msg, "בגיגה-בייט יש [[10^3]] מגה-בייט, ובכל אחד מהם [[10^6]] בייט: [[10^3 · 10^6]].");
  assert.equal(t(IDEA, 2, 0).trap, "generic");
  // photos: 10^3 photos of 10 MB, to bytes
  const ph = F("photo", 3, 2);
  assert.equal(story(ph), "בטלפון של נועה יש [[10^3]] תמונות, וכל תמונה תופסת [[10]] מגה-בייט.");
  assert.equal(question(ph, 1), "כמה מגה-בייט תופסות כל התמונות יחד?");
  assert.equal(question(ph, 2), "וכמה בייט זה?");
  assert.equal(t(ph, 1, 3).msg, "[[10]] הוא [[10^1]], ולכן גם הוא מוסיף [[1]] למעריך.");
  assert.equal(t(ph, 1, 1).msg, "יש [[10^3]] תמונות, ולכן כופלים גם ב-[[10^3]].");
  assert.equal(t(ph, 2, 4).msg, "בייט הוא יחידה קטנה יותר, ולכן המספר גדל: בכל מגה-בייט יש [[10^3 · 10^3]] בייט.");
  assert.equal(t(ph, 2, -2).msg, "בייט הוא יחידה קטנה יותר, ולכן המספר גדל: המעריך עולה, ולא יורד.");
  assert.equal(t(ph, 2, 6).msg, "גם התשובה של שאלה 1 נכנסת לחשבון: [[10^4 · 10^3 · 10^3]].");
  assert.equal(t(ph, 2, 36).trap, "prod");
  assert.equal(t(ph, 2, 7).msg, "ממגה-בייט לבייט כופלים פעמיים ב-[[10^3]]: [[10^3 · 10^3]].");
  assert.equal(lesson(ph), "כל התמונות יחד: [[10^3 · 10 = 10^4]] מגה-בייט, שהם [[10^{10}]] בייט.");
  // clips: the size
  const cl = F("clip", 1, 1);
  assert.equal(t(cl, 1, 1).msg, "כל סרטון תופס [[10^2]] מגה-בייט, ולכן כופלים גם ב-[[10^2]].");
  assert.equal(t(cl, 1, 2).msg, "[[10]] הוא [[10^1]], ולכן גם הוא מוסיף [[1]] למעריך.");
  assert.equal(question(cl, 1), "כמה מגה-בייט תופסים כל הסרטונים יחד?");
  assert.equal(t(cl, 2, 3).msg, "קילו-בייט הוא יחידה קטנה יותר, ולכן המספר גדל: בכל מגה-בייט יש [[10^3]] קילו-בייט.");
  // a drive to bytes
  const dr = D("drive", 3, 1);
  assert.equal(question(dr, 1), "כמה בייט יש בכונן?");
  assert.equal(question(dr, 2), "במעבדת המחשבים יש [[10]] כוננים כאלה. כמה בייט יש בכולם יחד?");
  assert.equal(t(dr, 1, 6).msg, "מגיגה-בייט לבייט כופלים שלוש פעמים ב-[[10^3]]: [[10^3 · 10^3 · 10^3]].");
  assert.equal(t(dr, 1, 81).trap, "prod");
  assert.equal(t(dr, 2, 1).msg, "גם התשובה של שאלה 1 נכנסת לחשבון: בכל כונן יש [[10^{12}]] בייט.");
  assert.equal(t(dr, 2, 12).msg, "[[10]] הוא [[10^1]], ולכן גם הוא מוסיף [[1]] למעריך.");
  assert.equal(doneLine(dr, 1), "10^3 · 10^3 · 10^3 · 10^3 = 10^{3+3+3+3} = 10^{12}");
  // a card with a count
  const cd = D("card", 1, 3);
  assert.equal(t(cd, 2, 5).msg, "יש [[10^3]] כרטיסים כאלה, ולכן כופלים גם ב-[[10^3]].");
  assert.equal(t(cd, 2, 3).msg, "גם התשובה של שאלה 1 נכנסת לחשבון: בכל כרטיס יש [[10^5]] מגה-בייט.");
  assert.equal(lesson(cd), "בכרטיס אחד: [[10^5]] מגה-בייט, וב-[[10^3]] כרטיסים: [[10^5 · 10^3 = 10^8]] מגה-בייט.");
  // generic: the first try asks to read again, the factor line only from the 2nd generic try
  assert.equal(t(ph, 1, 40).msg, "בדקו שוב: מצאו בסיפור וביחידות הזיכרון את כל החזקות של [[10]] שכופלים כאן.");
  assert.equal(check(ph, 1, "40", 1).msg, "בדקו שוב: [[10^3 · 10]]. בכפל חזקות של 10 מחברים את המעריכים.");
  assert.equal(genericText(dr, 2, 2), "בדקו שוב: [[10^{12} · 10]]. בכפל חזקות של 10 מחברים את המעריכים.");
});

test("fuzz: only the answer is right; every trap fires only on its own value; clashes are the known ones", () => {
  const clash = {};
  for (const it0 of [...ALL, IDEA]) for (const step of [1, 2]) {
    const it = named(it0);
    const x = answer(it, step);
    const list = trapsOf(it, step);
    const seen = {};
    for (const [name, v] of list) {
      assert.notEqual(v, x, `trap ${name} = right in ${it.id} step ${step}`);
      if (v in seen && seen[v] !== name) { const k = `${seen[v]}>${name.replace(/\d$/, "")}`; clash[k] = (clash[k] || 0) + 1; }
      else if (!(v in seen)) seen[v] = name.replace(/\d$/, "");
    }
    assert.ok(list.find((l) => l[0] === "prod")[1] < 100, "product under 100");
    for (let v = -30; v <= 120; v++) {
      const r = check(it, step, String(v));
      if (Math.abs(v) >= 100) { assert.deepEqual(r, { note: NOTE.whole }); continue; }
      if (v === x) { assert.deepEqual(r, { ok: true }); continue; }
      assert.ok(!r.ok && r.msg, `wrong ${v} in ${it.id}`);
      const j = judge(it, step, v);
      if (j.trap !== "generic") assert.equal(list.find((l) => l[0] === j.trap)[1], v);
      clean(r.msg);
      // no message shows the answer of its own step
      assert.ok(!r.msg.includes(`= ${P(x)}]]`) && !r.msg.includes(`[[${P(x)}]]`), `answer shown: ${r.msg}`);
    }
  }
  assert.deepEqual(clash, { "bare>prod": 30, "noConv>prev": 5, "prod>jumps": 8, "prev>jumps": 4, "wrongDir>prev": 1 });
});

test("Hebrew: no holes; q1 feminine only for photos; every screen text clean", () => {
  for (const it0 of [...ALL, IDEA]) {
    const it = named(it0);
    for (const s of [story(it), question(it, 1), question(it, 2), lesson(it), genericText(it, 1, 1), genericText(it, 1, 2), genericText(it, 2, 2)]) clean(s);
    for (const step of [1, 2]) for (const [, , text] of trapsOf(it, step)) clean(text);
    if (it.fam === "F") {
      assert.equal(question(it, 1).includes("תופסות"), it.key === "photo");
      assert.equal(question(it, 1).includes("תופסים"), it.key !== "photo");
    }
    assert.ok(U.includes(unitOf(it, 1)) && U.includes(unitOf(it, 2)));
  }
  for (const s of [TEXT.intro, ...TEXT.units, TEXT.kilo, NOTE.whole, NOTE.exp, countLine(1), countLine(7)]) clean(s);
  assert.deepEqual(TEXT.units, ["בקילו-בייט יש [[10^3]] בייט.", "במגה-בייט יש [[10^3]] קילו-בייט.", "בגיגה-בייט יש [[10^3]] מגה-בייט."]);
  assert.equal(countLine(1), "פתרתם תרגיל אחד");
  assert.equal(countLine(3), "פתרתם 3 תרגילים");
});

/* the "Glued" prefix rule of KiloMega.jsx (copied here: a line never ends with a lone prefix) */
test("Glued prefix regex knows וב-", () => {
  const RE = /(?:^|\s)((?:וב-|ב-|כ-|מ-|ש-|ו-|ל-|\()?)$/;
  assert.equal(RE.exec("בכרטיס אחד: [[10^5]] מגה-בייט, וב-")[1], "וב-");
  assert.equal(RE.exec("כופלים גם ב-")[1], "ב-");
  assert.equal(RE.exec("גדולה פי ")[1], "");
  assert.equal(RE.exec("")[1], "");
});
