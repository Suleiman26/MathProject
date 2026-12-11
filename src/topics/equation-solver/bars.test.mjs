/* node --test src/topics/equation-solver/bars.test.mjs
   "פסים לסיפור" (qtypes es-1-2-f): stories with whole positive values for every x on the slider,
   bars that are readable at a phone's width, a builder check that accepts every order of the right
   pieces and names each mistake, four expressions that really differ, and a number step with its traps. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { parse, sameValue } from "./words.js";
import {
  FAMILIES, FAMILY_IDS, NAMES, ranges, makeStory, barsDeck, tray, rightBar, valueOf, extentOf, maxLen, scaleOf,
  canAdd, removeAt, sayBar, checkBar, optionsOf, checkOption, checkValue, optionsDiffer, FULL, NO_CUT, MAX_PIECES,
} from "./bars.js";

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const N = 4000;
/** every story of a family, for every context of it */
function* stories(fam, count = N, seed = 7) {
  const r = seeded(seed + fam.length * 31);
  for (let i = 0; i < count; i++) yield makeStory(fam, r, FAMILIES[fam].ctx[i % FAMILIES[fam].ctx.length]);
}
/** all orders of a list (the bars are short) */
function perms(a) {
  if (a.length < 2) return [a];
  const out = [];
  a.forEach((v, i) => { for (const p of perms([...a.slice(0, i), ...a.slice(i + 1)])) out.push([v, ...p]); });
  return out;
}
/** the advisor's narrowest track (320px phone) */
const TRACK = 220;

test("ranges: the advisor's numbers", () => {
  assert.deepEqual(ranges("height", "more"), { x: [120, 170], k: [8, 20] });
  assert.deepEqual(ranges("height", "less"), { x: [120, 170], k: [8, 20] });
  assert.deepEqual(ranges("age", "more"), { x: [8, 18], k: [3, 9] });
  assert.deepEqual(ranges("age", "less"), { x: [8, 18], k: [3, 6] });
  for (const c of ["money", "pages"]) for (const f of ["more", "less"]) assert.deepEqual(ranges(c, f), { x: [20, 60], k: [5, 15] });
  for (const f of ["times", "times-plus", "times-minus"]) {
    assert.deepEqual(ranges("money", f).x, [10, 30]);
    assert.deepEqual(ranges("points", f).x, [8, 30]);
    assert.deepEqual(ranges("money", f).k, [4, 10]);
  }
  assert.deepEqual(ranges("pages", "times").x, [10, 30]);
});

test(`${N} stories per family: whole values ≥ 2 for every x on the slider, k ≠ m, step-3 x ≠ the start`, () => {
  for (const fam of FAMILY_IDS) {
    const F = FAMILIES[fam];
    const seenM = new Set(), seenK = new Set(), seenCtx = new Set();
    for (const s of stories(fam)) {
      seenM.add(s.m); seenK.add(s.k); seenCtx.add(s.ctx);
      assert.ok(F.ctx.includes(s.ctx), `${fam} ${s.ctx}`);
      const R = ranges(s.ctx, fam);
      assert.equal(s.lo, R.x[0]); assert.equal(s.hi, R.x[1]);
      assert.ok(s.m >= F.m[0] && s.m <= F.m[1]);
      if (F.sign) assert.ok(s.k >= R.k[0] && s.k <= R.k[1], `${fam} k=${s.k}`);
      if (fam !== "more" && fam !== "less" && F.sign) assert.notEqual(s.k, s.m, "k = m");
      for (let x = s.lo; x <= s.hi; x++) {
        const v = s.val(x);
        assert.ok(Number.isInteger(v) && v >= 2, `${fam} ${s.ctx} x=${x} → ${v}`);
        assert.equal(v, s.m * x + F.sign * s.k);
        assert.equal(evalExpr(s.expr, x), v);
      }
      assert.equal(s.x0, Math.round((s.lo + s.hi) / 2));
      assert.ok(Number.isInteger(s.x3) && s.x3 >= s.lo && s.x3 <= s.hi && s.x3 !== s.x0, "step-3 x");
      assert.notEqual(s.ans, s.x3, "B's answer equals A's number");
      assert.equal(s.ans, s.val(s.x3));
      assert.equal(s.n, fam === "times" ? s.m : s.k);
    }
    assert.deepEqual([...seenM].sort(), range(F.m[0], F.m[1]), `${fam}: every m`);
    assert.deepEqual([...seenCtx].sort(), F.ctx.slice().sort(), `${fam}: every context`);
  }
});
const range = (a, b) => { const o = []; for (let v = a; v <= b; v++) o.push(v); return o; };
const evalExpr = (e, x) => { const r = parse(e); assert.ok(r.ok, e); return Math.round(evalNum(r.ast, x) * 1e9) / 1e9; };
function evalNum(n, x) {
  switch (n.t) { case "n": return n.v; case "x": return x; case "grp": return evalNum(n.a, x); case "neg": return -evalNum(n.a, x);
    case "+": return evalNum(n.a, x) + evalNum(n.b, x); case "-": return evalNum(n.a, x) - evalNum(n.b, x);
    case "*": return evalNum(n.a, x) * evalNum(n.b, x); case "/": return evalNum(n.a, x) / evalNum(n.b, x); }
  return NaN;
}

test(`true to scale at a ${TRACK}px track: the story's number piece ≥ 8px, an x piece ≥ 14px, the longest bar fits`, () => {
  for (const fam of FAMILY_IDS) {
    for (const s of stories(fam, 1000)) {
      const u = scaleOf(s, TRACK);
      assert.ok(s.lo * u >= 14, `${fam} ${s.ctx}: x piece ${(s.lo * u).toFixed(1)}px`);
      if (s.sign) assert.ok(s.k * u >= 8, `${fam} ${s.ctx} k=${s.k}: ${(s.k * u).toFixed(1)}px`);
      // A and the right B at the slider's maximum fit the track
      assert.ok(extentOf(rightBar(s), s, s.hi) * u <= TRACK + 1e-9);
      assert.ok(s.hi * u <= TRACK + 1e-9);
    }
  }
});

// measured in the browser: at 320px the bar track is 250px wide, the component keeps 6px of air (244px)
test("at the real 320px track (244px) every tray number piece, times' m included, is ≥ 8px", () => {
  for (const fam of FAMILY_IDS) for (const s of stories(fam, 1000)) {
    const u = scaleOf(s, 244);
    assert.ok(s.n * u >= 8, `${fam} ${s.ctx} n=${s.n}: ${(s.n * u).toFixed(1)}px`);
    assert.ok(s.lo * u >= 14);
  }
});

test("the tray is always [x, n, −n], whatever the family", () => {
  for (const fam of FAMILY_IDS) for (const s of stories(fam, 200)) {
    assert.deepEqual(tray(s), [{ p: "x" }, { p: "p", n: s.n }, { p: "m", n: s.n }]);
  }
});

test("builder: every order of the right pieces is right; each mistake gets its own message", () => {
  for (const fam of FAMILY_IDS) for (const s of stories(fam, 300)) {
    for (const p of perms(rightBar(s))) assert.equal(checkBar(p, s).ok, true, `${fam} ${p}`);
    assert.equal(valueOf(rightBar(s), s, s.x3), s.ans);
    const x = Array(s.m).fill("x");
    // empty, and +n with −n: a warning, not a try
    assert.deepEqual(checkBar([], s), { ok: false, warn: true, msg: `לחצו על חלק כדי להוסיף אותו לפס של ${s.B.n}.` });
    const both = checkBar([...x, "p", "m"], s);
    assert.equal(both.warn, true); assert.match(both.msg, new RegExp(`הוספתם ${s.n} וגם הורדתם ${s.n}`));
    // no x at all
    assert.match(checkBar(["p"], s).msg, /התחילו מ-\[\[x\]\]/);
    // the number twice
    if (s.sign > 0) assert.equal(checkBar([...x, "p", "p"], s).msg, `בסיפור המספר ${s.n} מופיע פעם אחת.`);
    if (s.sign < 0) assert.equal(checkBar([...x, "m", "m"], s).msg, `בסיפור המספר ${s.n} מופיע פעם אחת.`);
    // the count of x
    if (s.m > 1) assert.match(checkBar(["x", ...(s.sign ? [s.sign > 0 ? "p" : "m"] : [])], s).msg, fam === "times" ? /./ : /ספרו את הפסים של \[\[x\]\]/);
    assert.match(checkBar([...x, "x", ...(s.sign > 0 ? ["p"] : [])], s).msg, /ספרו את הפסים של \[\[x\]\]/);
    if (s.sign) assert.equal(checkBar(x, s).msg, "מספר הפסים של [[x]] נכון. מה עוד יש בסיפור?");
  }
  // more / less: the comparative from the story, gendered, per context
  const r = seeded(11);
  for (let i = 0; i < 400; i++) {
    const s = makeStory(i % 2 ? "more" : "less", r);
    const msg = checkBar(["x", s.sign > 0 ? "m" : "p"], s).msg;
    assert.equal(msg, `${s.comp}, ולכן הפס של ${s.B.n} ${s.sign > 0 ? "ארוך" : "קצר"} יותר מהפס של ${s.A.n}.`);
    const want = {
      height: s.sign > 0 ? (s.B.f ? "גבוהה" : "גבוה") : (s.B.f ? "נמוכה" : "נמוך"),
      age: s.sign > 0 ? (s.B.f ? "מבוגרת" : "מבוגר") : (s.B.f ? "צעירה" : "צעיר"),
      money: s.sign > 0 ? "יש יותר כסף מאשר" : "יש פחות כסף מאשר",
      pages: `${s.B.f ? "קראה" : "קרא"} ${s.sign > 0 ? "יותר" : "פחות"} עמודים מ`,
    }[s.ctx];
    assert.ok(msg.includes(want), `${s.ctx}: ${msg}`);
  }
  // times-plus / times-minus with the wrong sign
  for (const fam of ["times-plus", "times-minus"]) for (const s of stories(fam, 50)) {
    assert.equal(checkBar([...Array(s.m).fill("x"), s.sign > 0 ? "m" : "p"], s).msg, "בדקו את המספר: לפי הסיפור מוסיפים אותו או מורידים?");
  }
  // times: one x and m, and the right x with a number
  for (const s of stories("times", 50)) {
    assert.equal(checkBar(["p", "x"], s).msg, `פי ${s.m} פירושו ${s.m} פסים של [[x]] אחד אחרי השני, ולא [[x]] ועוד ${s.m}.`);
    const x = Array(s.m).fill("x");
    assert.equal(checkBar([...x, "p"], s).msg, `פי ${s.m} זה רק ${s.m} פסים של [[x]]. בסיפור לא מוסיפים ולא מורידים מספר.`);
    assert.equal(checkBar([...x, "m"], s).msg, `פי ${s.m} זה רק ${s.m} פסים של [[x]]. בסיפור לא מוסיפים ולא מורידים מספר.`);
  }
});

test("adding and removing: the bar never passes the track's end, a cut never makes it ≤ 0", () => {
  for (const fam of FAMILY_IDS) for (const s of stories(fam, 300)) {
    const x = s.x0;
    // the right bar can be built piece by piece (x first; a cut needs something under it)
    let built = [];
    for (const q of rightBar(s)) { assert.equal(canAdd(s, built, q, x).ok, true, `${fam} ${rightBar(s)}`); built = [...built, q]; }
    if (s.sign > 0) assert.equal(canAdd(s, ["p"], "x", x).ok, true);
    // a cut on an empty bar or a bar of numbers only is refused
    assert.deepEqual(canAdd(s, [], "m", x), { ok: false, msg: NO_CUT });
    assert.deepEqual(canAdd(s, ["p"], "m", x), { ok: false, msg: NO_CUT });
    // fill with x: refused once the drawn bar would pass the longest bar
    let bar = [];
    while (canAdd(s, bar, "x", x).ok) bar = [...bar, "x"];
    assert.equal(canAdd(s, bar, "x", x).msg, FULL);
    assert.equal(FULL, "אין בפס מקום לחלק הזה");
    assert.ok(extentOf(bar, s, x) <= maxLen(s));
    assert.ok(bar.length <= MAX_PIECES);
    // removing the x under a cut takes the cut with it
    if (s.sign < 0) {
      const b = rightBar(s);
      const left = removeAt(s, b, 0);
      assert.ok(valueOf(left, s, s.lo) > 0 || !left.length || !left.includes("m"));
    }
  }
  // never more than 8 pieces
  const s = makeStory("more", seeded(3), "height");
  let bar = ["x"];
  for (let i = 0; i < 20; i++) { const r = canAdd(s, bar, i % 2 ? "p" : "m", s.x0); if (r.ok) bar = [...bar, i % 2 ? "p" : "m"]; }
  assert.ok(bar.length <= MAX_PIECES);
});

test("the live line reads the bar", () => {
  const s = makeStory("more", seeded(5), "height");
  assert.equal(sayBar([], s), `הפס של ${s.B.n} ריק`);
  assert.equal(sayBar(["x", "p"], s), `הפס של ${s.B.n}: x ועוד ${s.k}`);
  assert.equal(sayBar(["x", "x", "m"], s), `הפס של ${s.B.n}: x ועוד x פחות ${s.k}`);
});

test(`step 2: four options, pairwise different by value, one right; the right one at each place 18–32% (${N} per family)`, () => {
  for (const fam of FAMILY_IDS) {
    const at = [0, 0, 0, 0];
    let total = 0;
    for (const s of stories(fam, N, 99)) {
      assert.equal(s.opts.length, 4);
      assert.equal(s.opts.filter((o) => o.ok).length, 1);
      assert.ok(optionsDiffer(s), `${fam}: ${s.opts.map((o) => o.e)}`);
      const asts = s.opts.map((o) => parse(o.e).ast);
      for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(!sameValue(asts[i], asts[j]));
      const i = s.opts.findIndex((o) => o.ok);
      assert.ok(sameValue(asts[i], parse(s.expr).ast));
      at[i]++; total++;
      s.opts.forEach((o, j) => {
        const r = checkOption(s, j);
        assert.equal(r.ok, o.ok);
        if (!o.ok) assert.ok(r.msg && !/\[A\]|\[B\]/.test(r.msg));
      });
    }
    for (const c of at) assert.ok(c / total >= 0.18 && c / total <= 0.32, `${fam}: ${at}`);
  }
});

test("step 2: the brief's options and texts", () => {
  const s = makeStory("more", seeded(2), "height");
  const k = s.k, B = s.B.n;
  const by = Object.fromEntries(s.opts.map((o) => [o.e, o.msg]));
  assert.deepEqual(Object.keys(by).sort(), [`x+${k}`, `x-${k}`, `${k}x`, `${k}-x`].sort());
  assert.equal(by[`x-${k}`], `בפס של ${B} מוסיפים ${k}, לא מורידים.`);
  assert.equal(by[`${k}x`], `[[${k}x]] זה ${k} פסים של [[x]]. בפס של ${B} יש [[x]] אחד ועוד ${k}.`);
  const l = makeStory("less", seeded(2), "age");
  assert.equal(Object.fromEntries(l.opts.map((o) => [o.e, o.msg]))[`${l.k}x`], `[[${l.k}x]] זה ${l.k} פסים של [[x]]. בפס של ${l.B.n} יש [[x]] אחד, שהורידו ממנו ${l.k}.`);
  const t = makeStory("times", seeded(2), "money");
  assert.deepEqual(t.opts.map((o) => o.e).sort(), [`${t.m}x`, `x+${t.m}`, `x/${t.m}`, `x-${t.m}`].sort());
  const p = makeStory("times-plus", seeded(2), "points");
  assert.deepEqual(p.opts.map((o) => o.e).sort(), [`${p.m}x+${p.k}`, `${p.m}(x+${p.k})`, `${p.m}x-${p.k}`, `${p.k}x+${p.m}`].sort());
  const q = makeStory("times-minus", seeded(2), "money");
  assert.deepEqual(q.opts.map((o) => o.e).sort(), [`${q.m}x-${q.k}`, `${q.m}(x-${q.k})`, `${q.m}x+${q.k}`, `${q.k}x-${q.m}`].sort());
});

test("step 3: right, A's number, the opposite story (more/less), anything else, and number format", () => {
  for (const fam of FAMILY_IDS) for (const s of stories(fam, 300)) {
    assert.equal(checkValue(String(s.ans), s).ok, true);
    assert.equal(checkValue(`${s.ans} ${s.unit}`, s).ok, true);
    assert.equal(checkValue(String(s.x3), s).msg, `זה המספר של ${s.A.n}. חשבו את המספר של ${s.B.n} לפי הביטוי.`);
    if (s.comp) {
      const opp = s.x3 - s.sign * s.k;
      assert.equal(checkValue(String(opp), s).msg, `${s.comp}, אז התשובה ${s.sign > 0 ? "גדולה" : "קטנה"} מ-${s.x3}.`);
    }
    assert.equal(checkValue(String(s.ans + 1000), s).msg, `הציבו [[x=${s.x3}]] בביטוי [[${s.expr}]] וחשבו.`);
    assert.equal(checkValue("", s).format, true);
    assert.equal(checkValue("3+4", s).format, true);
  }
});

test("texts for boys and girls: no leftover '/', '[A]', '[B]'; A ≠ B; 'אם' in every step-3 question", () => {
  const seen = new Set();
  for (const fam of FAMILY_IDS) for (const s of stories(fam, 2000, 41)) {
    assert.notEqual(s.A.n, s.B.n);
    assert.ok([...NAMES.BOYS, ...NAMES.GIRLS].includes(s.A.n));
    seen.add(`${fam}/${s.ctx}/${s.A.f}/${s.B.f}`);
    const all = [s.text, s.ask, s.comp || "", ...s.opts.map((o) => o.msg)];
    const x = Array(s.m).fill("x");
    for (const bar of [[], ["p"], [...x, "x"], x, [...x, "p", "m"], [...x, "p", "p"], [...x, "m", "m"], ["x", "p"], ["x", "m"]]) all.push(checkBar(bar, s).msg || "");
    for (const t of all) {
      assert.ok(!/\[A\]|\[B\]|\/(?![^[]*\]\])/.test(t), `${fam} ${s.ctx}: ${t}`);
      assert.ok(!/undefined|NaN|null/.test(t), t);
    }
    assert.ok(s.ask.startsWith("אם "), s.ask);
    assert.ok(s.text.includes(s.A.n) && s.text.includes(s.B.n));
  }
  // every family × context × gender pair came up
  for (const fam of FAMILY_IDS) for (const c of FAMILIES[fam].ctx) for (const a of [true, false]) for (const b of [true, false]) {
    assert.ok(seen.has(`${fam}/${c}/${a}/${b}`), `${fam}/${c}/${a}/${b}`);
  }
});

test("deck: more, less, times first; never one family twice in a row; never one context three times in a row", () => {
  for (let seed = 1; seed <= 40; seed++) {
    const next = barsDeck(seeded(seed));
    const list = Array.from({ length: 200 }, () => next());
    assert.deepEqual(list.slice(0, 3).map((s) => s.fam), ["more", "less", "times"]);
    for (let i = 1; i < list.length; i++) assert.notEqual(list[i].fam, list[i - 1].fam, `seed ${seed} at ${i}`);
    for (let i = 2; i < list.length; i++) assert.ok(!(list[i].ctx === list[i - 1].ctx && list[i].ctx === list[i - 2].ctx), `seed ${seed} at ${i}`);
    // every bag after the first three holds all five families
    for (let b = 3; b + 5 <= list.length; b += 5) assert.deepEqual(list.slice(b, b + 5).map((s) => s.fam).sort(), FAMILY_IDS.slice().sort());
  }
});

test("options are shuffled independently of the rest of the story (optionsOf)", () => {
  const s = makeStory("more", seeded(8), "money");
  const a = optionsOf(s, seeded(1)).map((o) => o.e), b = optionsOf(s, seeded(2)).map((o) => o.e);
  assert.deepEqual(a.slice().sort(), b.slice().sort());
});
