/* node --test src/topics/powers-roots/which-right.test.mjs
   "איזו תשובה נכונה?" (qtypes pr-2-1-a): every shown exercise and answer is evaluated by an
   independent BigInt reader of the shown strings; the right answer equals the exercise, the four
   answers differ in value and in look; the deck keeps its rules; each mistake has its own text. */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ITEMS, BAG, options, question, questionAria, solvedLine, lesson, trapText, makeDeck, countLine, TEXT,
} from "./which-right.js";

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const ALL = [...ITEMS.A, ...ITEMS.B];

/* ── An independent reader: "2^3 · 2^{12} = ?", "4^{12}", "2 · 2^4 = ?" → exact BigInt ── */
function power(src) {
  const m = /^(\d+)(?:\^(?:\{(\d+)\}|(\d))?)?$/.exec(src.trim());
  assert.ok(m, `cannot read power "${src}"`);
  if (src.includes("^")) assert.ok(m[2] || m[3], `empty exponent in ${src}`);
  if (m[2]) assert.ok(m[2].length > 1, `braces around one digit in ${src}`);
  const e = BigInt(m[2] || m[3] || "1");
  return { base: BigInt(m[1]), exp: e, value: BigInt(m[1]) ** e };
}
function product(src) {
  const left = src.replace(/\s*=\s*\?$/, "");
  assert.notEqual(left, src, `no "= ?" in ${src}`);
  return left.split("·").map(power).reduce((v, x) => v * x.value, 1n);
}

test("the table: 540 two-power items + 144 bare-factor items; the four exclusions; never both bare", () => {
  assert.equal(ITEMS.A.length, 540);
  assert.equal(ITEMS.B.length, 144);
  assert.equal(new Set(ALL.map((x) => x.id)).size, ALL.length);
  for (const it of ITEMS.A) {
    assert.ok(!["2,2", "4,4", "3,6", "6,3"].includes(`${it.p},${it.q}`), it.id);
    assert.ok(it.p >= 2 && it.p <= 9 && it.q >= 2 && it.q <= 9 && it.a >= 2 && it.a <= 10, it.id);
  }
  for (const it of ITEMS.B) assert.ok((it.p === 1) !== (it.q === 1), `exactly one bare factor: ${it.id}`);
  assert.equal(ITEMS.B.filter((x) => x.bareLeft).length, 72);
});

test("every item: right answer = the exercise; four different values; four different looks; no minus", () => {
  for (const it of ALL) {
    const q = question(it);
    assert.ok(!/[-−]/.test(q), q);
    const v = product(q);
    const o = options(it);
    assert.deepEqual(o.map((x) => x.kind), ["right", "E1", "E2", "E3"]);
    const vals = o.map((x) => power(x.s).value);
    assert.equal(vals[0], v, `right value ${q}`);
    for (let k = 1; k < 4; k++) assert.notEqual(vals[k], v, `${o[k].kind} is wrong in ${q}`);
    assert.equal(new Set(vals.map(String)).size, 4, `four values ${q}`);
    assert.equal(new Set(o.map((x) => x.s)).size, 4, `four looks ${q}`);
    // what each mistake is: E1 multiplies the exponents, E2 the bases, E3 both
    const r = power(o[0].s), e1 = power(o[1].s), e2 = power(o[2].s), e3 = power(o[3].s);
    assert.equal(r.base, BigInt(it.a));
    assert.equal(r.exp, BigInt(it.p + it.q));
    assert.equal(e1.base, BigInt(it.a)); assert.equal(e1.exp, BigInt(it.p * it.q));
    assert.equal(e2.base, BigInt(it.a * it.a)); assert.equal(e2.exp, BigInt(it.p + it.q));
    assert.equal(e3.base, BigInt(it.a * it.a)); assert.equal(e3.exp, BigInt(it.p * it.q));
    for (const x of o) assert.equal(x.aria, `${power(x.s).base} בחזקת ${power(x.s).exp}`);
  }
});

test("the idea's example: 2³ · 2⁴ gives 2⁷, 2¹², 4⁷, 4¹²", () => {
  const it = ITEMS.A.find((x) => x.a === 2 && x.p === 3 && x.q === 4);
  assert.equal(question(it), "2^3 · 2^4 = ?");
  assert.equal(questionAria(it), "2 בחזקת 3 כפול 2 בחזקת 4");
  assert.deepEqual(options(it).map((x) => x.s), ["2^7", "2^{12}", "4^7", "4^{12}"]);
  const b = ITEMS.B.find((x) => x.a === 2 && x.q === 4 && x.bareLeft);
  assert.equal(question(b), "2 · 2^4 = ?");
  assert.equal(questionAria(b), "2 כפול 2 בחזקת 4");
  assert.deepEqual(options(b).map((x) => x.s), ["2^5", "2^4", "4^5", "4^4"]);
  const big = ITEMS.A.find((x) => x.a === 10 && x.p === 9 && x.q === 9);
  assert.equal(options(big)[3].s, "100^{81}"); // the widest answer
});

test("texts: the brief's samples verbatim", () => {
  const A = ITEMS.A.find((x) => x.a === 2 && x.p === 3 && x.q === 4);
  const Bl = ITEMS.B.find((x) => x.a === 2 && x.q === 4 && x.bareLeft);
  const Br = ITEMS.B.find((x) => x.a === 2 && x.p === 4 && !x.bareLeft);
  assert.equal(trapText(A, "E1"), "[[2^{12}]] מתקבל מכפל המעריכים, [[3 · 4 = 12]]. בכפל חזקות עם אותו בסיס מחברים את המעריכים.");
  assert.equal(trapText(A, "E2"), "[[4^7]] מתקבל מכפל הבסיסים, [[2 · 2 = 4]]. בכפל חזקות הבסיס נשאר [[2]], ומחברים רק את המעריכים.");
  assert.equal(trapText(A, "E3"), "ב-[[4^{12}]] גם הבסיסים נכפלו ([[2 · 2 = 4]]) וגם המעריכים ([[3 · 4 = 12]]). הבסיס נשאר [[2]], ומחברים את המעריכים.");
  assert.equal(trapText(Bl, "E1"), "[[2^4]] הוא רק אחד הגורמים. [[2]] לבד הוא [[2^1]], ולכן מחברים גם את המעריך [[1]].");
  assert.equal(trapText(Bl, "E2"), "[[4^5]] מתקבל מכפל הבסיסים, [[2 · 2 = 4]]. בכפל חזקות הבסיס נשאר [[2]], ומחברים רק את המעריכים.");
  assert.equal(trapText(Bl, "E3"), "ב-[[4^4]] הבסיס השתנה ל-[[4]], והמעריך [[1]] של [[2]] לא נספר. הבסיס נשאר [[2]], ומחברים את המעריכים.");
  assert.equal(trapText(A, "right"), null);
  assert.equal(solvedLine(A), "[[2^3 · 2^4 = 2^{3+4} = 2^7]]");
  assert.equal(solvedLine(Bl), "[[2 · 2^4 = 2^1 · 2^4 = 2^{1+4} = 2^5]]");
  assert.equal(solvedLine(Br), "[[2^4 · 2 = 2^4 · 2^1 = 2^{4+1} = 2^5]]");
  assert.equal(lesson(A), "הבסיס נשאר [[2]], ומחברים את המעריכים: [[3 + 4 = 7]].");
  assert.equal(lesson(Bl), "[[2]] לבד הוא [[2^1]], ולכן מחברים [[1 + 4 = 5]].");
  assert.equal(lesson(Br), "[[2]] לבד הוא [[2^1]], ולכן מחברים [[4 + 1 = 5]].");
  assert.equal(countLine(1), "פתרתם תרגיל אחד");
  assert.equal(countLine(3), "פתרתם 3 תרגילים");
  assert.equal(TEXT.label, "בחרו את התשובה הנכונה");
});

test("texts: every item, every wrong answer has its own true text; clean Hebrew; balanced math", () => {
  const clean = (t, where) => {
    const heb = t.replace(/\[\[.*?\]\]/g, "X");
    assert.ok(!/undefined|NaN|\{|\}|  /.test(heb), `${where}: ${t}`);
    assert.ok(!/undefined|NaN|  /.test(t), `${where}: ${t}`);
    assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length, where);
    assert.ok(!/[-−]/.test(t.replace(/ב-\[\[|ל-\[\[/g, "")), `no minus in ${where}`);
  };
  for (const it of ALL) {
    const o = options(it);
    const texts = o.slice(1).map((x) => trapText(it, x.kind));
    assert.equal(new Set(texts).size, 3, `three different texts ${it.id}`);
    texts.forEach((t, k) => {
      clean(t, `${it.id} ${o[k + 1].kind}`);
      assert.ok(t.includes(`[[${o[k + 1].s}]]`), `the text names the picked answer ${it.id} ${o[k + 1].kind}`);
    });
    // the arithmetic inside the texts is true
    for (const t of texts) for (const [, x, op, y, r] of t.matchAll(/\[\[(\d+) ([·+]) (\d+) = (\d+)\]\]/g)) {
      assert.equal(op === "·" ? +x * +y : +x + +y, +r, `${it.id}: ${x} ${op} ${y} = ${r}`);
    }
    clean(lesson(it), `${it.id} lesson`);
    clean(solvedLine(it), `${it.id} solved`);
    // the solved line ends with the right answer and every "=" in it holds
    const parts = solvedLine(it).slice(2, -2).split(" = ");
    assert.equal(parts[parts.length - 1], o[0].s);
    const vals = parts.map((p) => p.split("·").map((f) => {
      const m = /^(\d+)\^\{(\d+)\+(\d+)\}$/.exec(f.trim());
      return m ? BigInt(m[1]) ** BigInt(+m[2] + +m[3]) : power(f).value;
    }).reduce((a, b) => a * b, 1n));
    assert.ok(vals.every((v) => v === vals[0]), `solved line ${it.id}`);
  }
});

test("the deck: 60% two powers, right answer 25% in each place, all 24 orders, no repeats, no base twice in a row, guessing by look", () => {
  assert.deepEqual([...BAG].sort(), ["A", "A", "A", "B", "B"]);
  const N = 5000, SEEDS = 20, T = N * SEEDS;
  const fam = { A: 0, B: 0 }, slot = [0, 0, 0, 0], perm = new Map();
  const rules = {};
  const rule = (name, f, hit) => {
    const r = rules[name] || (rules[name] = { all: [0, 0], A: [0, 0], B: [0, 0] });
    for (const k of ["all", f]) { r[k][1]++; if (hit) r[k][0]++; }
  };
  for (let sd = 1; sd <= SEEDS; sd++) {
    const next = makeDeck(seeded(sd));
    let prev = null; const last = [];
    for (let i = 0; i < N; i++) {
      const { it, opts } = next();
      fam[it.fam]++;
      assert.equal(opts.length, 4);
      const r = opts.findIndex((x) => x.kind === "right"); slot[r]++;
      const key = opts.map((x) => x.kind).join();
      perm.set(key, (perm.get(key) || 0) + 1);
      assert.ok(!last.includes(it.id), `item twice within 10: ${it.id}`);
      last.push(it.id); if (last.length > 9) last.shift();
      if (prev) assert.notEqual(prev.a, it.a, "same base twice in a row");
      prev = it;
      // look-only rules a guesser could use (each picks one answer; ties: the first shown)
      const v = opts.map((x) => power(x.s).value);
      const arg = (f, better) => { let k = 0; for (let j = 1; j < 4; j++) if (better(f(j), f(k))) k = j; return k; };
      const right = (k) => opts[k].kind === "right";
      rule("smallest value", it.fam, right(arg((j) => v[j], (x, y) => x < y)));
      rule("largest value", it.fam, right(arg((j) => v[j], (x, y) => x > y)));
      rule("smallest written exponent", it.fam, right(arg((j) => opts[j].e, (x, y) => x < y)));
      rule("largest written exponent", it.fam, right(arg((j) => opts[j].e, (x, y) => x > y)));
      const same = [0, 1, 2, 3].filter((j) => opts[j].b === it.a);
      rule("exercise base + smaller exponent", it.fam, right(same.reduce((x, y) => (opts[y].e < opts[x].e ? y : x))));
      rule("exercise base + larger exponent", it.fam, right(same.reduce((x, y) => (opts[y].e > opts[x].e ? y : x))));
      const written = (it.p > 1 ? it.p : 0) + (it.q > 1 ? it.q : 0);
      const sum = [0, 1, 2, 3].filter((j) => opts[j].b === it.a && opts[j].e === written);
      rule("exercise base + sum of the written exponents", it.fam, sum.length ? right(sum[0]) : false);
      rule("first shown", it.fam, right(0));
      rule("last shown", it.fam, right(3));
    }
  }
  assert.ok(Math.abs(fam.A / T - 0.6) <= 0.01, `A share ${fam.A / T}`);
  for (const c of slot) assert.ok(Math.abs(c / T - 0.25) <= 0.01, `slot ${c / T}`);
  assert.equal(perm.size, 24);
  const pc = ([h, n]) => `${(100 * h / n).toFixed(1)}%`.padStart(6);
  console.log(`\n  A ${(100 * fam.A / T).toFixed(1)}%, right answer in places 1–4: ${slot.map((c) => (100 * c / T).toFixed(1) + "%").join(" ")}, orders ${perm.size}/24`);
  console.log("  look-only guessing (chance 25%):            blended  two powers  bare factor");
  for (const [k, r] of Object.entries(rules)) {
    console.log(`    ${k.padEnd(44)} ${pc(r.all)}     ${pc(r.A)}      ${pc(r.B)}`);
    // the lead's ruling: the blended number stays ≤ 62% (inside one family a two-part rule is
    // built into the idea's 2×2: smaller exponent for two powers, larger for a bare factor)
    assert.ok(r.all[0] / r.all[1] <= 0.62, `look rule "${k}" ${pc(r.all)}`);
  }
});
