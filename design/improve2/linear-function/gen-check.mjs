/* linear-function improve2: correctness check on the REAL code (no mirrors).
   Pulls every generator and every answer checker out of Topic.jsx / LineGraphPractice.jsx by name, runs them
   N times each and checks the maths, the steps, the answer checkers (right forms accepted, wrong ones refused)
   and that every drawing stays on the grid.
   node design/improve2/linear-function/gen-check.mjs [N=1000] */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
import { parseEquation, checkGoal, toNum } from '../../../src/components/eqbox/eq-core.js';
const N = +process.argv[2] || 1000;
const ROOT = new URL('../../../', import.meta.url).pathname;
const SRC = readFileSync(ROOT + 'src/topics/linear-function/Topic.jsx', 'utf8');
const LGP = readFileSync(ROOT + 'src/topics/linear-function/LineGraphPractice.jsx', 'utf8');

/* ── pull a function's source by name (brace matching), optionally inside a parent function ── */
function block(src, head, from = 0) {
  const i = src.indexOf(head, from); if (i < 0) throw new Error('not found: ' + head);
  let j = src.indexOf('{', src.indexOf(')', i)), d = 0;
  for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}' && --d === 0) return src.slice(i, k + 1); }
  throw new Error('unbalanced: ' + head);
}
const inside = (parent, head) => block(block(SRC, `function ${parent}(`), head);
const top = (name) => block(SRC, `function ${name}(`);

// helpers every generator / checker uses, taken from the real file
const helperSrc = ['rnd', 'rndNonZero', 'pick', 'fmtN', 'inSub', 'rqGcd', 'rqSimpFrac', 'parseDeltaInput', 'parseSlopeInput', 'intIn', 'mbHint', 'ptHint', 'mx']
  .map(top).join('\n');
const env = new Function(`
  const GRID_MIN=-8,GRID_MAX=8; let _u=0; const rqUid=()=>'u'+(++_u);
  ${helperSrc}
  ${top('rqMkTerm')}
  ${top('rqEqInput')}
  return {rnd,rndNonZero,pick,fmtN,rqSimpFrac,parseDeltaInput,parseSlopeInput,intIn,mbHint,ptHint,rqMkTerm,rqEqInput,
    genPts:(${inside('Chapter1', 'function genPts(').replace('function genPts', 'function')}),
    genSlope:(function(){ ${inside('Chapter3', 'function genQ(')}; return genQ; })(),
    genId:(function(){ ${inside('ChapterIdEq', 'function eqStr(')}; ${inside('ChapterIdEq', 'function genQ(')}; return {genQ,eqStr}; })(),
    genRe:(function(){ ${inside('ChapterRearrangeIdEq', 'function genQ(')}; return genQ; })(),
    genMP:(function(){ ${inside('Chapter5', 'function genQ(')}; return genQ; })(),
    gen2P:(function(){ ${inside('Chapter6', 'function genQ(')}; return genQ; })(),
  };`)();

// the SlopeWork check, pulled out of the component: returns 'ok' or the kind of error
const slopeCheckSrc = block(SRC, 'function SlopeWork(');
const slopeCheckBody = block(slopeCheckSrc, 'function check(');
const tsc = require('typescript');
const jsx = (code) => tsc.transpileModule(code, { compilerOptions: { jsx: tsc.JsxEmit.React, target: tsc.ScriptTarget.ES2020 } }).outputText;
const slopeCheck = new Function('E', 'A', 'B', 'mN', 'mD', 'vals', jsx(`
  const {parseDeltaInput,parseSlopeInput,rqSimpFrac,fmtN}=E; let out='?';
  const setFb=(f)=>{out=f.type==='ok'?'ok':'err';};
  const onSolved=null, okMsg='ok', React={createElement:()=>null,Fragment:null}, M=()=>null, Frac=()=>null;
  const sub=()=>null, calc=()=>null, inSub=v=>v;
  ${slopeCheckBody}
  check(); return out;`));

const fails = {}, stat = {};
const fail = (k, m) => { (fails[k] ||= []).push(m); };
const inc = (k, s) => { stat[k] ||= {}; stat[k][s] = (stat[k][s] || 0) + 1; };
const E = env;

/* ── ch.1: two different points, both on the grid; the checker takes whole numbers only ── */
for (let i = 0; i < N; i++) {
  const p = E.genPts();
  if (p.length !== 2 || (p[0].x === p[1].x && p[0].y === p[1].y)) fail('ch1', 'not 2 different points');
  if (p.some((q) => Math.abs(q.x) > 6 || Math.abs(q.y) > 6)) fail('ch1', 'off range');
  if (p[0].y === p[1].y && Math.abs(p[0].x - p[1].x) <= 2) inc('ch1', 'labels may crowd (same row, ≤ 2 apart)');
}
for (const [s, v] of [['3', 3], ['-3', -3], ['−3', -3], [' 4 ', 4], ['+2', 2], ['2.5', NaN], ['3a', NaN], ['', NaN], ['0', 0], ['-0', 0]])
  if (!Object.is(E.intIn(s), v) && !(Number.isNaN(v) && Number.isNaN(E.intIn(s))) && !(v === 0 && E.intIn(s) === 0)) fail('ch1-check', `intIn("${s}") = ${E.intIn(s)}, want ${v}`);
// hints only name a mistake that really happened
for (let x = -6; x <= 6; x++) for (let y = -6; y <= 6; y++) for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) {
  const h = E.ptHint({ x: a, y: b }, { x, y }); if (!h) continue;
  if (a === x && b === y) fail('ch1-hint', 'hint on a right answer');
  if (/החלפתם/.test(h) && !(a === y && b === x)) fail('ch1-hint', `swap hint for (${a},${b}) vs (${x},${y})`);
}

/* ── ch.5: slope from two points ── */
for (let i = 0; i < N; i++) {
  const q = E.genSlope(); const [A, B] = q.pts;
  const m = (B.y - A.y) / (B.x - A.x);
  if (A.x === B.x) fail('ch5', 'vertical');
  if (Math.abs(m - q.slope_n / q.slope_d) > 1e-12) fail('ch5', `slope ${m} vs ${q.slope_n}/${q.slope_d}`);
  if ([A, B].some((p) => Math.abs(p.x) > 8 || Math.abs(p.y) > 8)) fail('ch5', 'off grid');
  inc('ch5', Number.isInteger(m) ? 'whole m' : 'half m');
  // the checker: every right way is accepted
  const dy = B.y - A.y, dx = B.x - A.x;
  const right = [[dy, dx, m], [-dy, -dx, m], [`${B.y}-${A.y}`, `${B.x}-${A.x}`, m], [dy, dx, `${dy}/${dx}`]];
  if (!Number.isInteger(m)) right.push([dy, dx, String(m).replace('.', ',')]);
  right.push([dy, dx, `${q.slope_n}/${q.slope_d}`]);
  for (const [a, b, c] of right) { const r = slopeCheck(E, A, B, q.slope_n, q.slope_d, { dy: String(a), dx: String(b), m: String(c) }); if (r !== 'ok') fail('ch5-check', `right refused: ${a} / ${b} = ${c} → ${r}`); }
  // and wrong ones refused
  const wrong = [[dy, -dx, m], [dy, dx, m + 1], [dy, dx, -m], [dx, dy, dx / dy], [dy, dx, 'x'], [dy, dx, '½'], [dy, dx, m + 'x']];
  for (const [a, b, c] of wrong) { if (a === dy && b === dx && String(c) === String(m)) continue; const r = slopeCheck(E, A, B, q.slope_n, q.slope_d, { dy: String(a), dx: String(b), m: String(c) }); if (r === 'ok' && !(Math.abs(b) && Math.abs(a / b - m) < 1e-9 && Number(c) === m)) fail('ch5-check', `wrong accepted: ${a} / ${b} = ${c}`); }
  // brackets, the way the site itself writes a subtraction: 5 − (−1)
  if (A.y < 0) { const r = slopeCheck(E, A, B, q.slope_n, q.slope_d, { dy: `${B.y}-(${A.y})`, dx: String(dx), m: String(m) }); if (r !== 'ok') fail('ch5-check', `bracket form refused: ${B.y}-(${A.y})`); }
}

/* ── ch.6 › תרגול: the equation shown is the line (m, b) ── */
for (let i = 0; i < N; i++) {
  const q = E.genId.genQ(); const s = E.genId.eqStr(q.m, q.b, q.flip).replace(/−/g, '-');
  const r = checkGoal(parseEquation(s).eq, 'slope');
  if (!r || toNum(r.m) !== q.m || toNum(r.b) !== q.b) fail('ch6-id', `${s} ≠ m=${q.m}, b=${q.b}`);
  if (/\+ -|- -|\b1x|\+ 0|- 0/.test(s)) fail('ch6-id', 'ugly ' + s);
  inc('ch6-id', q.flip ? 'y = b + mx' : q.b === 0 ? 'y = mx' : 'y = mx + b');
  // the checker's hints never fire on a right answer, and a right answer in other forms is accepted
  if (E.mbHint(q.m, q.b, q.m, q.b)) fail('ch6-id', 'hint on right answer');
  for (const ms of [String(q.m), `${q.m}.0`, `${q.m * 2}/2`]) if (E.parseSlopeInput(ms) !== q.m) fail('ch6-id-check', `m "${ms}" refused`);
  if (E.parseSlopeInput('+' + Math.abs(q.m)) !== Math.abs(q.m)) inc('ch6-id-check', 'a leading "+" is refused');
}

/* ── ch.7: never already sorted; the equation IS the line ── */
const seen7 = new Set();
for (let i = 0; i < N; i++) {
  const q = E.genRe(); const s = E.rqEqInput(q.initial); seen7.add(s);
  const p = parseEquation(s); if (!p.ok) { fail('ch7', 'parse ' + s); continue; }
  if (checkGoal(p.eq, 'slope')) fail('ch7', 'already sorted: ' + s);
  const val = (side, x, y) => side.reduce((a, t) => a + (t.num / t.den) * (t.type === 'x' ? x : t.type === 'y' ? y : 1), 0);
  for (const x of [-3, 0, 2, 5]) { const y = q.m * x + q.b; if (Math.abs(val(q.initial.left, x, y) - val(q.initial.right, x, y)) > 1e-9) fail('ch7', `${s} false on the line`); }
  if (Math.abs(val(q.initial.left, 1, q.m + q.b + 1) - val(q.initial.right, 1, q.m + q.b + 1)) < 1e-9) fail('ch7', `${s} true off the line`);
  if (/(^|=)\+|[+-]0($|=|[^\d])|(^|[=+-])0[xy]|(^|[=+-])1[xy]/.test(s)) fail('ch7', 'ugly ' + s);
  if (s.split('=').some((sd) => sd === '0')) inc('ch7', 'a side is 0');
}
stat.ch7 = { ...(stat.ch7 || {}), 'different equations': seen7.size };

/* ── ch.8: slope + point ── */
for (let i = 0; i < N; i++) {
  const q = E.genMP();
  if (q.py !== q.m_n * q.px + q.b) fail('ch8', 'point not on line');
  if (Math.abs(q.py) > 7) fail('ch8', 'point near the edge');
  const leftC = -q.py, rightC = -(q.m_n * q.px);
  if (rightC - leftC !== q.b) fail('ch8', 'b mismatch');
  let more = 0; for (let x = -8; x <= 8; x++) { const y = q.m_n * x + q.b; if (Math.abs(y) <= 8 && x !== q.px) more++; }
  if (more < 1) fail('ch8', 'no second point on the grid');
  if (more < 3) inc('ch8', 'only ' + more + ' other grid points on the line');
  if (q.px === 0) inc('ch8', 'given point is (0, b) itself');
}
/* ── ch.9: two points ── */
for (let i = 0; i < N; i++) {
  const q = E.gen2P();
  if ((q.y2 - q.y1) / (q.x2 - q.x1) !== q.m_n || q.y1 !== q.m_n * q.x1 + q.b) fail('ch9', 'maths');
  if (q.x1 >= q.x2) fail('ch9', 'order');
  if (q.x1 === 0 || q.x2 === 0) inc('ch9', 'A or B is (0, b): the answer can be read off');
}

/* ── ch.6 › משוואה וגרף (LineGraphPractice.jsx) ── */
const lgpEnv = new Function(`
  const rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;
  const rndNZ=(a,b)=>{let v;do v=rnd(a,b);while(v===0);return v;};
  const shuffle=(a)=>{const r=[...a];for(let i=r.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]];}return r;};
  ${block(LGP, 'function genPick(')}
  ${block(LGP, 'function genDraw(')}
  return {genPick,genDraw};`)();
for (let i = 0; i < N; i++) {
  const q = lgpEnv.genPick();
  if (q.opts.length !== 4) fail('ch6-pick', 'not 4 graphs');
  if (q.opts.filter((o) => o.m === q.m && o.b === q.b).length !== 1) fail('ch6-pick', 'not one right');
  if (new Set(q.opts.map((o) => o.m + ',' + o.b)).size !== 4) fail('ch6-pick', 'two equal graphs');
  // the line must cross the y-axis inside the small −5…5 graph, and show a useful length
  for (const o of q.opts) if (Math.abs(o.b) > 4) fail('ch6-pick', 'b off the small graph');
  // b is read off the y-axis: the small graph numbers only ±2, ±4
  if (q.b % 2 !== 0) inc('ch6-pick', 'right b is odd (no number printed beside it)');
  const d = lgpEnv.genDraw(); if (Math.abs(d.b) > 5 || !d.m) fail('ch6-draw', 'range');
}

console.log(JSON.stringify({ N, stat, fails: Object.fromEntries(Object.entries(fails).map(([k, v]) => [k, { count: v.length, first: [...new Set(v)].slice(0, 6), kinds: [...new Set(v.map((s) => s.split(":")[0]))] }])) }, null, 1));
