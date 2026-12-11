/* node --test src/topics/systems/guess-table.test.mjs
   "ניחוש בטבלה" (qtypes sy-1-1-a): every table holds the solution, exactly one row meets condition 2,
   the solution sits in every row equally often, the texts carry the real numbers, the traps never
   fire on a right answer, and the deck keeps its order rules. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from '../new/core.js';
import {
  FAMILIES, GIRLS, BOYS, ROWS, NUM_MSG, makePuzzle, makeDeck, readNum, rowMessage, checkRows, checkPick, rowCalc,
  equations, endLines,
} from './guess-table.js';

const N = 5000;
const cond1 = (q, x, y) => (q.fam === 'f3' ? x - y === q.D : q.fam === 'f5' ? x + y === q.T : x + y === q.S);
const cond2 = (q, x, y) => ({
  f1: x - y === q.D, f2: x === q.k * y, f3: x + y === q.S, f4: x * y === q.P, f5: 4 * x + 2 * y === q.W,
}[q.fam]);
/** the pair (x, y) of row i: x = the big number / the cars */
const pairOf = (q, i) => (q.fam === 'f3' ? [q.right[i], q.given[i]] : [q.given[i], q.right[i]]);
function each(fn) {
  for (const fam of FAMILIES) {
    const r = seeded(1000 + FAMILIES.indexOf(fam));
    for (let n = 0; n < N; n++) fn(makePuzzle(fam, r, { name: 'נועה', girl: true }), fam);
  }
}

test('the solution meets both conditions and is a pair of positive whole numbers', () => {
  each((q) => {
    assert.ok(Number.isInteger(q.x0) && Number.isInteger(q.y0) && q.x0 >= 1 && q.y0 >= 1, q.key);
    assert.ok(cond1(q, q.x0, q.y0), `cond 1 ${q.key}`);
    assert.ok(cond2(q, q.x0, q.y0), `cond 2 ${q.key}`);
    if (q.fam !== 'f5') assert.ok(q.x0 > q.y0, q.key);
  });
});

test('5 consecutive rows, every row meets condition 1, exactly one meets condition 2: the solution', () => {
  each((q) => {
    assert.equal(q.given.length, ROWS);
    const step = q.fam === 'f3' || q.fam === 'f5' ? 1 : -1;
    for (let i = 1; i < ROWS; i++) assert.equal(q.given[i] - q.given[i - 1], step, q.key);
    const fits = [];
    q.given.forEach((g, i) => {
      const [x, y] = pairOf(q, i);
      assert.ok(cond1(q, x, y), `row ${i} cond 1 ${q.key}`);
      if (cond2(q, x, y)) fits.push(i);
      // the screen's own check agrees with the maths
      assert.equal(checkPick(q, i).ok, cond2(q, x, y), `checkPick row ${i} ${q.key}`);
      assert.equal(rowCalc(q, i).w === rowCalc(q, i).target, cond2(q, x, y));
    });
    assert.deepEqual(fits, [q.sol], q.key);
    assert.deepEqual(pairOf(q, q.sol), [q.x0, q.y0], q.key);
  });
});

test('every given and typed value is a whole number from 1 to 60; f1/f2/f4 rows have x > y', () => {
  each((q) => {
    for (let i = 0; i < ROWS; i++) {
      for (const v of [q.given[i], q.right[i]]) assert.ok(Number.isInteger(v) && v >= 1 && v <= 60, `${v} ${q.key}`);
      if (['f1', 'f2', 'f4'].includes(q.fam)) assert.ok(q.given[i] > q.right[i], `x > y row ${i} ${q.key}`);
    }
  });
});

test('the solution sits in each of the 5 rows 15–25% of the time, in every family', () => {
  for (const fam of FAMILIES) {
    const r = seeded(77 + FAMILIES.indexOf(fam));
    const at = [0, 0, 0, 0, 0];
    for (let n = 0; n < N; n++) at[makePuzzle(fam, r).sol]++;
    for (let p = 0; p < ROWS; p++) {
      const share = at[p] / N;
      assert.ok(share >= 0.15 && share <= 0.25, `${fam} row ${p}: ${(share * 100).toFixed(1)}%`);
    }
  }
});

test('every number in the texts is the real S / D / k / P / T / W (and 4, 2 wheels in f5)', () => {
  each((q) => {
    const nums = (s) => (s.match(/\d+/g) || []).map(Number);
    const want = {
      f1: [q.S, q.D], f2: [q.S, q.k], f3: [q.D, q.S], f4: [q.S, q.P], f5: [q.T, 4, 2, q.W],
    }[q.fam];
    assert.deepEqual(nums(q.text), want, q.text);
    const s1 = { f1: [q.S], f2: [q.S], f3: [q.D], f4: [q.S], f5: [q.T] }[q.fam];
    assert.deepEqual(nums(q.step1), s1, q.step1);
    const s2 = { f1: [q.D], f2: [q.k], f3: [q.S], f4: [q.P], f5: [q.W] }[q.fam];
    assert.deepEqual(nums(q.step2), s2, q.step2);
  });
});

test('the banner equations hold at (x0, y0), in the order of the puzzle text', () => {
  const holds = (eq, x, y) => {
    const js = eq.replace(/(\d)([xy])/g, '$1*$2').replace(/\bx\b/g, `(${x})`).replace(/\by\b/g, `(${y})`);
    const [a, b] = js.split('=');
    return Function(`return (${a}) === (${b})`)();
  };
  each((q) => {
    const eqs = equations(q);
    assert.equal(eqs.length, 2);
    for (const e of eqs) assert.ok(holds(e, q.x0, q.y0), `${e} at ${q.x0}, ${q.y0}`);
    // the first equation is the puzzle's first condition
    assert.ok(/^x [+-] y = /.test(eqs[0]) || q.fam === 'f5');
    assert.equal(eqs[0].includes('-'), q.fam === 'f3');
    const lines = endLines(q);
    assert.ok(lines[0].startsWith('כל הכבוד! '));
    assert.ok(!endLines(q, false)[0].includes('כל הכבוד'));
    assert.ok(lines[2].includes(`[[x = ${q.x0}]], [[y = ${q.y0}]]`));
  });
});

test('step 1: right values pass, no trap ever fires on a right answer, every trap has its message', () => {
  each((q) => {
    assert.deepEqual(checkRows(q, q.right.map(String)), { ok: true, rows: q.right.map(() => true) });
    for (let i = 0; i < ROWS; i++) assert.equal(rowMessage(q, i, q.right[i]), null);
    const g = q.given[0];
    // a wrong first row: its own message; the other rows stay right
    const tryRow = (v) => {
      const vals = q.right.map(String); vals[0] = String(v);
      const res = checkRows(q, vals);
      assert.equal(res.ok, false);
      assert.equal(res.at, 0);
      assert.deepEqual(res.rows, q.right.map((_, i) => i !== 0));
      return res.msg;
    };
    if (q.fam === 'f5') assert.equal(tryRow(q.T + g), `מחפשים מספר שיחד עם ${g} נותן ${q.T} כלי רכב. כאן צריך לחסר.`);
    else if (q.fam !== 'f3') assert.equal(tryRow(q.S + g), `מחפשים מספר שיחד עם ${g} נותן ${q.S}. כאן צריך לחסר.`);
    if (q.fam === 'f3' && g - q.D >= 1) assert.equal(tryRow(g - q.D), `המספר הגדול הוא המספר הקטן ועוד ${q.D}.`);
    const c2 = { f1: g - q.D, f2: g / q.k, f4: q.P / g }[q.fam];
    if (c2 !== undefined && Number.isInteger(c2) && c2 >= 1 && c2 !== q.right[0]) {
      assert.equal(tryRow(c2), `זה מתאים לתנאי השני. בשלב הזה ממלאים רק זוגות שהסכום שלהם ${q.S}.`);
    }
    assert.equal(tryRow(0), 'בשורות האדומות התנאי הראשון לא מתקיים. בדקו שוב.');
    assert.equal(tryRow(-3), 'בשורות האדומות התנאי הראשון לא מתקיים. בדקו שוב.');
  });
});

test('step 1: an empty box gives no message, a non-number asks for a number', () => {
  const q = makePuzzle('f1', seeded(5), { p: 2, name: 'איתי', girl: false });
  const vals = q.right.map(String);
  assert.deepEqual(checkRows(q, ['', ...vals.slice(1)]), { empty: [0] });
  assert.deepEqual(checkRows(q, ['', '', '', '', '']), { empty: [0, 1, 2, 3, 4] });
  assert.deepEqual(checkRows(q, [...vals.slice(0, 4), 'abc']), { format: true, at: 4, msg: NUM_MSG });
  assert.deepEqual(checkRows(q, [...vals.slice(0, 4), '7+3']), { format: true, at: 4, msg: NUM_MSG });
});

test('step 2: a wrong pick names its pair, its computation and the target', () => {
  each((q) => {
    q.given.forEach((g, i) => {
      if (i === q.sol) { assert.equal(checkPick(q, i).ok, true); return; }
      const res = checkPick(q, i), t = q.right[i], { comp, w, target } = rowCalc(q, i);
      assert.equal(res.ok, false);
      assert.notEqual(w, target);
      if (q.fam === 'f5') assert.equal(res.msg, `עם ${g === 1 ? 'מכונית אחת' : `${g} מכוניות`} ${t === 1 ? 'ואופנוע אחד' : `ו-${t} אופנועים`} יש [[${comp}]] גלגלים, ולא ${q.W}. נסו שורה אחרת.`);
      else assert.equal(res.msg, `בזוג ${g} ו-${t}: [[${comp}]], ולא ${target}. נסו זוג אחר.`);
    });
  });
});

test('the brief\'s worked examples', () => {
  // F1, S = 10, D = 4: 7 + 3 = 10, 7 − 3 = 4; rows 9..6 give the differences 8, 6, 4, 2
  const fake = (fam, o) => {
    const q = { fam, ...o };
    q.right = q.given.map((g) => (fam === 'f3' ? g + q.D : fam === 'f5' ? q.T - g : q.S - g));
    return q;
  };
  const f1 = fake('f1', { S: 10, D: 4, given: [9, 8, 7, 6] });
  assert.deepEqual(f1.given.map((_, i) => rowCalc(f1, i).w), [8, 6, 4, 2]);
  assert.equal(rowCalc(f1, 0).comp, '9 - 1 = 8');
  const f4 = fake('f4', { S: 12, P: 35, given: [11, 10, 9, 8, 7] });
  assert.deepEqual(f4.given.map((_, i) => rowCalc(f4, i).w), [11, 20, 27, 32, 35]);
  const f5 = fake('f5', { T: 12, W: 34, given: [3, 4, 5, 6, 7] });
  assert.deepEqual(f5.given.map((_, i) => rowCalc(f5, i).w), [30, 32, 34, 36, 38]);
  assert.equal(rowCalc(f5, 0).comp, '4 * 3 + 2 * 9 = 30');
  const f3 = fake('f3', { D: 5, S: 17, given: [6] });
  assert.equal(rowCalc(f3, 0).comp, '6 + 11 = 17');
});

test('the deck: f1, f5, f3, f2, f4 first; never the same family, puzzle or name twice in a row; all families', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const next = makeDeck(seeded(seed));
    const list = Array.from({ length: 200 }, () => next());
    assert.deepEqual(list.slice(0, 5).map((q) => q.fam), ['f1', 'f5', 'f3', 'f2', 'f4']);
    assert.deepEqual(new Set(list.map((q) => q.fam)).size, 5);
    let lastName = null;
    for (let i = 1; i < list.length; i++) {
      assert.notEqual(list[i].fam, list[i - 1].fam, `seed ${seed} at ${i}`);
      assert.notEqual(list[i].key, list[i - 1].key);
      assert.notEqual(`${list[i].S}|${list[i].step2}`, `${list[i - 1].S}|${list[i - 1].step2}`);
    }
    for (const q of list) {
      if (q.fam === 'f5') { assert.equal(q.name, null); assert.ok(!/חשב/.test(q.text)); continue; }
      assert.notEqual(q.name, lastName, `same name twice: ${q.name}`);
      lastName = q.name;
      // the name matches its verb and pronoun
      if (GIRLS.includes(q.name)) assert.ok(q.text.startsWith(`${q.name} חשבה על`) && q.text.endsWith('על אילו מספרים היא חשבה?'), q.text);
      else { assert.ok(BOYS.includes(q.name)); assert.ok(q.text.startsWith(`${q.name} חשב על`) && q.text.endsWith('על אילו מספרים הוא חשב?'), q.text); }
    }
  }
});

test('readNum: numbers in, sums and words out', () => {
  assert.equal(readNum('7'), 7);
  assert.equal(readNum(' 7 '), 7);
  assert.equal(readNum('‎7'), 7);
  assert.equal(readNum('‏7‎'), 7);
  assert.equal(readNum('1,000'), 1000);
  assert.equal(readNum('−3'), -3);
  assert.equal(readNum('7+3'), null);
  assert.equal(readNum('abc'), null);
  assert.equal(readNum(''), null);
});

test('advisor: one vehicle reads "מכונית אחת" / "ואופנוע אחד", never "1 מכוניות" / "ו-1 אופנועים"', () => {
  const r = seeded(7);
  let ones = 0;
  for (let n = 0; n < 20000; n++) {
    const q = makePuzzle('f5', r);
    for (let i = 0; i < ROWS; i++) {
      const res = checkPick(q, i);
      if (res.ok) continue;
      assert.doesNotMatch(res.msg, /(^|\D)1 מכוניות|ו-1 אופנועים/);
      if (q.given[i] === 1 || q.right[i] === 1) { ones++; assert.match(res.msg, /מכונית אחת|ואופנוע אחד/); }
    }
  }
  assert.ok(ones > 0, 'the generator should produce a 1-vehicle row sometimes');
});
