/* node --test src/topics/systems/method-pick.test.mjs
   "איזו שיטה מתאימה?" (qtypes sy-1-1-c): every system holds at its solution and has one solution; an FS
   system is never elimination-ready, an FE system has exactly one eliminable variable and no easy
   isolation; the deck keeps its pattern and method rules; the checker's traps never fire on a right
   answer; the worked steps end with the true solution. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeR, seeded, num } from '../new/core.js';
import {
  S, E, makeFS, makeFE, makeDeck, checkPick, checkSolve, steps, lineStr, lineTerms, reduced, why, readNum, PATTERNS, NUM_MSG,
} from './method-pick.js';

const N = 5000;
const holds = ([a, b, c], x, y) => a * x + b * y === c;
const det = ([a1, b1], [a2, b2]) => a1 * b2 - a2 * b1;
const bigOk = (s) => s.eqs.flat().every((v) => Math.abs(v) <= 40);

test('FS: holds at the solution, one solution, isolated form exact, never elimination-ready', () => {
  const R = makeR(seeded(11));
  let isoY = 0, isoFirst = 0;
  for (let n = 0; n < N; n++) {
    const s = makeFS(R);
    for (const e of s.eqs) assert.ok(holds(e, s.x0, s.y0), lineStr(s, 0));
    assert.notEqual(det(...s.eqs), 0);
    // the isolated equation as shown is exact: V = m·W + b at the solution
    const v0 = s.V === 'x' ? s.x0 : s.y0, w0 = s.V === 'x' ? s.y0 : s.x0;
    assert.equal(v0, s.m * w0 + s.b);
    assert.match(lineStr(s, s.isoAt), new RegExp(`^${s.V} = `));
    // standard form: no variable has equal or opposite coefficients in the two equations
    for (const j of [0, 1]) assert.notEqual(Math.abs(s.eqs[0][j]), Math.abs(s.eqs[1][j]), `${lineStr(s, 0)} ; ${lineStr(s, 1)}`);
    // the other equation starts with a positive x-term
    assert.ok(s.eqs[1 - s.isoAt][0] > 0);
    assert.ok(bigOk(s) && s.eqs.every((e) => e[2] !== 0));
    for (const v of [s.x0, s.y0]) assert.ok(v !== 0 && v >= -5 && v <= 7);
    if (s.V === 'y') isoY++;
    if (s.isoAt === 0) isoFirst++;
  }
  assert.ok(isoY / N > 0.65 && isoY / N < 0.75, `isolated y ${isoY / N}`);
  assert.ok(isoFirst / N > 0.45 && isoFirst / N < 0.55, `isolated first ${isoFirst / N}`);
});

test('FE: exactly one eliminable variable (E), no ±1, no easy isolation, add/subtract flag, reduced equation', () => {
  const R = makeR(seeded(22));
  let add = 0;
  for (let n = 0; n < N; n++) {
    const s = makeFE(R);
    const [e1, e2] = s.eqs;
    for (const e of s.eqs) assert.ok(holds(e, s.x0, s.y0));
    assert.notEqual(det(e1, e2), 0);
    const ready = [0, 1].filter((j) => Math.abs(e1[j]) === Math.abs(e2[j]));
    assert.deepEqual(ready, [s.E === 'x' ? 0 : 1]);
    const j = ready[0];
    assert.equal(e1[j] === -e2[j], s.add);
    for (const [a, b, c] of s.eqs) {
      assert.ok(Math.abs(a) >= 2 && Math.abs(b) >= 2, 'no ±1');
      assert.ok(!((b % a === 0 && c % a === 0) || (a % b === 0 && c % b === 0)), 'isolating gives a fraction');
      assert.notEqual(c, 0);
    }
    assert.ok(e1[0] > 0, 'first equation starts with a positive x-term');
    assert.ok(bigOk(s));
    const r = reduced(s);
    const kv = s.K === 'x' ? s.x0 : s.y0;
    assert.ok(r.coef !== 0 && r.rhs === r.coef * kv);
    if (!s.add) assert.ok(r.coef > 0, 'subtracting keeps the coefficient positive');
    if (s.add) add++;
  }
  assert.ok(add / N > 0.45 && add / N < 0.55, `add ${add / N}`);
});

test('terms: a system lights up only after a pick, and only its reason', () => {
  const R = makeR(seeded(33));
  for (let n = 0; n < 500; n++) {
    const fs = makeFS(R), fe = makeFE(R);
    const hlFS = [0, 1].map((i) => lineTerms(fs, i).filter((t) => t.hl).map((t) => t.s).join(' '));
    assert.equal(hlFS[fs.isoAt], `${fs.V} =`);
    assert.equal(hlFS[1 - fs.isoAt], '');
    for (const i of [0, 1]) {
      const hl = lineTerms(fe, i).filter((t) => t.hl);
      assert.equal(hl.length, 1);
      assert.ok(hl[0].s.endsWith(fe.E));
      // the terms read back as the equation
      assert.equal(lineTerms(fe, i).map((t) => t.s).join(' '), lineStr(fe, i));
    }
    assert.equal(lineTerms(fs, fs.isoAt).map((t) => t.s).join(' '), lineStr(fs, fs.isoAt));
  }
});

test('deck: 2,000 cards, each pattern 20–30%, never twice in a row; the solved method alternates when it can', () => {
  const next = makeDeck(seeded(44));
  const counts = Object.fromEntries(PATTERNS.map((p) => [p, 0]));
  let prev = null, prevMethod = null, sides = [0, 0];
  for (let n = 0; n < 2000; n++) {
    const c = next();
    counts[c.pattern]++;
    assert.notEqual(c.pattern, prev, `card ${n}`);
    assert.deepEqual(c.systems.map((x) => x.type).join(''), c.pattern);
    const m = c.systems[c.solve].type;
    if (c.pattern[0] !== c.pattern[1] && prevMethod) assert.notEqual(m, prevMethod, `card ${n}`);
    if (c.pattern[0] === c.pattern[1]) sides[c.solve]++;
    prev = c.pattern; prevMethod = m;
  }
  for (const p of PATTERNS) assert.ok(counts[p] / 2000 >= 0.2 && counts[p] / 2000 <= 0.3, `${p} ${counts[p]}`);
  assert.ok(sides[0] / (sides[0] + sides[1]) > 0.4 && sides[0] / (sides[0] + sides[1]) < 0.6, `SS/EE side ${sides}`);
});

test('checkPick: FS → הצבה, FE → השוואת מקדמים; the texts', () => {
  const R = makeR(seeded(55));
  for (let n = 0; n < 1000; n++) {
    const fs = makeFS(R), fe = makeFE(R);
    assert.equal(checkPick(fs, S).ok, true);
    assert.equal(checkPick(fs, E).ok, false);
    assert.equal(checkPick(fe, E).ok, true);
    assert.equal(checkPick(fe, S).ok, false);
    assert.equal(checkPick(fs, E).right, S);
    assert.equal(checkPick(fe, S).right, E);
  }
  // fixed examples (brief): FS y = 2x - 5, x - 4y = 13 → (1, -3); FE 3x + 2y = 8, 5x - 2y = 8 → (2, 1)
  const fs = { type: S, V: 'y', W: 'x', m: 2, b: -5, a: 1, c: -4, d: 13, isoAt: 0, x0: 1, y0: -3, eqs: [[-2, 1, -5], [1, -4, 13]] };
  assert.equal(lineStr(fs, 0), 'y = 2x - 5');
  assert.equal(lineStr(fs, 1), 'x - 4y = 13');
  assert.equal(why(fs), '[[y]] כבר מבודד במשוואה הראשונה, אז מציבים.');
  assert.equal(checkPick(fs, E).text, 'כאן [[y]] כבר מבודד במשוואה הראשונה: [[y = 2x - 5]]. מציבים את [[2x - 5]] במקום [[y]] במשוואה השנייה, בלי לסדר ובלי לכפול.');
  const fe = { type: E, E: 'y', K: 'x', add: true, x0: 2, y0: 1, eqs: [[3, 2, 8], [5, -2, 8]] };
  assert.equal(checkPick(fe, E).text, 'המקדמים של [[y]] הם [[2]] ו-[[-2]], מספרים נגדיים: מחברים את המשוואות ו-[[y]] נעלם.');
  assert.equal(checkPick(fe, S).text, 'כאן אף נעלם לא מבודד, ובידוד ייתן שברים. אבל המקדמים של [[y]] הם [[2]] ו-[[-2]], מספרים נגדיים: מחברים את המשוואות ו-[[y]] נעלם.');
  const sub = { type: E, E: 'x', K: 'y', add: false, x0: 1, y0: 2, eqs: [[3, 5, 13], [3, -2, -1]] };
  assert.equal(why(sub), 'המקדמים של [[x]] שווים ([[3]] ו-[[3]]): מחסרים משוואה ממשוואה ו-[[x]] נעלם.');
});

test('checkSolve on y = 2x - 5, x - 4y = 13 → (1, -3): right, traps, format, empty', () => {
  const s = { type: S, V: 'y', W: 'x', m: 2, b: -5, a: 1, c: -4, d: 13, isoAt: 0, x0: 1, y0: -3, eqs: [[-2, 1, -5], [1, -4, 13]] };
  assert.deepEqual(checkSolve(s, '1', '-3'), { ok: true });
  assert.deepEqual(checkSolve(s, ' 1 ', '−3'), { ok: true });           // spaces, a real minus sign
  assert.equal(checkSolve(s, '-3', '1').kind, 'swap');
  assert.equal(checkSolve(s, '-3', '1').msg, 'המספרים נכונים, אבל התחלפו ביניהם: איזה מהם הוא [[x]] ואיזה [[y]]?');
  const xo = checkSolve(s, '1', '4');
  assert.equal(xo.kind, 'x'); assert.equal(xo.lock, 'x');
  assert.equal(xo.msg, '[[x]] נכון. הציבו [[x = 1]] באחת המשוואות ומצאו את [[y]].');
  const yo = checkSolve(s, '6', '-3');
  assert.equal(yo.kind, 'y'); assert.equal(yo.lock, 'y');
  assert.equal(yo.msg, '[[y]] נכון. הציבו [[y = -3]] באחת המשוואות ומצאו את [[x]].');
  // (0, -5) fits the first equation only; (5, -2) fits the second only
  assert.equal(checkSolve(s, '0', '-5').kind, 'one');
  assert.equal(checkSolve(s, '0', '-5').msg, 'הזוג שכתבתם מקיים רק את המשוואה הראשונה. פתרון של מערכת מקיים את שתיהן.');
  assert.match(checkSolve(s, '5', '-2').msg, /רק את המשוואה השנייה/);
  const g = checkSolve(s, '2', '2');
  assert.equal(g.kind, 'gen'); assert.equal(g.lock, null);
  assert.equal(g.msg, 'בדקו את ההצבה: כתבו את [[2x - 5]] במקום [[y]] במשוואה השנייה, בתוך סוגריים.');
  assert.deepEqual(checkSolve(s, 'a', '2'), { warn: true, at: 'x', msg: NUM_MSG });
  assert.deepEqual(checkSolve(s, '1', '2.5'), { warn: true, at: 'y', msg: NUM_MSG });
  assert.deepEqual(checkSolve(s, '1', ''), { warn: true, at: 'y', msg: 'כתבו גם את [[y]].' });
  assert.deepEqual(checkSolve(s, '  ', '3'), { warn: true, at: 'x', msg: 'כתבו גם את [[x]].' });
  assert.deepEqual(checkSolve(s, '', ' '), { empty: true });
  // isolated equation second: "השנייה / הראשונה" swap in every text
  const s2 = { ...s, isoAt: 1, eqs: [[1, -4, 13], [-2, 1, -5]] };
  assert.equal(checkSolve(s2, '2', '2').msg, 'בדקו את ההצבה: כתבו את [[2x - 5]] במקום [[y]] במשוואה הראשונה, בתוך סוגריים.');
  assert.equal(checkSolve(s2, '0', '-5').msg, 'הזוג שכתבתם מקיים רק את המשוואה השנייה. פתרון של מערכת מקיים את שתיהן.');
  assert.equal(why(s2), '[[y]] כבר מבודד במשוואה השנייה, אז מציבים.');
});

test('checkSolve: FE hints (adding, subtracting with the card\'s own terms)', () => {
  const add = { type: E, E: 'y', K: 'x', add: true, x0: 2, y0: 1, eqs: [[3, 2, 8], [5, -2, 8]] };
  assert.equal(checkSolve(add, '3', '3').msg, 'בדקו את החיבור: [[2y]] ו-[[-2y]] מתבטלים, ונשארת משוואה עם [[x]] בלבד.');
  // 3x + 5y = 13, 3x - 2y = -1 → (1, 2); subtracting: 5y - (-2y) = 7y
  const sub = { type: E, E: 'x', K: 'y', add: false, x0: 1, y0: 2, eqs: [[3, 5, 13], [3, -2, -1]] };
  assert.equal(checkSolve(sub, '4', '4').msg, 'בדקו את החיסור: מחסרים איבר מאיבר, וגם את המספרים שמימין. שימו לב לסימנים: [[5y - (-2y) = 7y]].');
  // the other direction: 3x - 2y = -1, 3x + 5y = 13 → the first is subtracted from the second
  const flip = { ...sub, eqs: [[3, -2, -1], [3, 5, 13]] };
  assert.equal(reduced(flip).flip, true);
  assert.match(checkSolve(flip, '4', '4').msg, /\[\[5y - \(-2y\) = 7y\]\]/);
  assert.match(steps(flip)[0], /מחסרים את המשוואה הראשונה מהשנייה: \[\[7y = 14\]\], ולכן \[\[y = 2\]\]/);
});

test('traps never fire on the right answer; every generated system\'s steps end with its solution', () => {
  const next = makeDeck(seeded(66));
  for (let n = 0; n < 4000; n++) {
    const c = next();
    for (const s of c.systems) {
      assert.deepEqual(checkSolve(s, String(s.x0), String(s.y0)), { ok: true });
      const st = steps(s);
      assert.equal(st[st.length - 1], `הפתרון: [[x = ${num(s.x0)}]], [[y = ${num(s.y0)}]]`);
      assert.ok(!st.join(' ').includes('NaN') && !st.join(' ').includes('undefined'));
      // a wrong pair always gets a message
      const w = checkSolve(s, String(s.x0 + 1), String(s.y0 + 1));
      assert.equal(w.ok, false); assert.ok(w.msg.length > 10);
    }
  }
});

test('steps: the fixed examples', () => {
  const fs = { type: S, V: 'y', W: 'x', m: 2, b: -5, a: 1, c: -4, d: 13, isoAt: 0, x0: 1, y0: -3, eqs: [[-2, 1, -5], [1, -4, 13]] };
  assert.deepEqual(steps(fs), [
    'מציבים את הביטוי של [[y]] במשוואה השנייה: [[x - 4(2x - 5) = 13]]',
    'פותחים סוגריים ומכנסים: [[-7x + 20 = 13]]',
    '[[-7x = -7]], ולכן [[x = 1]]',
    'מציבים בחזרה: [[y = 2 * 1 - 5 = -3]]',
    'הפתרון: [[x = 1]], [[y = -3]]',
  ]);
  // isolated x, second: 3x + 4y = 10 ; x = 3y - 1 → (2, 1)
  const fx = { type: S, V: 'x', W: 'y', m: 3, b: -1, a: 4, c: 3, d: 10, isoAt: 1, x0: 2, y0: 1, eqs: [[3, 4, 10], [1, -3, -1]] };
  assert.equal(lineStr(fx, 1), 'x = 3y - 1');
  assert.deepEqual(steps(fx), [
    'מציבים את הביטוי של [[x]] במשוואה הראשונה: [[3(3y - 1) + 4y = 10]]',
    'פותחים סוגריים ומכנסים: [[13y - 3 = 10]]',
    '[[13y = 13]], ולכן [[y = 1]]',
    'מציבים בחזרה: [[x = 3 * 1 - 1 = 2]]',
    'הפתרון: [[x = 2]], [[y = 1]]',
  ]);
  const fe = { type: E, E: 'y', K: 'x', add: true, x0: 2, y0: 1, eqs: [[3, 2, 8], [5, -2, 8]] };
  assert.deepEqual(steps(fe), [
    'המקדמים של [[y]] הם מספרים נגדיים, לכן מחברים את שתי המשוואות: [[8x = 16]], ולכן [[x = 2]]',
    'מציבים [[x = 2]] במשוואה הראשונה: [[6 + 2y = 8]]',
    '[[2y = 2]], ולכן [[y = 1]]',
    'הפתרון: [[x = 2]], [[y = 1]]',
  ]);
});

test('readNum', () => {
  assert.equal(readNum('−4'), -4);
  assert.equal(readNum('-0'), 0);
  assert.equal(readNum('007'), 7);
  assert.equal(readNum('‎-3'), -3);
  assert.equal(readNum('3-'), null);
  assert.equal(readNum('x=3'), null);
});
