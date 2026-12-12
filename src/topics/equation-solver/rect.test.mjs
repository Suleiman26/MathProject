/* node --test src/topics/equation-solver/rect.test.mjs
   "מלבן מחולק" (qtypes es-3-1-a): every rectangle is true (k(bx + a) = kb·x + ka) and keeps its family's rules;
   trap values never collide with the answer; only the right answer is right (checked before any trap); every
   message speaks about a box that is not green; notes are never tries; every text is true for its item; the deck
   starts with width 3, x + 4 and keeps its shares. The repo's own parser (words.js) is the independent judge. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { seeded, makeR } from "../new/core.js";
import { parse, evalAst } from "./words.js";
import { FAMS, make, build, rectDeck, check1, check2, readTerms, readNum, numShare, NOTE1, NOTE2, ERR1, ERR2, LABELS } from "./rect.js";

const N = 5000;
const all = {};
for (const [i, f] of FAMS.entries()) {
  const R = makeR(seeded(41100 + i));
  all[f] = Array.from({ length: N }, () => make(f, R));
}
const XS = [-4, -1, 0, 2, 5, 9];
const plain = (t) => String(t).replace(/\[\[|\]\]/g, "");
const near = (a, b) => Math.abs(a - b) < 1e-9;
const same = (p, q) => [0, 1, 2, 5, -3, 7.5].every((x) => near(evalAst(p, x), evalAst(q, x)));
// every [[a = b]] chunk in a text is true; no undefined / NaN / braces / double spaces / "+ -"
function textOk(t) {
  if (/undefined|NaN|\{|\}|  |\+ -|- -/.test(t)) return false;
  if ((t.match(/\[\[/g) || []).length !== (t.match(/\]\]/g) || []).length) return false;
  for (const m of t.matchAll(/\[\[(.*?)\]\]/g)) {
    const sides = m[1].split("=").map((p) => p.trim()).filter(Boolean);
    if (sides.length < 2) continue;
    const asts = sides.map((p) => parse(p));
    if (asts.some((p) => !p.ok)) return false;
    for (let i = 1; i < asts.length; i++) if (!same(asts[0].ast, asts[i].ast)) return false;
  }
  return true;
}
// "[[a]] הוא [[b]]" claims are true (value at x = 2)
function isClaimsOk(t) {
  for (const m of String(t).matchAll(/(?<!שאורכו )\[\[([^\]]*)\]\] הוא \[\[([^\]]*)\]\](?! כפול)/g)) {
    const p = parse(m[1]), q = parse(m[2]);
    if (!p.ok || !q.ok || !near(evalAst(p.ast, 2), evalAst(q.ast, 2))) return false;
  }
  return true;
}
const S1 = build("R1", { k: 3, b: 1, a: 4 });
const S2 = build("R2", { k: 3, b: 2, a: 4 });
const S3 = build("R3", { k: 5, b: 1, a: 3 });

test("every rectangle is true and keeps its family's rules", () => {
  for (const f of FAMS) for (const it of all[f]) {
    for (const x of XS) assert.equal(it.k * (it.b * x + it.a), it.AX * x + it.AN, `${f} ${it.k}(${it.len})`);
    assert.ok(it.a >= 2 && it.a <= 9 && it.a !== it.k && it.k >= 2);
    if (f === "R1") assert.ok(it.b === 1 && it.first === "X" && it.k <= 9);
    if (f === "R2") assert.ok(it.b >= 2 && it.b <= 4 && it.k <= 5 && it.b !== it.k && it.first === "X");
    if (f === "R3") assert.ok(it.b === 1 && it.first === "N" && it.k <= 9);
    // trap values differ from the answer and from the box's other traps
    const tX = [it.b, ...(it.b >= 2 ? [it.k, it.k + it.b] : [])];
    assert.ok(!tX.includes(it.AX) && new Set(tX).size === tX.length);
    const tN = [it.a, it.k, it.k + it.a];
    assert.ok(!tN.includes(it.AN) && new Set(tN).size === tN.length);
    assert.ok(it.whole.length <= 8);
    // the printed line and the whole are the same expression
    assert.ok(same(parse(it.line2.replace("=", "")).ast, parse(it.whole).ast));
    for (const s of [it.ask, it.recap, ...it.steps]) assert.ok(textOk(s), s);
    // drawing: both parts hold their box (x box 76 + 16, number box 60 + 16) at W 214 and 300; x part wider
    for (const W of [214, 300]) {
      const wn = Math.max(76, W * numShare(it.a)), wx = W - wn;
      assert.ok(wn >= 76 && wx >= 92 && wx > wn, `${W} ${it.a}`);
    }
  }
});

test("the samples of the brief", () => {
  assert.equal(S1.whole, "3x + 12"); assert.equal(S1.line2, "3(x + 4) =");
  assert.equal(S2.whole, "6x + 12"); assert.equal(S3.whole, "15 + 5x"); assert.deepEqual(S3.order, ["N", "X"]);
  assert.equal(S1.recap, "השטחים של החלקים: [[3x]] וגם [[12]]");
  assert.equal(S3.recap, "השטחים של החלקים: [[15]] וגם [[5x]]");
  assert.deepEqual(S1.steps, [
    "החלק שאורכו [[x]]: הרוחב [[3]], והשטח [[3 * x = 3x]]",
    "החלק שאורכו [[4]]: הרוחב [[3]], והשטח [[3 * 4 = 12]]",
    "המלבן כולו: [[3(x + 4) = 3x + 12]]",
    "כך רואים את חוק הפילוג: [[3]] כופל כל אחד מהאיברים שבתוך הסוגריים.",
  ]);
  assert.equal(S3.steps[0], "החלק שאורכו [[3]]: הרוחב [[5]], והשטח [[5 * 3 = 15]]");
  assert.equal(LABELS[1], "שלב 1: השטח של כל חלק");
});

test("step 1: right first, every trap with its text and box", () => {
  const c = (it, X, Nn) => check1({ X, N: Nn }, it);
  for (const X of ["3x", "3 x", "3*x", "3·x", "3×x", "x*3", "03x", "+3x", " ‎3x ", "3X"]) assert.equal(c(S1, X, "12").kind, "ok", X);
  for (const Nn of ["12", "+12", "012", " 12 ", "‎12"]) assert.equal(c(S1, "3x", Nn).kind, "ok", Nn);
  const E = (it, X, Nn, why, at, msg) => { const r = c(it, X, Nn); assert.equal(r.kind, "err", `${X} ${Nn}`); assert.equal(r.why, why); assert.equal(r.at, at); assert.equal(r.msg, msg); assert.ok(!r.lock[r.at]); };
  E(S1, "4x", "12", "genX", "X", "בחלק שאורכו [[x]] הרוחב הוא [[3]]. כמה השטח שלו?");
  E(S1, "x", "12", "lenX", "X", "[[x]] הוא רק האורך של החלק. שטח מלבן הוא אורך כפול רוחב.");
  E(S1, "3 + x", "12", "sumX", "X", "שטח מלבן הוא אורך כפול רוחב, לא אורך ועוד רוחב.");
  E(S1, "3", "12", "noX", "X", "האורך של החלק הזה הוא [[x]], ולכן גם בשטח שלו יש [[x]].");
  E(S1, "3x", "4", "lenN", "N", "[[4]] הוא רק האורך של החלק. שטח מלבן הוא אורך כפול רוחב.");
  E(S1, "3x", "3", "widN", "N", "[[3]] הוא רק הרוחב של החלק. שטח מלבן הוא אורך כפול רוחב.");
  E(S1, "3x", "7", "sumN", "N", "[[7]] הוא [[3 + 4]], אבל שטח מלבן הוא אורך כפול רוחב.");
  E(S1, "3x", "50", "genN", "N", "בחלק שאורכו [[4]] הרוחב הוא [[3]]. כמה השטח שלו?");
  E(S2, "2x", "12", "lenX", "X", "[[2x]] הוא רק האורך של החלק. שטח מלבן הוא אורך כפול רוחב.");
  E(S2, "3x", "12", "widX", "X", "[[3x]] הוא [[3]] כפול [[x]], אבל האורך של החלק הוא [[2x]].");
  E(S2, "5x", "12", "addX", "X", "את [[3]] ואת [[2x]] כופלים, לא מחברים.");
  E(S2, "6", "12", "noX", "X", "האורך של החלק הזה הוא [[2x]], ולכן גם בשטח שלו יש [[x]].");
  // R3: the number part is first on screen, so a wrong pair speaks about it first
  E(S3, "6x", "8", "sumN", "N", "[[8]] הוא [[5 + 3]], אבל שטח מלבן הוא אורך כפול רוחב.");
  E(S3, "6x", "15", "genX", "X", "בחלק שאורכו [[x]] הרוחב הוא [[5]]. כמה השטח שלו?");
  const W = (it, X, Nn, why, at) => { const r = c(it, X, Nn); assert.equal(r.kind, "warn", `${X} ${Nn}`); assert.equal(r.why, why); assert.equal(r.at, at); };
  W(S1, "x3", "12", "xnum", "X"); assert.equal(c(S1, "x3", "12").msg, "את המספר כותבים לפני ה-[[x]]: [[3x]] ולא [[x3]].");
  W(S1, "x+x+x", "12", "long", "X"); W(S1, "3x", "-12", "minus", "N"); W(S1, "=3x", "12", "equals", "X");
  W(S1, "3(x)", "12", "brackets", "X"); W(S1, "3y", "12", "letter", "X"); W(S1, "3x+0", "12", "mix", "X");
  W(S1, "-3x", "12", "minus", "X"); W(S1, "3 4x", "12", "glued", "X"); W(S1, "3x", "12x", "letterN", "N"); W(S1, "3x", "2.5", "formatN", "N");
  W(S2, "3 + x", "12", "mix", "X");
  assert.equal(c(S1, "", "12").kind, "partial"); assert.equal(c(S1, "3x", "").kind, "partial"); assert.equal(c(S1, " ", " ").kind, "partial");
});

test("step 1 against the judge: ok ⇔ one term AX·x and the number AN; a message never about a green box", () => {
  const R = makeR(seeded(5150));
  const items = [S1, S2, S3, ...Array.from({ length: 24 }, (_, i) => make(FAMS[i % 3], R))];
  for (const it of items) {
    const xs = ["x", "x + x", "xx", "3x²", "3.5x", "+", "-", "*x", "x*", "3*", "3x+0"];
    for (let v = 0; v <= 45; v++) xs.push(`${v}x`, `${v}`, `x${v}`, `${v} + x`, `x + ${v}`, `-${v}x`, `x*${v}`, `${v}*x`);
    for (const sx of xs) {
      const r = check1({ X: sx, N: String(it.AN) }, it);
      const p = parse(sx.replace(/²/g, "^2"));
      const single = /^\s*\+?\d*\s*\*?\s*x\s*$/.test(sx) || /^\s*x\s*\*\s*\d+\s*$/.test(sx);
      const truth = single && p.ok && near(evalAst(p.ast, 1) - evalAst(p.ast, 0), it.AX) && near(evalAst(p.ast, 0), 0);
      assert.equal(r.kind === "ok", truth, `${it.k}(${it.len}) [${sx}] ${r.kind}`);
      if (r.kind === "err") { assert.equal(r.at, "X"); assert.ok(r.lock.N && !r.lock.X); assert.ok(isClaimsOk(r.msg) && textOk(r.msg), r.msg); }
      if (r.msg) assert.ok(plain(r.msg).length <= 68, r.msg);
    }
    for (let v = 0; v <= 120; v++) {
      const r = check1({ X: it.ax, N: String(v) }, it);
      assert.equal(r.kind === "ok", v === it.AN);
      if (r.kind === "err") { assert.equal(r.at, "N"); assert.ok(r.lock.X && !r.lock.N); assert.ok(isClaimsOk(r.msg) && textOk(r.msg), r.msg); assert.ok(plain(r.msg).length <= 68); }
    }
    // pairs: the message speaks about the first not-green box in screen order
    for (const sx of ["x", "3", "4x", it.ax, `${it.k} + x`]) for (const sn of [String(it.a), String(it.k), "50", String(it.AN)]) {
      const r = check1({ X: sx, N: sn }, it);
      if (r.kind === "err") { assert.equal(r.at, it.order.find((b) => !r.lock[b])); assert.ok(!r.lock[r.at]); }
    }
  }
});

test("step 2: right first, traps, notes (advisor: brackets read again, merge only for one term, no minus offered)", () => {
  const c = (it, s) => check2(s, it);
  for (const s of ["3x + 12", "12 + 3x", "3*x + 12", "x*3+12", " 3x+12 ", "‎3x + 12", "+3x+12"]) assert.equal(c(S1, s).kind, "ok", s);
  assert.equal(c(S3, "15 + 5x").kind, "ok"); assert.equal(c(S3, "5x + 15").kind, "ok");
  const E = (it, s, why, msg) => { const r = c(it, s); assert.equal(r.kind, "err", s); assert.equal(r.why, why, s); if (msg) assert.equal(r.msg, msg); };
  E(S1, "15x", "merge", "[[3x]] ו-[[12]] אינם איברים דומים, ולכן לא מחברים אותם לאיבר אחד.");
  E(S1, "15", "merge");
  E(S1, "3x + 12x", "gen"); E(S2, "6x + 12x", "gen");     // nothing was joined: not "merge"
  E(S1, "3x + 4", "onlyFirst", "[[3]] כופל גם את [[4]]: השטח של החלק שאורכו [[4]] הוא [[12]].");
  E(S1, "x + 4", "length", "[[x + 4]] הוא האורך של המלבן, לא השטח שלו.");
  E(S1, "x + 7", "sides", "שטח מלבן הוא אורך כפול רוחב, לא אורך ועוד רוחב.");
  E(S1, "3x", "missN", "חסר השטח של החלק שאורכו [[4]]: השטח כולו הוא סכום השטחים של שני החלקים.");
  E(S1, "12", "missX", "חסר השטח של החלק שאורכו [[x]]: השטח כולו הוא סכום השטחים של שני החלקים.");
  E(S2, "12", "missX", "חסר השטח של החלק שאורכו [[2x]]: השטח כולו הוא סכום השטחים של שני החלקים.");
  E(S1, "3x - 12", "sign", "השטח כולו הוא סכום השטחים של שני החלקים: מחברים אותם, לא מחסרים.");
  E(S1, "-3x + 12", "sign");
  E(S1, "3x + 1", "gen", "השטח כולו הוא סכום השטחים של שני החלקים: [[3x]] ו-[[12]].");
  E(S3, "5x + 1", "gen", "השטח כולו הוא סכום השטחים של שני החלקים: [[15]] ו-[[5x]].");
  const W = (it, s, why, msg) => { const r = c(it, s); assert.equal(r.kind, "warn", s); assert.equal(r.why, why, s); if (msg) assert.equal(r.msg, msg); };
  W(S1, "3(x + 4)", "brackets", NOTE2.brackets); W(S1, "(x + 4)*3", "brackets"); W(S1, "(x+4)3", "brackets", NOTE2.brackets); W(S1, "3x + 3(4)", "noBrackets", NOTE2.noBrackets);
  W(S1, "3(x + 1)", "noBrackets", "כאן כותבים את השטח בלי סוגריים.");
  W(S1, "(3x + 12)", "rightInBrackets", "הביטוי נכון. כתבו אותו בלי סוגריים.");
  W(S1, "(3x) + 12", "rightInBrackets"); W(S1, "3x + (12)", "rightInBrackets"); W(S1, "[3x+12]", "parse");
  W(S1, "(3x + 4) + 8", "noBrackets");                    // equal, not a product: never "length times width"
  W(S1, "3(x + 4", "parse");
  W(S1, "3x+12=", "equals"); W(S1, "3y+12", "letter"); W(S1, "3x²+12", "chars", "כאן כותבים רק מספרים שלמים, [[x]] והסימן [[+]].");
  W(S1, "3x 12", "glued", "חסר הסימן + בין האיברים."); W(S1, "3x12", "glued", "חסר הסימן + בין האיברים."); W(S1, "x3+12", "xnum");
  W(S1, "x+x+x+12", "shorter"); W(S1, "3x + 4 + 8", "shorter");
  assert.equal(c(S1, "").kind, "empty"); assert.equal(c(S1, "  ").kind, "empty");
});

test("step 2 against the judge: ok ⇔ the open form; every claim true; a trap is never equal", () => {
  const ans = (it) => parse(`${it.k}*(${it.b}x+${it.a})`).ast;
  for (const it of [S1, S2, S3, ...Object.values(all).map((a) => a.slice(0, 8)).flat()]) {
    const ss = new Set([it.whole, `${it.k}(${it.len})`, `(${it.whole})`, `${it.ax} + (${it.AN})`]);
    for (let gx = -3; gx <= 30; gx++) for (const gn of [0, 1, it.a, it.k, it.k + it.a, it.AN, it.AN + 1, -it.AN, it.AX + it.AN]) {
      const sg = (v) => (v < 0 ? `- ${-v}` : `+ ${v}`);
      ss.add(`${gx}x ${sg(gn)}`); ss.add(`${gn} ${sg(gx)}x`); ss.add(`${gx}x ${sg(-gn)}`);
    }
    for (const s of ss) {
      const r = check2(s, it);
      const p = parse(s);
      const eq = p.ok && same(p.ast, ans(it));
      const open = !/[()]/.test(s) && (s.match(/x/g) || []).length <= 1 && s.replace(/^-/, "").split(/[+-]/).filter((q) => /^\s*\d+\s*$/.test(q)).length <= 1;
      if (r.kind === "ok") assert.ok(eq && open, s);
      if (r.kind === "err") assert.ok(!eq, `${it.k}(${it.len}) [${s}] ${r.why}`);
      if (eq && open && !/(^|[^\d])0x/.test(s) && !/^1x|[^\d]1x/.test(s)) assert.equal(r.kind, "ok", s);
      if (r.msg) assert.ok(textOk(r.msg), r.msg);
    }
  }
});

test("readers", () => {
  assert.deepEqual(readTerms("3x + 12").terms, [[3, "x"], [12, ""]]);
  assert.deepEqual(readTerms("x*3").terms, [[3, "x"]]);
  assert.equal(readTerms("3 x").terms[0][0], 3);
  assert.equal(readTerms("3 4x").note, "glued");
  assert.deepEqual(readNum("+012"), { value: 12 });
  assert.equal(readNum("−5").note, "minus");
});

test("deck: first = width 3, x + 4; shares; never the same rectangle twice in a row", () => {
  const D = rectDeck(seeded(77));
  const first = D();
  assert.equal(first.k, 3); assert.equal(first.len, "x + 4"); assert.equal(first.n, 1);
  const n = 14000, fam = {}; let prev = first, rep = 0;
  for (let i = 0; i < n; i++) {
    const it = D(); fam[it.fam] = (fam[it.fam] || 0) + 1;
    if (it.k === prev.k && it.len === prev.len) rep++;
    assert.equal(it.n, i + 2); prev = it;
  }
  assert.equal(rep, 0);
  for (const [f, share] of [["R1", 4 / 7], ["R2", 2 / 7], ["R3", 1 / 7]]) assert.ok(Math.abs(fam[f] / n - share) < 0.02, f);
});

test("texts: hygiene and the step-1 cap (2 lines at 320)", () => {
  for (const it of [S1, S2, S3]) {
    for (const [k, f] of Object.entries(ERR1)) { if (it.b === 1 && (k === "widX" || k === "addX")) continue; const m = f(it); assert.ok(textOk(m) && isClaimsOk(m), m); assert.ok(plain(m).length <= 68, m); }
    for (const f of Object.values(ERR2)) { const m = f(it); assert.ok(textOk(m) && isClaimsOk(m), m); }
  }
  for (const t of Object.values(NOTE1)) { const m = typeof t === "function" ? t("12") : t; assert.ok(textOk(m), m); assert.ok(plain(m).length <= 68, m); }
  for (const t of Object.values(NOTE2)) { const m = typeof t === "function" ? t("12") : t; assert.ok(textOk(m), m); }
  // "החלק של [[…]]" is not Hebrew (advisor): the part is named by its length
  const every = [...[S1, S2, S3].flatMap((it) => [...Object.values(ERR1).map((f) => f(it)), ...Object.values(ERR2).map((f) => f(it)), it.recap, ...it.steps])];
  for (const m of every) assert.ok(!/החלק של \[\[/.test(m), m);
});
