/* node --test src/topics/equation-solver/machine.test.mjs
   "מכונת הכלל הנסתר" (qtypes es-1-2-e): every machine gives whole numbers in its range, the deck keeps its
   order rules, step 1 accepts the rate (both signs for a falling machine), and the rule step accepts every
   equivalent form and refuses the usual mistakes with their own message. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { parse, evalAst, sameValue, ERR } from "./words.js";
import { NUM_ERR } from "./checkExpr.js";
import {
  FAMILY_IDS, machineOf, makeMachine, outAt, machineDeck, ruleTraps, differAt,
  checkRate, checkStart, checkRule, askRate, rateFact, startFact, ruleTip, explain, NO_X, INTRO,
} from "./machine.js";

function seeded(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const xs = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const ast = (s) => { const p = parse(s); assert.ok(p.ok, `parses: ${s}`); return p.ast; };

test("5,000 machines per family: whole outputs, the brief's ranges, rule = rate·x + c", () => {
  for (const fam of FAMILY_IDS) {
    const r = seeded(fam.charCodeAt(1) * 7919);
    for (let i = 0; i < 5000; i++) {
      const mc = makeMachine(fam, r), where = `${fam} ${mc.rule}`;
      const outs = xs.map((x) => outAt(mc, x));
      for (const v of outs) assert.ok(Number.isInteger(v), `whole: ${where}`);
      assert.ok(mc.start >= 2 && mc.start <= 6, `start 2–6: ${where}`);
      const node = ast(mc.rule);
      for (const x of xs) assert.equal(evalAst(node, x), outs[x], `rule value at ${x}: ${where}`);
      if (fam === 'R1') { assert.ok(mc.m >= 2 && mc.m <= 9); assert.equal(mc.c, 0); assert.equal(mc.rate, mc.m); }
      if (fam === 'R2') {
        assert.ok(mc.m >= 2 && mc.m <= 9 && mc.b >= 1 && mc.b <= 12, where);
        assert.notEqual(mc.b, mc.m, where);
        assert.ok(Math.min(...outs) >= 1 && Math.max(...outs) <= 102, where);
      }
      if (fam === 'R3') {
        assert.ok(mc.m >= 3 && mc.m <= 9 && mc.b >= 1 && mc.b <= mc.m - 1, where);
        assert.ok(outs[0] < 0, where);
        assert.ok(outs.slice(1).every((v) => v > 0), `only x=0 is negative: ${where}`);
      }
      if (fam === 'R4') { assert.ok(mc.b >= 2 && mc.b <= 15, where); assert.equal(mc.rate, 1); }
      if (fam === 'R5') {
        assert.ok(mc.m >= 2 && mc.m <= 3 && mc.b >= 10 * mc.m + 2 && mc.b <= 40, where);
        assert.ok(Math.min(...outs) >= 2, `R5 ≥ 2: ${where}`);
        assert.equal(mc.rate, -mc.m);
      }
    }
  }
});

test("the brief's example 4x+3 gives 3, 7, 11; 4x−3 gives −3, 1; 30−2x gives 30 … 10", () => {
  const a = machineOf('R2', 4, 3);
  assert.deepEqual([0, 1, 2].map((x) => outAt(a, x)), [3, 7, 11]);
  const b = machineOf('R3', 4, 3);
  assert.deepEqual([0, 1].map((x) => outAt(b, x)), [-3, 1]);
  const c = machineOf('R5', 2, 30);
  assert.equal(outAt(c, 0), 30); assert.equal(outAt(c, 10), 10);
  assert.equal(c.rule, '30-2x');
});

test("traps: none equals the answer, all different from each other, every family over many machines", () => {
  for (const fam of FAMILY_IDS) {
    const r = seeded(99 + fam.charCodeAt(1));
    for (let i = 0; i < 2000; i++) {
      const mc = makeMachine(fam, r), ans = ast(mc.rule), traps = ruleTraps(mc);
      assert.ok(traps.length >= 1, `${mc.rule} has traps`);
      for (const [e] of traps) assert.ok(!sameValue(ast(e), ans), `trap ${e} = answer ${mc.rule}`);
      for (let p = 0; p < traps.length; p++) for (let q = p + 1; q < traps.length; q++) {
        assert.ok(!sameValue(ast(traps[p][0]), ast(traps[q][0])), `${traps[p][0]} = ${traps[q][0]} (${mc.rule})`);
      }
      // every kept trap is refused with its own message
      for (const [e, msg] of traps) assert.deepEqual(checkRule(e, mc, mc.start), { ok: false, msg }, `${e} for ${mc.rule}`);
    }
  }
  // the duplicates the advisor named are dropped, not shown twice
  assert.equal(ruleTraps(machineOf('R2', 4, 1)).filter(([e]) => sameValue(ast(e), ast('x+4'))).length, 1);
  assert.equal(ruleTraps(machineOf('R3', 4, 2)).length, 4);  // 4x+2 twice → once
  assert.equal(ruleTraps(machineOf('R3', 6, 3)).length, 4);
  assert.equal(ruleTraps(machineOf('R3', 8, 4)).length, 4);
});

test("deck over 2,000 draws: R1 then R2, no rule twice in a row, no family 3 in a row, R5 10–25%, R5 never in the first 4", () => {
  for (const seed of [1, 7, 42, 2026]) {
    const next = machineDeck(seeded(seed));
    const list = Array.from({ length: 2000 }, () => next());
    assert.equal(list[0].fam, 'R1'); assert.equal(list[1].fam, 'R2');
    for (let i = 0; i < 4; i++) assert.notEqual(list[i].fam, 'R5', `seed ${seed} draw ${i}`);
    for (let i = 1; i < list.length; i++) assert.notEqual(list[i].rule, list[i - 1].rule, `same rule twice at ${i}`);
    for (let i = 2; i < list.length; i++) assert.ok(!(list[i].fam === list[i - 1].fam && list[i].fam === list[i - 2].fam), `3 in a row at ${i}`);
    const share = list.filter((m) => m.fam === 'R5').length / list.length;
    assert.ok(share >= 0.10 && share <= 0.25, `R5 share ${share}`);
    for (const m of list) assert.ok(m.start >= 2 && m.start <= 6);
    for (const f of FAMILY_IDS) assert.ok(list.some((m) => m.fam === f), `${f} appears`);
  }
});

test("step 1: the rate; −2 also for a falling machine; current output, x=0 output, other numbers", () => {
  const a = machineOf('R2', 4, 3, 4);
  assert.deepEqual(checkRate('4', a, 4), { ok: true });
  assert.deepEqual(checkRate(' 4 ', a, 4), { ok: true });
  assert.equal(checkRate('-4', a, 4).ok, false);
  assert.match(checkRate('19', a, 4).msg, /זה המספר שיוצא כש-\[\[x=4\]\]/);
  // 3 = the output at x=0: its own text only when x=0 was tried
  assert.match(checkRate('3', a, 4, [4]).msg, /^שנו את \[\[x\]\] צעד אחד/);
  assert.match(checkRate('3', a, 5, [0, 4, 5]).msg, /^זה מה שיוצא כש-\[\[x=0\]\]/);
  assert.match(checkRate('3', a, 0, [0, 4]).msg, /זה המספר שיוצא כש-\[\[x=0\]\]/);
  assert.match(checkRate('8', a, 4).msg, /^שנו את \[\[x\]\] צעד אחד, עם הכפתור \+/);
  assert.equal(checkRate('', a, 4).format, true);
  assert.equal(checkRate('4+1', a, 4).msg, 'כתבו כאן רק מספר אחד, בלי פעולות חשבון.'); // step-1 wording (advisor)
  // R3: x=0 gives −3
  const b = machineOf('R3', 4, 3, 2);
  assert.deepEqual(checkRate('4', b, 2), { ok: true });
  assert.match(checkRate('−3', b, 1, [0, 1, 2]).msg, /^זה מה שיוצא כש-\[\[x=0\]\]/);
  // R5: both 2 and −2 (also with the real minus sign)
  const c = machineOf('R5', 2, 30, 3);
  for (const s of ['2', '-2', '−2', ' -2 ']) assert.deepEqual(checkRate(s, c, 3), { ok: true }, s);
  assert.match(askRate(c), /בכמה קטן/);
  assert.match(askRate(a), /בכמה גדל/);
  assert.equal(rateFact(a), 'בכל צעד המכונה מוסיפה 4.');
  assert.equal(rateFact(c), 'בכל צעד המכונה מורידה 2.');
  // R4: the rate is 1
  const d = machineOf('R4', 0, 5, 3);
  assert.deepEqual(checkRate('1', d, 3), { ok: true });
  assert.equal(d.rule, 'x+5');
  // R1: no "x=0 → 1" text (there is no free number); 0 is just the output of a tried x
  const e = machineOf('R1', 6, 0, 3);
  assert.match(checkRate('0', e, 3, [0, 3]).msg, /^זה המספר שיוצא כש-\[\[x=0\]\]/);
  assert.match(checkRate('0', e, 3, [3]).msg, /^שנו את \[\[x\]\] צעד אחד/);
  // an output of another tried x
  assert.match(checkRate('11', a, 4, [2, 4]).msg, /^זה המספר שיוצא כש-\[\[x=2\]\]/);
});

test("step 2, 4x+3: every equivalent form right, the brief's wrong rules refused", () => {
  const mc = machineOf('R2', 4, 3, 4);
  for (const s of ['4x+3', '3+4x', '4*x+3', '4·x+3', 'x+x+x+x+3', '4(x+1)-1', '2(2x+1)+1', ' 4x + 3 ']) {
    assert.deepEqual(checkRule(s, mc, 4), { ok: true }, s);
  }
  const traps = Object.fromEntries(ruleTraps(mc));
  assert.equal(checkRule('4x', mc, 4).msg, traps['4x']);
  assert.match(traps['4x'], /מוציאה \[\[3\]\] כש-\[\[x=0\]\]/);
  assert.equal(checkRule('3x+4', mc, 4).msg, traps['3x+4']);
  assert.equal(checkRule('x+4', mc, 4).msg, 'המכונה לא מוסיפה 4 רק פעם אחת. היא מוסיפה 4 בכל פעם ש-[[x]] גדל ב-1.');
  assert.equal(checkRule('4x+7', mc, 4).msg, traps['4x+7']);
  assert.match(traps['4x+7'], /^כמעט/);
  assert.deepEqual(checkRule('11', mc, 4), { ok: false, msg: NO_X });     // no x: a real (wrong) try
  // 7x: the value text at the slider's x
  assert.equal(checkRule('7x', mc, 4).msg, 'כש-[[x=4]] הכלל שלכם נותן [[28]], והמכונה מוציאה [[19]].');
  // 4x+5 is "the x part right" in check(): it still gets the value text, never check()'s own sentence
  assert.equal(checkRule('4x+5', mc, 4).msg, 'כש-[[x=4]] הכלל שלכם נותן [[21]], והמכונה מוציאה [[19]].');
  // matches at the slider's x → the nearest x where it differs
  const m2 = checkRule('5x-1', mc, 4).msg; // 5·4−1 = 19 too
  assert.equal(m2, 'כש-[[x=4]] זה מתאים, אבל כש-[[x=5]] הכלל שלכם נותן [[24]], והמכונה מוציאה [[23]]. שנו את [[x]] ובדקו.');
  // format errors: a warning, not a try
  assert.deepEqual(checkRule('4x+', mc, 4), { ok: false, format: true, msg: ERR.syntax });
  assert.deepEqual(checkRule('y+3', mc, 4), { ok: false, format: true, msg: ERR.letter });
  assert.deepEqual(checkRule('4x=3', mc, 4), { ok: false, format: true, msg: ERR.equals });
  assert.deepEqual(checkRule('x2+3', mc, 4), { ok: false, format: true, msg: ERR.xnum });
});

test("step 2, 30−2x: right forms, the minus trap, other wrong rules", () => {
  const mc = machineOf('R5', 2, 30, 3);
  for (const s of ['30-2x', '-2x+30', '2(15-x)', '30−2x', '30-x-x']) assert.deepEqual(checkRule(s, mc, 3), { ok: true }, s);
  assert.equal(checkRule('2x+30', mc, 3).msg, 'המכונה מקטינה: כש-[[x]] גדל, המספר שיוצא קטן. לכן לפני [[x]] יש מינוס.');
  assert.equal(checkRule('30-x', mc, 3).msg, 'המכונה מורידה 2 בכל צעד, לא 1.');
  assert.equal(checkRule('2x-30', mc, 3).msg, 'הציבו [[x=0]] בביטוי שלכם: יוצא [[-30]]. אבל המכונה מוציאה 30 כש-[[x=0]]');
  assert.match(checkRule('-2x', mc, 3).msg, /^הציבו \[\[x=0\]\] בביטוי שלכם: יוצא 0/);
  assert.match(checkRule('28-2x', mc, 3).msg, /^כמעט/);
  assert.equal(checkRule('20-x', mc, 3).msg, 'כש-[[x=3]] הכלל שלכם נותן [[17]], והמכונה מוציאה [[24]].');
});

test("traps per family use the advisor's table (R1, R3, R4)", () => {
  const r1 = machineOf('R1', 5, 0, 3);
  assert.deepEqual(ruleTraps(r1).map(([e]) => e), ['x+5', '5x+5']);
  assert.equal(checkRule('5x+5', r1, 3).msg, 'כש-[[x=0]] המכונה מוציאה 0, ולכן לא מוסיפים מספר.');
  for (const s of ['5x', 'x*5', '5(x)', '2x+3x']) assert.deepEqual(checkRule(s, r1, 3), { ok: true }, s);
  const r3 = machineOf('R3', 7, 2, 3);
  assert.deepEqual(ruleTraps(r3).map(([e]) => e), ['7x', '7x+2', '2x-7', '7x+5', 'x+7']);
  assert.match(checkRule('7x', r3, 3).msg, /מוציאה \[\[-2\]\] כש-\[\[x=0\]\]/);
  assert.equal(checkRule('7x+2', r3, 3).msg, 'שנו את [[x]] ל-0: המכונה מוציאה מספר שלילי. לכן מורידים 2, לא מוסיפים.');
  for (const s of ['7x-2', '-2+7x', '7(x-1)+5']) assert.deepEqual(checkRule(s, r3, 3), { ok: true }, s);
  const r4 = machineOf('R4', 0, 6, 3);
  assert.deepEqual(ruleTraps(r4).map(([e]) => e), ['x', '6x', 'x+7']);
  assert.equal(checkRule('6x', r4, 3).msg, 'המכונה לא כופלת ב-6. בכל צעד היא מוסיפה רק 1.');
  for (const s of ['x+6', '6+x', '1x+6']) assert.deepEqual(checkRule(s, r4, 3), { ok: true }, s);
});

test("value text: the nearest x where the rule differs; a rule that agrees on 0–10 gets the hint", () => {
  const mc = machineOf('R2', 4, 3, 4);
  assert.equal(differAt(ast('7x'), mc, 4), 4);
  assert.equal(differAt(ast('5x-1'), mc, 4), 5);
  assert.equal(differAt(ast('5x-1'), mc, 10), 10);
  assert.equal(differAt(ast('4x+3'), mc, 4), null);
  // a rule that matches 4x+3 at every whole x 0–10 but not in between
  const odd = '4x+3+x(x-1)(x-2)(x-3)(x-4)(x-5)(x-6)(x-7)(x-8)(x-9)(x-10)';
  assert.equal(differAt(ast(odd), mc, 4), null);
  // differAt only reads whole x 0–10; outside the slider it never goes
  for (let k = 0; k <= 10; k++) { const j = differAt(ast('3x+7'), mc, k); assert.ok(j === null || (j >= 0 && j <= 10)); }
  // the student's rule, wrong at the slider's x, never gets check()'s "unknown" sentence
  for (const s of ['8x', 'x+3', '4x-3', '2x+11']) assert.doesNotMatch(checkRule(s, mc, 4).msg, /עדיין לא יודעים|החלק עם/);
});

test("texts: intro, banner per family (no x=0 claim for R1, the sign for R3, R4 '1x', R5 'עם המינוס')", () => {
  assert.equal(INTRO, 'המכונה מקבלת מספר [[x]] ומוציאה מספר לפי כלל סודי. שנו את [[x]] וגלו את הכלל.');
  assert.match(explain(machineOf('R1', 4, 0)), /ולכן אין מספר חופשי/);
  assert.match(explain(machineOf('R2', 4, 3)), /^המספר שלפני \[\[x\]\] \(4\) הוא כמה המכונה מוסיפה בכל צעד\. המספר שבלי \[\[x\]\] \(3\) נקרא המספר החופשי/);
  assert.match(explain(machineOf('R3', 4, 3)), /המספר שבלי \[\[x\]\] \(\[\[-3\]\]\)/);
  assert.match(explain(machineOf('R4', 0, 5)), /\[\[1x\]\] כותבים \[\[x\]\].*\(5\)/);
  assert.match(explain(machineOf('R5', 2, 30)), /^המספר שלפני \[\[x\]\] \(2\), עם המינוס, הוא כמה המכונה מורידה בכל צעד/);
  // every [[…]] in every text parses (or is x=k), so the page draws it as math
  const r = seeded(5);
  for (const fam of FAMILY_IDS) for (let i = 0; i < 200; i++) {
    const mc = makeMachine(fam, r);
    const texts = [explain(mc), askRate(mc), rateFact(mc), ...ruleTraps(mc).map(([, t]) => t)];
    for (const t of texts) for (const [, m] of t.matchAll(/\[\[(.*?)\]\]/g)) {
      if (/^x=\d+$/.test(m)) continue;
      assert.ok(parse(m).ok, `[[${m}]] in "${t}"`);
    }
  }
});

test("advisor fixes: a calculation gets the step-1 text, + at x=10 is never suggested, +6 is read as 6", () => {
  const a = machineOf('R2', 4, 3);
  const c = checkRate('11-7', a, 3);
  assert.equal(c.format, true);
  assert.match(c.msg, /רק מספר אחד/);
  assert.doesNotMatch(c.msg, /המספר שיוצא/);
  assert.match(checkRate('5', a, 10, [10]).msg, /הכפתור −/);
  assert.match(checkRate('5', a, 3, [3]).msg, /הכפתור \+/);
  assert.equal(checkRate('+4', a, 3).ok, true);
});

test("board #178, step 2: the output at x = 0 is accepted for every family, also when it is 0; anything else gets a hint", () => {
  for (const fam of FAMILY_IDS) {
    const r = seeded(fam.charCodeAt(1) * 31);
    for (let i = 0; i < 2000; i++) {
      const mc = makeMachine(fam, r), k = i % 11, where = `${mc.rule} at ${k}`;
      assert.equal(mc.c, evalAst(ast(mc.rule), 0), where);
      assert.ok(checkStart(String(mc.c), mc, k).ok, where);
      if (mc.c < 0) assert.ok(checkStart(`\u2212${-mc.c}`, mc, k).ok, `a real minus: ${where}`);
      for (const v of new Set([mc.c + 1, mc.c - 1, mc.m, outAt(mc, 1), outAt(mc, k), -mc.c])) {
        if (v === mc.c || Object.is(v, -0)) continue;
        const res = checkStart(String(v), mc, k);
        assert.ok(!res.ok && !res.format && res.msg.length > 10, `${v} for ${where}`);
      }
      if (fam === 'R1') assert.match(startFact(mc), /יוצא 0, ולכן אין מספר חופשי/);
      else assert.ok(startFact(mc).includes(`[[${mc.c}]]`) && mc.c !== 0, where);
      assert.match(ruleTip(mc), fam === 'R5' ? /מורידה/ : /מוסיפה/);
    }
  }
  const mc = machineOf('R2', 6, 3, 3);
  assert.equal(checkStart('', mc, 3).format, true);
  assert.equal(checkStart('6*0', mc, 3).format, true);
  assert.match(checkStart('21', mc, 3).msg, /x=3/);
  assert.match(checkStart('6', mc, 3).msg, /בכל צעד/);
});
