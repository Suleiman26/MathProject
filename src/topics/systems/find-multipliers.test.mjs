/* node --test src/topics/systems/find-multipliers.test.mjs
   "מצאו את המכפילים" (qtypes sy-1-2-e): every system holds and needs BOTH equations multiplied; each unknown
   goes only with its own operation; the main route is small and its pair follows the bag; the deck keeps its
   shares; the live notes, the hint and the checker's traps say true things; the steps end with the solution. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeR, seeded } from '../new/core.js';
import {
  MMAX, FAMS, make, makeDeck, combine, gone, route, settings, mainRoute, pairKey, left, lineStr, rowTexts, resultTexts,
  matches, notes, hint, why, solveAsk, checkSolve, steps, readNum, NUM_MSG,
} from './find-multipliers.js';

const N = 5000;
const holds = ([a, b, c], x, y) => a * x + b * y === c;
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const TARGETS = ['2&3', '3&4', '2&5'];
const clean = (t) => { assert.ok(!/[{}]|undefined|NaN| {2}/.test(t.replace(/\[\[[^\]]*\]\]/g, 'M')), t); assert.ok(!/undefined|NaN/.test(t), t); };

test('systems: 5,000 per family hold, need both multipliers, each unknown only with its own operation', () => {
  const R = makeR(seeded(31));
  for (const fam of ['MIX', 'OPP', 'SAME']) {
    for (let n = 0; n < N; n++) {
      const s = make(fam, TARGETS[n % 3], R);
      const { e1, e2, x0, y0 } = s;
      assert.ok(holds(e1, x0, y0) && holds(e2, x0, y0));
      assert.notEqual(e1[0] * e2[1] - e2[0] * e1[1], 0, 'det');
      assert.notEqual(x0, y0);
      for (const v of [x0, y0]) assert.ok(v !== 0 && v >= -5 && v <= 6);
      assert.ok(e1[0] > 0, 'first x-term positive');
      for (const e of [e1, e2]) {
        assert.ok(e[2] !== 0 && Math.abs(e[2]) <= 30);
        assert.equal(gcd(gcd(e[0], e[1]), e[2]), 1, 'gcd 1');
      }
      for (const j of [0, 1]) {
        const [u, v] = [Math.abs(e1[j]), Math.abs(e2[j])];
        assert.ok(u >= 2 && v >= 2 && u % v !== 0 && v % u !== 0, 'neither coefficient divides the other');
      }
      // the families' signs
      const oppX = Math.sign(e1[0]) !== Math.sign(e2[0]), oppY = Math.sign(e1[1]) !== Math.sign(e2[1]);
      if (fam === 'MIX') assert.notEqual(oppX, oppY);
      if (fam === 'OPP') assert.ok(oppX && oppY);
      if (fam === 'SAME') assert.ok(!oppX && !oppY);
      // all 72 settings
      const set = settings(s);
      assert.ok(!set.some((t) => t.g === 'both'), 'none removes both');
      assert.ok(!set.some((t) => t.m1 === 1 || t.m2 === 1), 'no setting with a ×1 works');
      assert.equal(route(s, 1, 1, 1), null); assert.equal(route(s, 1, 1, -1), null);
      assert.ok(set.some((t) => t.g === 'x') && set.some((t) => t.g === 'y'), 'both routes');
      for (const t of set) {
        const opp = t.g === 'x' ? oppX : oppY;
        assert.equal(t.op, opp ? 1 : -1, 'each unknown only with its own operation');
        const { v, k, c } = left(t);
        assert.equal(k * (v === 'x' ? x0 : y0), c, 'the reduced equation gives the true value');
      }
      // the main route
      const m = s.main;
      assert.deepEqual(m, mainRoute(s));
      assert.ok(Math.max(m.m1, m.m2) <= 5, 'main ≤ ×5');
      assert.equal(pairKey(m), s.pair);
      assert.ok(Math.abs(left(m).k) <= 25 && Math.abs(m.l[2]) <= 120 && Math.abs(m.m1 * e1[2]) <= 120 && Math.abs(m.m2 * e2[2]) <= 120);
    }
  }
});

test('deck: 4,000 cards; families 50/25/25, pairs 40/30/30 (±3%), no fixed setting above 20%, no repeat within 20', () => {
  const next = makeDeck(seeded(5));
  const D = 4000, fam = {}, pair = {}, fixed = {}, sigs = [];
  for (let n = 0; n < D; n++) {
    const c = next();
    fam[c.fam] = (fam[c.fam] || 0) + 1;
    pair[c.pair] = (pair[c.pair] || 0) + 1;
    for (const t of settings(c)) { const k = `${t.m1},${t.m2},${t.op}`; fixed[k] = (fixed[k] || 0) + 1; }
    const sig = `${c.e1}|${c.e2}`;
    assert.ok(!sigs.slice(-20).includes(sig), 'repeat within 20');
    sigs.push(sig);
  }
  const near = (v, want) => Math.abs(v / D - want) <= 0.03;
  assert.ok(near(fam.MIX, 0.5) && near(fam.OPP, 0.25) && near(fam.SAME, 0.25), JSON.stringify(fam));
  assert.ok(near(pair['2&3'], 0.4) && near(pair['3&4'], 0.3) && near(pair['2&5'], 0.3), JSON.stringify(pair));
  const best = Math.max(...Object.values(fixed)) / D;
  assert.ok(best <= 0.2, `best fixed setting ${best}`);
  assert.deepEqual([...new Set(FAMS)].sort(), ['MIX', 'OPP', 'SAME']);
});

// the idea's system: 2x + 3y = 12, 5x - 2y = 11 → (3, 2); main route ×2 ×3 + → 19x = 57
const IDEA = { e1: [2, 3, 12], e2: [5, -2, 11], x0: 3, y0: 2 };
IDEA.main = mainRoute(IDEA);

test('the idea\'s system: routes, bench texts, matches', () => {
  const m = IDEA.main;
  assert.deepEqual([m.m1, m.m2, m.op, m.g], [2, 3, 1, 'y']);
  assert.deepEqual(m.l, [19, 0, 57]);
  assert.equal(lineStr(m), '19x = 57');
  assert.deepEqual(route(IDEA, 4, 6, 1).l, [38, 0, 114]);
  const sub = route(IDEA, 5, 2, -1);
  assert.deepEqual([sub.g, ...sub.l], ['x', 0, 19, 38]);
  assert.equal(lineStr(sub), '19y = 38');
  assert.deepEqual(rowTexts([4, 6, 24]), { x: '4x', y: '+ 6y', c: '24' });
  assert.deepEqual(rowTexts([15, -6, 33]), { x: '15x', y: '- 6y', c: '33' });
  assert.deepEqual(resultTexts([19, 0, 57]), { x: '19x', y: '+ 0y', c: '57' });
  assert.deepEqual(resultTexts([0, -19, -76]), { x: '0x', y: '-19y', c: '-76' });
  assert.deepEqual(matches(IDEA, 2, 3), [false, true]);
  assert.deepEqual(gone(combine(IDEA, 1, 1, 1)), null);
});

test('notes: the two wrong-operation notes (signed), the one-sided note, none on success', () => {
  // ×2 ×3 מחסרים: 6y and -6y are opposite → try adding
  assert.equal(notes(IDEA, { m1: 2, m2: 3, op: -1, run: null }),
    'המקדמים של [[y]] נגדיים עכשיו ([[6]] ו-[[-6]]). בחיסור הם לא מתבטלים: נסו לחבר.');
  // ×5 ×2 מחברים: 10x and 10x are equal → try subtracting
  assert.equal(notes(IDEA, { m1: 5, m2: 2, op: 1, run: null }),
    'המקדמים של [[x]] שווים עכשיו ([[10]] ו-[[10]]). בחיבור הם לא מתבטלים: נסו לחסר.');
  // two negatives: -3x + 2y = …, -2x + 5y = … (×2 ×3: -6 and -6 are equal)
  const NEG = { e1: [-3, 2, 1], e2: [-2, 5, 8], x0: 1, y0: 2 };
  assert.equal(notes(NEG, { m1: 2, m2: 3, op: 1, run: null }),
    'המקדמים של [[x]] שווים עכשיו ([[-6]] ו-[[-6]]). בחיבור הם לא מתבטלים: נסו לחסר.');
  // one-sided: row 1 changed 4 times in a row while ×1 stays on row 2
  assert.equal(notes(IDEA, { m1: 5, m2: 1, op: 1, run: { row: 0, n: 4 } }),
    'כפל של משוואה אחת לא מספיק כאן, כי אף מקדם אינו כפולה של המקדם שמעליו או מתחתיו. כפלו גם את המשוואה השנייה.');
  assert.match(notes(IDEA, { m1: 1, m2: 4, op: -1, run: { row: 1, n: 5 } }), /כפלו גם את המשוואה הראשונה\.$/);
  assert.equal(notes(IDEA, { m1: 5, m2: 1, op: 1, run: { row: 0, n: 3 } }), null);
  assert.equal(notes(IDEA, { m1: 1, m2: 1, op: 1, run: { row: 0, n: 8 } }), null, 'back at ×1: no one-sided note');
  assert.equal(notes(IDEA, { m1: 5, m2: 2, op: 1, run: { row: 0, n: 4 } }).includes('שווים'), true);
  assert.equal(notes(IDEA, { m1: 2, m2: 3, op: 1, run: { row: 0, n: 9 } }), null, 'no note on success');
});

test('hint and why', () => {
  assert.equal(hint(IDEA), 'רמז: הסתכלו על [[y]]. המקדמים שלו הם [[3]] ו-[[-2]]. חפשו מספר שמתחלק גם ב-[[3]] וגם ב-[[2]], למשל [[6]].');
  assert.equal(why(IDEA, IDEA.main), 'המקדמים של [[y]] הפכו ל-[[6]] ול-[[-6]], מספרים נגדיים. בחיבור [[y]] נעלם ונשאר [[19x = 57]].');
  assert.equal(why(IDEA, route(IDEA, 5, 2, -1)), 'המקדמים של [[x]] הפכו ל-[[10]] ול-[[10]], מספרים שווים. בחיסור [[x]] נעלם ונשאר [[19y = 38]].');
  assert.equal(why(IDEA, route(IDEA, 4, 6, 1)),
    'המקדמים של [[y]] הפכו ל-[[12]] ול-[[-12]], מספרים נגדיים. בחיבור [[y]] נעלם ונשאר [[38x = 114]]. אפשר גם עם מכפילים קטנים יותר: [[2]] ו-[[3]].');
  assert.equal(solveAsk(IDEA.main), 'מ-[[19x = 57]] מוצאים את [[x]], ואז מציבים באחת המשוואות ומוצאים את [[y]].');
  // a pair whose lcm is not the product
  const S46 = { e1: [4, 3, 10], e2: [6, -5, 34], x0: 4, y0: -2 };
  S46.main = mainRoute(S46);
  assert.match(hint(S46), /למשל \[\[12\]\]\.$/);
});

test('checkSolve on the idea\'s system: right, swap, one right, sign, not divided, one equation, generic, format, empty', () => {
  const m = IDEA.main;
  assert.deepEqual(checkSolve(IDEA, m, '3', '2'), { ok: true });
  assert.deepEqual(checkSolve(IDEA, m, ' 3 ', '−2'.replace('−', '')), { ok: true });
  assert.equal(checkSolve(IDEA, m, '2', '3').kind, 'swap');
  const x = checkSolve(IDEA, m, '3', '5');
  assert.deepEqual([x.kind, x.lock, x.msg], ['x', 'x', '[[x]] נכון. הציבו [[x = 3]] באחת המשוואות ומצאו את [[y]].']);
  const y = checkSolve(IDEA, m, '7', '2');
  assert.deepEqual([y.kind, y.lock], ['y', 'y']);
  const sg = checkSolve(IDEA, m, '-3', '9');
  assert.deepEqual([sg.kind, sg.msg], ['sign', 'המספר נכון, רק הסימן הפוך. בדקו שוב את [[19x = 57]].']);
  const dv = checkSolve(IDEA, m, '57', '9');
  assert.deepEqual([dv.kind, dv.msg], ['div', '[[19x = 57]] אומר ש-[[19]] פעמים [[x]] הם [[57]]. כדי למצוא את [[x]] מחלקים את שני האגפים ב-[[19]].']);
  // x = 57 and y right: the right y speaks first (it locks)
  assert.equal(checkSolve(IDEA, m, '57', '2').kind, 'y');
  // (6, 0) fits only 2x + 3y = 12
  const one = checkSolve(IDEA, m, '6', '0');
  assert.deepEqual([one.kind, one.msg], ['one', 'הזוג שכתבתם מקיים רק את המשוואה הראשונה. פתרון של מערכת מקיים את שתיהן.']);
  // (1, -3) fits only 5x - 2y = 11
  assert.match(checkSolve(IDEA, m, '1', '-3').msg, /רק את המשוואה השנייה/);
  const gen = checkSolve(IDEA, m, '4', '4');
  assert.deepEqual([gen.kind, gen.msg], ['gen', 'בדקו את החישוב: מ-[[19x = 57]] מוצאים את [[x]]. אחר כך מציבים אותו באחת המשוואות ומוצאים את [[y]].']);
  assert.deepEqual(checkSolve(IDEA, m, '', ' '), { empty: true });
  assert.deepEqual(checkSolve(IDEA, m, '3', ''), { warn: true, at: 'y', msg: 'כתבו גם את [[y]].' });
  assert.deepEqual(checkSolve(IDEA, m, '', '2'), { warn: true, at: 'x', msg: 'כתבו גם את [[x]].' });
  assert.deepEqual(checkSolve(IDEA, m, '1.5', '2'), { warn: true, at: 'x', msg: NUM_MSG });
  assert.deepEqual(checkSolve(IDEA, m, '3', 'abc'), { warn: true, at: 'y', msg: NUM_MSG });
  // the subtract route of the same system: 19y = 38
  const sub = route(IDEA, 5, 2, -1);
  assert.equal(checkSolve(IDEA, sub, '9', '38').kind, 'div');
  assert.match(checkSolve(IDEA, sub, '9', '38').msg, /מחלקים את שני האגפים ב-\[\[19\]\]\.$/);
});

test('the sign trap: -11x = 55 typed 5, -x = 4 typed 4; a negative k in "not divided"', () => {
  // 2x - 3y = -13, -5x + 2y = 27 → (-5, 1); ×2 ×3 + → -11x = 55
  const A = { e1: [2, -3, -13], e2: [-5, 2, 27], x0: -5, y0: 1 };
  const ra = route(A, 2, 3, 1);
  assert.equal(lineStr(ra), '-11x = 55');
  assert.deepEqual([checkSolve(A, ra, '5', '7').kind, checkSolve(A, ra, '5', '7').msg], ['sign', 'המספר נכון, רק הסימן הפוך. בדקו שוב את [[-11x = 55]].']);
  assert.match(checkSolve(A, ra, '55', '7').msg, /ב-\[\[-11\]\]\.$/);
  // 2x + 5y = -3, 3x + 7y = -5 → (-4, 1); ×7 ×5 − → -x = 4 (k = -1)
  const B = { e1: [2, 5, -3], e2: [3, 7, -5], x0: -4, y0: 1 };
  const rb = route(B, 7, 5, -1);
  assert.equal(lineStr(rb), '-x = 4');
  assert.equal(checkSolve(B, rb, '4', '9').kind, 'sign');
  assert.equal(checkSolve(B, rb, '-4', '1').ok, true);
  // k = 1: the line already gives the unknown (3x - 2y = 18, 4x - 3y = 25 → (4, -3); ×3 ×2 − → x = 4)
  const C = { e1: [3, -2, 18], e2: [4, -3, 25], x0: 4, y0: -3 };
  const rc = route(C, 3, 2, -1);
  assert.equal(lineStr(rc), 'x = 4');
  assert.equal(solveAsk(rc), '[[x = 4]] כבר נותן את [[x]]. מציבים אותו באחת המשוואות ומוצאים את [[y]].');
  assert.equal(checkSolve(C, rc, '7', '7').msg, 'בדקו את החישוב: [[x = 4]] כבר נותן את [[x]]. מציבים אותו באחת המשוואות ומוצאים את [[y]].');
  assert.equal(checkSolve(C, rc, '-4', '7').kind, 'sign');
  assert.equal(steps(C, rc)[2], 'עכשיו המקדמים של [[y]] שווים, לכן מחסרים את המשוואה השנייה מהראשונה: [[x = 4]]');
  const st = steps(B, rb);
  assert.equal(st[2], 'עכשיו המקדמים של [[y]] שווים, לכן מחסרים את המשוואה השנייה מהראשונה: [[-x = 4]], ולכן [[x = -4]]');
});

test('steps: the idea, both routes', () => {
  assert.deepEqual(steps(IDEA, IDEA.main), [
    'כופלים את המשוואה הראשונה ב-[[2]]: [[4x + 6y = 24]]',
    'כופלים את המשוואה השנייה ב-[[3]]: [[15x - 6y = 33]]',
    'עכשיו המקדמים של [[y]] הם מספרים נגדיים, לכן מחברים את שתי המשוואות: [[19x = 57]], ולכן [[x = 3]]',
    'מציבים [[x = 3]] במשוואה הראשונה: [[6 + 3y = 12]]',
    '[[3y = 6]], ולכן [[y = 2]]',
    'הפתרון: [[x = 3]], [[y = 2]]',
  ]);
  assert.deepEqual(steps(IDEA, route(IDEA, 5, 2, -1)).slice(2, 5), [
    'עכשיו המקדמים של [[x]] שווים, לכן מחסרים את המשוואה השנייה מהראשונה: [[19y = 38]], ולכן [[y = 2]]',
    'מציבים [[y = 2]] במשוואה הראשונה: [[2x + 6 = 12]]',
    '[[2x = 6]], ולכן [[x = 3]]',
  ]);
});

test('every generated card: traps never on a right answer, steps end with the solution, clean Hebrew', () => {
  const next = makeDeck(seeded(9));
  for (let n = 0; n < 3000; n++) {
    const s = next();
    for (const r of settings(s)) {
      assert.deepEqual(checkSolve(s, r, String(s.x0), String(s.y0)), { ok: true });
      assert.equal(checkSolve(s, r, String(s.y0), String(s.x0)).kind, 'swap');
      const st = steps(s, r);
      assert.equal(st[st.length - 1], `הפתרון: [[x = ${s.x0}]], [[y = ${s.y0}]]`);
      [...st, why(s, r), solveAsk(r)].forEach(clean);
      const { v, k, c } = left(r);
      const truth = v === 'x' ? s.x0 : s.y0;
      if (Math.abs(k) >= 2) assert.notEqual(c, truth);
    }
    clean(hint(s));
    for (let m1 = 1; m1 <= MMAX; m1++) for (let m2 = 1; m2 <= MMAX; m2++) for (const op of [1, -1]) {
      const t = notes(s, { m1, m2, op, run: { row: 0, n: 4 } });
      if (t) clean(t);
    }
  }
});

test('readNum', () => {
  assert.equal(readNum(' -12 '), -12);
  assert.equal(readNum('−12'), -12);
  assert.equal(readNum('‎5'), 5);
  assert.equal(readNum('-0'), 0);
  assert.equal(readNum('x'), null);
  assert.equal(readNum(''), null);
});
