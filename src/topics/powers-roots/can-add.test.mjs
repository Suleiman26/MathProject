/* node --test src/topics/powers-roots/can-add.test.mjs
   "אפשר לחבר מעריכים?" (qtypes pr-2-1-f): the six families rebuilt from their meaning (exact BigInt), the deck's
   rules and the anti-guessing numbers on 100,000 rounds, every sort of sampled rounds through the check, every
   text with every [[x = y = z]] chain evaluated, no holes. */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  P, th, pw, BASES, related, FAM, IDEA, makeDeck, alternates, basesOf, check, WHY, tail, leftNote, TEXT, BOX, BOX_FULL,
  ariaOf, chipAria, chipSay, saidIn, saidMove, cardOf, countLine,
} from "./can-add.js";

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const B = (x) => BigInt(x);

/* an independent reader of the math: a^{e}, a^e, a^{p+q}, ·, +, numbers with commas */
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
/* the value of a card read from its written text (independent of the card's own fields) */
const valueOfText = (c) => evalMath(c.text);
/* is v a whole n-th power (b ≥ 1)? (independent binary search) */
function iroot(v, n) { let lo = 1n, hi = v; while (lo <= hi) { const m = (lo + hi) / 2n; const p = m ** B(n); if (p === v) return m; if (p < v) lo = m + 1n; else hi = m - 1n; } return null; }

test("families: sizes, shapes, and the truth of every card", () => {
  const n = Object.fromEntries(Object.entries(FAM).map(([k, v]) => [k, v.length]));
  // OP: 106 in the brief, minus 2^p + 2^p for p = 2–5 (advisor: one power of 2, left out to avoid the argument)
  assert.deepEqual(n, { S2: 200, B: 96, S3: 400, DB: 1440, DE: 184, OP: 102 });
  for (const p of [2, 3, 4, 5]) for (const [a, c] of [[4, 9], [9, 4]]) assert.ok(!FAM.DE.some((x) => x.id === `${a}^${p} · ${c}^${p}`), `${a}^${p} · ${c}^${p} left out`);
  for (const p of [2, 3, 4, 5]) assert.ok(!FAM.OP.some((x) => x.id === `2^${p} + 2^${p}`));
  const ids = new Set();
  for (const [fam, list] of Object.entries(FAM)) for (const c of list) {
    assert.ok(!ids.has(c.id), `duplicate ${c.id}`); ids.add(c.id);
    assert.equal(valueOfText(c), c.value, `value of ${c.text}`);
    assert.ok(c.f.every(([b]) => BASES.includes(b)));
    if (c.yes) {
      const a = c.f[0][0];
      assert.ok(c.op === "·" && c.f.every(([b]) => b === a), `${c.text}: a product with one base`);
      assert.equal(valueOfText(c), P(a, c.expSum), `${c.text} = ${a}^${c.expSum}`);
    } else {
      // adding the exponents is wrong whatever whole base one picks
      assert.equal(iroot(valueOfText(c), c.expSum), null, `${c.text} is a whole ${c.expSum}-th power`);
      if (fam === "OP") assert.ok(c.op === "+" && c.f[0][0] === c.f[1][0]);
      else assert.ok(c.f[0][0] !== c.f[1][0] && !related(c.f[0][0], c.f[1][0]), `${c.text} bases`);
      if (fam === "DE") assert.equal(c.f[0][1], c.f[1][1]);
      if (fam === "DB") assert.notEqual(c.f[0][1], c.f[1][1]);
    }
    assert.ok(!/\^1(?!\d)/.test(c.text), `an exponent 1 is not written: ${c.text}`);
  }
});

test("texts: every card's reason, aria lines, fixed lines", () => {
  for (const [fam, list] of Object.entries(FAM)) for (const c of list) {
    const t = WHY[fam](c);
    clean(t, fam);
    clean(ariaOf(c), "aria");
    for (const y of [true, false]) { clean(chipAria(c, y)); clean(chipSay(c, y)); clean(saidIn(c, y)); clean(saidMove(c, y)); }
    // an "אפשר" reason never stands on an "אי אפשר" card and back
    assert.equal(/לכן אפשר לחבר|גם כאן כפל עם אותו בסיס/.test(t), c.yes, `${fam} text direction`);
    if (fam === "OP") assert.notEqual(c.value, P(c.f[0][0], c.expSum), `"ולא" is true for ${c.text}`);
  }
  for (let k = 1; k <= 6; k++) { clean(leftNote(k)); clean(tail(k - 1) || "x"); clean(cardOf(k, 6)); clean(countLine(k)); }
  for (const t of Object.values(TEXT)) clean(t);
  for (const t of [...Object.values(BOX), ...Object.values(BOX_FULL)]) clean(t);
  // the exact texts of the brief / advisor
  assert.equal(TEXT.ask, "אפשר לחבר כאן את המעריכים? לחצו על הקופסה המתאימה.");
  assert.equal(`${TEXT.empty} ${TEXT.emptyMore}`, "כל הכרטיסים בקופסאות. לחצו על בדיקה. כרטיס שלא במקום? לחצו עליו והוא יעבור לקופסה השנייה.");
  assert.equal(TEXT.win, "כל הכרטיסים במקום. מחברים את המעריכים רק בכפל של חזקות עם אותו בסיס.");
  assert.equal(TEXT.end, "כך ממיינים: מחברים את המעריכים רק בכפל של חזקות עם אותו בסיס.");
  const [s2, b, db, op, de] = IDEA;
  assert.equal(WHY.S2(s2), "[[3^4 · 3^2]] הוא כפל, ושני הגורמים עם הבסיס [[3]]. לכן אפשר לחבר: [[3^4 · 3^2 = 3^{4+2} = 3^6]].");
  assert.equal(WHY.B(b), "[[5]] לבד הוא [[5^1]], ולכן גם כאן כפל עם אותו בסיס: [[5 · 5^6 = 5^{1+6} = 5^7]].");
  assert.equal(WHY.DB(db), "בסיסים שונים, [[3]] ו-[[4]]. מחברים את המעריכים רק כשהבסיסים זהים.");
  assert.equal(WHY.DE(de), "המעריכים שווים, אבל הבסיסים שונים, [[2]] ו-[[5]]. מחברים את המעריכים רק כשהבסיסים זהים.");
  assert.equal(WHY.OP(op), "זה חיבור, ולא כפל: [[2^3 + 2^4 = 8 + 16 = 24]], ולא [[2^{3+4} = 128]].");
  const s3 = FAM.S3.find((c) => c.id === "2 · 2^4 · 2^3");
  assert.equal(WHY.S3(s3), "כפל של שלושה גורמים, כולם עם הבסיס [[2]]. לכן אפשר לחבר: [[2 · 2^4 · 2^3 = 2^{1+4+3} = 2^8]].");
  assert.equal(ariaOf(s2), "3 בחזקת 4 כפול 3 בחזקת 2");
  assert.equal(ariaOf(b), "5 כפול 5 בחזקת 6");
  assert.equal(ariaOf(op), "2 בחזקת 3 ועוד 2 בחזקת 4");
  // big numbers with commas
  assert.ok(FAM.OP.some((c) => /\d,\d{3}/.test(WHY.OP(c))));
});

test("first round: the idea's six, in the advisor's (not alternating) order; every card in its family", () => {
  const next = makeDeck(seeded(7));
  const r = next();
  assert.deepEqual(r.map((c) => c.text), ["3^4 · 3^2", "5 · 5^6", "3^4 · 4^2", "2^3 + 2^4", "2^3 · 5^3", "7^2 · 7^2"]);
  assert.deepEqual(r.map((c) => c.yes), [true, true, false, false, false, true]);
  assert.ok(!alternates(r));
  for (const c of IDEA) assert.ok(FAM[c.fam].some((x) => x.id === c.id), `${c.text} in ${c.fam}`);
  const plain = makeDeck(seeded(7), { idea: false })();
  assert.notDeepEqual(plain.map((c) => c.id), r.map((c) => c.id));
});

test("deck: 20 seeds × 5,000 rounds: composition, no repeats, place and look rules tell nothing", () => {
  const T = { rounds: 0, cards: 0, yes: 0, y: {}, fam: {}, pos: [0, 0, 0, 0, 0, 0], rules: {}, whole: {} };
  const RULES = {
    "one written base → אפשר": (c) => basesOf(c).length === 1,
    "no + sign → אפשר": (c) => c.op === "·",
    "exponents differ → אפשר": (c) => new Set(c.f.map(([, e]) => e)).size > 1,
    "the full rule (· and one base)": (c) => c.op === "·" && basesOf(c).length === 1,
  };
  let alt = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const next = makeDeck(seeded(seed * 104729));
    const hist = [];
    for (let n = 0; n < 5000; n++) {
      const cards = next();
      T.rounds++;
      const ids = cards.map((c) => c.id);
      assert.equal(new Set(ids).size, 6, "six different cards");
      if (n > 0) assert.ok(!hist.some((h) => h.some((id) => ids.includes(id))), "a card from the last 3 rounds");
      hist.push(ids); if (hist.length > 3) hist.shift();
      const bu = {}; cards.forEach((c) => basesOf(c).forEach((b) => { bu[b] = (bu[b] || 0) + 1; }));
      assert.ok(Object.values(bu).every((v) => v <= 2), "a base on more than 2 cards");
      if (alternates(cards)) alt++;
      const y = cards.filter((c) => c.yes).length;
      T.y[y] = (T.y[y] || 0) + 1;
      if (n > 0) {
        assert.ok(y >= 2 && y <= 4);
        assert.ok(cards.some((c) => c.fam === "S2"));
        assert.ok(cards.some((c) => c.fam === "B" || c.fam === "S3"));
        assert.ok(cards.some((c) => c.fam === "OP"));
        assert.ok(cards.some((c) => c.fam === "DB" || c.fam === "DE"));
        assert.ok(cards.some((c) => !c.yes && new Set(c.f.map(([, e]) => e)).size > 1), "a no-card with two exponents");
      }
      cards.forEach((c, i) => { T.cards++; if (c.yes) { T.yes++; T.pos[i]++; } T.fam[c.fam] = (T.fam[c.fam] || 0) + 1; });
      for (const [name, r] of Object.entries(RULES)) {
        const hits = cards.filter((c) => r(c) === c.yes).length;
        T.rules[name] = (T.rules[name] || 0) + hits;
        if (hits === 6) T.whole[name] = (T.whole[name] || 0) + 1;
      }
      // rhythm: guess "alternating, starting with the first card's truth" (the best a rhythm can do)
      const rhythm = cards.every((c, i) => c.yes === (i % 2 === 0 ? cards[0].yes : !cards[0].yes));
      if (rhythm) T.whole.alternating = (T.whole.alternating || 0) + 1;
    }
  }
  assert.equal(alt, 0, "no round alternates strictly (the first included)");
  assert.equal(T.whole.alternating || 0, 0);
  for (const k of [2, 3, 4]) assert.ok(Math.abs(T.y[k] / T.rounds - 1 / 3) < 0.02, `y = ${k}: ${T.y[k] / T.rounds}`);
  const share = T.yes / T.cards;
  assert.ok(Math.abs(share - 0.5) < 0.02);
  for (const v of T.pos) assert.ok(Math.abs(v / T.rounds - share) < 0.02, "place tells nothing");
  for (const name of Object.keys(RULES)) {
    if (name.startsWith("the full")) assert.equal(T.whole[name], T.rounds);
    else assert.ok((T.whole[name] || 0) / T.rounds < 0.02, `${name} sorts ${(T.whole[name] || 0)} whole rounds`);
  }
  const pc = (x, n) => `${(100 * x / n).toFixed(1)}%`;
  console.log(`  y 2/3/4: ${[2, 3, 4].map((k) => pc(T.y[k], T.rounds)).join(" / ")}; "אפשר" ${pc(T.yes, T.cards)}; by place ${T.pos.map((v) => pc(v, T.rounds)).join(" ")}`);
  console.log(`  families: ${Object.entries(T.fam).map(([k, v]) => `${k} ${pc(v, T.cards)}`).join(", ")}`);
  console.log(`  look rules, cards / whole rounds: ${Object.keys(RULES).map((k) => `${k} ${pc(T.rules[k], T.cards)} / ${pc(T.whole[k] || 0, T.rounds)}`).join("; ")}; alternating ${pc(T.whole.alternating || 0, T.rounds)}`);
});

test("check: all 64 sorts of sampled rounds, and partial sorts", () => {
  const fz = seeded(4242);
  let n = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const next = makeDeck(seeded(seed * 7919));
    for (let r = 0; r < 150; r++) {
      const cards = next();
      for (let m = 0; m < 64; m++) {
        const placed = cards.map((_, i) => !!((m >> i) & 1));
        const res = check(cards, placed); n++;
        const truth = cards.every((c, i) => placed[i] === c.yes);
        assert.equal(res.kind === "right", truth, "verdict");
        if (res.kind === "bad") {
          const c = cards[res.ring];
          assert.notEqual(placed[res.ring], c.yes, "ringed card is wrong");
          assert.ok(cards.slice(0, res.ring).every((x, i) => placed[i] === x.yes), "ringed card is the first wrong one");
          const nWrong = cards.filter((x, i) => placed[i] !== x.yes).length;
          assert.equal(res.err, WHY[c.fam](c) + tail(nWrong - 1), "its own text + the tail");
          clean(res.err);
        }
      }
      for (let k = 0; k < 200; k++) {
        const placed = cards.map(() => { const x = fz(); return x < 0.2 ? null : x < 0.6; });
        const res = check(cards, placed); n++;
        const left = placed.filter((x) => x == null).length;
        if (left) assert.deepEqual(res, { kind: "left", warn: leftNote(left) });
      }
    }
  }
  assert.ok(n > 300000);
  // the idea's round with the brief's wrong sort: 3^4 · 3^2 in "אי אפשר", 2^3 + 2^4 and 2^3 · 5^3 in "אפשר"
  const idea = makeDeck(seeded(1))();
  const placed = idea.map((c) => c.yes);
  placed[0] = false; placed[3] = true; placed[4] = true;
  const r = check(idea, placed);
  assert.equal(r.ring, 0);
  assert.equal(r.err, "[[3^4 · 3^2]] הוא כפל, ושני הגורמים עם הבסיס [[3]]. לכן אפשר לחבר: [[3^4 · 3^2 = 3^{4+2} = 3^6]]. יש עוד 2 כרטיסים שלא במקום.");
  assert.equal(check(idea, [true, null, false, null, false, true]).warn, "נשארו עוד 2 כרטיסים בחוץ. הכניסו כל כרטיס לקופסה.");
  assert.equal(check(idea, [true, true, false, null, false, true]).warn, "נשאר עוד כרטיס אחד בחוץ. הכניסו אותו לקופסה.");
});

test("small helpers", () => {
  assert.equal(pw(5, 1), "5");
  assert.equal(pw(2, 10), "2^{10}");
  assert.equal(th(1000), "1,000");
  assert.ok(related(2, 8) && related(9, 3) && !related(2, 3));
});
