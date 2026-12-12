/* node --test src/topics/powers-roots/open-close.test.mjs
   "פותחים ובודקים" (qtypes pr-2-1-d): the rows (every closing row = a^(sum) by an independent reader of the
   written string; no not-closing row is one power, by whole roots); the deck's rules on 100,000 cards; every
   check case with its exact text; a fuzz over everything the boxes take (base 0–999 × exponent −9…30);
   the reader's notes; the summary; no text has holes. */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ROWS, FIRST, MAXCHIPS, makeDeck, written, opened, closedLine, closes, nOf, value, chips, related, basesOf,
  readBox, check, checkPower, checkCant, powEquals, summary, countLine, TEXT, CANT_DONE, pw, groupAria, powAria,
} from "./open-close.js";

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const B = (x) => BigInt(x);
const S = [...ROWS.S2, ...ROWS.S3];
const D = [...ROWS.D2, ...ROWS.M3];
const ALL = [...S, ...D];
const row = (...f) => ALL.find((x) => JSON.stringify(x) === JSON.stringify(f));

/* an independent reader of "5^2 · 5^3", "7 · 7^4", "5^{12}" */
function readWritten(src) {
  return src.split("·").map((t) => {
    const m = /^(\d+)(?:\^(?:\{(\d+)\}|(\d)))?$/.exec(t.trim());
    assert.ok(m, `cannot read "${t}" in "${src}"`);
    if (m[2]) assert.ok(m[2].length > 1, `braces around one digit in ${src}`);
    return B(m[1]) ** B(m[2] || m[3] || "1");
  }).reduce((v, x) => v * x, 1n);
}
/* is v = r^k for whole r ≥ 2, k ≥ 2? (whole roots, not factoring) */
function isPower(v) {
  for (let k = 2n; 2n ** k <= v; k++) {
    let lo = 2n, hi = v;
    while (lo <= hi) { const mid = (lo + hi) / 2n; const p = mid ** k; if (p === v) return true; if (p < v) lo = mid + 1n; else hi = mid - 1n; }
  }
  return false;
}
function clean(t) {
  assert.ok(typeof t === "string" && t.length, "empty text");
  assert.ok(!/undefined|NaN|null|\{\}| {2}/.test(t), `hole in: ${t}`);
  assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length, `[[ ]] in: ${t}`);
}

test("rows: S2 160, S3 296, D2 362, M3 2013 and their rules", () => {
  assert.equal(ROWS.S2.length, 160);
  assert.equal(ROWS.S3.length, 296);
  assert.equal(ROWS.D2.length, 362);
  assert.equal(ROWS.M3.length, 2013);
  for (const f of ALL) {
    assert.ok(chips(f) <= MAXCHIPS, written(f));
    assert.ok(f.some(([, e]) => e >= 2), `a power to open: ${written(f)}`);
    assert.equal(readWritten(written(f)), value(f), written(f));
  }
  for (const f of ROWS.S2) assert.ok(!(f[0][1] === 2 && f[1][1] === 2), "no 2² · 2²-type row");
  for (const f of ROWS.S3) { const [p, q, r] = f.map(([, e]) => e); assert.notEqual(p * q * r, p + q + r, written(f)); }
  for (const f of S) {
    assert.ok(closes(f));
    assert.equal(readWritten(written(f)), B(f[0][0]) ** B(nOf(f)), `a^(sum): ${written(f)}`);
    assert.equal(readWritten(closedLine(f).split(" = ").pop()), value(f), closedLine(f));
  }
  for (const f of D) {
    assert.ok(!closes(f));
    assert.ok(!isPower(value(f)), `not one power: ${written(f)}`);
    const bs = basesOf(f);
    assert.equal(bs.length, 2);
    assert.ok(!related(bs[0], bs[1]), written(f));
    for (const [x, y] of [[2, 4], [2, 8], [4, 8], [3, 9]]) assert.ok(!(bs.includes(x) && bs.includes(y)), written(f));
  }
  assert.equal(new Set(ALL.map((f) => JSON.stringify(f))).size, ALL.length, "no row twice");
});

test("the first card and the idea's lines", () => {
  const deck = makeDeck(seeded(7));
  const c = deck();
  assert.deepEqual(c, FIRST);
  assert.deepEqual(c.map(written), ["5^2 · 5^3", "2^3 · 3^2", "7 · 7^4"]);
  assert.equal(closedLine(FIRST[0]), "5^2 · 5^3 = 5^{2+3} = 5^5");
  assert.equal(opened(FIRST[0]), "(5 · 5) · (5 · 5 · 5)");
  assert.equal(closedLine(FIRST[2]), "7 · 7^4 = 7^{1+4} = 7^5");
  assert.equal(closedLine([[3, 2], [3, 1], [3, 3]]), "3^2 · 3 · 3^3 = 3^{2+1+3} = 3^6");
  assert.equal(summary(FIRST), "נסגרו לחזקה אחת: תרגילים א ו-ג. לא נסגר: תרגיל ב, כי הגורמים שונים. כשכל הגורמים הם אותו מספר, סופרים כמה יש מהם, ולכן מחברים את המעריכים.");
  assert.equal(groupAria(5, 3), "5 כפול 5 כפול 5");
  assert.equal(powAria(5, 3), "5 בחזקת 3, לחצו כדי לפתוח");
  for (const f of FIRST) assert.ok(ALL.some((x) => JSON.stringify(x) === JSON.stringify(f)), written(f));
});

test("the deck: 20 seeds × 5,000 cards", () => {
  let rows = 0, closing = 0; const k = { 1: 0, 2: 0 }; const place = [0, 0, 0]; const ex = {};
  for (let sd = 1; sd <= 20; sd++) {
    const deck = makeDeck(seeded(sd * 104729));
    deck();
    const last = [FIRST.map((f) => JSON.stringify(f))];
    for (let n = 0; n < 5000; n++) {
      const card = deck();
      assert.equal(card.length, 3);
      assert.equal(new Set(card.map((f) => f[0][0])).size, 3, "three different first bases");
      const keys = card.map((f) => JSON.stringify(f));
      for (const prev of last.slice(-3)) for (const x of keys) assert.ok(!prev.includes(x), "a row again within 3 cards");
      last.push(keys);
      let c = 0;
      card.forEach((f, i) => { rows++; if (closes(f)) { closing++; c++; place[i]++; ex[nOf(f)] = (ex[nOf(f)] || 0) + 1; } });
      assert.ok(c === 1 || c === 2, "1 or 2 closing rows");
      k[c]++;
    }
  }
  assert.ok(Math.abs(closing / rows - 0.5) < 0.01, `closing ${closing / rows}`);
  assert.ok(Math.abs(k[1] / (k[1] + k[2]) - 0.5) < 0.01);
  for (const p of place) assert.ok(Math.abs(p / closing - 1 / 3) < 0.01, `place ${p / closing}`);
  assert.ok(Math.max(...Object.values(ex)) / closing <= 0.25, "no single exponent above 25%");
});

test("the reader and its notes", () => {
  const f = FIRST[0];
  assert.deepEqual(check(f, "", ""), { empty: true });
  assert.deepEqual(check(f, "  ", "‎"), { empty: true });
  assert.equal(check(f, "5", "").note, TEXT.oneEmpty);
  assert.equal(check(f, "", "5").note, TEXT.oneEmpty);
  assert.equal(check(f, "5", "").oneEmpty, "exp");
  assert.equal(check(f, "", "5").oneEmpty, "base");
  assert.equal(check(f, "2.5", "5").note, TEXT.notWhole);
  assert.equal(check(f, "5", "x").note, TEXT.notWhole);
  assert.equal(check(f, "-5", "5").note, TEXT.negBase);
  assert.equal(check(f, "−5", "5").note, TEXT.negBase);
  assert.ok(check(f, "+5", "05").ok, "a leading + and leading zeros");
  assert.ok(check(f, "‏5", "5‎").ok, "bidi marks");
  assert.deepEqual(readBox("–3"), { n: -3n });
  assert.ok(readBox("1e3").bad);
});

test("every check case on a sample row, with its exact text", () => {
  const f = FIRST[0];
  const t = (b, e) => check(f, String(b), String(e));
  assert.ok(t(5, 5).ok);
  assert.deepEqual(t(25, 5), { kind: "multBases", mark: { base: "bad", exp: "ok" }, text: "[[25]] מתקבל מכפל הבסיסים, [[5 · 5 = 25]]. בכפל הפתוח כל הגורמים הם [[5]], ולכן הבסיס נשאר [[5]]." });
  assert.deepEqual(t(6, 5), { kind: "base", mark: { base: "bad", exp: "ok" }, text: "בכפל הפתוח כל הגורמים הם [[5]], ולכן הבסיס הוא [[5]]." });
  assert.deepEqual(t(5, 6), { kind: "prod", mark: { base: "ok", exp: "bad" }, text: "[[6]] הוא מכפלת המעריכים, [[2 · 3 = 6]]. ספרו כמה פעמים [[5]] מופיע בכפל הפתוח." });
  assert.deepEqual(t(5, 3), { kind: "one", mark: { base: "ok", exp: "bad" }, text: "[[3]] הוא רק המעריך של [[5^3]]. ספרו את כל הגורמים בכפל הפתוח." });
  assert.deepEqual(t(5, 4), { kind: "count", mark: { base: "ok", exp: "bad" }, text: "ספרו שוב: כמה פעמים [[5]] מופיע בכפל הפתוח?" });
  assert.equal(t(5, 0).kind, "count", "exponent 0: a counted wrong try");
  assert.equal(t(5, -5).kind, "count", "a negative exponent: a counted wrong try");
  assert.equal(t(3125, 1).kind, "sameValue");
  assert.equal(t(3125, 1).note, "נכון ש-[[3125]] שווה לכפל הזה, אבל כאן סוגרים לחזקה של [[5]], המספר שחוזר בכפל הפתוח.");
  // the same number with another base: a note, not a try
  const g = row([4, 2], [4, 3]);
  assert.equal(check(g, "2", "10").note, "נכון ש-[[2^{10}]] שווה לכפל הזה, אבל כאן סוגרים לחזקה של [[4]], המספר שחוזר בכפל הפתוח.");
  assert.ok(!("mark" in check(g, "2", "10")));
  // the bare factor
  const h = FIRST[2];
  assert.deepEqual(check(h, "7", "4"), { kind: "bare", mark: { base: "ok", exp: "bad" }, text: "[[7]] לבד הוא גורם אחד בכפל, ולכן גם הוא נספר." });
  assert.ok(check(h, "7", "5").ok);
  // prod on a row with a bare factor prints only the written exponents
  const k = row([2, 2], [2, 1], [2, 4]);
  assert.equal(check(k, "2", "8").text, "[[8]] הוא מכפלת המעריכים, [[2 · 4 = 8]]. ספרו כמה פעמים [[2]] מופיע בכפל הפתוח.");
  // one written power only (the 1s are not written): "one", never "3 = 3"
  const m = row([3, 1], [3, 3], [3, 1]);
  assert.equal(check(m, "3", "3").kind, "one");
  // "אי אפשר לסגור" on a closing row
  assert.deepEqual(checkCant(f), { kind: "canClose", text: "כל הגורמים בכפל הפתוח הם [[5]]: אפשר לסגור אותו לחזקה אחת של [[5]]." });
  // a row that does not close
  const n = FIRST[1];
  assert.deepEqual(check(n, "6", "5"), { kind: "multBases", mark: { base: "bad", exp: "bad" }, text: "בכפל הפתוח אין [[6]]: יש בו [[2]] וגם [[3]]. האם מספר אחד חוזר בכל הגורמים?" });
  assert.deepEqual(check(n, "2", "5"), { kind: "oneBase", mark: { base: "bad", exp: "bad" }, text: "בכפל הפתוח יש גם [[3]], ולא רק [[2]]. האם מספר אחד חוזר בכל הגורמים?" });
  assert.equal(check(n, "3", "5").text, "בכפל הפתוח יש גם [[2]], ולא רק [[3]]. האם מספר אחד חוזר בכל הגורמים?");
  assert.deepEqual(check(n, "5", "5"), { kind: "other", mark: { base: "bad", exp: "bad" }, text: "בכפל הפתוח יש [[2]] וגם [[3]]. האם מספר אחד חוזר בכל הגורמים?" });
  assert.equal(check(n, "72", "1").note, "נכון ש-[[72^1]] הוא [[72]], אבל זה המספר עצמו, ולא חזקה של גורם שחוזר. הסתכלו על הגורמים בכפל הפתוח.");
  assert.ok(checkCant(n).ok);
  // the not-closing texts never give the verdict
  for (const x of D.slice(0, 200)) for (const b of [2, 3, 6, 10, 72]) {
    const r = check(x, String(b), "3");
    if (r.text) assert.ok(!/אי אפשר|ולכן/.test(r.text), r.text);
  }
});

// every typable power (base 0–999, exponent −9…30) on a sample of rows: the first card, every 40th row and every
// 8th row whose value fits the box as a 3-digit number (72^1). The same run over all 2,831 rows (113M typings)
// passed once as a separate script; it takes minutes, so the test keeps a sample.
test("fuzz: base 0–999 × exponent −9…30", () => {
  let n = 0;
  const kinds = {};
  let small = 0;
  const sample = ALL.filter((f, i) => i % 40 === 0 || (value(f) <= 999n && small++ % 8 === 0) || FIRST.some((x) => JSON.stringify(x) === JSON.stringify(f)));
  for (const f of sample) {
    const v = value(f);
    const a = B(f[0][0]), N = B(nOf(f));
    for (let b = 0n; b <= 999n; b++) for (let e = -9n; e <= 30n; e++) {
      n++;
      const r = checkPower(f, b, e);
      const k = r.ok ? "ok" : r.kind;
      kinds[k] = (kinds[k] || 0) + 1;
      const right = closes(f) && b === a && e === N;
      assert.equal(!!r.ok, right, `${written(f)}: ${b}^${e}`);
      if (r.note) {
        // a note only on a true equality with another base / the number itself
        assert.ok(e >= 1n && b ** e === v, `note on ${written(f)}: ${b}^${e}`);
        if (closes(f)) assert.notEqual(b, a); else assert.equal(e, 1n);
      } else if (!r.ok) {
        assert.ok(r.mark && r.text, `${written(f)}: ${b}^${e}`);
        if (!closes(f)) assert.ok(!(e >= 2n && powEquals(b, e, v)), "a typed power with e ≥ 2 never equals a not-closing value");
        if (closes(f)) assert.equal(r.mark.exp === "ok", e === N, "the exponent mark");
        if (closes(f)) assert.equal(r.mark.base === "ok", b === a, "the base mark");
      }
    }
    assert.equal(!!checkCant(f).ok, !closes(f));
  }
  assert.equal(n, sample.length * 1000 * 40);
  assert.ok(kinds.sameValue > 0 && kinds.itself > 0, JSON.stringify(kinds));
});

test("texts: clean for every row (sampled tries), summary joins, counter", () => {
  for (const f of ALL) {
    clean(closes(f) ? closedLine(f) : CANT_DONE);
    for (const [b, e] of [[f[0][0], 1], [f[0][0], 3], [f[0][0], 9], [f[0][0] ** 2, 5], [7, 2], [72, 1], [0, 0], [12, 4]]) {
      const r = checkPower(f, B(b), B(e));
      if (r.text) clean(r.text);
      if (r.note) clean(r.note);
    }
    if (closes(f)) clean(checkCant(f).text);
  }
  const C = FIRST[0], N = FIRST[1];
  assert.equal(summary([N, C, N]), "נסגר לחזקה אחת: תרגיל ב. לא נסגרו: תרגילים א ו-ג, כי הגורמים שונים. כשכל הגורמים הם אותו מספר, סופרים כמה יש מהם, ולכן מחברים את המעריכים.");
  assert.ok(summary([C, C, C]).startsWith("נסגרו לחזקה אחת: תרגילים א, ב ו-ג."));
  for (const c of [[C, N, N], [N, C, C], [C, N, C]]) clean(summary(c));
  assert.equal(countLine(1), "פתרתם תרגיל אחד");
  assert.equal(countLine(4), "פתרתם 4 תרגילים");
  assert.equal(pw(5, 1), "5");
  assert.equal(pw(2, 10), "2^{10}");
  for (const t of Object.values(TEXT)) if (typeof t === "string") clean(t);
  // Hebrew: "לחצו", never the classes of other controls
  assert.ok(TEXT.intro.includes("לחצו") && TEXT.hint.includes("לחצו"));
  // mp-runtime's check words: only "בדיקה" is a check button
  const CHECK = /בדוק|בדיקה|אשר|אישור|✓/;
  for (const t of [TEXT.cant, TEXT.show, TEXT.next, TEXT.other, TEXT.title]) assert.ok(!CHECK.test(t), t);
  assert.ok(CHECK.test(TEXT.check));
});
