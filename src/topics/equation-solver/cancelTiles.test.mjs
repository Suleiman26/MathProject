/* node --test src/topics/equation-solver/cancelTiles.test.mjs
   "אריחים שמבטלים זה את זה" (qtypes es-2-2-e): every exercise keeps its family's rules, limits and the phone's
   two-row board; any order of legal pairs ends with the fewest tiles and the right value; "בדיקה" before any
   tap is right only when nothing cancels (E6); the tap texts; the typed answer is accepted in both orders,
   each usual slip gets its own text, and format problems are warnings (not tries). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { seeded, makeR } from "../new/core.js";
import {
  FAMS, LIM, PHONE_W, FIRST, makeTiles, tilesDeck, apart, rows, tilesOf, pairsLeft, pairsToCancel, tapPair, checkBoard,
  read, check, traps, steps, groupLabel, tileMath, tileSpeech, leftText, ASK, STEP2, WIN, SHOWN1, W, T,
} from "./cancelTiles.js";

const N = 5000;
const all = {};
for (const [i, f] of FAMS.entries()) {
  const R = makeR(seeded(2500 + i));
  all[f] = Array.from({ length: N }, () => makeTiles(f, R));
}
const every = () => FAMS.flatMap((f) => all[f]);
const val = (terms, v) => terms.reduce((s, [c, sym]) => s + c * (sym ? v : 1), 0);
const BADTEXT = /undefined|NaN|\{|\}|\+ -|(^|[^\d])1x/;

test("each family keeps its rules, the limits and two rows at 320px", () => {
  for (const f of FAMS) {
    for (const ex of all[f]) {
      const id = `${f} ${ex.question}`;
      assert.ok(["x", "a", "y"].includes(ex.L), id);
      for (const [c, v] of ex.terms) {
        assert.ok(Number.isInteger(c) && c !== 0, id);
        assert.ok(Math.abs(c) <= (v ? LIM.xTerm : LIM.uTerm), id);
        assert.ok(v === "" || v === ex.L, id);
      }
      assert.ok(ex.xT <= LIM.x && ex.uT <= LIM.u && ex.xT + ex.uT <= LIM.all, id);
      assert.equal(ex.tiles.length, ex.xT + ex.uT, id);
      assert.ok(apart(ex.terms), `never grouped: ${id}`);
      assert.ok(rows(ex.terms, PHONE_W) <= 2, `two rows at 256px: ${id}`);
      assert.equal(rows(ex.terms, 640, 52, 8), 1, `one row on a computer: ${id}`);
      assert.ok(ex.A !== 0 || ex.B !== 0, id);
      const P = pairsLeft(ex.tiles);
      if (f === "E1") { assert.equal(ex.terms.length, 4, id); assert.ok(ex.A && ex.B && Math.abs(ex.A) < ex.xT && Math.abs(ex.B) < ex.uT, id); }
      if (f === "E2") { assert.equal(ex.terms.length, 4, id); assert.ok((ex.A === 0) !== (ex.B === 0), id); }
      if (f === "E3") { assert.equal(ex.terms.length, 4, id); assert.ok(ex.A < 0 && ex.B !== 0, id); }
      if (f === "E4") { assert.equal(ex.terms.length, 4, id); assert.ok((P.x === 0) !== (P.u === 0), id); assert.ok(ex.A && ex.B, id); }
      if (f === "E5") { assert.equal(ex.terms.length, 5, id); assert.ok(ex.A && ex.B, id); }
      if (f === "E6") { assert.ok(ex.terms.length === 3 || ex.terms.length === 4, id); assert.equal(P.x + P.u, 0, id); }
      else assert.ok(P.x + P.u > 0, id);
    }
  }
});

test("the answer equals the expression", () => {
  for (const ex of every()) {
    const r = read(ex.answer, ex.L);
    assert.ok(r.terms, ex.answer);
    for (const v of [-4, -1, 0, 3, 7]) assert.equal(val(r.terms, v), val(ex.terms, v), ex.question);
  }
});

test("any order of legal pairs ends with the fewest tiles and the same value", () => {
  const R = makeR(seeded(77));
  for (const ex of every()) {
    for (let p = 0; p < 2; p++) {
      let b = ex.tiles.slice(), done = 0;
      for (;;) {
        const opts = [];
        for (let i = 0; i < b.length; i++) for (let j = 0; j < b.length; j++) if (i !== j && tapPair(b[i], b[j], ex.L).ok) opts.push([i, j]);
        if (!opts.length) break;
        const [i, j] = R.pick(opts);
        b = b.filter((_, k) => k !== i && k !== j); done++;
      }
      assert.equal(b.length, Math.abs(ex.A) + Math.abs(ex.B), ex.question);
      assert.equal(b.filter((t) => t.kind === "x").reduce((s, t) => s + t.s, 0), ex.A, ex.question);
      assert.equal(b.filter((t) => t.kind === "u").reduce((s, t) => s + t.s, 0), ex.B, ex.question);
      assert.equal(done, ex.P.x + ex.P.u, ex.question);
      const c = checkBoard(b, ex.L, done);
      assert.ok(c.ok, ex.question);
      assert.ok(!BADTEXT.test(c.msg), c.msg);
    }
    // "הצגת הפתרון": its pairs are legal and leave the same board
    const ps = pairsToCancel(ex.tiles);
    assert.equal(ps.length, ex.P.x + ex.P.u, ex.question);
    for (const [a, b] of ps) assert.ok(tapPair(ex.tiles[a], ex.tiles[b], ex.L).ok, ex.question);
    const gone = new Set(ps.flat());
    assert.equal(gone.size, 2 * ps.length);
    assert.ok(checkBoard(ex.tiles.filter((t) => !gone.has(t.id)), ex.L, ps.length).ok, ex.question);
  }
});

test("'בדיקה' before any tap is right only when nothing cancels (E6)", () => {
  for (const f of FAMS) {
    for (const ex of all[f]) {
      const c = checkBoard(ex.tiles, ex.L, 0);
      if (f === "E6") {
        assert.ok(c.ok, ex.question);
        assert.ok(c.msg.startsWith("נכון, אין כאן אף זוג לבטל: נשארו "), c.msg);
      } else {
        assert.ok(!c.ok, ex.question);
        assert.ok(c.msg.startsWith("עוד לא ביטלתם אף זוג. יש "), c.msg);
        assert.ok(!/\. יש עוד/.test(c.msg), c.msg);
      }
      assert.ok(!BADTEXT.test(c.msg), c.msg);
    }
  }
  const L = "x", t = (kind, s) => ({ kind, s });
  assert.equal(checkBoard([t("x", 1), t("x", -1), t("u", 1)], L, 1).msg, "יש עוד אריחי [[x]] שמבטלים זה את זה: [[x]] ו-[[-x]].");
  assert.equal(checkBoard([t("u", 1), t("u", -1), t("x", 1)], L, 2).msg, "יש עוד אריחי יחידה שמבטלים זה את זה: [[1]] ו-[[-1]].");
  assert.equal(checkBoard([t("u", 1), t("u", -1), t("x", 1), t("x", -1)], L, 0).msg, "עוד לא ביטלתם אף זוג. יש זוגות לבטל: גם באריחי [[x]] וגם באריחי היחידה.");
  assert.equal(checkBoard([t("x", 1)], L, 1).msg, "אין יותר זוגות נגדיים: נשאר אריח אחד.");
  assert.equal(checkBoard([t("x", 1), t("x", 1), t("u", -1)], L, 2).msg,
    "אין יותר זוגות נגדיים: נשארו 3 אריחים. [[x]] ו-[[-1]] אינם מאותו סוג, ולכן הם לא מבטלים זה את זה.");
  assert.equal(checkBoard([t("x", -1), t("u", -1)], L, 1).msg, "אין יותר זוגות נגדיים: נשארו 2 אריחים.");
});

test("the four kinds of tap pairs", () => {
  const L = "a", t = (kind, s) => ({ kind, s });
  assert.deepEqual(tapPair(t("x", 1), t("x", -1), L), { ok: true, say: "[[a]] ו-[[-a]] ביטלו זה את זה." });
  assert.deepEqual(tapPair(t("u", -1), t("u", 1), L), { ok: true, say: "[[-1]] ו-[[1]] ביטלו זה את זה." });
  assert.equal(tapPair(t("x", 1), t("x", 1), L).warn, "שני האריחים חיוביים: יחד הם [[2a]], לא 0. מבטלים רק אריח חיובי ואריח שלילי.");
  assert.equal(tapPair(t("u", -1), t("u", -1), L).warn, "שני האריחים שליליים: יחד הם [[-2]], לא 0. מבטלים רק אריח חיובי ואריח שלילי.");
  assert.equal(tapPair(t("x", 1), t("u", -1), L).warn, "[[a]] ו-[[-1]] אינם מאותו סוג, ולכן הם לא מבטלים זה את זה.");
  assert.equal(tapPair(t("x", 1), t("u", 1), L).warn, "[[a]] ו-[[1]] לא מבטלים זה את זה: מבטלים רק אריח חיובי ואריח שלילי מאותו סוג.");
  for (const ex of all.E5.slice(0, 300)) {
    for (const a of ex.tiles) for (const b of ex.tiles) if (a !== b) {
      const r = tapPair(a, b, ex.L);
      assert.ok(!BADTEXT.test(r.say || r.warn), r.say || r.warn);
    }
  }
});

test("the typed answer: right in both orders, the question warned, each trap its own reason", () => {
  for (const ex of every()) {
    assert.ok(check(ex.answer, ex).ok, ex.answer);
    const parts = ex.answer.replace(/ - /g, " + -").split(" + ");
    if (parts.length === 2) assert.ok(check(`${parts[1]}+${parts[0]}`.replace(/\+-/g, "-"), ex).ok, ex.answer);
    const q = check(ex.question, ex);
    assert.ok(q.format && q.why === "question", ex.question);
    for (const [why, s] of traps(ex)) {
      const r = check(s, ex);
      assert.ok(!r.ok && !r.format, `${ex.question}: ${s}`);
      assert.equal(r.why, why, `${ex.question}: ${s}`);
      assert.ok(!BADTEXT.test(r.msg), r.msg);
    }
    for (const s of steps(ex)) assert.ok(!BADTEXT.test(s), s);
  }
});

test("the reader table (answer 2x + 2, question 3x - 4 - x + 6)", () => {
  const ex = makeTiles("E1", makeR(seeded(1)), FIRST);
  const say = (s) => { const r = check(s, ex); return r.empty ? "empty" : r.ok ? "ok" : r.format ? "warn" : "bad"; };
  for (const s of ["2x+2", "2+2x", "2*x+2", "2x + 2", "2 x + 2", "+2x+2", "2x+2 "]) assert.equal(say(s), "ok", s);
  for (const s of ["2x + 2 =", "x2+2", "2x^2+2", "2x²+2", "2xx", "2y+2", "2x+0+2", "0x+2x+2", "x+x+2", "3x-4-x+6", "2x+-2", "2x 2", "2.5x", "2 2x", "(2x+2)"]) assert.equal(say(s), "warn", s);
  for (const s of ["4x", "4", "2x", "-2x+2", "0", "2x+2x"]) assert.equal(say(s), "bad", s);
  assert.equal(say(""), "empty");
  assert.equal(say("   "), "empty");
  assert.equal(check("2x 2", ex).msg, W.glued);
  assert.equal(check("x2+2", ex).msg, W.after("2", "x"));
  assert.equal(check("2x²+2", ex).msg, W.power("x"));
  assert.equal(check("2x+0+2", ex).msg, W.zeroN);
  assert.equal(check("0x+2x+2", ex).msg, W.zero("x"));
  assert.equal(check("3x-4-x+6", ex).msg, T.question);
  assert.equal(check("x+x+2", ex).msg, T.shorter);
  assert.equal(check("4x", ex).msg, "[[x]] ומספר חופשי אינם איברים דומים: על הלוח נשארו שני סוגים של אריחים, ולכן בביטוי יש שני איברים.");
  assert.equal(check("2x", ex).msg, "שכחתם לכתוב את אריחי היחידה שנשארו על הלוח.");
  assert.equal(check("-2x+2", ex).msg, "אריחי ה-[[x]] שנשארו חיוביים: כתבו את האיבר בלי מינוס.");
  assert.equal(check("2x+10", ex).msg, "ספרו שוב את אריחי היחידה שנשארו על הלוח.");
});

test("the first exercise, the deck, the texts", () => {
  const d = tilesDeck(seeded(3));
  const e0 = d();
  assert.equal(e0.question, "3x - 4 - x + 6");
  assert.equal(e0.answer, "2x + 2");
  assert.deepEqual(e0.P, { x: 1, u: 4 });
  assert.deepEqual(e0.steps, ["אריחי [[x]]: [[3x - x = 2x]]", "אריחי היחידה: [[-4 + 6 = 2]]", "התשובה: [[2x + 2]]"]);
  assert.deepEqual(e0.terms.map((_, g) => groupLabel(e0.terms, g)), ["3x", "-4", "-x", "+6"]);
  const dk = tilesDeck(seeded(11));
  let prev = null;
  const fams = {};
  for (let i = 0; i < 7001; i++) {
    const e = dk();
    if (i) assert.notEqual(e.fam, prev, `family twice in a row at ${i}`);
    prev = e.fam; fams[e.fam] = (fams[e.fam] || 0) + 1;
  }
  assert.equal(fams.E1, 2001);
  for (const f of ["E2", "E3", "E4", "E5", "E6"]) assert.equal(fams[f], 1000, f);
  // a kind that vanished, a kind with one term
  const vanish = all.E2.find((e) => e.A === 0 && e.terms.filter(([, v]) => v).length === 2);
  assert.match(vanish.steps[0], /= 0\]\], ולכן \[\[\w\]\] לא נשאר בביטוי\.$/);
  const nums = all.E2.find((e) => e.B === 0);
  assert.match(nums.steps[1], /= 0\]\], ולכן אין מספר חופשי בביטוי\.$/);
  const one = all.E6.find((e) => e.terms.filter(([, v]) => !v).length === 1);
  assert.ok(!one.steps[1].includes("="), one.steps[1]);
  assert.equal(leftText(1), "על הלוח: אריח אחד");
  assert.equal(leftText(14), "על הלוח: 14 אריחים");
  assert.equal(tileSpeech({ kind: "x", s: -1 }, "y"), "אריח y שלילי");
  assert.equal(tileSpeech({ kind: "u", s: 1 }, "x"), "אריח יחידה חיובי");
  assert.equal(tileMath({ kind: "u", s: -1 }, "x"), "-1");
  for (const s of [ASK, STEP2, WIN, SHOWN1]) assert.ok(!BADTEXT.test(s));
  assert.ok(ASK.includes("לחצו") && !ASK.includes("הקישו"));
  assert.deepEqual(tilesOf([[2, "x"], [-1, ""]]).map((t) => [t.g, t.i, t.kind, t.s]), [[0, 0, "x", 1], [0, 1, "x", 1], [1, 0, "u", -1]]);
});
