/* node --test src/topics/powers-roots/story-power.test.mjs
   "בניין של ארבעות" (qtypes pr-1-1-g): an independent reader re-derives (b, d) from the story TEXT
   alone and must agree with the generator; the deck keeps its number and share rules; no trap fires on
   a right answer; each trap has its own message; the Hebrew has no template leftovers. */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  THEMES, BOYS, GIRLS, HOW_LINE, makeStory, storyDeck, dPairs, readInt, checkPower, sameValue,
  NOTE, MSG, lesson, countLine, baseOk,
} from "./story-power.js";

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const SEEDS = Array.from({ length: 20 }, (_, i) => 11 + i * 7919);
const N = 5000;
const decks = new Map();
function deck(seed) {
  if (!decks.has(seed)) { const next = storyDeck(seeded(seed)); decks.set(seed, Array.from({ length: N }, () => next())); }
  return decks.get(seed);
}
const all = () => SEEDS.flatMap((s) => deck(s));

/* ── The independent reader ────────────────────────────────────────────────
   Knows Hebrew nouns (its own word list), not the generator. It splits the story into clauses, reads
   each "container → number + contents" clause, then walks from the place the question names down to the
   noun it asks about, counting the steps; every step must carry the same number. */
const SG_PL = {
  "קומה": "קומות", "דירה": "דירות", "ארגז": "ארגזים", "קופסה": "קופסאות", "שקית": "שקיות",
  "ארון": "ארונות", "מדף": "מדפים", "ספר": "ספרים", "שכבה": "שכבות", "שורה": "שורות",
  "ערוגה": "ערוגות", "שתיל": "שתילים",
};
const PL_SG = Object.fromEntries(Object.entries(SG_PL).map(([s, p]) => [p, s]));
function read(text) {
  const qm = /כמה (.+?) יש (.+?)\?/.exec(text);
  assert.ok(qm, `no question in: ${text}`);
  const [, askPl, where] = qm;
  const story = text.slice(0, qm.index);
  const edges = {}; // container → { n, pl }
  for (let c of story.split(/[.,]/)) {
    c = c.trim().replace(/^ו/, "");
    if (!c) continue;
    let m = /^(?:ב|על )כל (.+?) (?:יש )?(\d+) (.+)$/.exec(c);
    if (m) { const key = SG_PL[m[1]] ? m[1] : "TOP"; edges[key] = { n: +m[2], pl: m[3] }; continue; }
    m = /^(ב\S+(?: \S+)?) (?:יש )?(\d+) (.+)$/.exec(c);
    if (m) { const key = /זה(ים|ות)$/.test(m[3]) ? "OUTER" : "TOP"; if (key === "TOP") edges.TOP = { n: +m[2], pl: m[3] }; continue; }
  }
  const wm = /^ב(\S+) (אחד|אחת)$/.exec(where);
  let node = wm && SG_PL[wm[1]] ? wm[1] : "TOP";
  let steps = 0, b = null;
  for (;;) {
    const e = edges[node];
    assert.ok(e, `no clause for ${node} in: ${text}`);
    if (b === null) b = e.n; else assert.equal(e.n, b, `two numbers in the chain: ${text}`);
    steps++;
    if (e.pl === askPl) break;
    node = PL_SG[e.pl];
    assert.ok(node && steps < 6, `chain broken at ${e.pl}: ${text}`);
  }
  return { b, d: steps };
}

test("the reader re-derives (b, d) from the text alone, 5,000 × 20 seeds", () => {
  for (const ex of all()) assert.deepEqual(read(ex.text), { b: ex.b, d: ex.d }, ex.text);
});

test("the brief's example: 4 floors, 4 flats, 4 windows → 4³", () => {
  const ex = makeStory({ fam: "S", theme: "building", L: 3, b: 4 });
  assert.equal(ex.story, "בבניין יש 4 קומות. בכל קומה 4 דירות, ובכל דירה 4 חלונות.");
  assert.equal(ex.question, "כמה חלונות יש בבניין?");
  assert.equal(ex.d, 3);
  assert.equal(4 * 4 * 4, 4 ** 3);
  const rev = makeStory({ fam: "S", theme: "building", L: 3, b: 5, rev: true });
  assert.equal(rev.story, "בכל דירה 5 חלונות, בכל קומה 5 דירות, ובבניין 5 קומות.");
  const two = makeStory({ fam: "S", theme: "building", L: 2, b: 5 });
  assert.equal(two.story, "בבניין יש 5 קומות, ובכל קומה 5 דירות.");
  const m = makeStory({ fam: "M", theme: "building", L: 2, b: 5, m: 7, rev: true });
  assert.equal(m.story, "בשכונה יש 7 בניינים זהים. בכל קומה 5 דירות, ובכל בניין 5 קומות.");
  assert.equal(m.question, "כמה דירות יש בבניין אחד?");
  const d = makeStory({ fam: "D", theme: "building", L: 3, from: 1, to: 3, b: 5 });
  assert.equal(d.question, "כמה חלונות יש בקומה אחת?");
  const lib = makeStory({ fam: "S", theme: "library", L: 3, b: 3 });
  assert.equal(lib.story, "בספרייה יש 3 ארונות. בכל ארון 3 מדפים, ועל כל מדף 3 ספרים.");
});

test("number rules: b ≠ d, never {2, 4}, d ∈ {2,3,4}, m rules, b in the theme's range, L ≤ 4", () => {
  for (const ex of all()) {
    const t = THEMES.find((x) => x.key === ex.theme);
    assert.ok([2, 3, 4].includes(ex.d), ex.text);
    assert.notEqual(ex.b, ex.d);
    assert.ok(!(ex.b === 2 && ex.d === 4) && !(ex.b === 4 && ex.d === 2), ex.text);
    assert.ok(ex.b >= t.b[0] && ex.b <= t.b[1], ex.text);
    assert.ok(ex.L <= 4 && ex.L <= t.levels.length);
    if (ex.fam === "M") {
      assert.ok(ex.m >= 2 && ex.m <= 9 && ex.m !== ex.b && ![ex.d - 1, ex.d, ex.d + 1].includes(ex.m), ex.text);
    }
    if (ex.fam === "D") {
      assert.ok(ex.L >= 3 && ex.d >= 2 && !(ex.from === 0 && ex.to === ex.L), ex.text);
      if (ex.from > 0) assert.notEqual(t.levels[ex.from - 1].prep, "על", ex.text);
    }
  }
  // only 2⁴ = 4² is swap-equal in the ranges used
  for (let b = 2; b <= 10; b++) for (let d = 2; d <= 4; d++) if (b !== d && b ** d === d ** b) assert.ok(!baseOk(b, d));
});

test("the deck: first 3 are S with d ∈ {2,3}; never the same theme or (b, d) twice in a row", () => {
  for (const s of SEEDS) {
    const list = deck(s);
    for (let i = 0; i < 3; i++) { assert.equal(list[i].fam, "S"); assert.ok([2, 3].includes(list[i].d)); }
    for (let i = 0; i < 4; i++) assert.ok(!list[i].rev);
    for (let i = 1; i < list.length; i++) {
      assert.notEqual(list[i].theme, list[i - 1].theme);
      assert.ok(!(list[i].b === list[i - 1].b && list[i].d === list[i - 1].d));
    }
  }
});

test("shares: families ±5% after exercise 3; d=2 and d=3 each 25–55%, d=4 10–30%; reversed ≈ 25%", () => {
  const later = SEEDS.flatMap((s) => deck(s).slice(3));
  const share = (f) => later.filter(f).length / later.length;
  for (const [fam, want] of [["S", 0.40], ["D", 0.35], ["M", 0.25]]) {
    const got = share((e) => e.fam === fam);
    assert.ok(Math.abs(got - want) <= 0.05, `${fam} ${got}`);
  }
  const ds = all();
  const dShare = (d) => ds.filter((e) => e.d === d).length / ds.length;
  assert.ok(dShare(2) >= 0.25 && dShare(2) <= 0.55, `d=2 ${dShare(2)}`);
  assert.ok(dShare(3) >= 0.25 && dShare(3) <= 0.55, `d=3 ${dShare(3)}`);
  assert.ok(dShare(4) >= 0.10 && dShare(4) <= 0.30, `d=4 ${dShare(4)}`);
  const rev = SEEDS.flatMap((s) => deck(s).slice(4));
  const r = rev.filter((e) => e.rev).length / rev.length;
  assert.ok(Math.abs(r - 0.25) <= 0.03, `reversed ${r}`);
  const dItems = ds.filter((e) => e.fam === "D");
  const end = dItems.filter((e) => e.to === e.L).length / dItems.length;
  assert.ok(Math.abs(end - 0.5) <= 0.05, `D to = L ${end}`);
  // every family meets every theme
  for (const fam of ["S", "D", "M"]) for (const t of THEMES) assert.ok(ds.some((e) => e.fam === fam && e.theme === t.key), `${fam} ${t.key}`);
});

test("no giveaway: the asked noun is the story's last noun in 40–70%; counting b gives d in ≤ 70%", () => {
  const ds = all();
  let last = 0, count = 0;
  for (const ex of ds) {
    const clauses = ex.story.split(/[.,]/).map((c) => c.trim()).filter((c) => /\d/.test(c));
    const lastNoun = /\d+ (.+)$/.exec(clauses[clauses.length - 1])[1];
    if (lastNoun === ex.plTo) last++;
    const times = (ex.text.match(/\d+/g) || []).filter((x) => +x === ex.b).length;
    if (times === ex.d) count++;
  }
  assert.ok(last / ds.length >= 0.40 && last / ds.length <= 0.70, `last noun ${last / ds.length}`);
  assert.ok(count / ds.length <= 0.70, `count b ${count / ds.length}`);
});

test("parts: the joined pieces are the story; counted numbers are exactly the steps from → to", () => {
  for (const ex of deck(SEEDS[0])) {
    assert.equal(ex.parts.map((p) => (p.t === "txt" ? p.v : String(p.n))).join(""), ex.story);
    const nums = ex.parts.filter((p) => p.t === "num");
    assert.equal(nums.filter((p) => p.counted).length, ex.d);
    assert.ok(nums.filter((p) => p.counted).every((p) => p.n === ex.b));
    if (ex.fam === "M") assert.ok(nums.some((p) => p.n === ex.m && !p.counted));
    assert.equal(ex.ladder.length, ex.d);
    assert.equal(ex.ladder[ex.d - 1].math, `${Array(ex.d).fill(ex.b).join(" · ")} = ${ex.b}^${ex.d}`);
  }
});

test("dPairs: never from a level said with 'על', never (0, L), d ≥ 2", () => {
  const lib = THEMES.find((t) => t.key === "library");
  assert.ok(!dPairs(lib, 4).some((p) => p.from === 2));
  for (const t of THEMES) for (const L of [3, 4]) {
    if (L > t.levels.length) continue;
    for (const p of dPairs(t, L)) { assert.ok(p.to - p.from >= 2); assert.ok(!(p.from === 0 && p.to === L)); }
  }
});

test("readInt: spaces, direction marks, '+', one outer pair of brackets; notes for operations and non-whole", () => {
  assert.deepEqual(readInt(" 4 "), { v: 4 });
  assert.deepEqual(readInt("‏4‎"), { v: 4 });
  assert.deepEqual(readInt("+3"), { v: 3 });
  assert.deepEqual(readInt("(5)"), { v: 5 });
  assert.deepEqual(readInt("−2"), { v: -2 });
  assert.deepEqual(readInt(""), { err: "empty" });
  assert.deepEqual(readInt("   "), { err: "empty" });
  for (const s of ["4^3", "4³", "4·4", "4*4", "4x4", "4×4", "²"]) assert.deepEqual(readInt(s), { err: "ops" }, s);
  for (const s of ["4.5", "4,5", "abc", "((4))", "4/2"]) assert.deepEqual(readInt(s), { err: "num" }, s);
});

test("right answers pass and no trap fires on them; spaced / bracketed forms too", () => {
  for (const ex of deck(SEEDS[1])) {
    assert.deepEqual(checkPower(ex, String(ex.b), String(ex.d)), { ok: true });
    assert.deepEqual(checkPower(ex, ` (${ex.b}) `, `+${ex.d}`), { ok: true });
  }
});

test("each trap gives its own message", () => {
  const S = makeStory({ fam: "S", theme: "building", L: 3, b: 5 });
  const swap = checkPower(S, "3", "5");
  assert.equal(swap.trap, "swap"); assert.equal(swap.msg, MSG.swap); assert.ok(!swap.baseOk && !swap.expOk);
  assert.equal(checkPower(S, "6", "3").trap, "base");
  assert.equal(checkPower(S, "6", "3").msg, MSG.base);
  const first = checkPower(S, "5", "2");
  assert.equal(first.trap, "first");
  assert.equal(first.msg, "גם השלב הראשון נספר: בבניין יש 5 קומות.");
  assert.equal(checkPower(S, "5", "4").trap, "exp");
  assert.equal(checkPower(S, "5", "4").msg, "ספרו שוב את השלבים: בכל שלב כופלים ב-[[5]] פעם אחת.");
  // reversed: the clause as on screen, without its "ו", closed with a period
  const R = makeStory({ fam: "S", theme: "building", L: 3, b: 5, rev: true });
  assert.equal(checkPower(R, "5", "2").msg, "גם השלב הראשון נספר: בבניין 5 קומות.");

  const M = makeStory({ fam: "M", theme: "truck", L: 3, b: 5, m: 8 });
  const mb = checkPower(M, "8", "3");
  assert.equal(mb.trap, "m"); assert.equal(mb.msg, "השאלה היא על משאית אחת בלבד, ולכן ה-[[8]] לא נכנס לחשבון.");
  assert.ok(!mb.baseOk && mb.expOk);
  assert.equal(checkPower(M, "5", "4").trap, "m"); // the outer line counted as a step
  assert.equal(checkPower(M, "5", "8").trap, "m");

  const D = makeStory({ fam: "D", theme: "cube", L: 3, from: 1, to: 3, b: 6 });
  assert.equal(D.question, "כמה קוביות קטנות יש בשכבה אחת?");
  const rg = checkPower(D, "6", "3");
  assert.equal(rg.trap, "range");
  assert.equal(rg.msg, "ספרו רק את השלבים שבין השכבה לקוביות הקטנות: בכל שלב כזה כופלים ב-[[6]].");
  assert.equal(checkPower(D, "6", "1").msg, "גם השלב הראשון נספר: בכל שכבה 6 שורות.");
  const D0 = makeStory({ fam: "D", theme: "building", L: 3, from: 0, to: 2, b: 5 });
  assert.equal(checkPower(D0, "5", "3").msg, "ספרו רק את השלבים שבין הבניין לדירות: בכל שלב כזה כופלים ב-[[5]].");
});

test("same value, another power: a note (not a try) for 2⁶ / 8² / 64¹ on 4³; m first when m is the same value", () => {
  const S = makeStory({ fam: "S", theme: "building", L: 3, b: 4 });
  for (const [b, e] of [[2, 6], [8, 2], [64, 1]]) {
    const r = checkPower(S, String(b), String(e));
    assert.equal(r.note, NOTE.same, `${b}^${e}`);
    assert.equal(r.ok, undefined);
  }
  assert.ok(sameValue(2, 6, 4, 3) && sameValue(8, 2, 4, 3) && !sameValue(2, 40, 4, 3));
  // b=4, d=3, m=8: 8² = 64 = 4³, but the m message wins (the note would praise the distractor)
  const M = makeStory({ fam: "M", theme: "truck", L: 3, b: 4, m: 8 });
  assert.equal(checkPower(M, "8", "2").trap, "m");
  const M2 = makeStory({ fam: "M", theme: "garden", L: 4, b: 3, m: 9 });
  assert.equal(checkPower(M2, "9", "2").trap, "m");
});

test("format and empty boxes: no try", () => {
  const S = makeStory({ fam: "S", theme: "building", L: 3, b: 4 });
  assert.deepEqual(checkPower(S, "", ""), { empty: true, box: "both" });
  assert.deepEqual(checkPower(S, "4", ""), { empty: true, box: "exp" });
  assert.deepEqual(checkPower(S, " ", "3"), { empty: true, box: "base" });
  assert.deepEqual(checkPower(S, "4^3", "3"), { note: NOTE.ops, box: "base" });
  assert.deepEqual(checkPower(S, "4", "3.5"), { note: NOTE.num, box: "exp" });
});

test("Hebrew: no leftovers, sentences end with . or ?, the verb follows the name, lesson lines", () => {
  const boy = new Set(BOYS), girl = new Set(GIRLS);
  for (const ex of all().slice(0, 20000)) {
    const all3 = [ex.text, lesson(ex)];
    for (const s of all3) {
      assert.ok(!/[{}]|undefined|NaN|null| {2}/.test(s), s);
    }
    for (const sent of ex.text.split(/(?<=[.?])\s+/)) assert.ok(/[.?]$/.test(sent), sent);
    if (ex.name) {
      const t = THEMES.find((x) => x.key === ex.theme);
      assert.ok(ex.fam !== "M");
      assert.ok(ex.text.startsWith(`${ex.name.n} ${t.name[ex.name.girl ? 1 : 0]} `), ex.text);
      assert.ok(ex.name.girl ? girl.has(ex.name.n) : boy.has(ex.name.n));
    }
    assert.ok(ex.text.endsWith(HOW_LINE));
  }
  const D = makeStory({ fam: "D", theme: "building", L: 3, from: 1, to: 3, b: 5 });
  assert.equal(lesson(D), "המספר [[5]] חוזר בכל שלב, ולכן הוא הבסיס. יש [[2]] שלבים, ולכן המעריך הוא [[2]]. סופרים רק מהקומה עד החלונות.");
  const M = makeStory({ fam: "M", theme: "cube", L: 2, b: 5, m: 7 });
  assert.equal(lesson(M), "המספר [[5]] חוזר בכל שלב, ולכן הוא הבסיס. יש [[2]] שלבים, ולכן המעריך הוא [[2]]. ה-[[7]] לא נכנס לחשבון, כי השאלה היא על קובייה גדולה אחת.");
  // the name line shows in about half of S and D items
  const sd = all().filter((e) => e.fam !== "M");
  const named = sd.filter((e) => e.name).length / sd.length;
  assert.ok(Math.abs(named - 0.5) <= 0.03, `named ${named}`);
  assert.equal(countLine(1), "פתרתם תרגיל אחד");
  assert.equal(countLine(4), "פתרתם 4 תרגילים");
});
