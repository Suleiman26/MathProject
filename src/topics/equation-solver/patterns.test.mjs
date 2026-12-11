/* node --test src/topics/equation-solver/patterns.test.mjs
   "חוקיות בגפרורים" (qtypes es-1-2-c): every drawing is a real matchstick drawing whose count is
   the family's rule, far stages never let a wrong rule win by luck, and the expression step
   accepts every equivalent form, refuses the usual mistakes with their own message. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { parse, check, ERR } from "./words.js";
import {
  FAMILIES, family, ruleOf, wrongRules, farChoices, makePattern, patternDeck, ruleTraps, NO_N,
  checkNext, checkFar, checkRule, forN, askNext, askFar, askRule, intro, factLine, FAR_MIN, FAR_MAX,
} from "./patterns.js";

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const r6 = (v) => Math.round(v * 1e6) / 1e6 + 0; // + 0 turns -0 into 0
const key = ([a, b, c, d]) => {
  const p = [r6(a), r6(b)], q = [r6(c), r6(d)];
  return (p[0] < q[0] || (p[0] === q[0] && p[1] <= q[1]) ? [...p, ...q] : [...q, ...p]).join(",");
};
const len = ([a, b, c, d]) => Math.hypot(c - a, d - b);
/** two sticks that lie on one line and share more than a point */
function overlap(s, t) {
  const [ax, ay, bx, by] = s, [cx, cy, dx, dy] = t;
  const ux = bx - ax, uy = by - ay;
  const cross = (px, py) => ux * (py - ay) - uy * (px - ax);
  if (Math.abs(cross(cx, cy)) > 1e-6 || Math.abs(cross(dx, dy)) > 1e-6) return false;
  const L = ux * ux + uy * uy;
  const tc = ((cx - ax) * ux + (cy - ay) * uy) / L, td = ((dx - ax) * ux + (dy - ay) * uy) / L;
  const lo = Math.max(0, Math.min(tc, td)), hi = Math.min(1, Math.max(tc, td));
  return hi - lo > 1e-6;
}

test("the 8 families, in the brief's order, with their rules and stages 1–4", () => {
  const want = { tri: [3, 6, 9, 12], corner: [4, 8, 12, 16], row: [4, 7, 10, 13], strip: [3, 5, 7, 9],
    house: [6, 11, 16, 21], hex: [6, 11, 16, 21], double: [7, 12, 17, 22], pent: [5, 9, 13, 17] };
  assert.deepEqual(FAMILIES.map((f) => f.id), Object.keys(want));
  for (const f of FAMILIES) assert.deepEqual([1, 2, 3, 4].map((n) => f.sticks(n).length), want[f.id], f.id);
  assert.deepEqual(FAMILIES.map(ruleOf), ["3n", "4n", "3n+1", "2n+1", "5n+1", "5n+1", "5n+2", "4n+1"]);
});

test("drawings, stages 1–25: no two sticks on one place, all sticks equal, each stage holds the one before, count = rule", () => {
  for (const f of FAMILIES) {
    let before = null;
    for (let n = 1; n <= 25; n++) {
      const s = f.sticks(n), where = `${f.id} stage ${n}`;
      // (a) no two sticks on the same segment (and no two sticks lying over each other in part)
      const keys = s.map(key);
      assert.equal(new Set(keys).size, s.length, `same stick twice: ${where}`);
      for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) assert.ok(!overlap(s[i], s[j]), `sticks ${i},${j} overlap: ${where}`);
      // (b) all sticks have length 1
      for (const t of s) assert.ok(Math.abs(len(t) - 1) < 1e-9, `stick length ${len(t)}: ${where}`);
      // (c) stage n ⊂ stage n+1
      if (before) { const now = new Set(keys); for (const k of before) assert.ok(now.has(k), `stage ${n - 1} stick missing: ${where}`); }
      before = keys;
      // (d) the count is the rule
      assert.equal(s.length, f.f(n), where);
      assert.equal(s.length, f.k * n + f.c, where);
      // drawn from (0,0) up and to one side, never below or before it
      for (const [a, b, c, d] of s) assert.ok(Math.min(a, b, c, d) > -1e-9, `negative point: ${where}`);
    }
  }
});

test("each stage is wider than the one before (the shapes grow one way)", () => {
  for (const f of FAMILIES) for (let n = 1; n < 25; n++) assert.ok(f.size(n + 1).w > f.size(n).w + 0.2, `${f.id} ${n}`);
});

test("far stages: 10–25, never one where a wrong rule gives the right number", () => {
  for (const f of FAMILIES) {
    const ms = farChoices(f);
    assert.ok(ms.length >= 10, f.id);
    for (const m of ms) {
      assert.ok(m >= FAR_MIN && m <= FAR_MAX);
      const v = f.f(m);
      const common = [f.k * m, m + f.k, (f.k + 1) * m];
      if (f.c) for (const w of common) assert.notEqual(w, v, `${f.id} m=${m}`);
      for (const [e] of wrongRules(f)) {
        const p = parse(e, "n");
        assert.ok(p.ok, e);
      }
    }
  }
});

test("the deck: easy families first, pentagons last; never the same far stage twice in a row", () => {
  for (let seed = 1; seed <= 60; seed++) {
    const next = patternDeck(seeded(seed));
    let last = null;
    const ids = [];
    for (let i = 0; i < 80; i++) {
      const ex = next();
      ids.push(ex.fam.id);
      assert.notEqual(ex.far, last, `seed ${seed} #${i}`);
      last = ex.far;
      assert.equal(ex.next, ex.fam.f(4));
      assert.equal(ex.farVal, ex.fam.f(ex.far));
    }
    const first = ids.slice(0, 8);
    assert.deepEqual(new Set(first.slice(0, 2)), new Set(["tri", "corner"]), `seed ${seed}`);
    assert.deepEqual(new Set(first.slice(2, 4)), new Set(["row", "strip"]), `seed ${seed}`);
    assert.deepEqual(new Set(first.slice(4, 7)), new Set(["house", "hex", "double"]), `seed ${seed}`);
    assert.equal(first[7], "pent", `seed ${seed}`);
    for (let i = 1; i < ids.length; i++) assert.notEqual(ids[i], ids[i - 1], `same family twice in a row, seed ${seed}`);
  }
  // the far stage is spread over the whole range
  const seen = new Set();
  const next = patternDeck(seeded(7));
  for (let i = 0; i < 400; i++) seen.add(next().far);
  assert.equal(seen.size, FAR_MAX - FAR_MIN + 1);
});

test("parser with the letter n: the x tests stay as they were, n works, x is refused with its own message", () => {
  // unchanged x behaviour
  assert.ok(parse("3x+1").ok);
  assert.equal(parse("2y").err, "letter");
  assert.equal(parse("3n+1").err, "letter");
  assert.deepEqual(parse("x").ast, { t: "x" });
  // n
  assert.ok(parse("3n+1", "n").ok);
  assert.ok(parse("3N+1", "n").ok);
  assert.deepEqual(parse("n", "n").ast, { t: "x", name: "n" });
  assert.equal(parse("3x+1", "n").err, "var");
  assert.equal(parse("3X+1", "n").err, "var");
  assert.equal(parse("2y", "n").err, "letter");
  assert.equal(parse("n3", "n").err, "xnum");
  const res = check("3x+1", { label: "", ans: "3n+1" }, [], "n");
  assert.equal(res.format, true);
  assert.match(res.msg, /כאן האות היא \[\[n\]\], לא x/);
  // the x messages are the same as before
  assert.equal(check("x2", { label: "", ans: "2x" }).msg, ERR.xnum);
  assert.equal(check("2y", { label: "", ans: "2x" }).msg, ERR.letter);
  // with n no message mentions x as the letter (except the "not x" one)
  for (const s of ["", "3=n", "2y", "n3", "3n+", "(3n+1", "3$", "3n/0"]) {
    const m = check(s, { label: "", ans: "3n+1" }, [], "n").msg;
    assert.ok(!/\bx\b/.test(m.replace(/\[\[[^\]]*\]\]/g, "")), `"${s}" → ${m}`);
  }
});

test("expression step for 3n+1: every equivalent form is accepted, the mistakes get their own message", () => {
  const ex = makePattern("row", seeded(3));
  for (const s of ["3n+1", "1+3n", "3(n)+1", "n·3+1", "4+3(n-1)", "3(n-1)+4", "n+n+n+1", "1+n*3", "3N+1", "3 n + 1", "(6n+2)/2", "n×3+1", "4+3(n−1)"]) {
    assert.deepEqual(checkRule(s, ex), { ok: true }, s);
  }
  const msg = (s) => { const r = checkRule(s, ex); assert.equal(r.ok, false, s); assert.ok(!r.format, s); return r.msg; };
  assert.equal(msg("n+3"), "בכל שלב מוסיפים 3 גפרורים. אחרי [[n]] שלבים זה [[3n]], לא [[n+3]].");
  assert.equal(msg("3n"), "כמעט. הציבו [[n]] שווה 1: יוצא 3, אבל בציור יש 4. מה חסר?");
  assert.equal(msg("4n"), "ריבועים שכנים חולקים גפרור אחד. ספרו שוב כמה גפרורים חדשים יש בכל ריבוע שנוסף.");
  assert.equal(msg("3n+4"), "הציבו [[n]] שווה 1 ובדקו מול הציור של שלב 1.");
  assert.equal(msg("4+3n"), "הציבו [[n]] שווה 1 ובדקו מול הציור של שלב 1.");
  assert.equal(msg("13"), NO_N);
  assert.equal(msg("52"), NO_N);
  assert.match(msg("3n+2"), /^הציבו \[\[n\]\] שווה 1: יוצא 5, אבל בשלב 1 יש 4 גפרורים\.$/);
  assert.match(msg("2n+2"), /שווה 2/); // right in stage 1, wrong in stage 2
  assert.match(msg("2-3n"), /יוצא \[\[-1\]\]/); // a negative value is drawn as math (left-to-right)
  const fx = checkRule("3x+1", ex);
  assert.equal(fx.format, true);
});

test("every family: its rule and many forms are accepted; each trap really differs and has a message", () => {
  for (const f of FAMILIES) {
    const ex = makePattern(f.id, seeded(11));
    const forms = [ruleOf(f), f.c ? `${f.c}+${f.k}n` : `n*${f.k}`, `${f.f(1)}+${f.k}(n-1)`, `${f.k}(n-1)+${f.f(1)}`, Array(f.k).fill("n").join("+") + (f.c ? `+${f.c}` : "")];
    for (const s of forms) assert.deepEqual(checkRule(s, ex), { ok: true }, `${f.id}: ${s}`);
    const traps = ruleTraps(f);
    assert.ok(traps.length >= 2, f.id);
    for (const [e, m] of traps) {
      const res = checkRule(e, ex);
      assert.equal(res.ok, false, `${f.id}: ${e}`);
      assert.equal(res.msg, m, `${f.id}: ${e}`);
      assert.ok(!/undefined|NaN/.test(m), m);
    }
    assert.equal(checkRule(String(ex.farVal), ex).msg, NO_N);
  }
});

test("number steps: right, wrong with the counts first, commas and a real minus, formats", () => {
  const ex = makePattern("row", seeded(5));
  assert.deepEqual(checkNext("13", ex), { ok: true });
  assert.deepEqual(checkNext(" 13 ", ex), { ok: true });
  assert.deepEqual(checkNext("13 גפרורים", ex), { ok: true });
  const first = checkNext("12", ex, 0);
  assert.equal(first.ok, false);
  assert.match(first.msg, /בשלב 1 יש 4, בשלב 2 יש 7, ובשלב 3 יש 10/);
  assert.doesNotMatch(checkNext("12", ex, 1).msg, /בשלב 1 יש 4,/);
  assert.match(checkNext("10", ex, 0).msg, /^זה מספר הגפרורים בשלב 3/);
  assert.match(checkNext("16", ex, 0).msg, /חולקים גפרור אחד/);
  assert.equal(checkNext("3+10", ex).format, true);
  assert.equal(checkNext("abc", ex).format, true);
  assert.equal(checkNext("", ex).format, true);
  // far
  const v = ex.farVal, m = ex.far;
  assert.deepEqual(checkFar(String(v), ex), { ok: true });
  assert.deepEqual(checkFar(v >= 1000 ? v.toLocaleString("en") : String(v), ex), { ok: true });
  assert.equal(checkFar(`−${v}`, ex).ok, false);
  assert.match(checkFar(String(3 * m), ex).msg, /^כמעט/);
  assert.match(checkFar(String(4 * m), ex).msg, /חולקים גפרור אחד/);
  assert.match(checkFar(String(m + 3), ex).msg, /שוב ושוב/);
  assert.match(checkFar(String(ex.fam.f(m - 1)), ex).msg, new RegExp(`בשביל ${m - 1} ריבועים`));
  assert.doesNotMatch(checkFar("1", ex, 1).msg, /\[\[/); assert.match(checkFar("1", ex, 2).msg, /\[\[4\+3·\d+\]\]/); // full calculation only from the 3rd try (advisor)
  assert.equal(checkFar("1,0", ex).ok, false);
  // a comma in a big number and a real minus sign are read as numbers
  const big = { ...ex, farVal: 1300 };
  assert.deepEqual(checkFar("1,300", big), { ok: true });
  const neg = { ...ex, next: -5 };
  assert.deepEqual(checkNext("−5", neg), { ok: true });
  // the separate families
  const tri = makePattern("tri", seeded(2));
  assert.match(checkFar("1", tri, 0).msg, /לכל משולש יש 3 גפרורים משלו/);
  assert.match(checkNext("9", tri, 0).msg, /בשלב 3/);
  const corner = makePattern("corner", seeded(2));
  assert.match(checkNext("13", corner, 0).msg, /רק בפינה/);
});

test("all texts: math parses with n, no empty parts, double row asked by stage only", () => {
  const mathOk = (t, where) => { for (const m of String(t).matchAll(/\[\[(.*?)\]\]/g)) assert.ok(parse(m[1], "n").ok, `${m[1]} in ${where}`); };
  for (const f of FAMILIES) {
    for (let seed = 1; seed <= 25; seed++) {
      const ex = makePattern(f.id, seeded(seed));
      const texts = [askNext(f), askFar(f, ex.far), askRule(f), intro(f), factLine(f)];
      for (let t = 0; t < 3; t++) for (const w of ["1", "2", String(ex.next - 1), String(ex.farVal + 1), String(f.f(3)), String(4 * f.f(1))]) {
        texts.push(checkNext(w, ex, t).msg || "", checkFar(w, ex, t).msg || "");
      }
      for (const [, m] of ruleTraps(f)) texts.push(m);
      for (const t of texts) {
        assert.ok(!/undefined|NaN|null|\s\s/.test(t), `${f.id}: ${t}`);
        mathOk(t, f.id);
      }
      if (f.byStage) {
        assert.equal(askNext(f), "כמה גפרורים צריך בשלב 4?");
        assert.equal(askFar(f, 10), "כמה גפרורים צריך בשלב 10?");
        assert.equal(askRule(f), "כתבו ביטוי למספר הגפרורים בשלב [[n]].");
        for (const t of texts) assert.ok(!/ב-?\[\[n\]\] ריבועים|בשביל \d+ ריבועים/.test(t), t);
      }
    }
  }
  assert.equal(askNext(family("row")), "כמה גפרורים צריך בשביל 4 ריבועים?");
  assert.equal(askFar(family("row"), 17), "כמה גפרורים צריך בשביל 17 ריבועים?");
  assert.equal(askRule(family("row")), "כתבו ביטוי למספר הגפרורים בשביל [[n]] ריבועים.");
  assert.equal(factLine(family("row")), "בכל שלב נוספו 3 גפרורים");
  assert.equal(forN(family("house"), 4), "בשביל 4 בתים");
});
