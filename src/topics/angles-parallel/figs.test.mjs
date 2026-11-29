/* node --test src/topics/angles-parallel/figs.test.mjs        (RUNS=20000 for a longer run)
   Fixes board #104: thousands of exercises of every kind, checked against the DRAWING, not against the
   generator's own bookkeeping:
   - the relation of the asked pair, worked out from the drawn lines (same crossing: opposite = vertical,
     sharing a side = adjacent; two crossings: same direction = corresponding, opposite directions on the
     same "inside/outside" = alternate, both inside on the same side of the transversal = co-interior);
   - every number in the task (given, answer, each "fill all" box, the equation's angles at x0) equals
     the angle measured between the drawn lines, within 0.5°;
   - the answer is what the relation gives; a true/false claim is "true" exactly when its relation and its
     number are both right;
   - the numbering rule: two lines → ∢1 contains "up", then clockwise; parallels → crossing 1 is the
     upper (or left) one, counter-clockwise from the parallel's direction to the transversal's outer end,
     ∢k and ∢k+4 point the same way;
   - labels: no number, value, "?" or letter touches a line or another label, each value / "?" sits
     inside its own angle, everything inside the picture, which stays a readable size;
   - two exercises in a row never have the same orientation.
   The pairs are also compared with the topic's own RELATIONS / REL_MAP in Topic.jsx, and the equation
   exercises run the topic's real generator (read from Topic.jsx). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as F from './figs.js';

const RUNS = Number(process.env.RUNS || 3000);
const SRC = readFileSync(new URL('./Topic.jsx', import.meta.url), 'utf8');
const D2R = Math.PI / 180;
const norm = (a) => ((a % 360) + 360) % 360;
const angDiff = (a, b) => { const d = norm(a - b); return Math.min(d, 360 - d); };

/* ── what the drawing says ── */
function raysAt(fig, V) {
  const out = [];
  for (const l of fig.lines) {
    const ab = [l.q[0] - l.p[0], l.q[1] - l.p[1]];
    const t = ((V[0] - l.p[0]) * ab[0] + (V[1] - l.p[1]) * ab[1]) / (ab[0] ** 2 + ab[1] ** 2);
    const foot = [l.p[0] + t * ab[0], l.p[1] + t * ab[1]];
    if (Math.hypot(foot[0] - V[0], foot[1] - V[1]) > 1e-6 || t <= 0 || t >= 1) continue;
    out.push({ a: F.angOf(l.p[0] - V[0], l.p[1] - V[1]), line: l }, { a: F.angOf(l.q[0] - V[0], l.q[1] - V[1]), line: l });
  }
  return out.sort((p, q) => p.a - q.a);
}
/** the drawn wedge that contains angle i's bisector: its two rays and its measured size */
function drawnWedge(fig, i) {
  const g = fig.regions[i], V = fig.vertices[g.v], mid = norm((g.s + g.e) / 2);
  const rays = raysAt(fig, V);
  assert.equal(rays.length, 4, 'four rays at every crossing');
  for (let k = 0; k < 4; k++) {
    const a = rays[k].a, b = k === 3 ? rays[0].a + 360 : rays[k + 1].a;
    let m = mid; if (m < a) m += 360;
    if (m > a && m < b) return { s: a, e: b, size: b - a, rs: rays[k], re: rays[(k + 1) % 4], V, mid };
  }
  throw new Error('bisector on a line');
}
const measured = (fig, i) => drawnWedge(fig, i).size;
function interior(fig, i) {
  const w = drawnWedge(fig, i), p = [w.V[0] + 5 * Math.cos(w.mid * D2R), w.V[1] + 5 * Math.sin(w.mid * D2R)];
  const side = (l) => Math.sign((l.q[0] - l.p[0]) * (p[1] - l.p[1]) - (l.q[1] - l.p[1]) * (p[0] - l.p[0]));
  return side(fig.lines[0]) !== side(fig.lines[1]);
}
function sideOfTransversal(fig, i) {
  const w = drawnWedge(fig, i), l = fig.lines[2];
  const p = [w.V[0] + 5 * Math.cos(w.mid * D2R), w.V[1] + 5 * Math.sin(w.mid * D2R)];
  return Math.sign((l.q[0] - l.p[0]) * (p[1] - l.p[1]) - (l.q[1] - l.p[1]) * (p[0] - l.p[0]));
}
/** the relation of two angles, read from the drawing */
function drawnRelation(fig, i, j) {
  const a = drawnWedge(fig, i), b = drawnWedge(fig, j);
  if (fig.regions[i].v === fig.regions[j].v) {
    if (angDiff(a.mid, b.mid) > 179.5) return 'vertical';
    if (angDiff(a.e, b.s) < 1e-6 || angDiff(a.s, b.e) < 1e-6) return 'adjacent';
    return null;
  }
  if (angDiff(a.s, b.s) < 1e-6 && angDiff(a.e, b.e) < 1e-6) return 'corresponding';
  const ii = interior(fig, i), ij = interior(fig, j);
  if (angDiff(a.s, b.s + 180) < 1e-6 && ii === ij) return 'alternate';
  if (ii && ij && sideOfTransversal(fig, i) === sideOfTransversal(fig, j)) return 'cointerior';
  return null;
}
const RULE_OF = { vertical: 'equal', adjacent: 'sum180', corresponding: 'equal', alternate: 'equal', cointerior: 'sum180' };

/* ── the numbering rule ── */
function checkNumbering(fig) {
  if (fig.kind === 'two') {
    const w0 = drawnWedge(fig, 0);
    let up = 90; if (up < w0.s) up += 360;
    assert.ok(up > w0.s && up < w0.e, '∢1 contains "up"');
    for (let k = 0; k < 4; k++) {
      const a = drawnWedge(fig, k), b = drawnWedge(fig, (k + 1) % 4);
      assert.ok(angDiff(a.s, b.e) < 1e-6, `∢${k + 2} is clockwise next to ∢${k + 1}`);
    }
    return;
  }
  const [C1, C2] = fig.vertices;
  if (Math.abs(C1[1] - C2[1]) >= 8) assert.ok(C1[1] > C2[1], 'crossing 1 is the upper one');
  else assert.ok(C1[0] < C2[0], 'level crossings: crossing 1 is the left one');
  for (let k = 0; k < 8; k++) {
    const a = drawnWedge(fig, k), b = drawnWedge(fig, k % 4 === 3 ? k - 3 : k + 1);
    assert.ok(angDiff(a.e, b.s) < 1e-6, `∢${(k % 4 === 3 ? k - 3 : k + 1) + 1} is counter-clockwise next to ∢${k + 1}`);
  }
  for (const v of [0, 1]) {
    const w = drawnWedge(fig, v * 4);
    assert.equal(w.rs.line.role, 'par', 'the first angle starts on the parallel');
    assert.equal(w.re.line.role, 'trans', 'and ends on the transversal');
    const other = fig.vertices[1 - v], V = fig.vertices[v];
    const toOther = F.angOf(other[0] - V[0], other[1] - V[1]);
    /* crossing 1: the transversal's end away from crossing 2; crossing 2: the same direction (toward crossing 1) */
    if (v === 0) assert.ok(angDiff(w.e, toOther) > 179.5, "∢1 ends on the transversal's far end");
    else assert.ok(angDiff(w.e, toOther) < 0.5, '∢5 points the same way as ∢1');
  }
  for (let k = 0; k < 4; k++) assert.equal(drawnRelation(fig, k, k + 4), 'corresponding');
}

/* ── the labels ── */
function segBox(p, q, b) { return F.segBoxDist(p, q, b); }
function segPt(p, a, b) {
  const ab = [b[0] - a[0], b[1] - a[1]];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / (ab[0] ** 2 + ab[1] ** 2)));
  return Math.hypot(p[0] - a[0] - t * ab[0], p[1] - a[1] - t * ab[1]);
}
function checkLabels(it, ctx) {
  const { lay, fig, spec } = it;
  assert.ok(lay.ok, ctx + ' layout problems: ' + lay.problems.join(', '));
  /* the drawn shapes: a marked number = its 10-px disc; a plain number / letter / value = its glyph box */
  const box = (kind, x, y, hw, hh) => ({ kind, x0: x - hw, x1: x + hw, y0: y - hh, y1: y + hh });
  const items = [
    ...lay.badges.map((b) => (b.marked ? { ...box('n' + b.n, b.x, b.y, 10, 10), circ: [b.x, b.y, 10] } : box('n' + b.n, b.x, b.y, 4.5, 6.5))),
    ...lay.vals.map((v) => box('v' + (v.i + 1), v.x, v.y, v.w / 2, v.h / 2)),
    ...lay.letters.map((l) => box('L' + l.t, l.x, l.y, 6, 7)),
  ];
  const lineDist = (it, l) => (it.circ ? segPt([it.circ[0], it.circ[1]], l.p, l.q) - it.circ[2] : segBox(l.p, l.q, it));
  const gap = (p, q) => {
    if (p.circ && q.circ) return Math.hypot(p.circ[0] - q.circ[0], p.circ[1] - q.circ[1]) - p.circ[2] - q.circ[2];
    if (p.circ || q.circ) { const c = p.circ || q.circ, b = p.circ ? q : p; return Math.hypot(Math.max(b.x0 - c[0], 0, c[0] - b.x1), Math.max(b.y0 - c[1], 0, c[1] - b.y1)) - c[2]; }
    return Math.max(p.x0 - q.x1, q.x0 - p.x1, p.y0 - q.y1, q.y0 - p.y1);
  };
  for (const b of items) {
    for (const l of lay.lines) assert.ok(lineDist(b, l) >= 2, `${ctx}: ${b.kind} touches a line`);
    assert.ok(b.x0 >= lay.vb.x && b.x1 <= lay.vb.x + lay.vb.w && b.y0 >= lay.vb.y && b.y1 <= lay.vb.y + lay.vb.h, `${ctx}: ${b.kind} cut off`);
  }
  for (let a = 0; a < items.length; a++) for (let b = a + 1; b < items.length; b++) {
    assert.ok(gap(items[a], items[b]) > 0, `${ctx}: ${items[a].kind} overlaps ${items[b].kind}`);
  }
  /* every value / "?" sits inside its own angle (all four corners), and every asked/given angle has one */
  const want = Object.keys(spec.values || {}).map(Number).sort();
  assert.deepEqual(lay.vals.map((v) => v.i).sort(), want, ctx + ': a value for every valued angle');
  for (const v of lay.vals) {
    const w = drawnWedge(fig, v.i);
    for (const [cx, cy] of [[v.x - v.w / 2, v.y - v.h / 2], [v.x + v.w / 2, v.y - v.h / 2], [v.x - v.w / 2, v.y + v.h / 2], [v.x + v.w / 2, v.y + v.h / 2]]) {
      const a = F.angOf(cx - w.V[0], -cy - w.V[1]);
      let m = a; if (m < w.s) m += 360;
      assert.ok(m > w.s && m < w.e, `${ctx}: value of ∢${v.i + 1} outside its angle`);
    }
    const dOwn = Math.hypot(v.x - w.V[0], -v.y - w.V[1]);
    assert.ok(dOwn < 140, `${ctx}: value of ∢${v.i + 1} too far from its corner`);
    for (const W of fig.vertices) if (W !== w.V) assert.ok(Math.hypot(v.x - W[0], -v.y - W[1]) > dOwn, `${ctx}: value of ∢${v.i + 1} closer to the other crossing`);
  }
  /* a numbered figure shows the numbers it promises, each in its own angle */
  if (spec.numbers === 'all') assert.equal(lay.badges.length, fig.regions.length, ctx + ': every angle numbered');
  for (const b of lay.badges) {
    const w = drawnWedge(fig, b.n - 1);
    let m = F.angOf(b.x - w.V[0], -b.y - w.V[1]); if (m < w.s) m += 360;
    assert.ok(m > w.s && m < w.e, `${ctx}: number ${b.n} outside its angle`);
    for (const W of fig.vertices) if (W !== w.V) assert.ok(Math.hypot(b.x - W[0], -b.y - W[1]) > Math.hypot(b.x - w.V[0], -b.y - w.V[1]), `${ctx}: number ${b.n} closer to the other crossing`);
  }
  if (spec.names) assert.equal(lay.letters.length, fig.lines.length * 2 + fig.vertices.length, ctx + ': every letter placed');
  assert.ok(lay.vb.w <= 336 && lay.vb.h <= 340 && lay.vb.w >= 90 && lay.vb.h >= 90, ctx + ': readable size');
  /* the chevrons sit on the parallels, along them */
  lay.ticks.forEach((t, k) => {
    const l = lay.lines[fig.parallels[k]];
    assert.ok(segPt([t.x, t.y], l.p, l.q) < 1e-6, ctx + ': chevron on its line');
    const la = F.angOf(l.q[0] - l.p[0], -(l.q[1] - l.p[1]));
    assert.ok(angDiff(la, t.a) < 1e-6 || angDiff(la, t.a + 180) < 1e-6, ctx + ': chevron along its line');
  });
  /* drawn angles are readable */
  fig.regions.forEach((g, i) => assert.ok(measured(fig, i) >= F.MIN_ANG - 0.5, ctx + ': no angle under 35°'));
}

/* ── the topic's own definitions ── */
function topicRelations() {
  const rel = {};
  for (const m of SRC.matchAll(/\{key:'(\w+)',label:'([^']+)',diagram:'(\w+)',pairs:(\[[^\n]*?\]\]),rule:'(\w+)'/g)) rel[m[1]] = { label: m[2], pairs: JSON.parse(m[4]), rule: m[5] };
  const mapSrc = SRC.match(/const REL_MAP=\{([\s\S]*?)\};/)[1];
  const relMap = {};
  for (const m of mapSrc.matchAll(/'(\d,\d)':'([^']+)'/g)) relMap[m[1]] = m[2];
  return { rel, relMap };
}
const { rel: TOPIC_REL, relMap: REL_MAP } = topicRelations();
const MAP_KEYS = Object.keys(REL_MAP);

/** the topic's real equation generator (genRelationEquation + genCh6Equation), read from Topic.jsx */
function topicEquationGen() {
  const grab = (name) => {
    const i = SRC.indexOf('function ' + name + '(');
    assert.ok(i >= 0, name + ' in Topic.jsx');
    let depth = 0, j = SRC.indexOf('{', i);
    for (let k = j; k < SRC.length; k++) { if (SRC[k] === '{') depth++; else if (SRC[k] === '}' && --depth === 0) return SRC.slice(i, k + 1); }
  };
  const code = ['randInt', 'pick', 'genRelationEquation', 'genRelationEquationRaw', 'genCh6Equation'].map(grab).join('\n');
  return new Function('drawable', code + '\nreturn {genRelationEquation, genCh6Equation};')(F.drawable);
}
const EQ = topicEquationGen();

/* ───────── tests ───────── */
test("the pairs match the topic's RELATIONS and REL_MAP", () => {
  assert.equal(Object.keys(TOPIC_REL).length, 5);
  for (const [k, r] of Object.entries(TOPIC_REL)) {
    assert.deepEqual(F.PAIRS[k], r.pairs, k + ' pairs');
    assert.equal(F.RULE[k], r.rule, k + ' rule');
    assert.equal(F.REL_LABEL[k], r.label, k + ' label');
  }
  assert.equal(MAP_KEYS.length, 22);
  for (const key of MAP_KEYS) {
    const [i, j] = key.split(',').map(Number);
    assert.equal(F.REL_LABEL[F.relationOfPair(i, j)], REL_MAP[key], key);
  }
});

test('drawable values', () => {
  const r = F.seeded(1);
  for (let k = 0; k < 5000; k++) { const v = F.niceAngle(r); assert.ok(F.drawable(v) && v >= 35 && v <= 145 && (v < 85 || v > 95)); }
});

test('numeric exercises (numbered and letters): relation, answer, drawn to scale, labels', () => {
  const r = F.seeded(104);
  for (const rel of Object.keys(F.PAIRS)) for (const style of ['num', 'named']) {
    let prev;
    for (let k = 0; k < RUNS; k++) {
      const it = F.genNumeric(rel, style, r, prev && prev.cls);
      const ctx = `${rel}/${style}#${k}`;
      if (prev) assert.notEqual(it.cls, prev.cls, ctx + ': same orientation twice in a row');
      prev = it;
      checkNumbering(it.fig);
      assert.equal(drawnRelation(it.fig, it.givenIdx, it.askIdx), rel, ctx + ': relation of the asked pair');
      assert.ok(Math.abs(measured(it.fig, it.givenIdx) - it.givenVal) < 0.5, ctx + ': given angle drawn to scale');
      assert.ok(Math.abs(measured(it.fig, it.askIdx) - it.askVal) < 0.5, ctx + ': asked angle drawn to scale');
      assert.equal(it.askVal, RULE_OF[rel] === 'equal' ? it.givenVal : 180 - it.givenVal, ctx + ': answer');
      assert.equal(it.lay.vals.find((v) => v.i === it.askIdx).text, '?');
      assert.equal(it.lay.vals.find((v) => v.i === it.givenIdx).text, it.givenVal + '°');
      if (style === 'named') {
        const names = it.fig.regions.map((_, i) => it.name(i));
        assert.equal(new Set(names).size, names.length, ctx + ': every angle has its own name');
        for (const [i, nm] of names.entries()) {
          const g = it.fig.regions[i];
          assert.equal(nm[1], it.fig.vertexNames[g.v], ctx + ': vertex letter in the middle');
          /* the outer letters name the two drawn rays of that angle */
          const w = drawnWedge(it.fig, i);
          const letterOf = (ray) => { const l = ray.line; const toQ = angDiff(ray.a, F.angOf(l.q[0] - w.V[0], l.q[1] - w.V[1])) < 1e-6; return toQ ? l.ends[1] : l.ends[0]; };
          const want = [letterOf(w.rs), letterOf(w.re)];
          /* a ray toward the other crossing is named by that crossing's letter */
          const fix = want.map((x, q) => { const ray = q ? w.re : w.rs; if (ray.line.role !== 'trans') return x; const other = it.fig.vertices[1 - g.v]; return angDiff(ray.a, F.angOf(other[0] - w.V[0], other[1] - w.V[1])) < 1e-6 ? it.fig.vertexNames[1 - g.v] : x; });
          assert.deepEqual([nm[0], nm[2]].sort(), fix.sort(), ctx + ': name ∢' + nm + ' matches the drawing');
        }
        assert.equal(it.lay.badges.length, 0);
      }
      checkLabels(it, ctx);
    }
  }
});

test('fill all the angles: every answer is the drawn angle', () => {
  const r = F.seeded(7);
  for (const [kind, all7] of [['two', false], ['par', false], ['par', true]]) {
    let prev;
    for (let k = 0; k < RUNS; k++) {
      const it = F.genFindAll(kind, r, prev && prev.cls, all7);
      const ctx = `findall/${kind}${all7 ? '7' : ''}#${k}`;
      if (prev) assert.notEqual(it.cls, prev.cls, ctx);
      prev = it;
      checkNumbering(it.fig);
      assert.equal(it.asked.length, kind === 'two' ? 3 : all7 ? 7 : 4);
      assert.ok(!it.asked.includes(it.givenIdx));
      assert.ok(Math.abs(measured(it.fig, it.givenIdx) - it.givenVal) < 0.5, ctx + ': given to scale');
      it.asked.forEach((i, q) => {
        assert.ok(Math.abs(measured(it.fig, i) - it.answers[q]) < 0.5, ctx + ': answer ∢' + (i + 1));
        assert.ok(it.answers[q] === it.givenVal || it.answers[q] === 180 - it.givenVal);
      });
      if (kind === 'par' && !all7) assert.ok(it.asked.every((i) => Math.floor(i / 4) !== Math.floor(it.givenIdx / 4)), ctx + ': the other crossing');
      checkLabels(it, ctx);
    }
  }
});

test('board #115: fill several inside a relation chapter asks only that relation', () => {
  const r = F.seeded(115);
  for (const rel of Object.keys(F.PAIRS)) {
    let prev;
    for (let k = 0; k < RUNS; k++) {
      const it = F.genRelationAll(rel, r, prev && prev.cls);
      const ctx = `relall/${rel}#${k}`;
      if (prev) assert.notEqual(it.cls, prev.cls, ctx);
      prev = it;
      checkNumbering(it.fig);
      assert.equal(it.kind, F.KIND_OF[rel], ctx);
      const g = it.givens.map((x) => x.idx);
      assert.equal(new Set([...g, ...it.asked]).size, g.length + it.asked.length, ctx + ': no repeats');
      if (g.length === 2) assert.notEqual(it.givens[0].val, it.givens[1].val, ctx + ': two different givens');
      it.givens.forEach((x) => assert.ok(Math.abs(measured(it.fig, x.idx) - x.val) < 0.5, ctx + ': given to scale'));
      it.asked.forEach((a, q) => {
        assert.ok(Math.abs(measured(it.fig, a) - it.answers[q]) < 0.5, ctx + ': answer ∢' + (a + 1));
        /* the asked angle is tied to a given one by THIS relation, read from the drawing */
        const src = it.givens.find((x) => drawnRelation(it.fig, x.idx, a) === rel);
        assert.ok(src, ctx + ': ∢' + (a + 1) + ' follows from the chapter relation');
        assert.equal(it.answers[q], F.RULE[rel] === 'equal' ? src.val : 180 - src.val, ctx + ': value');
      });
      checkLabels(it, ctx);
    }
  }
});

test('identify the relation (numbered and letters)', () => {
  const r = F.seeded(9);
  for (const style of ['num', 'named']) {
    let prev;
    for (let k = 0; k < RUNS; k++) {
      const it = F.genIdentify(style, r, prev && prev.cls, MAP_KEYS);
      const ctx = `identify/${style}#${k}`;
      if (prev) assert.notEqual(it.cls, prev.cls, ctx);
      prev = it;
      checkNumbering(it.fig);
      assert.equal(it.rel, drawnRelation(it.fig, it.pair[0], it.pair[1]), ctx);
      assert.equal(F.REL_LABEL[it.rel], REL_MAP[it.pair.join(',')], ctx + ': same answer as the topic');
      checkLabels(it, ctx);
    }
  }
});

test('true / false claims', () => {
  const r = F.seeded(11);
  let prev, nTrue = 0;
  for (let k = 0; k < RUNS * 2; k++) {
    const it = F.genTrueFalse(r, prev && prev.cls, MAP_KEYS);
    const ctx = `tf#${k}`;
    if (prev) assert.notEqual(it.cls, prev.cls, ctx);
    prev = it;
    checkNumbering(it.fig);
    const relDrawn = drawnRelation(it.fig, it.givenIdx, it.askIdx);
    assert.equal(it.rel, relDrawn, ctx);
    const actual = Math.round(measured(it.fig, it.askIdx));
    assert.ok(Math.abs(measured(it.fig, it.givenIdx) - it.givenVal) < 0.5, ctx + ': given to scale');
    assert.equal(it.actualVal, actual, ctx);
    assert.equal(it.claimVal, F.RULE[it.claimRel] === 'equal' ? it.givenVal : 180 - it.givenVal, ctx + ': the claim follows its own reason');
    const truth = it.claimRel === relDrawn && it.claimVal === actual;
    assert.equal(it.truth, truth, ctx + ': verdict');
    if (!truth) assert.notEqual(it.claimVal, actual, ctx + ': a false claim never has the right number');
    nTrue += truth;
    checkLabels(it, ctx);
  }
  assert.ok(nTrue > RUNS * 0.8 && nTrue < RUNS * 1.2, 'about half the claims are true');
});

test("equations: the topic's generator, drawn to scale at x0", () => {
  const r = F.seeded(13);
  const run = (kind, pairs, rule, ctxBase, gen) => {
    let prev;
    for (let k = 0; k < RUNS; k++) {
      const style = k % 2 ? 'named' : 'num';
      const it = F.eqWithFigure(kind, gen, style, r, prev && prev.cls);
      const d = it;
      const ctx = `${ctxBase}#${k}`;
      if (prev) assert.notEqual(it.cls, prev.cls, ctx);
      prev = it;
      const relName = rule || d.rule;
      assert.equal(d.expr1.a * d.x0 + d.expr1.b, d.expr1.val);
      assert.equal(d.expr2.a * d.x0 + d.expr2.b, d.expr2.val);
      assert.ok(F.drawable(d.expr1.val) && F.drawable(d.expr2.val), ctx + ': drawable values');
      assert.ok(Math.abs(measured(it.fig, d.pair[0]) - d.expr1.val) < 0.5, ctx + ': first angle to scale');
      assert.ok(Math.abs(measured(it.fig, d.pair[1]) - d.expr2.val) < 0.5, ctx + ': second angle to scale');
      const drel = drawnRelation(it.fig, d.pair[0], d.pair[1]);
      assert.equal(RULE_OF[drel], relName, ctx + ': rule of the drawn pair');
      if (relName === 'equal') assert.equal(d.expr1.val, d.expr2.val); else assert.equal(d.expr1.val + d.expr2.val, 180);
      checkNumbering(it.fig);
      checkLabels({ lay: it.lay, fig: it.fig, spec: { values: { [d.pair[0]]: 1, [d.pair[1]]: 1 }, numbers: style === 'named' ? 'none' : 'all', names: style === 'named' } }, ctx);
    }
  };
  for (const [key, cfg] of Object.entries(TOPIC_REL)) run(F.KIND_OF[key], cfg.pairs, cfg.rule, 'eq/' + key, () => EQ.genRelationEquation(cfg.pairs, cfg.rule));
  run('par', null, null, 'eq/ch6', () => EQ.genCh6Equation());
});
