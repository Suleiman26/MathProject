/* linear-function generator audit (improve pass 2026-12-11).
   Mirrors each chapter's generator from src/topics/linear-function/Topic.jsx and checks N cases:
   node design/improve/linear-function/gen-check.mjs [N]   (BEFORE=1 → the old ch.8 generator) */
import { parseEquation, checkGoal, toNum } from '../../../src/components/eqbox/eq-core.js';
const N = +process.argv[2] || 2000;
const BEFORE = !!process.env.BEFORE;
const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const rndNonZero = (a, b) => { let v; do v = rnd(a, b); while (v === 0); return v; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const G = [-8, 8];
const fails = {}; const stat = {};
const fail = (ch, msg) => { (fails[ch] ||= []).push(msg); };
const inc = (ch, k) => { stat[ch] ||= {}; stat[ch][k] = (stat[ch][k] || 0) + 1; };

// ch1 — three distinct points
for (let i = 0; i < N; i++) {
  const pts = []; while (pts.length < 3) { const x = rnd(-6, 6), y = rnd(-6, 6); if (!pts.some((p) => p.x === x && p.y === y)) pts.push({ x, y }); }
  if (pts.some((p) => p.x === 0 || p.y === 0)) inc('ch1', 'a point on an axis');
  let close = false;
  for (let a = 0; a < 3; a++) for (let b = a + 1; b < 3; b++) if (pts[a].y === pts[b].y && Math.abs(pts[a].x - pts[b].x) <= 1) close = true;
  if (close) inc('ch1', 'two points side by side (labels may touch)');
}
// ch2 — plot a point: target in −6..6
// ch "5. חישוב שיפוע"
function genSlope() {
  const x1 = rnd(-5, 2), x2 = x1 + rnd(1, 4); const m_num = rndNonZero(-4, 4); const m_den = Math.random() < 0.4 ? 2 : 1;
  const y1 = rnd(-4, 4); const dy = m_num * (x2 - x1); if (dy % m_den !== 0) return genSlope();
  const y2 = y1 + dy / m_den; if (y2 < G[0] || y2 > G[1]) return genSlope();
  return { A: { x: x1, y: y1 }, B: { x: x2, y: y2 }, mN: m_num, mD: m_den };
}
for (let i = 0; i < N; i++) {
  const q = genSlope(); const m = (q.B.y - q.A.y) / (q.B.x - q.A.x);
  if (Math.abs(m - q.mN / q.mD) > 1e-9) fail('ch5-slope', `slope ${m} vs ${q.mN}/${q.mD}`);
  if (q.A.x === q.B.x) fail('ch5-slope', 'vertical');
  inc('ch5-slope', Number.isInteger(m) ? 'whole slope' : 'half slope');
  if (q.A.x < q.B.x) inc('ch5-slope', 'A left of B');
}
// ch7 — identify m, b from the shown equation
const sgn = (b) => (b > 0 ? ` + ${b}` : b < 0 ? ` - ${-b}` : '');
const mPart = (m) => (m === 1 ? 'x' : m === -1 ? '-x' : `${m}x`);
function gen7() {
  const m = rndNonZero(-5, 5), b = rnd(-6, 6);
  if (BEFORE) return { m, b, s: `y = ${mPart(m)}${sgn(b)}` };
  const flip = b !== 0 && Math.random() < 0.3;   // y = b + mx
  const s = flip ? `y = ${b} ${m < 0 ? '-' : '+'} ${Math.abs(m) === 1 ? '' : Math.abs(m)}x` : `y = ${mPart(m)}${sgn(b)}`;
  return { m, b, s, flip };
}
for (let i = 0; i < N; i++) {
  const q = gen7();
  const r = checkGoal(parseEquation(q.s).eq, 'slope');
  if (!r || toNum(r.m) !== q.m || toNum(r.b) !== q.b) fail('ch7', `${q.s} → ${r && [toNum(r.m), toNum(r.b)]}`);
  inc('ch7', q.flip ? 'y = b + mx' : q.b === 0 ? 'y = mx' : 'y = mx + b');
}
// ch8 — the equation must NOT already be y = mx + b, and it must describe the line y = mx + b
function rqEq(left, right) {
  const side = (ts) => ts.map((t, i) => { const a = Math.abs(t.num), s = t.num < 0 ? '-' : (i ? '+' : ''); return t.type === 'const' ? `${s}${a}` : `${s}${a === 1 ? '' : a}${t.type}`; }).join('');
  return `${side(left)}=${side(right)}`;
}
function variants8(m, b, T, ensure) {
  if (BEFORE) return [
    () => ({ left: ensure([T('y', 1), T('x', -m)].filter(Boolean)), right: ensure([T('const', b)].filter(Boolean)) }),
    () => ({ left: ensure([T('x', -m), T('y', 1)].filter(Boolean)), right: ensure([T('const', b)].filter(Boolean)) }),
    () => ({ left: ensure([T('y', 1)].filter(Boolean)), right: ensure([T('const', b), T('x', m)].filter(Boolean)) }),
    () => ({ left: ensure([T('y', -1)].filter(Boolean)), right: ensure([T('x', -m), T('const', -b)].filter(Boolean)) }),
    () => ({ left: ensure([T('y', 2)].filter(Boolean)), right: ensure([T('x', 2 * m), T('const', 2 * b)].filter(Boolean)) }),
  ];
  const k = pick([2, 3]);
  const c = rndNonZero(-5, 5);   // a number added to both sides (keeps y = b + mx from being sorted already)
  return [
    () => ({ left: ensure([T('y', 1), T('x', -m)].filter(Boolean)), right: ensure([T('const', b)].filter(Boolean)) }),
    () => ({ left: ensure([T('x', -m), T('y', 1)].filter(Boolean)), right: ensure([T('const', b)].filter(Boolean)) }),
    () => ({ left: ensure([T('y', 1), T('const', c)].filter(Boolean)), right: ensure([T('const', b + c), T('x', m)].filter(Boolean)) }),
    () => ({ left: ensure([T('y', -1)].filter(Boolean)), right: ensure([T('x', -m), T('const', -b)].filter(Boolean)) }),
    () => ({ left: ensure([T('y', k)].filter(Boolean)), right: ensure([T('x', k * m), T('const', k * b)].filter(Boolean)) }),
    () => ({ left: ensure([T('x', m), T('y', -1)].filter(Boolean)), right: ensure([T('const', -b)].filter(Boolean)) }),
  ];
}
function gen8() {
  const m = rndNonZero(-5, 5); const b = rnd(-6, 6);
  const T = (type, num) => (num === 0 ? null : { type, num });
  const ensure = (s) => (s.length ? s : [{ type: 'const', num: 0 }]);
  const v = variants8(m, b, T, ensure);
  const i = rnd(0, v.length - 1);
  return { m, b, i, ...v[i]() };
}
const seen8 = new Set();
for (let i = 0; i < N; i++) {
  const q = gen8(); const s = rqEq(q.left, q.right); seen8.add(s);
  const p = parseEquation(s); if (!p.ok) { fail('ch8', `parse ${s}`); continue; }
  inc('ch8', 'variant ' + q.i);
  if (checkGoal(p.eq, 'slope')) { fail('ch8', `already y = mx + b at the start: ${s} (variant ${q.i})`); continue; }
  const val = (side, x, y) => side.reduce((a, t) => a + t.num * (t.type === 'x' ? x : t.type === 'y' ? y : 1), 0);
  for (const x of [-3, 0, 2, 5]) { const y = q.m * x + q.b; if (val(q.left, x, y) !== val(q.right, x, y)) fail('ch8', `${s} not true on y = ${q.m}x + ${q.b} at x=${x}`); }
  for (const x of [1, 4]) { const y = q.m * x + q.b + 1; if (val(q.left, x, y) === val(q.right, x, y)) fail('ch8', `${s} true off the line`); }
  if (/(^|=)\+/.test(s) || /(^|[=+-])0[xy]/.test(s) || /[+-]0($|=|\D)/.test(s)) fail('ch8', `ugly ${s}`);
}
stat.ch8 && (stat.ch8['different equations'] = seen8.size);
// ch9 — slope + point
function gen9() { const m_n = rndNonZero(-4, 4); const b = rnd(-5, 5); const px = rnd(-4, 4); const py = m_n * px + b; if (py < G[0] + 1 || py > G[1] - 1) return gen9(); return { px, py, m_n, b }; }
for (let i = 0; i < N; i++) {
  const q = gen9(); if (q.py !== q.m_n * q.px + q.b) fail('ch9', 'point not on line');
  const leftC = -q.py, rightC = -(q.m_n * q.px);
  if (leftC === 0) inc('ch9', 'y₁ = 0 (the opened equation is already y = mx + b)');
  if (rightC - leftC !== q.b) fail('ch9', 'b mismatch');
  let more = 0; for (let x = -8; x <= 8; x++) { const y = q.m_n * x + q.b; if (y >= -8 && y <= 8 && x !== q.px) more++; }
  if (!more) fail('ch9', `no second point for m=${q.m_n}, b=${q.b}`);
}
// ch10 — two points
function gen10() { const m_n = rndNonZero(-4, 4); const b = rnd(-5, 5); let x1, x2; if (BEFORE) { x1 = rnd(-5, -1); x2 = rnd(1, 5); } else do { x1 = rnd(-5, 4); x2 = rnd(-4, 5); } while (x2 <= x1); const y1 = m_n * x1 + b, y2 = m_n * x2 + b; if (y1 < G[0] + 1 || y1 > G[1] - 1 || y2 < G[0] + 1 || y2 > G[1] - 1) return gen10(); return { x1, y1, x2, y2, m_n, b }; }
const seen10 = new Set();
for (let i = 0; i < N; i++) {
  const q = gen10(); if ((q.y2 - q.y1) / (q.x2 - q.x1) !== q.m_n) fail('ch10', 'slope'); seen10.add(`${q.m_n},${q.b}`);
  if (q.y1 === 0) inc('ch10', 'y_A = 0'); if (q.x1 >= 0 || q.x2 <= 0) inc('ch10', 'both points on one side of the y-axis'); if (q.x1 >= q.x2) fail('ch10', 'A not left of B');
}

// ch.6 › משוואה וגרף, "pick the graph" (mirror of genPick in LineGraphPractice.jsx): 4 different lines, one right, all visible in −5…5
const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
function genPick() {
  const m = rndNonZero(-3, 3), b = rnd(-4, 4);
  const key = (o) => `${o.m},${o.b}`; const ok = (o) => o.m !== 0 && Math.abs(o.m) <= 3 && Math.abs(o.b) <= 4;
  const seen = new Set([key({ m, b })]); const out = [];
  const add = (o) => { if (out.length < 3 && ok(o) && !seen.has(key(o))) { seen.add(key(o)); out.push(o); } };
  add({ m: -m, b }); if (b !== 0) add({ m, b: -b }); else add({ m, b: b + (Math.random() < 0.5 ? 2 : -2) });
  if (b !== 0 && Math.random() < 0.6) add({ m: b, b: m });
  for (const o of shuffle([{ m: m + 1, b }, { m: m - 1, b }, { m, b: b + 2 }, { m, b: b - 2 }, { m: -m, b: -b }, { m: m * 2, b }])) add(o);
  return { m, b, opts: shuffle([{ m, b, right: true }, ...out]) };
}
for (let i = 0; i < N; i++) {
  const q = genPick();
  if (q.opts.length !== 4) fail('ch6-pick', `only ${q.opts.length} graphs for m=${q.m}, b=${q.b}`);
  if (q.opts.filter((o) => o.m === q.m && o.b === q.b).length !== 1) fail('ch6-pick', 'not exactly one right');
  if (new Set(q.opts.map((o) => o.m + ',' + o.b)).size !== q.opts.length) fail('ch6-pick', 'two equal graphs');
  if (q.opts.some((o) => Math.abs(o.b) > 5)) fail('ch6-pick', 'line off the small graph');
  inc('ch6-pick', 'has the sign-of-m distractor ' + q.opts.some((o) => o.m === -q.m && o.b === q.b));
}
// ch.6 › "draw the line": m in ±3, b in ±5 → (0, b) and (±1, b ± m) are always on the −8…8 grid
for (let m = -3; m <= 3; m++) for (let b = -5; b <= 5; b++) if (m && (Math.abs(m + b) > 8 || Math.abs(b - m) > 8)) fail('ch6-draw', `m=${m} b=${b}`);
stat.ch10 = { ...(stat.ch10 || {}), 'different lines': seen10.size };
console.log(JSON.stringify({ N, BEFORE, stat, fails: Object.fromEntries(Object.entries(fails).map(([k, v]) => [k, { count: v.length, first: [...new Set(v)].slice(0, 6) }])) }, null, 1));
