/* node --test src/topics/equation-solver/sortCollect.test.mjs
   "ממיינים ומכנסים" (qtypes es-2-2-d): every exercise keeps its family's rules and its answer equals the
   cards; the tray is never already grouped and gives no look cue; the boxes show the honest sum; the sort
   check explains the first wrong card and counts the rest; the typed answer is accepted in every order,
   each usual slip gets its own text, and format problems are warnings (not tries). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { seeded, makeR, sum, term } from "../new/core.js";
import {
  KINDS, FAMS, makeSort, sortDeck, apart, cardText, boxResult, boxLine, checkSort, read, check, traps, steps,
  symOf, cardSpeech, saidIn, saidBack, boxTitle, ASK, STEP2, W, T, recapOf, recapSpeech,
} from "./sortCollect.js";

const N = 5000;
const all = {};
for (const [i, f] of FAMS.entries()) {
  const R = makeR(seeded(2400 + i));
  all[f] = Array.from({ length: N }, () => makeSort(f, R));
}
const every = () => FAMS.flatMap((f) => all[f]);
const val = (terms, L, v) => terms.reduce((s, [c, sym]) => s + c * (sym === `${L}^2` ? v * v : sym === L ? v : 1), 0);
const BADTEXT = /undefined|NaN|\{|\}|להאיברים|להמספרים|\+ -/;

test("each family keeps its rules", () => {
  const COUNT = { D1: 6, D2: 7, D3: 7, D4: 6, D5: 8 };
  for (const f of FAMS) {
    for (const ex of all[f]) {
      const id = `${f} ${ex.cards.map(cardText).join(", ")}`;
      assert.equal(ex.cards.length, COUNT[f], id);
      for (const c of ex.cards) {
        assert.ok(Number.isInteger(c.c) && c.c !== 0, id);
        if (c.k === "N") assert.ok(Math.abs(c.c) >= 2 && Math.abs(c.c) <= 12, id);
        else assert.ok(Math.abs(c.c) <= 9, id);
        assert.equal(c.sym, symOf(c.k, ex.L), id);
      }
      assert.ok(["x", "a", "y"].includes(ex.L), id);
      assert.equal(new Set(ex.cards.map(cardText)).size, ex.cards.length, `no two identical cards: ${id}`);
      assert.ok(ex.cards.some((c) => c.c < 0), `a minus card: ${id}`);
      for (const k of KINDS) assert.ok(Math.abs(ex.S[k]) <= 15, id);
      for (const k of ex.present) {
        const m = ex.cards.filter((c) => c.k === k).length;
        assert.ok(m >= 2 && m <= 3, `2-3 cards per kind: ${id}`);
      }
      const zeros = ex.present.filter((k) => ex.S[k] === 0);
      if (f === "D3") { assert.equal(zeros.length, 1, id); assert.equal(ex.zeroKind, zeros[0], id); }
      else assert.equal(zeros.length, 0, id);
      if (f === "D4") { assert.equal(ex.present.length, 2, id); assert.ok(ex.gone, id); }
      else { assert.equal(ex.present.length, 3, id); assert.equal(ex.gone, null, id); }
      if (f === "D2") {
        assert.ok(ex.cards.some((c) => c.k !== "N" && Math.abs(c.c) === 1), `a bare card: ${id}`);
        const by = {};
        ex.cards.forEach((c) => { (by[Math.abs(c.c)] = by[Math.abs(c.c)] || new Set()).add(c.k); });
        assert.ok(Object.values(by).some((s) => s.size >= 2), `look-alike: ${id}`);
      }
      if (f === "D5") {
        assert.ok(ex.cards.filter((c) => c.c < 0).length >= 2, id);
        assert.ok(ex.present.some((k) => ex.S[k] < 0), `a negative box sum: ${id}`);
      }
    }
  }
});

test("the answer equals the cards at 5 points", () => {
  for (const ex of every()) {
    const r = read(ex.answer, ex.L);
    assert.ok(r.terms, ex.answer);
    const cs = ex.cards.map((c) => [c.c, c.sym]);
    for (const v of [-3, -1, 0, 2, 5]) assert.equal(val(r.terms, ex.L, v), val(cs, ex.L, v), ex.answer);
    assert.equal(ex.answer, sum([[ex.S.Q, `${ex.L}^2`], [ex.S.X, ex.L], [ex.S.N, ""]]));
  }
});

test("the tray is never already grouped and gives no look cue", () => {
  const pos = {};
  let n = 0;
  for (const ex of every()) {
    assert.ok(apart(ex.cards), ex.cards.map(cardText).join(","));
    ex.cards.forEach((c, i) => { const p = (pos[i] = pos[i] || { Q: 0, X: 0, N: 0, n: 0 }); p[c.k]++; p.n++; });
    n++;
  }
  for (const p of Object.values(pos)) for (const k of KINDS) {
    const share = p[k] / p.n;
    assert.ok(share >= 0.28 && share <= 0.39, `kind ${k} at a place: ${(100 * share).toFixed(1)}%`);
  }
});

test("each sorted box shows the term of its sum; a mixed box shows ?; one card or none shows nothing", () => {
  for (const ex of every()) {
    for (const k of ex.present) {
      const cs = ex.cards.filter((c) => c.k === k);
      const want = ex.S[k] === 0 ? "0" : term(ex.S[k], symOf(k, ex.L));
      assert.equal(boxResult(cs), want);
      const line = boxLine(cs);
      assert.equal(line.res, want);
      assert.equal(line.text.split(/ [+-] /).length, cs.length, `every card on the line: ${line.text}`);
    }
    assert.equal(boxResult([]), null);
    assert.equal(boxResult([ex.cards[0]]), null);
    const mixed = [ex.cards.find((c) => c.k === ex.present[0]), ex.cards.find((c) => c.k === ex.present[1])];
    assert.equal(boxResult(mixed), "?");
  }
});

test("the sort check: right → ok, cards out → a warning with the count, wrong → the first wrong card + the count", () => {
  const R = makeR(seeded(77));
  for (const ex of every()) {
    const right = ex.cards.map((c) => c.k);
    assert.ok(checkSort(ex, right).ok);
    const half = right.map((k, i) => (i % 2 ? null : k));
    const out = half.filter((p) => p == null).length;
    const w = checkSort(ex, half);
    assert.ok(w.warn);
    assert.equal(w.msg, out === 1 ? "נשאר כרטיס אחד בחוץ: שימו אותו בקופסה שלו." : `נשארו ${out} כרטיסים בחוץ: שימו כל כרטיס בקופסה שלו.`);
    const place = right.map((k) => (R.bool(0.3) ? R.pick(KINDS) : k));
    const nWrong = place.filter((p, i) => p !== ex.cards[i].k).length;
    const rs = checkSort(ex, place);
    if (!nWrong) { assert.ok(rs.ok); continue; }
    assert.equal(rs.ok, false);
    assert.notEqual(ex.cards[rs.mark].k, place[rs.mark], "the marked card is wrong");
    // the first wrong card in box order (x², x, numbers)
    const firstBox = KINDS.find((b) => place.some((p, i) => p === b && ex.cards[i].k !== b));
    assert.equal(place[rs.mark], firstBox);
    if (nWrong === 2) assert.ok(rs.msg.endsWith(" יש עוד כרטיס אחד שלא במקומו."), rs.msg);
    if (nWrong > 2) assert.ok(rs.msg.endsWith(` יש עוד ${nWrong - 1} כרטיסים שלא במקומם.`), rs.msg);
    if (nWrong === 1) assert.ok(!rs.msg.includes("יש עוד"), rs.msg);
    assert.doesNotMatch(rs.msg, BADTEXT);
  }
});

test("the sort check follows the placed order inside a box", () => {
  const ex = sortDeck(seeded(5))();       // 3x, -2, 5x^2, x, 7, -x^2
  const place = ["Q", "N", "Q", "X", "X", "Q"]; // 3x in x², 7 in x
  const order = { Q: [5, 2, 0], X: [3, 4], N: [1] };
  const r = checkSort(ex, place, order);
  assert.equal(r.mark, 0);
  assert.equal(r.msg, "[[3x]] הוא איבר עם [[x]], בלי חזקה, ולכן הוא לא שייך לאיברים עם [[x^2]]: [[x^2]] ו-[[x]] אינם איברים דומים. יש עוד כרטיס אחד שלא במקומו.");
  const place2 = ["X", "N", "X", "X", "N", "Q"]; // 5x^2 in the x box
  assert.equal(checkSort(ex, place2).msg, "[[5x^2]] הוא איבר עם [[x^2]], ולכן הוא לא שייך לאיברים עם [[x]]: [[x^2]] ו-[[x]] אינם איברים דומים.");
  const place3 = ["X", "Q", "Q", "X", "N", "Q"]; // -2 in the x² box
  assert.equal(checkSort(ex, place3).msg, "[[-2]] הוא מספר חופשי, בלי [[x^2]], ולכן הוא לא שייך לאיברים עם [[x^2]].");
  const place4 = ["N", "N", "Q", "X", "N", "Q"]; // 3x in the numbers box
  assert.equal(checkSort(ex, place4).msg, "ב-[[3x]] יש [[x]], ולכן הוא לא מספר חופשי.");
});

test("the typed answer: every term order is right, 1x is right", () => {
  for (const ex of every()) {
    const parts = ex.answer.replace(/ - /g, " + -").split(" + ");
    const perms = parts.length === 3 ? [[0, 1, 2], [2, 1, 0], [1, 0, 2], [2, 0, 1], [0, 2, 1], [1, 2, 0]] : parts.length === 2 ? [[0, 1], [1, 0]] : [[0]];
    for (const p of perms) {
      const s = p.map((i) => parts[i]).join("+").replace(/\+-/g, "-");
      assert.ok(check(s, ex).ok, `${ex.answer} as ${s}`);
      assert.ok(check(s.replace(/\^2/g, "²"), ex).ok, `${ex.answer} with ²`);
    }
    const one = ex.answer.replace(new RegExp(`(^|[ -])${ex.L}`, "g"), `$11${ex.L}`);
    assert.ok(check(one, ex).ok, `1x: ${one}`);
  }
});

test("each trap gets its own reason (and is never the right answer); the cards typed → the cards warning", () => {
  let n = 0;
  for (const ex of every()) {
    for (const [why, s] of traps(ex)) {
      const r = check(s, ex);
      assert.equal(r.ok, false, `${ex.answer}: ${s}`);
      assert.equal(r.why, why, `${ex.answer}: ${s} → ${r.why}`);
      assert.doesNotMatch(r.msg, BADTEXT);
      n++;
    }
    const asCards = sum(ex.cards.map((c) => [c.c, c.sym]));
    const rc = check(asCards, ex);
    assert.ok(rc.format && rc.why === "cards", `${asCards}`);
  }
  assert.ok(n > 100000, `traps tried: ${n}`);
});

test("the reader table (answer 4x^2 + 4x + 5)", () => {
  const ex = sortDeck(seeded(5))();
  assert.equal(ex.answer, "4x^2 + 4x + 5");
  const cases = [
    ["4x²+4x+5", "ok"], ["4x^2 + 4x + 5", "ok"], ["5+4x+4x^2", "ok"], ["4x^2+4*x+5", "ok"], ["4x+4x^2+5", "ok"],
    ["−4x²−4x−5", "bad"], ["4x²+4x+5=", "fmt"], ["4x2+4x+5", "fmt"], ["4x^3+4x+5", "fmt"], ["4y^2+4x+5", "fmt"],
    ["4xx+4x+5", "fmt"], ["(4x^2)+4x+5", "fmt"], ["4x^2 4x+5", "fmt"], ["4x^2+-4x+5", "fmt"], ["4x^2+0x+4x+5", "fmt"],
    ["4x^2+x+3x+5", "fmt"], ["4,5x", "fmt"], ["8x+5", "bad"], ["", "empty"], ["   ", "empty"],
    // missing signs (advisor): a space or the square right before the next term
    ["4x²4x+5", "fmt"], ["4x² 4x+5", "fmt"], ["4x^2 4x + 5", "fmt"], ["4x²+4x 5", "fmt"],
    ["0", "bad"], ["5^2", "fmt"], ["4x²²+4x+5", "fmt"],
  ];
  for (const [s, want] of cases) {
    const r = check(s, ex);
    const got = r.empty ? "empty" : r.ok ? "ok" : r.format ? "fmt" : "bad";
    assert.equal(got, want, `${JSON.stringify(s)} → ${got} (${r.msg || ""})`);
  }
  for (const s of ["4x²4x+5", "4x² 4x+5", "4x^2 4x + 5", "4x²+4x 5"]) assert.equal(check(s, ex).msg, W.glued, s);
  assert.equal(check("0", ex).msg, T.many);
  assert.equal(check("5^2", ex).msg, W.power("x"));
  assert.equal(check("4x²²+4x+5", ex).msg, W.power("x"));
  assert.equal(check("4x^2+0x+4x+5", ex).msg, "את [[0x]] לא כותבים: זה אפס.");
  assert.equal(check("4x^2+4x+5=", ex).msg, W.equals);
  assert.equal(check("4x2+4x+5", ex).msg, W.after("2", "x"));
  assert.equal(check("4xx+4x+5", ex).msg, W.product("x"));
  assert.equal(check("4x^2+-4x+5", ex).msg, W.double("x"));
  assert.equal(check("4x^2+x+3x+5", ex).msg, T.shorter);
  assert.equal(check("3x-2+5x^2+x+7-x^2", ex).msg, T.cards);
});

test("the first exercise is the idea's own, then no family twice in a row", () => {
  const d = sortDeck(seeded(5));
  const ex0 = d();
  assert.equal(ex0.fam, "D1");
  assert.equal(ex0.cards.map(cardText).join(","), "3x,-2,5x^2,x,7,-x^2");
  assert.equal(ex0.answer, "4x^2 + 4x + 5");
  const dk = sortDeck(seeded(9));
  let prev = null;
  const seen = {};
  for (let i = 0; i < 3000; i++) {
    const e = dk();
    if (i === 0) assert.equal(e.fam, "D1");
    else assert.notEqual(e.fam, "D1");
    assert.notEqual(e.fam, prev, `family twice in a row at ${i}`);
    prev = e.fam;
    seen[e.fam] = (seen[e.fam] || 0) + 1;
  }
  for (const f of ["D2", "D3", "D4", "D5"]) assert.ok(seen[f] > 300, f);
});

test("the solution lines (one per present kind, zero kinds say so, then the answer)", () => {
  const ex0 = sortDeck(seeded(5))();
  assert.deepEqual(ex0.steps, [
    "האיברים עם [[x^2]]: [[5x^2 - x^2 = 4x^2]]",
    "האיברים עם [[x]]: [[3x + x = 4x]]",
    "המספרים החופשיים: [[-2 + 7 = 5]]",
    "התשובה: [[4x^2 + 4x + 5]]",
  ]);
  for (const ex of every()) {
    assert.equal(ex.steps.length, ex.present.length + 1);
    assert.equal(ex.steps[ex.steps.length - 1], `התשובה: [[${ex.answer}]]`);
    for (const s of ex.steps) assert.doesNotMatch(s, BADTEXT);
    if (ex.zeroKind === "N") assert.ok(ex.steps.some((s) => /^המספרים החופשיים: \[\[.* = 0\]\], ולכן אין מספר חופשי בביטוי\.$/.test(s)));
    if (ex.zeroKind === "X") assert.ok(ex.steps.some((s) => s.endsWith(`= 0]], ולכן [[${ex.L}]] לא נשאר בביטוי.`)));
    if (ex.zeroKind === "Q") assert.ok(ex.steps.some((s) => s.endsWith(`= 0]], ולכן [[${ex.L}^2]] לא נשאר בביטוי.`)));
  }
});

test("texts: no holes, the chapter's words, speech for cards", () => {
  for (const s of [ASK, STEP2]) assert.doesNotMatch(s, BADTEXT);
  assert.equal(ASK, "מיינו את הכרטיסים: לחצו על כרטיס, ואחר כך על הקופסה שלו.");
  assert.equal(STEP2, "עכשיו כתבו את הביטוי המכונס: מה שיצא בכל קופסה הוא איבר אחד בביטוי.");
  assert.equal(boxTitle("Q", "x"), "איברים עם [[x^2]]");
  assert.equal(boxTitle("N", "a"), "מספרים חופשיים");
  assert.equal(saidIn({ c: 3, sym: "x" }, "X", "x"), "[[3x]] בקופסה של האיברים עם [[x]].");
  assert.equal(saidIn({ c: 7, sym: "" }, "N", "x"), "[[7]] בקופסה של המספרים החופשיים.");
  assert.equal(saidBack({ c: -1, sym: "x^2" }), "[[-x^2]] חזר לכרטיסים.");
  assert.equal(cardSpeech({ c: -1, sym: "x^2" }), "מינוס x בריבוע");
  assert.equal(cardSpeech({ c: 5, sym: "y^2" }), "5 y בריבוע");
  assert.equal(cardSpeech({ c: -3, sym: "a" }), "מינוס 3 a");
  assert.equal(cardSpeech({ c: 7, sym: "" }), "7");
  for (const ex of every().slice(0, 3000)) {
    for (const c of ex.cards) for (const k of KINDS) {
      if (c.k !== k) assert.doesNotMatch(checkSort(ex, ex.cards.map((d) => (d === c ? k : d.k))).msg, BADTEXT);
    }
  }
});

test("step 2's recap: the result of each box, 0 for a zero box, nothing for an empty box", () => {
  const ex0 = sortDeck(seeded(5))();
  assert.deepEqual(KINDS.map((k) => recapOf(ex0, k)), ["4x^2", "4x", "5"]);
  assert.equal(recapSpeech(ex0), "התוצאות מהקופסאות: איברים עם x בריבוע: 4 x בריבוע; איברים עם x: 4 x; מספרים חופשיים: 5");
  for (const ex of every()) {
    for (const k of KINDS) {
      const r = recapOf(ex, k);
      if (!ex.present.includes(k)) assert.equal(r, null);
      else if (ex.S[k] === 0) assert.equal(r, "0");
      else assert.equal(r, boxResult(ex.cards.filter((c) => c.k === k)));
    }
    assert.doesNotMatch(recapSpeech(ex), /undefined|NaN|\[\[/);
    if (ex.gone) assert.ok(recapSpeech(ex).includes("ריקה"));
  }
});
