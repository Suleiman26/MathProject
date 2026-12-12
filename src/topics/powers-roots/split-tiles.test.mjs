/* node --test src/topics/powers-roots/split-tiles.test.mjs
   "מפרקים לשני גורמים" (qtypes pr-2-1-e): the ways and the four conditions (rebuilt from their meaning, exact
   BigInt), the deck's rules on 100,000 exercises, every check case with its exact text, a fuzz over every item,
   every found-state and all 81 ordered tile pairs (+ empty slots), every [[x = y = z]] chain evaluated, no holes. */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  P, th, Pw, TILES, BASES, NS, waysOf, meets, ITEMS, IDEA, makeDeck, sumLine, TEXT, ask1, ask2, check1, check2,
  done1, done2, missingWays, shownPair, lesson, slotAria, tileAria, placedSay, emptySay, countLine,
} from "./split-tiles.js";

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const B = (x) => BigInt(x);

/* an independent reader of the math chains: a^{e}, a^e, a^{p+q}, ·, +, -, numbers with commas */
function evalMath(s) {
  const t = s.replace(/,/g, "").replace(/\s+/g, "");
  let i = 0;
  const num = () => { const m = /^\d+/.exec(t.slice(i)); if (!m) throw new Error(`num at ${t.slice(i)}`); i += m[0].length; return B(m[0]); };
  const expo = () => { if (t[i] === "{") { i++; const v = addsub(); if (t[i] !== "}") throw new Error("}"); i++; return v; } return num(); };
  const atom = () => { const b = num(); if (t[i] === "^") { i++; return b ** expo(); } return b; };
  const prod = () => { let v = atom(); while (t[i] === "·") { i++; v *= atom(); } return v; };
  function addsub() { let v = prod(); while (t[i] === "+" || t[i] === "-") { const o = t[i++]; const w = prod(); v = o === "+" ? v + w : v - w; } return v; }
  const v = addsub();
  if (i !== t.length) throw new Error(`rest ${t.slice(i)}`);
  return v;
}
const chainTrue = (m) => { const v = m.split(" = ").map(evalMath); return v.every((x) => x === v[0]); };
function clean(t, where = "") {
  assert.ok(typeof t === "string" && t.length, `empty text ${where}`);
  assert.ok(!/undefined|NaN|null| {2}/.test(t), `hole in ${where}: ${t}`);
  assert.equal((t.match(/\[\[/g) || []).length, (t.match(/\]\]/g) || []).length, `[[ ]] in: ${t}`);
  assert.ok(!/[{}]/.test(t.replace(/\[\[.*?\]\]/g, "")), `brace outside math in: ${t}`);
  assert.ok(!/[—–]/.test(t), `dash in: ${t}`);
  for (const m of [...t.matchAll(/\[\[(.*?)\]\]/g)].map((x) => x[1])) assert.ok(chainTrue(m), `false chain "${m}" in: ${t}`);
}

test("ways: every N 6–14 has at least 3 unordered ways with tiles 1–9; a^p · a^q = a^N for every base", () => {
  const want = { 6: 3, 7: 3, 8: 4, 9: 4, 10: 5, 11: 4, 12: 4, 13: 3, 14: 3 };
  for (const N of NS) {
    const w = waysOf(N);
    assert.equal(w.length, want[N], `N=${N}`);
    for (const a of BASES) for (const [p, q] of w) assert.equal(P(a, p) * P(a, q), P(a, N));
  }
});

test("items: V 201, E 45, I 45, D 27; each right pair unique among the 81 ordered pairs (by the condition's meaning)", () => {
  assert.deepEqual([ITEMS.V.length, ITEMS.E.length, ITEMS.I.length, ITEMS.D.length], [201, 45, 45, 27]);
  const vals = new Set();
  for (const fam of Object.keys(ITEMS)) for (const it of ITEMS[fam]) {
    const sols = [];
    for (const p of TILES) for (const q of TILES) if (P(it.a, p) * P(it.a, q) === P(it.a, it.N) && meets(it.a, it.c, p, q)) sols.push([p, q]);
    assert.equal(sols.length, it.r[0] === it.r[1] ? 1 : 2, `${fam} ${it.a}^${it.N}`);
    for (const [p, q] of sols) assert.deepEqual([Math.min(p, q), Math.max(p, q)], it.r);
    if (fam === "V") { assert.ok(P(it.a, it.c.k) <= 1000n); vals.add(`${it.a}^${it.c.k}`); }
  }
  assert.equal(vals.size, 29);
});

test("the idea's example first (first visit only): 2^10, then one factor equals 32", () => {
  assert.ok(IDEA && IDEA.a === 2 && IDEA.N === 10 && IDEA.c.t === "V" && IDEA.c.k === 5);
  const d = makeDeck(seeded(1));
  assert.equal(d(), IDEA);
  assert.equal(ask1(2, 10), "כתבו את [[2^{10}]] כמכפלה של שתי חזקות של [[2]], בשלוש דרכים.");
  assert.equal(ask2(IDEA), "עכשיו כתבו את [[2^{10}]] כמכפלה של שתי חזקות של [[2]], כך שאחד הגורמים שווה [[32]].");
  // his three ways are right, in any order of finding
  const f = [];
  for (const [p, q] of [[3, 7], [4, 6], [1, 9]]) { assert.equal(check1(2, 10, f, p, q).kind, "right"); f.push([p, q]); }
  assert.equal(done1(2, 10, f), "2^{10} = 2^3 · 2^7 = 2^4 · 2^6 = 2^1 · 2^9");
  assert.equal(check2(IDEA, 5, 5).kind, "right");
  assert.equal(lesson(IDEA), "[[32]] הוא [[2^5]], ולכן המעריך של הגורם השני הוא [[10 - 5 = 5]], כלומר [[2^{10} = 2^5 · 2^5]].");
  // a later visit: never forced
  let forced = 0;
  for (let s = 1; s <= 200; s++) if (makeDeck(seeded(s), { idea: false })() === IDEA) forced++;
  assert.ok(forced < 10, `idea forced ${forced}/200`);
});

test("deck (20 seeds × 5,000): V 40% ±1, no base twice in a row, no (a, N) within 5, answers spread", () => {
  let tot = 0, V = 0, sameA = 0, rep = 0, one = 0, halves = 0;
  const pairs = {};
  for (let seed = 1; seed <= 20; seed++) {
    const d = makeDeck(seeded(seed * 7919));
    let prevA = null; const win = [];
    for (let n = 0; n < 5000; n++) {
      const it = d(); tot++;
      if (it.c.t === "V") V++;
      if (n > 0 && prevA === it.a) sameA++; prevA = it.a;
      const k = `${it.a},${it.N}`; if (win.includes(k)) rep++; win.push(k); if (win.length > 5) win.shift();
      const key = `${it.r[0]}+${it.r[1]}`; pairs[key] = (pairs[key] || 0) + 1;
      if (it.r[0] === 1) one++;
      if (it.r[0] === it.r[1]) halves++;
    }
  }
  assert.ok(Math.abs(V / tot - 0.4) < 0.01, `V ${V / tot}`);
  assert.equal(sameA, 0); assert.equal(rep, 0);
  assert.ok(Math.max(...Object.values(pairs)) / tot <= 0.25);
  assert.ok(one / tot <= 0.4 && halves / tot <= 0.4);
});

test("step 1: each case with its exact text", () => {
  assert.deepEqual(check1(2, 10, [], null, 3), { kind: "empty", warn: "מלאו את שתי התיבות: לחצו על אריח לכל תיבה." });
  assert.equal(check1(2, 10, [], 3, 7).ok, "נכון: [[2^3 · 2^7 = 2^{3+7} = 2^{10}]]. מצאו עוד שתי דרכים.");
  assert.equal(check1(2, 10, [[3, 7]], 4, 6).ok, "נכון: [[2^4 · 2^6 = 2^{4+6} = 2^{10}]]. מצאו עוד דרך אחת.");
  const last = check1(2, 10, [[3, 7], [4, 6]], 1, 9);
  assert.equal(last.kind, "right"); assert.equal(last.ok, null); assert.ok(last.last);
  assert.equal(check1(2, 10, [[3, 7]], 3, 7).warn, "את הדרך הזו כבר מצאתם. חפשו זוג מעריכים אחר.");
  assert.equal(check1(2, 10, [[3, 7]], 7, 3).warn, "זו אותה דרך כמו [[2^3 · 2^7]], רק בסדר הפוך. בכפל מותר להחליף את הסדר, ולכן חפשו זוג מעריכים אחר.");
  assert.equal(check1(2, 10, [[5, 5]], 5, 5).kind, "same");
  assert.equal(check1(2, 10, [], 2, 5).err, "בכפל חזקות עם אותו בסיס מחברים את המעריכים, ולא כופלים אותם: [[2^2 · 2^5 = 2^{2+5} = 2^7]], ולא [[2^{10}]].");
  assert.equal(check1(2, 10, [], 3, 4, 0).err, "[[2^3 · 2^4 = 2^{3+4} = 2^7]], ולא [[2^{10}]].");
  assert.equal(check1(2, 10, [], 3, 4, 1).err, "[[2^3 · 2^4 = 2^{3+4} = 2^7]], ולא [[2^{10}]]. סכום המעריכים צריך להיות [[10]].");
  assert.equal(check1(2, 10, [], 1, 10 - 0).kind, "sum"); // 1 · 10 is no product trap (p, q ≥ 2)
});

test("step 2: each case with its exact text", () => {
  const it = (fam, a, N, k) => ITEMS[fam].find((i) => i.a === a && i.N === N && (k == null || i.c.k === k));
  assert.equal(check2(IDEA, 3, 7).err, "[[2^3 · 2^7]] שווה [[2^{10}]], אבל אף גורם אינו שווה [[32]]. כתבו קודם את [[32]] כחזקה של [[2]].");
  assert.equal(check2(IDEA, 5, 3).err, "נכון ש-[[2^5 = 32]]. אבל [[2^5 · 2^3 = 2^{5+3} = 2^8]], ולא [[2^{10}]].");
  assert.equal(check2(IDEA, 2, 5).kind, "vHas"); // vHas before prod
  assert.equal(check2(IDEA, 5, 5).kind, "right");
  assert.equal(check2(it("E", 3, 8), 3, 5).err, "[[3^3 · 3^5]] שווה [[3^8]], אבל הגורמים אינם שווים: [[3^3]] ו-[[3^5]].");
  assert.equal(check2(it("I", 2, 10), 2, 8).err, "[[2^2]] אינו [[2]] עצמו. [[2]] עצמו הוא [[2^1]].");
  assert.equal(check2(it("I", 3, 9), 3, 6).err, "[[3^3]] אינו [[3]] עצמו. [[3]] עצמו הוא [[3^1]].");
  assert.equal(check2(it("I", 2, 10), 4, 6).err, "[[2^4 · 2^6]] שווה [[2^{10}]], אבל אף גורם אינו [[2]] עצמו.");
  assert.equal(check2(it("D", 2, 12), 3, 9).err, "[[2^3 · 2^9]] שווה [[2^{12}]], אבל המעריך [[9]] אינו פי 2 מהמעריך [[3]].");
  // advisor fix 3: a^1 already placed → never the "bare" text (5^8, pair 5 · 1: the sum is the mistake)
  assert.equal(check2(it("I", 5, 8), 5, 1).kind, "sum");
  assert.equal(check2(it("I", 5, 8), 1, 5).kind, "sum");
  // V with 1,000 is written with a comma
  assert.ok(ask2(it("V", 10, 12, 3)).includes("[[1,000]]"));
  assert.equal(check2(IDEA, null, null).kind, "empty");
});

test("fuzz: verdicts, every trap true for its pair, no answer in an error text, the 1st generic text without the rule", () => {
  let n1 = 0, n2 = 0;
  for (const a of BASES) for (const N of NS) {
    const W = waysOf(N);
    const states = [[]];
    for (const w of W) { states.push([w]); states.push([[w[1], w[0]]]); }
    for (let i = 0; i < W.length; i++) for (let j = i + 1; j < W.length; j++) states.push([W[i], W[j]]);
    for (const found of states) for (const p of [null, ...TILES]) for (const q of [null, ...TILES]) for (const ng of [0, 1]) {
      const r = check1(a, N, found, p, q, ng); n1++;
      const isRight = p != null && q != null && P(a, p) * P(a, q) === P(a, N);
      const isNew = isRight && !found.some(([x, y]) => (x === p && y === q) || (x === q && y === p));
      assert.equal(r.kind === "right", isNew);
      if (r.kind === "prod") assert.ok(p * q === N && p + q !== N);
      if (r.kind === "sum") assert.ok(P(a, p) * P(a, q) !== P(a, N));
      if (r.kind === "swap") assert.ok(isRight && p !== q && found.some(([x, y]) => x === q && y === p));
      if (r.kind === "same") assert.ok(isRight && found.some(([x, y]) => x === p && y === q));
      for (const k of ["ok", "err", "warn"]) if (r[k]) clean(r[k], `step1 ${r.kind}`);
      if (r.kind === "sum" && ng === 0) assert.ok(!r.err.includes("סכום"));
      if (r.kind === "sum" && ng === 1) assert.ok(r.err.includes(`סכום המעריכים צריך להיות [[${N}]].`));
    }
  }
  for (const fam of Object.keys(ITEMS)) for (const it of ITEMS[fam]) for (const p of [null, ...TILES]) for (const q of [null, ...TILES]) for (const ng of [0, 1]) {
    const r = check2(it, p, q, ng); n2++;
    if (p == null || q == null) { assert.equal(r.kind, "empty"); continue; }
    const { a, N, c } = it;
    const sumOk = P(a, p) * P(a, q) === P(a, N);
    const right = sumOk && meets(a, c, p, q);
    assert.equal(r.kind === "right", right, `${fam} ${a}^${N} ${p},${q}`);
    if (!right) {
      const t = {
        bare: () => P(a, a) !== B(a) && (p === a || q === a) && P(a, p) !== B(a) && P(a, q) !== B(a),
        vMiss: () => sumOk && P(a, p) !== P(a, c.k) && P(a, q) !== P(a, c.k),
        eMiss: () => sumOk && p !== q,
        iMiss: () => sumOk && P(a, p) !== B(a) && P(a, q) !== B(a),
        dMiss: () => sumOk && Math.max(p, q) !== 2 * Math.min(p, q),
        vHas: () => (P(a, p) === P(a, c.k) || P(a, q) === P(a, c.k)) && !sumOk,
        prod: () => p * q === N && !sumOk,
        sum: () => !sumOk || false,
      }[r.kind];
      assert.ok(t && t(), `trap ${r.kind} untrue for ${fam} ${a}^${N} ${JSON.stringify(c)} ${p},${q}`);
    }
    if (r.err) {
      clean(r.err, `step2 ${r.kind}`);
      if (r.kind !== "vHas") {
        const s1 = `${Pw(a, it.r[0])} · ${Pw(a, it.r[1])}`, s2 = `${Pw(a, it.r[1])} · ${Pw(a, it.r[0])}`;
        assert.ok(!r.err.includes(s1) && !r.err.includes(s2), `step2 ${r.kind} shows the answer`);
      }
    }
  }
  assert.equal(n1, 217800); assert.equal(n2, 63600);
});

test("lines: asks, done lines, shown ways, lessons, labels and arias have no holes; every chain is true", () => {
  for (const fam of Object.keys(ITEMS)) for (const it of ITEMS[fam]) {
    clean(ask1(it.a, it.N)); clean(ask2(it)); clean(lesson(it));
    assert.ok(chainTrue(done2(it, ...it.r)));
    assert.ok(chainTrue(done2(it, ...shownPair(it))));
    assert.ok(meets(it.a, it.c, ...shownPair(it)) && shownPair(it)[0] + shownPair(it)[1] === it.N);
    for (const found of [[], ...waysOf(it.N).map((w) => [[w[1], w[0]]])]) {
      const add = missingWays(it.N, found);
      assert.equal(found.length + add.length, 3);
      const all = [...found, ...add];
      assert.ok(chainTrue(done1(it.a, it.N, all)));
      for (const w of add) assert.ok(!found.some((f) => Math.min(...f) === w[0] && Math.max(...f) === w[1]), "a swapped copy shown");
    }
  }
  assert.deepEqual(missingWays(10, [[7, 3]]), [[1, 9], [2, 8]]);
  for (const t of [TEXT.hint, TEXT.empty, TEXT.same, slotAria(0, null), slotAria(1, 3), tileAria(3), placedSay(0, 3), emptySay(1), countLine(1), countLine(4)]) clean(t);
  assert.equal(slotAria(0, 3), "המעריך הראשון: 3. לחצו כדי להוציא את האריח.");
  assert.equal(slotAria(1, null), "המעריך השני, ריק");
  assert.equal(sumLine(10, 3, 4), "10^3 · 10^4 = 10^{3+4} = 10^7");
  assert.equal(th(1000), "1,000");
});
