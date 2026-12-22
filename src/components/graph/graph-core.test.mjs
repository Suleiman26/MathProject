/* the shared graph step: node --test src/components/graph/graph-core.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { tap, drag, drop, full, placed, checkSet, checkOrder, frame, guides, texts, pieces, missing, same, inside, lineOf, lineAt, onLine, sameLine, lineFrom, markOn, need, ownOf, NOTE, W, DOT, paraOf, paraFrom, paraAt, samePara, noPara, badLine } from './graph-core.js';
import { picture } from './graph-testkit.mjs';

const S = { n: 3 }, O = { n: 3, order: true }, WIN = [[-5, 5], [-5, 5]];
test('hands: put, delete, full, given', () => {
  let r = tap([], [1, 2], S); assert.deepEqual([r.val, r.did], [[[1, 2]], 'put']);
  r = tap([[1, 2], [3, 3]], [1, 2], S); assert.deepEqual([r.val, r.did], [[[3, 3]], 'drop']);
  const v = [[1, 2], [3, 3], [0, 0]]; r = tap(v, [4, 4], S); assert.equal(r.val, v); assert.equal(r.did, 'full'); assert.ok(full(v, 3));
  r = tap([[1, 2]], [4, 4], { n: 1 }); assert.deepEqual([r.val, r.did], [[[4, 4]], 'move']);
  r = tap([], [4, 4], { n: 1, blocked: [[4, 4]] }); assert.deepEqual([r.val, r.did], [[], 'given']);
});
test('order: a deleted point leaves its number free, the next tap fills it', () => {
  const v = [[1, 1], [2, 2], [3, 3]], d = tap(v, [2, 2], O).val; assert.deepEqual(d, [[1, 1], null, [3, 3]]);
  assert.equal(placed(d).length, 2); assert.deepEqual(tap(d, [4, 0], O).val, [[1, 1], [4, 0], [3, 3]]);
  assert.deepEqual(drop(d, 2, true), [[1, 1]]); assert.deepEqual(drop(v, 1, false), [[1, 1], [3, 3]]); assert.equal(v.length, 3);
});
test('drag: never onto another point', () => {
  const v = [[1, 1], [2, 2]]; assert.deepEqual(drag(v, 0, [0, 3], {}), [[0, 3], [2, 2]]); assert.equal(drag(v, 0, [2, 2], {}), v);
  assert.equal(drag(v, 0, [1, 1], {}), v); assert.equal(drag(v, 0, [4, 4], { blocked: [[4, 4]] }), v);
});
test('checks: the ✕ is on the earliest wrong point, more = the others', () => {
  const say = (p, i) => `${p}/${i}`;
  assert.deepEqual(checkSet([[1, 1], [9, 9], [8, 8]], [[1, 1], [2, 2], [3, 3]], say), { msg: '9,9/1', bad: { p: [9, 9], i: 1 }, more: 1 });
  assert.ok(checkSet([[3, 3], [1, 1]], [[1, 1], [3, 3]], say).ok); assert.equal(checkOrder([[3, 3], [1, 1]], [[1, 1], [3, 3]], say).bad.i, 0);
  assert.equal(missing([], 3), NOTE.first(3)); assert.equal(missing([[1, 1], null, [2, 2]], 3), NOTE.some(2, 3)); assert.equal(missing([[1, 1]], 1), null);
});
test('frame: a tap up to 0.49 of a cell off is still right; the strip outside goes to the edge', () => {
  const f = frame(WIN); assert.ok(f.u === 26 && f.H === W);
  for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) for (const [a, b] of [[0, 0], [10, 0], [-10, 0], [0, 10], [0, -10], [9, -9]]) assert.deepEqual(f.snap([f.X(x) + a, f.Y(y) + b]), [x, y]);
  assert.deepEqual(f.snap([0, 0]), [-5, 5]); assert.deepEqual(f.snap([288, 288]), [5, -5]); assert.ok(!Object.is(f.snap([f.X(0) - 3, f.Y(0) + 3])[0], -0));
  assert.ok(frame([[-1, 10], [-2, 8]]).u > 23.6 && frame([[-6, 6], [-6, 6]]).u > 21.5);
});
test('one or two points anywhere: every number still stands, clear of the points; guides never cross a number', () => {
  const f = frame(WIN), all = []; for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) all.push([x, y]);
  for (const p of all) {
    picture(WIN, [], [p], String(p));
    const T = texts(f, { dots: [p] });
    for (const [a, b] of guides(f, p, T.nums)) for (let k = 0; k <= 40; k++) { const q = [a[0] + ((b[0] - a[0]) * k) / 40, a[1] + ((b[1] - a[1]) * k) / 40]; for (const n of T.nums) assert.ok(q[0] < n.box[0] - 1 || q[0] > n.box[2] + 1 || q[1] < n.box[1] - 1 || q[1] > n.box[3] + 1, `${p} ${n.axis}${n.v}`); }
  }
  for (let i = 0; i < all.length; i += 3) for (let k = i + 1; k < all.length; k += 4) picture(WIN, [], [all[i], all[k]], `${all[i]} ${all[k]}`);
});
test('shapes: cut cleanly at the window', () => {
  const [run] = pieces({ kind: 'line', m: 2, b: 1 }, WIN); assert.ok(Math.abs(run[0][1] + 5) < 1e-6 && Math.abs(run[run.length - 1][1] - 5) < 1e-6);
  const par = pieces({ kind: 'curve', f: (x) => x * x - 4 }, WIN); assert.equal(par.length, 1); assert.ok(Math.abs(par[0][0][0] + 3) < 0.01);
  assert.equal(pieces({ kind: 'curve', f: (x) => 6 - x * x / 100 }, WIN).length, 0); assert.equal(pieces({ kind: 'curve', f: (x) => -x * x + 9 }, WIN).length, 2);
  assert.deepEqual(pieces({ kind: 'poly', pts: [[0, 0], [1, 1], [2, 0]], close: true }, WIN)[0].length, 4); assert.equal(pieces({ kind: 'poly', pts: [[0, 0]] }, WIN).length, 0);
  picture(WIN, [{ kind: 'curve', f: (x) => x * x - 4 }, { kind: 'up', x: 1 }], [], 'curve + axis');
});
test('a line through any two points, any scribble of the student: no number vanishes, off every point; a line is cut exactly', () => {
  let seed = 11; const R = (k) => { seed = (seed * 1664525 + 1013904223) >>> 0; return Math.floor((seed / 4294967296) * k); };
  let over = 0, all = 0;
  for (const win of [[[-5, 5], [-5, 5]], [[-6, 6], [-6, 6]], [[-2, 8], [-3, 7]]]) for (let t = 0; t < 900; t++) {
    const [[x0, x1], [y0, y1]] = win, f = frame(win), n = 2 + (t % 4), p = [];
    while (p.length < n) { const q = [x0 + R(x1 - x0 + 1), y0 + R(y1 - y0 + 1)]; if (!p.some((z) => same(z, q))) p.push(q); }
    const [a, b] = p, m = (b[1] - a[1]) / (b[0] - a[0]), s = n > 2 ? { kind: 'poly', pts: p, close: true } : a[0] === b[0] ? { kind: 'up', x: a[0] } : { kind: 'line', m, b: a[1] - m * a[0] };
    const T = texts(f, { shapes: [s], dots: p }); all++; if (T.nums.some((k) => k.over)) over++;
    assert.deepEqual(T.lost, [], JSON.stringify([win, p])); assert.equal(T.nums.length, x1 - x0 + y1 - y0);
    if (n === 2) { const [run] = pieces(s, win); assert.equal(run.length, 2); for (const q of run) { assert.ok(inside(win, q, -1e-9)); assert.ok(q[0] === x0 || q[0] === x1 || Math.abs(q[1] - y0) < 1e-9 || Math.abs(q[1] - y1) < 1e-9); } }
  }
  console.log('numbers across a line in', over, 'of', all, 'random drawings'); assert.ok(over / all < 0.01);
});
test('line mode: a line from two points, kept in whole numbers', () => {
  const l = lineOf([3, 4], [0, -2]); assert.deepEqual([l.m, l.b, l.dy, l.dx], [2, -2, 6, 3]); assert.deepEqual(lineAt(l, 1), [0, 3]);
  assert.ok(onLine(l, [1, 0]) && !onLine(l, [1, 1])); assert.ok(sameLine(l, lineOf([2, 2], [1, 0]))); assert.ok(!sameLine(l, lineOf([2, 3], [1, 1])));
  const u = lineOf([2, 5], [2, -1]); assert.equal(u.kind, 'up'); assert.equal(lineAt(u, 2), null); assert.ok(sameLine(u, lineOf([2, 0], [2, 1])) && !sameLine(u, lineOf([3, 0], [3, 1])) && !sameLine(u, l)); assert.ok(onLine(u, [2, 9]) && !onLine(u, [1, 9]));
  assert.equal(lineFrom([[1, 1]]), null); assert.equal(lineFrom([[1, 1], [2, 2]]).m, 1); assert.equal(lineFrom([[2, 2]], [1, 1]).m, 1); assert.equal(lineFrom([], [1, 1]), null);
  assert.deepEqual([need({}), need({ n: 3 }), need({ line: true }), need({ line: true, pin: [1, 1] })], [1, 3, 2, 1]);
  assert.deepEqual([NOTE.moreThen(1), NOTE.moreThen(2)], ['בבדיקה הייתה עוד נקודה שלא במקום', 'בבדיקה היו עוד 2 נקודות שלא במקום']);
  assert.equal(ownOf({}, [[1, 1], [2, 2]]).length, 0); assert.equal(ownOf({ line: true }, [[1, 1]]).length, 0); assert.equal(ownOf({ line: true }, [[1, 1], [2, 2]])[0].tone, 'own');
});
test('the ✕ of a wrong line: on the line, inside the picture, clear of the points; every number still stands', () => {
  const f = frame(WIN), all = []; for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) all.push([x, y]);
  for (let i = 0; i < all.length; i += 2) for (let k = i + 1; k < all.length; k += 3) {
    const v = [all[i], all[k]], l = lineOf(...v), q = markOn(f, l, v); assert.ok(q, String(v));
    for (const p of v) assert.ok(Math.hypot(q[0] - f.X(p[0]), q[1] - f.Y(p[1])) > 2 * DOT + 3, `${v}`);
    picture(WIN, [{ ...l, tone: 'bad' }], v, String(v), true);
  }
});
test('still: a number has one place whatever is drawn, never under a point, always on its side of the axis', () => {
  let gone = 0, all = 0;
  for (const win of [[[-7, 3], [-9, 2]], [[-3, 7], [-6, 4]], [[-1, 10], [-1, 7]]]) for (const still of ['left', 'right']) {
    const f = frame(win), T0 = texts(f, { still }), ox = f.X(0), at = (n) => `${n.axis}${n.v}`, home = new Map(T0.nums.map((n) => [at(n), n]));
    assert.equal(T0.nums.length, win[0][1] - win[0][0] + win[1][1] - win[1][0]); assert.ok(T0.nums.every((n) => n.axis === 'x' || (still === 'left' ? n.box[2] < ox : n.box[0] > ox)));
    for (const [i, a] of T0.nums.entries()) for (const b of T0.nums.slice(i + 1)) assert.ok(a.box[0] >= b.box[2] + 1 || b.box[0] >= a.box[2] + 1 || a.box[1] >= b.box[3] + 1 || b.box[1] >= a.box[3] + 1, `${win} ${at(a)} ${at(b)}`);
    for (let x = win[0][0]; x <= win[0][1]; x++) for (let y = win[1][0]; y <= win[1][1]; y++) {
      const T = texts(f, { still, dots: [[x, y]], shapes: [{ kind: 'line', m: 2, b: 1 }] }); all++; gone += T.hidden.length;
      assert.ok(T.hidden.length <= 1 && T.nums.length + T.hidden.length === T0.nums.length); T.nums.forEach((n) => assert.deepEqual(n, home.get(at(n))));
    }
  }
  console.log(`still: a number left out for ${gone} of ${all} single points`);
});
test('still with a least unit of 26: no number is ever left out, under any two points; a letter and the ✕ keep clear of the numbers', () => {
  let tight = 0, sum = 0;
  for (const win of [[[-4, 4], [-9, 2], 26], [[-4, 4], [-1, 10], 26], [[-5, 5], [-5, 5]]]) for (const still of ['left', 'right']) {
    const f = frame(win), full = texts(f, { still }).nums.length, all = []; assert.equal(f.u, 26); assert.equal(f.H, 26 * (win[1][1] - win[1][0]) + 28);
    for (let x = win[0][0]; x <= win[0][1]; x++) for (let y = win[1][0]; y <= win[1][1]; y++) all.push([x, y]);
    for (let i = 0; i < all.length; i++) for (let k = i + 1; k < all.length; k += 5) {
      const v = [all[i], all[k]], l = { ...lineOf(...v), tone: 'bad' }, T = texts(f, { still, dots: v }), q = markOn(f, l, v, still);
      assert.deepEqual(T.hidden, []); assert.equal(T.nums.length, full); assert.ok(q, `no ✕ for ${v}`);
      const air = Math.min(...T.nums.map((n) => Math.hypot(Math.max(n.box[0] - q[0], 0, q[0] - n.box[2]), Math.max(n.box[1] - q[1], 0, q[1] - n.box[3])))); sum++; if (air < 9.5) tight++; assert.ok(air >= 7.5, `the ✕ on a number for ${v}: ${air}`);
    }
  }
  console.log(`still: the ✕ nearer than 2px to a number in ${tight} of ${sum}`); assert.ok(tight / sum < 0.01);
});
test('`parabola`: whole numbers all the way, the same parabola through any of its points, notes for what is not one', () => {
  const f = paraOf([1, 4], [3, 0]); assert.equal(f.a, -1); assert.deepEqual(paraAt(f, 0), [12, 4]); assert.ok(samePara(f, paraOf([1, 4], [0, 3])) && samePara(f, paraOf([1, 4], [-2, -5])) && !samePara(f, paraOf([1, 4], [3, 1])));
  assert.equal(paraOf([1, 4], [1, 0]), null); assert.equal(paraOf([1, 4], [3, 4]), null); assert.equal(paraFrom([[1, 4]]), null); assert.equal(paraFrom([null, [1, 4]]), null);
  assert.deepEqual([noPara([]), noPara([null, [1, 1]]), noPara([[1, 4]]), noPara([[1, 4], [3, 4]]), noPara([[1, 4], [1, 0]]), noPara([[1, 4], [3, 0]])], [NOTE.noTurn, NOTE.noTurn, NOTE.noOther, NOTE.level, NOTE.above, null]);
  assert.equal(need({ parabola: true }), 2); assert.equal(ownOf({ parabola: true }, [[1, 4], [3, 0]])[0].tone, 'own'); assert.deepEqual(ownOf({ parabola: true }, [[1, 4], null]), []);
  assert.equal(tap([[1, 4], [3, 0]], [1, 4], { n: 2, order: true }).val[0], null);          // the turning point deleted: the other point stays the second
});
test('kind para: its tip is on the path, both arms end at the frame, nothing outside; its ✕ is on it and off the points', () => {
  for (let h = -5; h <= 5; h++) for (let k = -5; k <= 5; k++) for (const [x, y] of [[-4, 2], [0, -5], [3, 5], [5, 0], [h + 1, k + 1], [h - 2, k - 1]]) {
    const s = paraOf([h, k], [x, y]); if (!s || !inside(WIN, [x, y])) continue;
    const runs = pieces(s, WIN); assert.ok(runs.length === 1 && runs[0].some((q) => same(q, [h, k]) || Math.hypot(q[0] - h, q[1] - k) < 1e-9)); runs[0].forEach((q) => assert.ok(inside(WIN, q, -1e-9)));
    for (const q of [runs[0][0], runs[0].at(-1)]) assert.ok(Math.min(5 - Math.abs(q[0]), 5 - Math.abs(q[1])) < 1e-6);
    const f = frame(WIN), at = markOn(f, s, [[h, k], [x, y]], 'left'); if (at) for (const p of [[h, k], [x, y]]) assert.ok(Math.hypot(at[0] - f.X(p[0]), at[1] - f.Y(p[1])) > DOT);
  }
  const part = pieces({ kind: 'para', h: 0, k: -4, a: 1, from: -2, to: 2 }, WIN)[0]; assert.deepEqual([part[0], part.at(-1)], [[-2, 0], [2, 0]]); assert.equal(pieces({ kind: 'para', h: 0, k: -4, a: 1, from: 6, to: 9 }, WIN).length, 0);
  assert.equal(pieces({ kind: 'para', h: 0, k: -7, a: 1 }, WIN).length, 2);
});
test('`rail`: only the x axis has numbers; `toggle`: the note names both words', () => {
  const T = texts(frame(WIN), { still: 'left', rail: true, dots: [[2, 0]] }); assert.ok(T.nums.length === 10 && T.nums.every((n) => n.axis === 'x') && !T.hidden.length);
  assert.equal(NOTE.way(['ישרה', 'הפוכה']), 'בחרו גם: ישרה או הפוכה'); assert.deepEqual(ownOf({ own: (p, up) => [up] }, [[1, 0]], true), [true]); assert.ok(badLine('x').bad.line);
});
test("the dot grid (still 'off'): no numbers at all, the other two sides as before", () => {
  const f = frame([[0, 7], [0, 6]]), T = texts(f, { dots: [[2, 1]], still: 'off' });
  assert.deepEqual([T.nums, T.hidden], [[], []]); assert.ok(texts(f, { dots: [[2, 1]], still: 'left' }).nums.length > 8 && f.u > 35);
});
