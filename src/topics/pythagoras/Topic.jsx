'use client';
/* eslint-disable */
// Topic code by Sulaiman, copied unchanged from public/classic/pythagoras.html
// (tools/verify-logic.py proves it). Added: these lines + the export at the end.
// Removed: the old ReactDOM.createRoot(...).render(<App/>) line.
import React from 'react';
import ReactDOM from 'react-dom';
// The root sign that covers everything under it (fixes board #65).
import { Root } from '@/components/Root';
import { GeoHost } from '@/components/geo/GeoHost';
import { PY_MORE } from './more';
// ===== BEGIN ORIGINAL =====

const {useState, useMemo} = React;

/* ═══════════════ helpers ═══════════════ */
function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

function fmtVal(v) {
  return Math.abs(v - Math.round(v)) < 0.001 ? String(Math.round(v)) : v.toFixed(2);
}

/* ═══════════════ Chapter 1 data ═══════════════ */
function makeTri() {
  const mt = randInt(0, 2);
  let legH, legV, hyp;
  if (mt === 2) {
    legH = randInt(2, 15); legV = randInt(2, 15);
    hyp = Math.sqrt(legH * legH + legV * legV);
  } else {
    let kl, hv;
    do { kl = randInt(2, 13); hv = randInt(kl + 1, 15); } while (hv * hv - kl * kl < 4);
    const ol = Math.sqrt(hv * hv - kl * kl);
    if (mt === 0) { legH = ol; legV = kl; hyp = hv; }
    else          { legH = kl; legV = ol; hyp = hv; }
  }
  const names = ['BC', 'AC', 'AB'];
  const vals  = [legH, legV, hyp];
  const known = {};
  for (let i = 0; i < 3; i++) if (i !== mt) known[names[i]] = Math.round(vals[i]);
  return { legH, legV, hyp, mt, missingName: names[mt], missingVal: vals[mt], known };
}

/* ═══════════════ Chapter 2 data ═══════════════ */
/* Fixes board #72 (Sulaiman): many more shapes in the application chapter:
   square, rectangle, right trapezoid, triangle inside a triangle (height),
   isosceles triangle, kite, rhombus, and a triangle inside a rectangle.
   Every shape is points (real lengths) + segments; the student finds the
   right triangle that holds the dashed segment. Sometimes a leg is missing. */
const PY_TRIPLES = [[3,4,5],[5,12,13],[8,15,17],[7,24,25],[20,21,29]];
function pickTriple(maxHyp) {
  const opts = [];
  for (const [a, b, c] of PY_TRIPLES) for (let k = 1; c * k <= maxHyp; k++) opts.push([a * k, b * k, c * k]);
  const t = opts[randInt(0, opts.length - 1)];
  return Math.random() < 0.5 ? t : [t[1], t[0], t[2]];
}
/* two legs: often a Pythagorean triple (whole answer), otherwise random */
function pickLegs(lo, hi) {
  if (Math.random() < 0.5) {
    const [a, b] = pickTriple(40);
    if (a >= lo && b >= lo && a <= hi && b <= hi) return [a, b];
  }
  return [randInt(lo, hi), randInt(lo, hi)];
}
const segName = (p, q) => [p, q].sort().join('');
const ptDist = (P, p, q) => Math.hypot(P[p][0] - P[q][0], P[p][1] - P[q][1]);

/* right triangle a–r–b (right angle at r); `missing` is the dashed segment */
function mkRT(P, a, r, b, missing) {
  const legs = [segName(r, a), segName(r, b)], hyp = segName(a, b);
  const known = {};
  for (const n of [...legs, hyp]) if (n !== missing) known[n] = Math.round(ptDist(P, n[0], n[1]));
  let missingVal;
  if (missing === hyp) missingVal = Math.sqrt(known[legs[0]] ** 2 + known[legs[1]] ** 2);
  else { const other = legs.find(n => n !== missing); missingVal = Math.sqrt(known[hyp] ** 2 - known[other] ** 2); }
  return { verts: new Set([a, r, b]), rightAt: r, sideNames: [...legs, hyp].sort(), hyp, missingName: missing, missingVal, known };
}

function buildShape(sp) {
  const vals = {};
  for (const [p, q] of sp.labels) vals[segName(p, q)] = Math.round(ptDist(sp.P, p, q));
  return { ...sp, vals, dashName: segName(sp.dash[0], sp.dash[1]) };
}

/* board #123 (Sulaiman, reopened): ANY right triangle drawn in the figure from which x can be found is accepted —
   the ones that hold the dashed segment, and the ones that hold a segment equal to it by a property of the shape
   (PY_EQS). The chosen triangle is then solved with its own sides, and a short line says which sides are equal and
   why. A right triangle that cannot give x gets the reason, never just "try again". */
const PY_EQS = {
  square:    [{ segs: ['AB', 'BC', 'CD', 'AD'], why: 'בריבוע כל הצלעות שוות' }],
  rectangle: [{ segs: ['AB', 'CD'], why: 'במלבן צלעות נגדיות שוות' }, { segs: ['AD', 'BC'], why: 'במלבן צלעות נגדיות שוות' }],
  recttri:   [{ segs: ['AD', 'BC'], why: 'במלבן צלעות נגדיות שוות' }],
  isosceles: [{ segs: ['AB', 'AC'], why: 'במשולש שווה-שוקיים השוקיים שוות' },
              { segs: ['BD', 'CD'], why: 'במשולש שווה-שוקיים הגובה לבסיס חוצה את הבסיס' }],
  kite:      [{ segs: ['AB', 'AD'], why: 'בדלתון יש שני זוגות של צלעות סמוכות שוות' },
              { segs: ['BC', 'CD'], why: 'בדלתון יש שני זוגות של צלעות סמוכות שוות' },
              { segs: ['BM', 'DM'], why: 'בדלתון האלכסון הראשי חוצה את האלכסון השני' }],
  rhombus:   [{ segs: ['AB', 'BC', 'CD', 'AD'], why: 'במעוין כל הצלעות שוות' },
              { segs: ['AM', 'CM'], why: 'במעוין האלכסונים חוצים זה את זה' },
              { segs: ['BM', 'DM'], why: 'במעוין האלכסונים חוצים זה את זה' }],
};

/* a side of the figure: a number (labelled, or equal to a labelled side), 'x' (the dashed side, or equal to it)
   or null (not given). `via` = the side it equals, `why` = the property that says so */
function pySeg(quad, n) {
  if (n === quad.dashName) return { v: 'x' };
  if (n in quad.vals) return { v: quad.vals[n] };
  for (const g of PY_EQS[quad.type] || []) if (g.segs.includes(n)) {
    if (g.segs.includes(quad.dashName)) return { v: 'x', via: quad.dashName, why: g.why };
    const L = g.segs.find(s => s in quad.vals);
    if (L) return { v: quad.vals[L], via: L, why: g.why };
  }
  return { v: null };
}

/* the answer line names the dashed side too when the triangle had a side equal to it: "BC = AD = 3" */
const pyAsked = (quad, tri) => tri.missingName === quad.dashName ? tri.missingName : quad.dashName + ' = ' + tri.missingName;

/* the 3 chosen vertices: { tri } when x can be found in that right triangle, otherwise { msg } with the reason.
   A side counts as drawn when it is a line of the figure, also through a point on it (B–D–C). */
function pyCheckTri(quad, verts) {
  const { P, outline, lines, dash, dashName } = quad;
  const segs = [...outline.map((v, i) => [v, outline[(i + 1) % outline.length]]), ...lines, dash];
  const direct = (a, b) => segs.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  const col = (a, b, c) => Math.abs((P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0])) < 1e-9;
  const inside = (m, a, b) => col(a, b, m) && (P[m][0] - P[a][0]) * (P[m][0] - P[b][0]) + (P[m][1] - P[a][1]) * (P[m][1] - P[b][1]) < 0;
  const drawn = (a, b) => {
    if (direct(a, b)) return true;
    const d = m => Math.hypot(P[m][0] - P[a][0], P[m][1] - P[a][1]);
    const mids = Object.keys(P).filter(m => m !== a && m !== b && inside(m, a, b)).sort((m1, m2) => d(m1) - d(m2));
    const chain = [a, ...mids, b];
    return mids.length > 0 && chain.every((c, i) => i === 0 || direct(chain[i - 1], c));
  };
  const T = [...verts].sort().join('');
  const list = ns => ns.map((n, i) => <span key={n}>{i > 0 && ', '}<PyM>{n}</PyM></span>);
  if (col(...verts)) return { msg: <>הנקודות <PyM>{T}</PyM> נמצאות על קו ישר אחד, ולכן הן לא יוצרות משולש. בחר 3 קודקודים אחרים.</> };
  const pairs = [[verts[0], verts[1]], [verts[1], verts[2]], [verts[0], verts[2]]];
  const notDrawn = pairs.filter(([a, b]) => !drawn(a, b)).map(([a, b]) => segName(a, b));
  if (notDrawn.length) return { msg: <>{notDrawn.length > 1 ? 'הצלעות' : 'הצלע'} {list(notDrawn)} של המשולש <PyM>{T}</PyM> {notDrawn.length > 1 ? 'לא מסורטטות' : 'לא מסורטטת'} בציור. בחר 3 קודקודים שכל שניים מהם מחוברים בקו.</> };
  const r = verts.find(v => { const [p, q] = verts.filter(x => x !== v); return Math.abs((P[p][0] - P[v][0]) * (P[q][0] - P[v][0]) + (P[p][1] - P[v][1]) * (P[q][1] - P[v][1])) < 1e-9; });
  if (!r) return { msg: <>המשולש <PyM>{T}</PyM> אינו ישר-זווית (אין בו זווית של 90°), ולכן אי אפשר להשתמש בו במשפט פיתגורס. בחר משולש ישר-זווית.</> };
  const [a, b] = verts.filter(v => v !== r);
  const hyp = segName(a, b), sideNames = [segName(r, a), segName(r, b), hyp].sort();
  const sd = {}; sideNames.forEach(n => { sd[n] = pySeg(quad, n); });
  const xs = sideNames.filter(n => sd[n].v === 'x'), kn = sideNames.filter(n => typeof sd[n].v === 'number'), un = sideNames.filter(n => sd[n].v === null);
  if (!xs.length) return { msg: <>המשולש <PyM>{T}</PyM> ישר-זווית, אבל אין בו את הקו המקווקו <PyM>{dashName}</PyM>, ואף צלע בו לא ידוע שהיא שווה ל-<PyM>{dashName}</PyM>. ממנו אי אפשר למצוא את x. בחר משולש ישר-זווית אחר.</> };
  if (xs.length !== 1 || kn.length !== 2) {
    const has = xs.map((n, i) => <span key={n}>{i > 0 && ' ואת '}{n === dashName ? <>הקו המקווקו <PyM>{n}</PyM></> : <>הצלע <PyM>{n}</PyM> ששווה ל-<PyM>{dashName}</PyM></>}</span>);
    return { msg: <>במשולש <PyM>{T}</PyM> יש את {has}, אבל {kn.length ? <>ידועה בו רק צלע אחת, <PyM>{kn[0]} = {sd[kn[0]].v}</PyM></> : 'אף צלע אחרת בו לא ידועה'}.{un.length > 0 && <> {un.length > 1 ? 'הצלעות' : 'הצלע'} {list(un)} {un.length > 1 ? 'לא נתונות' : 'לא נתונה'} בציור, ולכן חסר בו נתון כדי לחשב את x.</>} בחר משולש ישר-זווית שבו ידועות שתי צלעות.</> };
  }
  const missingName = xs[0], known = {};
  kn.forEach(n => { known[n] = sd[n].v; });
  const legs = sideNames.filter(n => n !== hyp);
  const missingVal = missingName === hyp ? Math.sqrt(known[legs[0]] ** 2 + known[legs[1]] ** 2)
    : Math.sqrt(known[hyp] ** 2 - known[legs.find(n => n !== missingName)] ** 2);
  const same = sideNames.filter(n => sd[n].via).map(n => [n, sd[n].via, sd[n].why]);
  /* sides with no number in the drawing get one (in another colour) while this triangle is chosen,
     on the side away from the triangle's third vertex */
  const extraLabels = sideNames.filter(n => !(n in quad.vals) && n !== dashName).map(n => [n[0], n[1], verts.find(v => !n.includes(v))]);
  return { tri: { verts: new Set(verts), rightAt: r, sideNames, hyp, missingName, missingVal, known, same, extraLabels } };
}

/* very flat shapes squeeze the labels together: draw a new one */
function makeQuad() {
  for (let i = 0; i < 200; i++) {
    const q = makeQuadOnce();
    const xs = Object.values(q.P).map(p => p[0]), ys = Object.values(q.P).map(p => p[1]);
    const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
    if (Math.min(w, h) / Math.max(w, h) >= 0.4) return q;
  }
  return makeQuadOnce();
}

function makeQuadOnce() {
  const kind = randInt(0, 7);

  if (kind === 0) {                                   /* square */
    const s = randInt(3, 15);
    const P = { A: [0, 0], B: [s, 0], C: [s, s], D: [0, s] };
    return buildShape({ type: 'square', label: 'ריבוע', P, outline: ['A','B','C','D'], lines: [], dash: ['A','C'],
      labels: [['A','B'], ['B','C'], ['C','D'], ['A','D']],
      ra: [['A','B','D'], ['B','A','C'], ['C','B','D'], ['D','A','C']],
      validTriangles: [mkRT(P, 'A', 'B', 'C', 'AC'), mkRT(P, 'A', 'D', 'C', 'AC')] });
  }

  if (kind === 1) {                                   /* rectangle */
    const ra = [['A','B','D'], ['B','A','C'], ['C','B','D'], ['D','A','C']];
    if (Math.random() < 0.5) {
      let w, h;
      do { [w, h] = pickLegs(3, 15); } while (w === h);
      const P = { A: [0, 0], B: [w, 0], C: [w, h], D: [0, h] };
      return buildShape({ type: 'rectangle', label: 'מלבן', P, outline: ['A','B','C','D'], lines: [], dash: ['A','C'],
        labels: [['A','B'], ['B','C'], ['C','D'], ['A','D']], ra,
        validTriangles: [mkRT(P, 'A', 'B', 'C', 'AC'), mkRT(P, 'A', 'D', 'C', 'AC')] });
    }
    let w, h;
    do { [w, h] = pickTriple(30); } while (w < 3 || h < 3);
    const P = { A: [0, 0], B: [w, 0], C: [w, h], D: [0, h] };
    return buildShape({ type: 'rectangle', label: 'מלבן', P, outline: ['A','B','C','D'], lines: [['A','C']], dash: ['B','C'],
      labels: [['A','B'], ['C','D'], ['A','C', 'B']], ra,
      validTriangles: [mkRT(P, 'A', 'B', 'C', 'BC')] });
  }

  if (kind === 2) {                                   /* right trapezoid — right angles at A and D */
    const v = randInt(0, 2);
    if (v < 2) {
      const h = randInt(3, 12), topBase = randInt(3, 10), bottomBase = topBase + randInt(2, 6);
      const P = { A: [0, 0], B: [bottomBase, 0], C: [topBase, h], D: [0, h] };
      const base = { type: 'trapezoid', label: 'טרפז ישר זווית', P, outline: ['A','B','C','D'], lines: [],
        labels: [['A','B'], ['A','D'], ['C','D']], ra: [['A','B','D'], ['D','A','C']] };
      return v === 0
        ? buildShape({ ...base, dash: ['B','D'], validTriangles: [mkRT(P, 'B', 'A', 'D', 'BD')] })
        : buildShape({ ...base, dash: ['A','C'], validTriangles: [mkRT(P, 'A', 'D', 'C', 'AC')] });
    }
    const [eb, h] = pickLegs(3, 12), topBase = randInt(3, 10);
    const P = { A: [0, 0], E: [topBase, 0], B: [topBase + eb, 0], C: [topBase, h], D: [0, h] };
    return buildShape({ type: 'trapezoid', label: 'טרפז ישר זווית', P, outline: ['A','E','B','C','D'], lines: [['C','E']], dash: ['B','C'],
      labels: [['C','D'], ['A','D'], ['C','E', 'B'], ['B','E', 'C']],
      ra: [['A','B','D'], ['D','A','C'], ['E','C','B']],
      validTriangles: [mkRT(P, 'C', 'E', 'B', 'BC')] });
  }

  if (kind === 3) {                                   /* isosceles triangle with its height */
    if (Math.random() < 0.5) {                        /* find a side */
      const [m, h] = pickLegs(3, 12);
      const P = { B: [0, 0], D: [m, 0], C: [2 * m, 0], A: [m, h] };
      return buildShape({ type: 'isosceles', label: 'משולש שווה-שוקיים', P, outline: ['B','D','C','A'], lines: [['A','D']], dash: ['A','B'],
        labels: [['B','D', 'A'], ['C','D', 'A'], ['A','D', 'C']], ra: [['D','A','B']],
        validTriangles: [mkRT(P, 'A', 'D', 'B', 'AB')] });
    }
    let m, h;                                         /* find the height */
    do { [m, h] = pickTriple(26); } while (m < 3 || h < 3);
    const P = { B: [0, 0], D: [m, 0], C: [2 * m, 0], A: [m, h] };
    return buildShape({ type: 'isosceles', label: 'משולש שווה-שוקיים', P, outline: ['B','D','C','A'], lines: [], dash: ['A','D'],
      labels: [['A','B'], ['A','C'], ['B','D', 'A'], ['C','D', 'A']], ra: [['D','A','B']],
      validTriangles: [mkRT(P, 'A', 'D', 'B', 'AD'), mkRT(P, 'A', 'D', 'C', 'AD')] });
  }

  if (kind === 4) {                                   /* triangle inside a triangle (height AD) */
    if (Math.random() < 0.5) {                        /* find AC */
      const [q, h] = pickLegs(3, 12);
      let p; do { p = randInt(4, 10); } while (p === q);
      const P = { B: [0, 0], D: [p, 0], C: [p + q, 0], A: [p, h] };
      return buildShape({ type: 'triangle', label: 'משולש', P, outline: ['B','D','C','A'], lines: [['A','D']], dash: ['A','C'],
        labels: [['A','D', 'C'], ['B','D', 'A'], ['C','D', 'A']], ra: [['D','A','C']],
        validTriangles: [mkRT(P, 'A', 'D', 'C', 'AC')] });
    }
    let q, h;                                         /* find DC */
    do { [q, h] = pickTriple(26); } while (q < 3 || h < 3);
    let p; do { p = randInt(4, 10); } while (p === q);
    const P = { B: [0, 0], D: [p, 0], C: [p + q, 0], A: [p, h] };
    return buildShape({ type: 'triangle', label: 'משולש', P, outline: ['B','D','C','A'], lines: [['A','D']], dash: ['C','D'],
      labels: [['A','C'], ['A','D', 'C'], ['B','D', 'A']], ra: [['D','A','C']],
      validTriangles: [mkRT(P, 'A', 'D', 'C', 'CD')] });
  }

  if (kind === 5) {                                   /* kite: diagonals meet at M at a right angle */
    const v = randInt(0, 2);
    let a, b, c;
    if (v === 2) { do { [a, b] = pickTriple(20); } while (a < 2 || b < 3 || a > 9); }
    else [a, b] = pickLegs(3, 9);
    c = a + randInt(3, 7);
    if (v === 1 && Math.random() < 0.5) { const t = pickTriple(26); if (t[1] > a + 1 && t[0] >= 3 && t[0] <= 10) { b = t[0]; c = t[1]; } }
    const P = { A: [0, a], B: [-b, 0], C: [0, -c], D: [b, 0], M: [0, 0] };
    const base = { type: 'kite', label: 'דלתון', P, outline: ['A','B','C','D'],
      lines: [['A','M'], ['M','C'], ['B','M'], ['M','D']], vdir: { M: [1, -1] } };
    if (v === 0) return buildShape({ ...base, dash: ['A','B'], labels: [['A','M', 'B'], ['B','M', 'A'], ['C','M', 'D']],
      ra: [['M','A','B']], validTriangles: [mkRT(P, 'A', 'M', 'B', 'AB')] });
    if (v === 1) return buildShape({ ...base, dash: ['B','C'], labels: [['A','M', 'B'], ['B','M', 'A'], ['C','M', 'D']],
      ra: [['M','B','C']], validTriangles: [mkRT(P, 'B', 'M', 'C', 'BC')] });
    /* board #123: the dashed BM label sits under BM, clear of the AB label (as in the rhombus) */
    return buildShape({ ...base, dash: ['B','M'], labels: [['A','B'], ['A','M', 'B'], ['C','M', 'D'], ['B','M', 'A']],
      ra: [['M','A','B']], validTriangles: [mkRT(P, 'A', 'M', 'B', 'BM')] });
  }

  if (kind === 6) {                                   /* rhombus: diagonals meet at M at a right angle */
    const findSide = Math.random() < 0.5;
    let a, b;
    if (findSide) { do { [a, b] = pickLegs(3, 10); } while (a === b); }
    else { do { [a, b] = pickTriple(20); } while (a < 3 || b < 3); }
    const P = { A: [0, a], B: [-b, 0], C: [0, -a], D: [b, 0], M: [0, 0] };
    const base = { type: 'rhombus', label: 'מעוין', P, outline: ['A','B','C','D'],
      lines: [['A','M'], ['M','C'], ['B','M'], ['M','D']], vdir: { M: [1, -1] }, ra: [['M','A','B']] };
    /* board #123: the other right triangles (CBM, ADM, CDM) are accepted through the rhombus's equal sides (PY_EQS).
       The dashed BM label sits under BM (it used to sit on the AB label in flat rhombi). */
    return findSide
      ? buildShape({ ...base, dash: ['A','B'], labels: [['A','M', 'B'], ['B','M', 'A']], validTriangles: [mkRT(P, 'A', 'M', 'B', 'AB')] })
      : buildShape({ ...base, dash: ['B','M'], labels: [['A','B'], ['A','M', 'B'], ['B','M', 'A']], validTriangles: [mkRT(P, 'A', 'M', 'B', 'BM')] });
  }

  /* kind 7 — triangle inside a rectangle: E on side DC */
  const left = Math.random() < 0.5;
  const [e, h] = pickLegs(3, 12);
  const rest = randInt(3, 10);
  const w = e + rest;
  const ex = left ? e : rest;                         /* DE = ex, EC = w − ex */
  const P = { A: [0, 0], B: [w, 0], C: [w, h], E: [ex, h], D: [0, h] };
  const ra = [['A','B','D'], ['B','A','C'], ['C','B','D'], ['D','A','C']];
  return left
    ? buildShape({ type: 'recttri', label: 'מלבן', P, outline: ['A','B','C','E','D'], lines: [], dash: ['A','E'], vdir: { E: [0.8, -1] },
        labels: [['A','D'], ['D','E'], ['C','E'], ['A','B']], ra, validTriangles: [mkRT(P, 'A', 'D', 'E', 'AE')] })
    : buildShape({ type: 'recttri', label: 'מלבן', P, outline: ['A','B','C','E','D'], lines: [], dash: ['B','E'], vdir: { E: [-0.8, -1] },
        labels: [['B','C'], ['D','E'], ['C','E'], ['A','B']], ra, validTriangles: [mkRT(P, 'B', 'C', 'E', 'BE')] });
}

/* ═══════════════ Triangle SVG (Ch 1) ═══════════════ */
function TriSVG({ tri, showAns }) {
  const { legH, legV, missingName, missingVal, known } = tri;
  const maxD = 180, sc = maxD / Math.max(legH, legV);
  const w = Math.max(legH * sc, 50), h = Math.max(legV * sc, 50);
  const pad = 55, svgW = w + pad * 2, svgH = h + pad * 2;

  const C = { x: pad + w, y: pad + h };
  const B = { x: pad,     y: pad + h };
  const A = { x: pad + w, y: pad     };
  const ms = 15;

  const label = n => {
    if (showAns && n === missingName) return fmtVal(missingVal);
    return n === missingName ? 'x' : String(known[n]);
  };
  const col = n => n === missingName ? '#dc2626' : '#1e293b';

  const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
  const dx = A.x - B.x, dy = A.y - B.y, len = Math.sqrt(dx * dx + dy * dy);
  const nx = (dy / len) * 24, ny = (-dx / len) * 24;

  return (
    <svg viewBox={`0 0 ${svgW} ${svgH}`} style={{ maxWidth: '100%', height: 'auto', direction: 'ltr' }}>
      <polygon points={`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`}
        fill="#eef2ff" stroke="#4338ca" strokeWidth="2.5" />
      <polyline points={`${C.x - ms},${C.y} ${C.x - ms},${C.y - ms} ${C.x},${C.y - ms}`}
        fill="none" stroke="#4338ca" strokeWidth="1.5" />

      <text x={A.x + 8} y={A.y - 6}  fontSize="15" fill="#4338ca" fontWeight="bold" fontFamily="serif">A</text>
      <text x={B.x - 16} y={B.y + 6} fontSize="15" fill="#4338ca" fontWeight="bold" fontFamily="serif">B</text>
      <text x={C.x + 8} y={C.y + 18} fontSize="15" fill="#4338ca" fontWeight="bold" fontFamily="serif">C</text>

      <text x={(B.x + C.x) / 2} y={C.y + 20} textAnchor="middle" fontSize="11" fill="#6b7280">BC</text>
      <text x={(B.x + C.x) / 2} y={C.y + 36} textAnchor="middle" fontSize="16" fontWeight="bold" fill={col('BC')}>{label('BC')}</text>

      <text x={A.x + 16} y={(A.y + C.y) / 2 - 4} textAnchor="start" fontSize="11" fill="#6b7280">AC</text>
      <text x={A.x + 16} y={(A.y + C.y) / 2 + 14} textAnchor="start" fontSize="16" fontWeight="bold" fill={col('AC')}>{label('AC')}</text>

      <text x={mx + nx} y={my + ny - 8} textAnchor="middle" fontSize="11" fill="#6b7280">AB</text>
      <text x={mx + nx} y={my + ny + 10} textAnchor="middle" fontSize="16" fontWeight="bold" fill={col('AB')}>{label('AB')}</text>
    </svg>
  );
}

/* ═══════════════ Shape SVG (Ch 2) ═══════════════ */
function QuadSVG({ quad, selected, onClickVertex, clickMode, activeTri, showAns }) {
  const { P, outline, lines, dash, dashName, labels, vals, ra, vdir = {} } = quad;
  const names = Object.keys(P);
  const xs = names.map(n => P[n][0]), ys = names.map(n => P[n][1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const maxD = 200, pad = 55;
  const sc = maxD / Math.max(maxX - minX, maxY - minY, 1);
  const pts = {};
  names.forEach(n => { pts[n] = { x: pad + (P[n][0] - minX) * sc, y: pad + (maxY - P[n][1]) * sc }; });
  const svgW = (maxX - minX) * sc + pad * 2, svgH = (maxY - minY) * sc + pad * 2;
  const cx = outline.reduce((s, v) => s + pts[v].x, 0) / outline.length;
  const cy = outline.reduce((s, v) => s + pts[v].y, 0) / outline.length;
  const polyStr = outline.map(v => `${pts[v].x},${pts[v].y}`).join(' ');

  /* a label next to segment p–q, on the side away from point `away` (default: the shape's centre) */
  const labelAt = (p, q, away, dist = 24) => {
    const p1 = pts[p], p2 = pts[q];
    const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
    const dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len, ny = dx / len;
    const ax = away ? pts[away].x : cx, ay = away ? pts[away].y : cy;
    const dot = nx * (mx - ax) + ny * (my - ay);
    if (dot < 0 || (Math.abs(dot) < 1 && ny > 0)) { nx = -nx; ny = -ny; }
    return { x: mx + nx * dist, y: my + ny * dist };
  };

  const edges = outline.map((v, i) => [v, outline[(i + 1) % outline.length]]);
  const isDash = (p, q) => segName(p, q) === dashName;
  const dashAway = (labels.find(l => segName(l[0], l[1]) === dashName) || [])[2];
  const dl = labelAt(dash[0], dash[1], dashAway);

  const raSize = 12;
  const raMark = (v, t1, t2) => {
    const vt = pts[v], p1 = pts[t1], p2 = pts[t2];
    const d1 = Math.hypot(p1.x - vt.x, p1.y - vt.y) || 1, d2 = Math.hypot(p2.x - vt.x, p2.y - vt.y) || 1;
    const ux1 = (p1.x - vt.x) / d1 * raSize, uy1 = (p1.y - vt.y) / d1 * raSize;
    const ux2 = (p2.x - vt.x) / d2 * raSize, uy2 = (p2.y - vt.y) / d2 * raSize;
    return `${vt.x+ux1},${vt.y+uy1} ${vt.x+ux1+ux2},${vt.y+uy1+uy2} ${vt.x+ux2},${vt.y+uy2}`;
  };

  const vlPos = v => {
    let dx, dy;
    if (vdir[v]) { dx = vdir[v][0]; dy = -vdir[v][1]; }
    else { dx = pts[v].x - cx; dy = pts[v].y - cy; if (Math.hypot(dx, dy) < 1) { dx = 0; dy = 1; } }
    const d = Math.hypot(dx, dy) || 1;
    return { x: pts[v].x + dx / d * 19, y: pts[v].y + dy / d * 19 + 5 };
  };

  const triPoly = activeTri ? [...activeTri.verts].map(v => `${pts[v].x},${pts[v].y}`).join(' ') : null;
  const diagVal = showAns && activeTri ? fmtVal(activeTri.missingVal) : 'x';

  /* board #123: a free spot for an extra side label of the chosen triangle: next to its side, clear of the other
     numbers, the letters and the lines (flat rhombi and kites are crowded around M). A label is a box around its
     anchor (name above, number below); a letter is a small box. Gap = free pixels to the nearest thing. */
  const LB = { w: 30, up: 19, down: 13 }, VB = { w: 16, up: 13, down: 3 };
  const boxes = [...labels.filter(([p, q]) => !isDash(p, q)).map(([p, q, away]) => labelAt(p, q, away)), dl].map(c => ({ c, b: LB }))
    .concat(names.map(v => ({ c: vlPos(v), b: VB })), names.map(v => ({ c: { x: pts[v].x, y: pts[v].y + 5 }, b: { w: 12, up: 11, down: -1 } })));
  const drawnSegs = [...edges, ...lines, dash];
  const gapBox = (c, o) => Math.max(Math.abs(c.x - o.c.x) - (LB.w + o.b.w) / 2,
    c.y > o.c.y ? (c.y - LB.up) - (o.c.y + o.b.down) : (o.c.y - o.b.up) - (c.y + LB.down));
  const gapSeg = (c, [p, q]) => {
    const a = pts[p], b = pts[q], n = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 4));
    let g = Infinity;
    for (let i = 0; i <= n; i++) {
      const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n;
      g = Math.min(g, Math.max(Math.abs(x - c.x) - LB.w / 2, y > c.y ? y - (c.y + LB.down) : (c.y - LB.up) - y));
    }
    return g;
  };
  const spotFor = (p, q, away) => {
    const a = pts[p], b = pts[q], dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len, def = labelAt(p, q, away, 28);
    const sgn = Math.sign((def.x - (a.x + b.x) / 2) * nx + (def.y - (a.y + b.y) / 2) * ny) || 1;
    /* close to the side first; then ON the side, on a small white card (crowded spots; the card may just touch
       another line); then further out */
    const cands = [], ts = [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8];
    for (const d of [26, 34]) for (const side of [sgn, -sgn]) for (const t of ts) cands.push({ x: a.x + dx * t + nx * side * d, y: a.y + dy * t + ny * side * d });
    for (const t of ts.slice(0, 5)) cands.push({ x: a.x + dx * t, y: a.y + dy * t + 3, card: true });
    for (const side of [sgn, -sgn]) for (const t of ts) cands.push({ x: a.x + dx * t + nx * side * 44, y: a.y + dy * t + ny * side * 44 });
    const own = sg => segName(sg[0], sg[1]) === segName(p, q);
    const gap = c => (c.x < LB.w / 2 + 2 || c.x > svgW - LB.w / 2 - 2 || c.y < LB.up + 2 || c.y > svgH - LB.down - 2) ? -99
      : Math.min(...boxes.map(o => gapBox(c, o)), ...drawnSegs.filter(sg => !(c.card && own(sg))).map(sg => gapSeg(c, sg) + (c.card ? 8 : 0)));
    let best = cands[0], bg = -Infinity;
    for (const c of cands) { const g = gap(c); if (g >= 2) { best = c; break; } if (g > bg) { bg = g; best = c; } }
    boxes.push({ c: best, b: LB });
    return best;
  };

  return (
    <svg viewBox={`0 0 ${svgW} ${svgH}`} style={{ maxWidth: '100%', height: 'auto', direction: 'ltr' }}>
      <polygon points={polyStr} fill="#eef2ff" stroke="none" />
      {triPoly && <polygon points={triPoly} fill="rgba(99,102,241,0.18)" stroke="#6366f1" strokeWidth="2" />}

      {edges.filter(([p, q]) => !isDash(p, q)).map(([p, q]) => (
        <line key={'e' + p + q} x1={pts[p].x} y1={pts[p].y} x2={pts[q].x} y2={pts[q].y}
          stroke="#4338ca" strokeWidth="2.5" strokeLinecap="round" />
      ))}
      {lines.filter(([p, q]) => !isDash(p, q)).map(([p, q]) => (
        <line key={'l' + p + q} x1={pts[p].x} y1={pts[p].y} x2={pts[q].x} y2={pts[q].y}
          stroke="#4338ca" strokeWidth="1.8" />
      ))}
      <line x1={pts[dash[0]].x} y1={pts[dash[0]].y} x2={pts[dash[1]].x} y2={pts[dash[1]].y}
        stroke="#6366f1" strokeWidth="2.2" strokeDasharray="8,5" />

      {ra.map((r, i) =>
        <polyline key={i} points={raMark(r[0], r[1], r[2])} fill="none" stroke="#4338ca" strokeWidth="1.5" />
      )}

      {names.map(v => {
        const p = vlPos(v);
        return <text key={v} x={p.x} y={p.y} textAnchor="middle"
          fontSize="15" fill="#4338ca" fontWeight="bold" fontFamily="serif">{v}</text>;
      })}

      {labels.filter(([p, q]) => !isDash(p, q)).map(([p, q, away]) => {
        const s = labelAt(p, q, away), n = segName(p, q);
        return (
          <g key={'t' + n}>
            <text x={s.x} y={s.y - 7} textAnchor="middle" fontSize="11" fill="#6b7280">{n}</text>
            <text x={s.x} y={s.y + 9} textAnchor="middle" fontSize="15" fontWeight="bold" fill="#1e293b">{vals[n]}</text>
          </g>
        );
      })}

      {/* board #123: the chosen triangle's right angle, and its sides that have no number in the drawing
          (they come from equal sides of the shape), in another colour; its unknown side shows x */}
      {activeTri && <polyline points={raMark(activeTri.rightAt, ...[...activeTri.verts].filter(v => v !== activeTri.rightAt))}
        fill="none" stroke="#6366f1" strokeWidth="1.8" />}
      {activeTri && (activeTri.extraLabels || []).map(([p, q, away]) => {
        const s = spotFor(p, q, away), n = segName(p, q), isX = n === activeTri.missingName;
        return (
          <g key={'x' + n}>
            {s.card && <rect x={s.x - 15} y={s.y - 19} width="30" height="32" rx="7" fill="#fff" fillOpacity="0.94" stroke="#99d5cc" strokeWidth="1" />}
            <text x={s.x} y={s.y - 7} textAnchor="middle" fontSize="11" fill="#0f766e">{n}</text>
            <text x={s.x} y={s.y + 9} textAnchor="middle" fontSize="15" fontWeight="bold" fill={isX ? '#dc2626' : '#0f766e'}>{isX ? diagVal : activeTri.known[n]}</text>
          </g>
        );
      })}

      <text x={dl.x} y={dl.y - 7} textAnchor="middle" fontSize="11" fill="#6b7280">{dashName}</text>
      <text x={dl.x} y={dl.y + 10} textAnchor="middle" fontSize="16" fontWeight="bold" fill="#dc2626">{diagVal}</text>

      {clickMode && names.map(v => (
        <circle key={'c' + v} cx={pts[v].x} cy={pts[v].y} r={14}
          fill={selected.has(v) ? '#4338ca' : 'rgba(67,56,202,0.1)'}
          stroke="#4338ca" strokeWidth="2.5" style={{ cursor: 'pointer' }}
          onClick={() => onClickVertex(v)} />
      ))}
    </svg>
  );
}

/* ═══════════════ Shared: solve step (fixes board #111, Sulaiman) ═══════════════
   Solved the way the quadratic-equations topic solves chapter "3. בידוד x²": the squares become
   numbers, then the same operation is done on both sides and like terms on one side are joined
   (every line stays on screen), until x² = a number; then the root. x is a length, so only the
   positive root. Replaces the old tap-to-move + "√ הוצא שורש" step. Used by both chapters. */
const pyNum = s => { const t = String(s).replace(/\s+/g, '').replace(/−/g, '-').replace(/,/g, '.').replace(/^\+/, ''); return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN; };
/* the root box also takes "√39" (the phone keypad has √) */
const pyRootNum = s => { const t = String(s).replace(/\s+/g, '').replace(/−/g, '-').replace(/,/g, '.'); const m = t.match(/^([+-]?)√\(?(\d+(?:\.\d+)?)\)?$/); return m ? (m[1] === '-' ? -1 : 1) * Math.sqrt(Number(m[2])) : pyNum(t); };
const pyN = v => (v < 0 ? '−' + Math.abs(v) : String(v));
const pyPar = v => (v < 0 ? '(' + pyN(v) + ')' : pyN(v));
let pyUid = 0;
const pyT = (type, n) => ({ id: 'p' + (++pyUid), type, n });                     /* type: 'x2' | 'c' */
const pyBody = (type, a) => (type === 'x2' ? (a === 1 ? '' : a) + 'x²' : String(a));
const pyTermStr = (t, first) => first ? (t.n < 0 ? '−' : '') + pyBody(t.type, Math.abs(t.n)) : (t.n < 0 ? '− ' : '+ ') + pyBody(t.type, Math.abs(t.n));
const pySide = ts => ts.map((t, i) => pyTermStr(t, i === 0)).join(' ');
const pyEqStr = e => pySide(e.L) + ' = ' + pySide(e.R);
const pyHasX = ts => ts.some(t => t.type === 'x2');
const pyLike = ts => ts.filter(t => t.type === 'x2').length > 1 || ts.filter(t => t.type === 'c').length > 1;
const pyAlone = (a, b) => a.length === 1 && a[0].type === 'x2' && a[0].n === 1 && b.length === 1 && b[0].type === 'c';
const PY_OPS = ['+', '−', '×', '÷'];
const PY_OP_NAME = { '+': 'חיבור', '−': 'חיסור', '×': 'כפל', '÷': 'חילוק' };
const PY_FAM = [['c', 'מספר'], ['x2', 'x²']];
function PyM({ children }) { return <span dir="ltr" className="qs-ltr">{children}</span>; }

function Step4({ tri, eqOrder, onDone }) {
  const sqOf = nm => tri.known[nm] * tri.known[nm];
  const isX = nm => nm === tri.missingName;
  const first = `${isX(eqOrder[0]) ? 'x' : tri.known[eqOrder[0]]}² + ${isX(eqOrder[1]) ? 'x' : tri.known[eqOrder[1]]}² = ${isX(eqOrder[2]) ? 'x' : tri.known[eqOrder[2]]}²`;

  const [stage, setStage] = useState('sq');           /* sq → iso → root → done */
  const [sq, setSq] = useState(['', '', '']);
  const [marks, setMarks] = useState({});             /* box → 'ok' | 'bad' (only that box is coloured) */
  const [cur, setCur] = useState(null);               /* { L, R } */
  const [hist, setHist] = useState([]);               /* [{ eq: the line before this step, desc: what was done }] */
  const [sel, setSel] = useState(() => new Set());
  const [op, setOp] = useState('−');
  const [val, setVal] = useState('');
  const [fam, setFam] = useState('c');
  const [ans, setAns] = useState('');
  const [err, setErr] = useState('');

  /* sub-step 1: every square becomes a number */
  const checkSq = () => {
    const idx = [0, 1, 2].filter(i => !isX(eqOrder[i]));
    const m = {};
    idx.forEach(i => { if (sq[i].trim() !== '') m['s' + i] = pyNum(sq[i]) === sqOf(eqOrder[i]) ? 'ok' : 'bad'; });
    setMarks(m);
    if (idx.some(i => sq[i].trim() === '')) { setErr('כתבו כמה שווה כל ריבוע.'); return; }
    const bad = idx.find(i => m['s' + i] === 'bad');
    if (bad !== undefined) {
      const k = tri.known[eqOrder[bad]];
      setErr(pyNum(sq[bad]) === 2 * k ? `שימו לב: ${k}² זה ${k} · ${k}, ולא ${k} · 2.` : `בדקו שוב: ${k}² = ${k} · ${k}.`);
      return;
    }
    const term = nm => (isX(nm) ? pyT('x2', 1) : pyT('c', sqOf(nm)));
    setCur({ L: [term(eqOrder[0]), term(eqOrder[1])], R: [term(eqOrder[2])] });
    setErr(''); setStage('iso');
  };

  /* sub-step 2: the same operation on both sides, like terms joined, until x² = a number */
  const done2 = cur && pyAlone(cur.L, cur.R);
  const like = cur && (pyLike(cur.L) || pyLike(cur.R));
  const swapOk = cur && !pyHasX(cur.L) && pyHasX(cur.R);
  const addSub = op === '+' || op === '−';
  const push = (next, desc) => {
    setHist(h => [...h, { eq: cur, desc }]); setCur(next); setSel(new Set()); setErr('');
    if (pyAlone(next.L, next.R)) setStage('root');
  };
  const applyOp = () => {
    const k = pyNum(val);
    if (val.trim() === '') { setErr('כתבו מספר בתיבה.'); return; }
    if (!Number.isInteger(k)) { setErr('כתבו מספר שלם, למשל 3 או −2.'); return; }
    if (k === 0) { setErr(op === '÷' ? 'אי אפשר לחלק ב-0.' : op === '×' ? 'כפל ב-0 מוחק את כל המשוואה. בחרו מספר אחר.' : 'הוספה או חיסור של 0 לא משנים כלום.'); return; }
    let next, desc;
    if (addSub) {
      const v = op === '+' ? k : -k;                  /* the term that is added to both sides */
      /* where it cancels a term (25 + x² − 25), the computer does it; the other side is simplified by the student */
      const add = side => {
        const s = side.filter(t => !(t.type === 'c' && t.n === 0));
        const i = s.findIndex(t => t.type === fam && t.n === -v);
        if (i < 0) return [...s, pyT(fam, v)];
        const r = s.filter((_, j) => j !== i);
        return r.length ? r : [pyT('c', 0)];
      };
      next = { L: add(cur.L), R: add(cur.R) };
      const q = pyBody(fam, Math.abs(v));
      desc = v > 0 ? <>מוסיפים <PyM>{q}</PyM> לשני האגפים</> : <>מחסרים <PyM>{q}</PyM> משני האגפים</>;
    } else {
      if (op === '÷' && [...cur.L, ...cur.R].some(t => t.n % k !== 0)) { setErr('לא כל האיברים מתחלקים ב-' + pyN(k) + '. נסו פעולה אחרת.'); return; }
      const f = t => pyT(t.type, op === '×' ? t.n * k : t.n / k || 0);
      next = { L: cur.L.map(f), R: cur.R.map(f) };
      desc = <>{op === '×' ? 'כופלים' : 'מחלקים'} את שני האגפים ב-<PyM>{pyPar(k)}</PyM></>;
    }
    push(next, desc); setVal('');
  };
  const simp = () => {
    const picked = [];
    for (const side of ['L', 'R']) for (const t of cur[side]) if (sel.has(t.id)) picked.push({ ...t, side });
    if (picked.length < 2) return;
    if (new Set(picked.map(t => t.type)).size > 1) { setErr('לא ניתן לפשט איברים שאינם מאותה משפחה (x², מספרים)'); return; }
    if (new Set(picked.map(t => t.side)).size > 1) { setErr('ניתן לפשט רק איברים שנמצאים באותו צד'); return; }
    const side = picked[0].side, type = picked[0].type;
    const sum = picked.reduce((a, t) => a + t.n, 0);
    const out = cur[side].filter(t => !sel.has(t.id));
    if (sum !== 0) out.push(pyT(type, sum));
    out.sort((a, b) => (a.type === b.type ? 0 : a.type === 'x2' ? -1 : 1));
    push({ ...cur, [side]: out.length ? out : [pyT('c', 0)] }, <>מפשטים: <PyM>{picked.map(t => pyTermStr(t, true)).join(' , ')}</PyM></>);
  };
  const undo = () => { const h = hist[hist.length - 1]; if (!h) return; setHist(hist.slice(0, -1)); setCur(h.eq); setSel(new Set()); setErr(''); };
  const toggle = id => { setSel(p => { const s = new Set(p); s.has(id) ? s.delete(id) : s.add(id); return s; }); setErr(''); };

  /* sub-step 3: the root; a length is positive */
  const N = done2 ? cur.R[0].n : null;
  const r = N !== null ? Math.sqrt(N) : NaN;
  const whole = Number.isInteger(r);
  const checkRoot = () => {
    if (ans.trim() === '') { setErr('כתבו כמה שווה x.'); return; }
    const v = pyRootNum(ans);
    const no = msg => { setMarks({ ...marks, r: 'bad' }); setErr(msg); };
    if (isNaN(v)) { no('כתבו מספר, למשל 8 או 6.24.'); return; }
    if (Math.abs(v - r) < 0.05) { setMarks({ ...marks, r: 'ok' }); setErr(''); setStage('done'); onDone(parseFloat(fmtVal(r))); return; }
    if (Math.abs(v + r) < 0.05) { no(`נכון שגם מספר שלילי בריבוע נותן ${N}, אבל x הוא אורך של צלע, ואורך הוא תמיד מספר חיובי. לכן לוקחים רק את השורש החיובי.`); return; }
    if (Math.abs(v - N) < 1e-9) { no(`${N} הוא הערך של x², לא של x. מוציאים שורש: איזה מספר בריבוע נותן ${N}?`); return; }
    no(`בדקו שוב: איזה מספר בריבוע נותן ${N}?` + (whole ? '' : ' אפשר להיעזר במחשבון.'));
  };

  const slot = (i, lock) => (
    <input key={'s' + i} className={'qs-slot' + (marks['s' + i] ? ' ' + marks['s' + i] : '')} value={sq[i]} placeholder="?" inputMode="numeric"
      aria-label={`${tri.known[eqOrder[i]]} בריבוע`} disabled={lock}
      onChange={e => { const a = [...sq]; a[i] = e.target.value; setSq(a); if (marks['s' + i]) { const m = { ...marks }; delete m['s' + i]; setMarks(m); } setErr(''); }}
      onKeyDown={e => e.key === 'Enter' && checkSq()} />
  );
  const sqPart = i => (isX(eqOrder[i]) ? <span key={'x' + i} className="py-x">x{'²'}</span> : slot(i, stage !== 'sq'));
  const tap = terms => terms.map((t, i) => (
    <button key={t.id} type="button" className={'qs-term' + (sel.has(t.id) ? ' sel' : '')} aria-pressed={sel.has(t.id)}
      disabled={stage !== 'iso'} onClick={() => toggle(t.id)}>{pyTermStr(t, i === 0)}</button>
  ));

  return (
    <div className="py-solve">
      {/* the instruction of the step the student is on (1 squares · 2 isolate x² · 3 root); the lines below stay */}
      {stage === 'sq' && <div className="qs-sub"><span className="qs-n">1</span><span>מחשבים את הריבועים: כמה שווה כל ריבוע?</span></div>}
      {stage === 'iso' && <div className="qs-sub"><span className="qs-n">2</span><span>מבודדים את x{'²'}: עושים את אותה פעולה על שני האגפים, עד שמגיעים לצורה <PyM>x{'²'} = מספר</PyM>.</span></div>}
      {stage === 'root' && <div className="qs-sub"><span className="qs-n">3</span><span>מוציאים שורש. למשוואה יש פתרון חיובי ופתרון שלילי, אבל x הוא אורך של צלע, ולכן לוקחים רק את השורש החיובי.</span></div>}
      <div className="qs-lines">
        <div className={'qs-lrow ' + (stage === 'sq' ? 'cur' : 'old')} dir="ltr">{first}</div>
        {stage !== 'sq' && <div className="qs-did"><span aria-hidden="true">↓</span> מחשבים את הריבועים</div>}
        {stage === 'sq' && <div className="qs-line" dir="ltr">{sqPart(0)}<span>+</span>{sqPart(1)}<span>=</span>{sqPart(2)}</div>}
        {stage !== 'sq' && <>
          {hist.map((h, i) => <React.Fragment key={i}>
            <div className="qs-lrow old" dir="ltr">{pyEqStr(h.eq)}</div>
            <div className="qs-did"><span aria-hidden="true">↓</span> {h.desc}</div>
          </React.Fragment>)}
          <div className={'qs-lrow cur' + (done2 ? ' std' : '')} dir="ltr">{tap(cur.L)}<span className="qs-eqs">=</span>{tap(cur.R)}</div>
          {stage === 'done' && <>
            <div className="qs-did"><span aria-hidden="true">↓</span> מוציאים שורש</div>
            <div className="qs-lrow cur std py-root" dir="ltr">
              <span>x =</span><Root>{N}</Root><span>{whole ? '= ' + r : '≈ ' + fmtVal(r)}</span>
            </div>
          </>}
        </>}
      </div>
      {stage === 'sq' && <div className="qs-act"><button className="btn bg" onClick={checkSq}>{'✓'} בדוק</button></div>}

      {/* 2 — isolate x²: the tools */}
      {stage === 'iso' && <div className="qs-arr">
        {(hist.length > 0 || swapOk) && <div className="qs-tools">
          {hist.length > 0 && <button type="button" className="btn py-tool" onClick={undo}>↶ צעד אחורה</button>}
          {swapOk && !like && <button type="button" className="btn py-tool" onClick={() => push({ L: cur.R, R: cur.L }, 'מחליפים בין האגפים')}>⇄ החלפת אגפים</button>}
        </div>}
        {sel.size === 0 && like && <div className="qs-like">לחצו על איברים מאותה משפחה באותו צד, ואז על ״פשט״</div>}
        {sel.size === 0 && !like && pyAlone(cur.R, cur.L) && <div className="qs-like">x{'²'} כבר לבד. לחצו ״החלפת אגפים״ כדי לכתוב אותו משמאל.</div>}
        {sel.size > 0 && <div className="qs-like">{sel.size === 1 ? 'איבר אחד נבחר. בחרו עוד איבר מאותה משפחה' : sel.size + ' איברים נבחרו. לחצו ״פשט״ לאיחוד'}</div>}
        {sel.size >= 2 && <div className="qs-act"><button type="button" className="btn bg" onClick={simp}>פשט ({sel.size})</button></div>}
        {!like && sel.size === 0 && !pyAlone(cur.R, cur.L) && <div className="qs-op">
          <div className="qs-op-t">איזו פעולה עושים על שני האגפים?</div>
          <div className="qs-op-row" dir="ltr">
            {PY_OPS.map(s => <button key={s} type="button" className={'qs-sym' + (op === s ? ' on' : '')} aria-pressed={op === s} aria-label={PY_OP_NAME[s]}
              onClick={() => { setOp(s); setErr(''); if (s === '×' || s === '÷') setFam('c'); }}>{s === '×' ? '·' : s}</button>)}
            <input className="qs-opnum" value={val} placeholder="מספר" inputMode="numeric" aria-label="המספר"
              onChange={e => { setVal(e.target.value); setErr(''); }} onKeyDown={e => e.key === 'Enter' && applyOp()} />
            {addSub && <span className="qs-fam" role="group" aria-label="איזה איבר">
              {PY_FAM.map(([k, l]) => <button key={k} type="button" className={'qs-famb' + (fam === k ? ' on' : '')} aria-pressed={fam === k} onClick={() => { setFam(k); setErr(''); }}>{l}</button>)}
            </span>}
          </div>
          <div className="qs-act"><button type="button" className="btn bg" onClick={applyOp}>החל על שני האגפים</button></div>
        </div>}
      </div>}

      {/* 3 — the root */}
      {stage === 'root' && <>
        <div className="qs-line" dir="ltr">
          <span>x =</span>
          <input className={'qs-slot' + (marks.r ? ' ' + marks.r : '')} value={ans} placeholder="?" aria-label="x שווה" data-kp-mode="math"
            onChange={e => { setAns(e.target.value); if (marks.r) { const m = { ...marks }; delete m.r; setMarks(m); } setErr(''); }}
            onKeyDown={e => e.key === 'Enter' && checkRoot()} />
        </div>
        {!whole && <div className="qs-tip">{N} אינו ריבוע של מספר שלם. כתבו את השורש בעיגול לשתי ספרות אחרי הנקודה (אפשר להיעזר במחשבון).</div>}
        <div className="qs-act"><button className="btn bg" onClick={checkRoot}>{'✓'} בדוק</button></div>
      </>}

      {err && <div className="fb err" style={{ textAlign: 'center' }}>{err}</div>}
    </div>
  );
}

/* ═══════════════ Chapter 1 component ═══════════════ */
function Chapter1() {
  const [tri, setTri] = useState(() => makeTri());
  const [phase, setPhase] = useState(0);

  const [s1, setS1]     = useState('');
  const [s1fb, setS1fb] = useState('');
  const [s2, setS2]     = useState('');
  const [s2fb, setS2fb] = useState('');
  const [eqOrd, setEqOrd] = useState([]);
  const [s3, setS3]     = useState(['', '', '']);
  const [s3fb, setS3fb] = useState('');
  const [solVal, setSolVal] = useState(null);

  const sideNames = ['AB', 'BC', 'AC'];

  const reset = () => {
    setTri(makeTri()); setPhase(0);
    setS1(''); setS1fb('');
    setS2(''); setS2fb(''); setEqOrd([]);
    setS3(['', '', '']); setS3fb('');
    setSolVal(null);
  };

  const chk1 = () => {
    if (s1 === 'AB') { setS1fb(''); setPhase(1); }
    else setS1fb('\u05D4\u05D9\u05EA\u05E8 \u05D4\u05D9\u05D0 \u05D4\u05E6\u05DC\u05E2 \u05D4\u05D0\u05E8\u05D5\u05DB\u05D4 \u05D1\u05D9\u05D5\u05EA\u05E8, \u05D4\u05E0\u05DE\u05E6\u05D0\u05EA \u05DE\u05D5\u05DC \u05D4\u05D6\u05D5\u05D5\u05D9\u05EA \u05D4\u05D9\u05E9\u05E8\u05D4. \u05E0\u05E1\u05D4 \u05E9\u05D5\u05D1.');
  };

  const chk2 = () => {
    const legs = sideNames.filter(n => n !== 'AB');
    const clean = s2.replace(/\s+/g, '').toUpperCase();
    const m = clean.match(/^([A-Z]{2})(?:\^2|\*\*2|\u00B2)\+([A-Z]{2})(?:\^2|\*\*2|\u00B2)=([A-Z]{2})(?:\^2|\*\*2|\u00B2)$/);
    const ok = m && m[3] === 'AB' && new Set([m[1], m[2]]).size === 2 &&
      [m[1], m[2]].every(n => legs.includes(n));
    if (!ok) { setS2fb('\u2717 \u05D1\u05D3\u05D5\u05E7 \u05D0\u05EA \u05D4\u05DE\u05E9\u05D5\u05D5\u05D0\u05D4.'); return; }
    setS2fb(''); setEqOrd([m[1], m[2], m[3]]); setPhase(2);
  };

  const chk3 = () => {
    for (let i = 0; i < 3; i++) {
      const nm = eqOrd[i];
      if (nm === tri.missingName) {
        if (s3[i].trim().toLowerCase() !== 'x') { setS3fb('\u05E1\u05DE\u05DF x \u05E2\u05D1\u05D5\u05E8 \u05D4\u05E6\u05DC\u05E2 \u05D4\u05D7\u05E1\u05E8\u05D4.'); return; }
      } else {
        const v = parseFloat(s3[i]);
        if (isNaN(v) || v !== tri.known[nm]) { setS3fb('\u05D1\u05D3\u05D5\u05E7 \u05D0\u05EA \u05D4\u05E2\u05E8\u05DB\u05D9\u05DD \u05D4\u05DE\u05E1\u05E4\u05E8\u05D9\u05D9\u05DD \u05E9\u05D4\u05D6\u05E0\u05EA.'); return; }
      }
    }
    setS3fb(''); setPhase(3);
  };

  const upS3 = (i, v) => { const a = [...s3]; a[i] = v; setS3(a); };

  return (
    <div className="main">
      <div className="tri-box">
        <TriSVG tri={tri} showAns={phase === 4} />
        <div style={{ marginTop: 10 }}>
          <button className="btn bp" onClick={reset}>{'\u05DE\u05E9\u05D5\u05DC\u05E9 \u05D7\u05D3\u05E9 \u21BA'}</button>
        </div>
      </div>

      <div className="steps">
        {/* Step 1 — identify hypotenuse */}
        <div className={`card ${phase > 0 ? 'done' : 'on'}`}>
          <div className="card-t">{'\u05E9\u05DC\u05D1 1 \u2014 \u05D6\u05D9\u05D4\u05D5\u05D9 \u05D4\u05D9\u05EA\u05E8'}</div>
          {phase === 0 ? (<>
            <p>{'\u05D0\u05D9\u05D6\u05D5 \u05E6\u05DC\u05E2 \u05D4\u05D9\u05D0 \u05D4\u05D9\u05EA\u05E8?'}</p>
            <div style={{ display: 'flex', gap: 8, marginTop: 10, justifyContent: 'center' }}>
              {sideNames.map(n => (
                <button key={n} className={`btn ${s1 === n ? 'bp' : ''}`}
                  style={s1 !== n ? { background: '#e5e7eb', color: '#1e293b' } : {}}
                  onClick={() => { setS1(n); setS1fb(''); }}>{n}</button>
              ))}
            </div>
            <div style={{ textAlign: 'center', marginTop: 10 }}>
              <button className="btn bg" onClick={chk1} disabled={!s1}>{'\u2713'} {'\u05D1\u05D3\u05D5\u05E7'}</button>
            </div>
            {s1fb && <div className="fb err">{s1fb}</div>}
          </>) : (
            <p style={{ color: '#16a34a' }}>{'\u2713'} AB</p>
          )}
        </div>

        {/* Step 2 — write equation */}
        {phase >= 1 && (
          <div className={`card ${phase > 1 ? 'done' : 'on'}`}>
            <div className="card-t">{'\u05E9\u05DC\u05D1 2 \u2014 \u05DB\u05EA\u05D9\u05D1\u05EA \u05D4\u05DE\u05E9\u05D5\u05D5\u05D0\u05D4'}</div>
            {phase === 1 ? (<>
              <p>{'\u05DB\u05EA\u05D5\u05D1 \u05D0\u05EA \u05DE\u05E9\u05E4\u05D8 \u05E4\u05D9\u05EA\u05D2\u05D5\u05E8\u05E1 \u05E2\u05D1\u05D5\u05E8 \u05D4\u05DE\u05E9\u05D5\u05DC\u05E9 (\u05DC\u05D3\u05D5\u05D2\u05DE\u05D4: XY\u00B2+YZ\u00B2=XZ\u00B2):'}</p>
              <div className="eq" style={{ textAlign: 'center' }}>
                <input style={{ width: 220, direction: 'ltr' }} value={s2}
                  onChange={e => { setS2(e.target.value); setS2fb(''); }}
                  onKeyDown={e => e.key === 'Enter' && chk2()} />
              </div>
              <div style={{ textAlign: 'center', marginTop: 10 }}>
                <button className="btn bg" onClick={chk2}>{'\u2713'} {'\u05D1\u05D3\u05D5\u05E7'}</button>
              </div>
              {s2fb && <div className="fb err">{s2fb}</div>}
            </>) : (
              <p className="eq" style={{ color: '#16a34a' }}>
                {'\u2713'} {eqOrd[0]}{'\u00B2'} + {eqOrd[1]}{'\u00B2'} = {eqOrd[2]}{'\u00B2'}
              </p>
            )}
          </div>
        )}

        {/* Step 3 — substitute values */}
        {phase >= 2 && (
          <div className={`card ${phase > 2 ? 'done' : 'on'}`}>
            <div className="card-t">{'\u05E9\u05DC\u05D1 3 \u2014 \u05D4\u05E6\u05D1\u05EA \u05E2\u05E8\u05DB\u05D9\u05DD'}</div>
            {phase === 2 ? (<>
              <p>{'\u05D4\u05E6\u05D1 \u05D0\u05EA \u05D4\u05E2\u05E8\u05DB\u05D9\u05DD \u05D4\u05E0\u05EA\u05D5\u05E0\u05D9\u05DD \u05D1\u05DE\u05E9\u05D5\u05D5\u05D0\u05D4 (\u05E1\u05DE\u05DF x \u05DC\u05E6\u05DC\u05E2 \u05D4\u05D7\u05E1\u05E8\u05D4):'}</p>
              <div className="eq" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 6 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 2 }}>{eqOrd[0]}</div>
                  <input style={{ width: 55 }} value={s3[0]} onChange={e => upS3(0, e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && chk3()} />
                  <span>{'\u00B2'}</span>
                </div>
                <span style={{ fontSize: 20, paddingBottom: 4 }}>+</span>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 2 }}>{eqOrd[1]}</div>
                  <input style={{ width: 55 }} value={s3[1]} onChange={e => upS3(1, e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && chk3()} />
                  <span>{'\u00B2'}</span>
                </div>
                <span style={{ fontSize: 20, paddingBottom: 4 }}>=</span>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 2 }}>{eqOrd[2]}</div>
                  <input style={{ width: 55 }} value={s3[2]} onChange={e => upS3(2, e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && chk3()} />
                  <span>{'\u00B2'}</span>
                </div>
              </div>
              <div style={{ textAlign: 'center', marginTop: 10 }}>
                <button className="btn bg" onClick={chk3}>{'\u2713'} {'\u05D1\u05D3\u05D5\u05E7'}</button>
              </div>
              {s3fb && <div className="fb err">{s3fb}</div>}
            </>) : (
              <p className="eq" style={{ color: '#16a34a' }}>
                {'\u2713'} {s3[0]}{'\u00B2'} + {s3[1]}{'\u00B2'} = {s3[2]}{'\u00B2'}
              </p>
            )}
          </div>
        )}

        {/* Step 4 — solve */}
        {phase >= 3 && (
          <div className={`card ${phase > 3 ? 'done' : 'on'}`}>
            <div className="card-t">{'\u05E9\u05DC\u05D1 4 \u2014 \u05D7\u05D9\u05E9\u05D5\u05D1 \u05D5\u05E4\u05EA\u05E8\u05D5\u05DF'}</div>
            {/* the solution lines stay on screen after it is solved (board #111) */}
            <Step4 tri={tri} eqOrder={eqOrd} onDone={v => { setSolVal(v); setPhase(4); }} />
            {phase > 3 && (
              <p className="eq" style={{ color: '#16a34a' }}>
                {'\u2713'} {tri.missingName} = {solVal}
              </p>
            )}
          </div>
        )}

        {/* Success banner */}
        {phase === 4 && (
          <div className="banner">
            {'\u2705'} {'\u05DB\u05DC \u05D4\u05DB\u05D1\u05D5\u05D3!'} &nbsp; {tri.missingName} = {solVal}
            <div style={{ marginTop: 12 }}>
              <button className="btn" style={{ background: '#fff', color: '#16a34a', fontSize: 17 }}
                onClick={reset}>{'\u05DE\u05E9\u05D5\u05DC\u05E9 \u05D7\u05D3\u05E9 \u21BA'}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* Where the theorem comes from + one solved example (Sulaiman, fixes board #47).
   A 3-4-5 right triangle with a square built on every side; the unit grid lets
   the student count: 9 + 16 = 25. */
function PyProofSVG() {
  const u = 22, ox = 3 * u + 14, oy = 7 * u + 14;           // math (x, y) → svg; C = (0, 0)
  const P = (x, y) => [ox + x * u, oy - y * u];
  const pts = (...a) => a.map(([x, y]) => P(x, y).join(',')).join(' ');
  const A = [0, 3], B = [4, 0], C = [0, 0], N = [3, 4];         // N: step from AB outwards (length 5)
  const add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k];
  const grid = [];
  for (let i = 1; i < 3; i++) grid.push([[-i, 0], [-i, 3]], [[0, i], [-3, i]]);                                   // a² (left)
  for (let i = 1; i < 4; i++) grid.push([[i, 0], [i, -4]], [[0, -i], [4, -i]]);                                   // b² (below)
  for (let i = 1; i < 5; i++) { const t = i / 5;
    grid.push([add(A, [4, -3], t), add(add(A, [4, -3], t), N)], [add(A, N, t), add(B, N, t)]); }                // c² (on the hypotenuse)
  const label = (x, y, t, c, fs = 15) => { const [sx, sy] = P(x, y); return <text x={sx} y={sy} textAnchor="middle" dominantBaseline="middle" fontSize={fs} fontWeight={fs < 15 ? 700 : 800} fill={c}>{t}</text>; };
  return (
    <svg className="py-proof" viewBox={`0 0 ${10 * u + 28} ${11 * u + 28}`} role="img" aria-label="משולש ישר-זווית עם ריבוע על כל צלע: 9 ועוד 16 שווה 25">
      <polygon points={pts([0, 0], [0, 3], [-3, 3], [-3, 0])} fill="#dbeafe" stroke="#2563eb" strokeWidth="2" />
      <polygon points={pts([0, 0], [4, 0], [4, -4], [0, -4])} fill="#ffedd5" stroke="#ea580c" strokeWidth="2" />
      <polygon points={pts(A, B, add(B, N), add(A, N))} fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
      {grid.map(([p, q], i) => <line key={i} x1={P(...p)[0]} y1={P(...p)[1]} x2={P(...q)[0]} y2={P(...q)[1]} stroke="#0f172a" strokeOpacity=".18" strokeWidth="1" />)}
      <polygon points={pts(A, B, C)} fill="#fff" stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round" />
      <polyline points={pts([0.5, 0], [0.5, 0.5], [0, 0.5])} fill="none" stroke="#0f172a" strokeWidth="1.5" />
      {label(-1.5, 1.95, 'a = 3', '#1d4ed8', 13)}{label(-1.5, 1.05, 'a² = 9', '#1d4ed8')}
      {label(2, -1.55, 'b = 4', '#c2410c', 13)}{label(2, -2.45, 'b² = 16', '#c2410c')}
      {label(3.5, 3.95, 'c = 5', '#15803d', 13)}{label(3.5, 3.05, 'c² = 25', '#15803d')}
      {label(0.42, 1.15, 'a', '#1d4ed8', 14)}{label(1.55, 0.4, 'b', '#c2410c', 14)}{label(1.75, 1.15, 'c', '#15803d', 14)}
    </svg>
  );
}

function PyIntro() {
  const [open, setOpen] = useState(true);
  return (
    <div className="py-intro">
      <button className="py-intro-t" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span>מאיפה מגיע המשפט? הסבר ודוגמה פתורה</span><span aria-hidden="true">{open ? '▲' : '▼'}</span>
      </button>
      {open && <div className="py-intro-b">
        <div className="py-why">
          <PyProofSVG />
          <div className="py-why-t">
            <p>במשולש ישר-זווית, <b>הניצבים</b> הם שתי הצלעות שיוצרות את הזווית הישרה (a ו-b), ו<b>היתר</b> הוא הצלע הארוכה שמולה (c).</p>
            <p>בונים <b>ריבוע</b> על כל צלע. השטח של ריבוע שצלעו a הוא <bdi dir="ltr">a · a = a²</bdi>.</p>
            <p>סופרים משבצות: בריבוע הכחול <b>9</b>, בכתום <b>16</b> ובירוק <b>25</b>. ואכן <bdi dir="ltr">9 + 16 = 25</bdi>.</p>
            <p className="py-rule">בכל משולש ישר-זווית: שטח הריבוע על היתר שווה לסכום השטחים של הריבועים על הניצבים:<br /><bdi dir="ltr" className="py-big">a² + b² = c²</bdi></p>
          </div>
        </div>
        <div className="py-ex">
          <div className="py-ex-t">דוגמה פתורה</div>
          <p>במשולש ישר-זווית הניצבים הם 6 ו-8. מה אורך היתר?</p>
          <ol>
            <li><b>זיהוי היתר:</b> היתר הוא הצלע שמול הזווית הישרה. נקרא לו c.</li>
            <li><b>כתיבת המשוואה:</b> <bdi dir="ltr">a² + b² = c²</bdi></li>
            <li><b>הצבת ערכים:</b> <bdi dir="ltr">6² + 8² = c²</bdi></li>
            <li><b>חישוב:</b> <bdi dir="ltr">36 + 64 = c²</bdi>, כלומר <bdi dir="ltr">c² = 100</bdi>, ולכן <bdi dir="ltr">c = <Root>100</Root> = 10</bdi></li>
          </ol>
          <p className="py-ans">✓ אורך היתר הוא 10</p>
        </div>
      </div>}
    </div>
  );
}

/* ═══════════════ Chapter 2 component ═══════════════ */
function Chapter2() {
  const [quad, setQuad] = useState(() => makeQuad());
  const [phase, setPhase] = useState(0); // 0-5
  const [activeTri, setActiveTri] = useState(null);

  const [selVerts, setSelVerts] = useState(new Set());
  const [s1fb, setS1fb] = useState('');

  const [s2, setS2]     = useState('');
  const [s2fb, setS2fb] = useState('');

  const [s3, setS3]     = useState('');
  const [s3fb, setS3fb] = useState('');
  const [eqOrd, setEqOrd] = useState([]);

  const [s4, setS4]     = useState(['', '', '']);
  const [s4fb, setS4fb] = useState('');

  const [solVal, setSolVal] = useState(null);

  const reset = () => {
    setQuad(makeQuad()); setPhase(0); setActiveTri(null);
    setSelVerts(new Set()); setS1fb('');
    setS2(''); setS2fb('');
    setS3(''); setS3fb(''); setEqOrd([]);
    setS4(['', '', '']); setS4fb('');
    setSolVal(null);
  };

  const onClickVertex = v => {
    if (phase !== 0) return;
    /* board #123: with 3 vertices chosen, a new tap replaces the oldest one, so the student can move to
       another triangle without un-tapping first (the 4th tap used to do nothing) */
    setSelVerts(prev => {
      if (prev.has(v)) { const next = new Set(prev); next.delete(v); return next; }
      return new Set([...prev, v].slice(-3));
    });
    setS1fb('');
  };

  /* step checks */
  const chk1 = () => {
    if (selVerts.size !== 3) { setS1fb('\u05D1\u05D7\u05E8 3 \u05E7\u05D5\u05D3\u05E7\u05D5\u05D3\u05D9\u05DD.'); return; }
    const match = quad.validTriangles.find(t => {
      if (t.verts.size !== selVerts.size) return false;
      for (const v of selVerts) if (!t.verts.has(v)) return false;
      return true;
    });
    /* board #123 (reopened): any right triangle that can give x is accepted; otherwise the reason is shown */
    const res = match ? { tri: match } : pyCheckTri(quad, [...selVerts]);
    if (!res.tri) { setS1fb(res.msg); return; }
    setActiveTri(res.tri); setS1fb(''); setPhase(1);
  };

  const chk2 = () => {
    if (s2 === activeTri.hyp) { setS2fb(''); setPhase(2); }
    else setS2fb('\u05D4\u05D9\u05EA\u05E8 \u05D4\u05D9\u05D0 \u05D4\u05E6\u05DC\u05E2 \u05D4\u05D0\u05E8\u05D5\u05DB\u05D4 \u05D1\u05D9\u05D5\u05EA\u05E8, \u05DE\u05D5\u05DC \u05D4\u05D6\u05D5\u05D5\u05D9\u05EA \u05D4\u05D9\u05E9\u05E8\u05D4. \u05E0\u05E1\u05D4 \u05E9\u05D5\u05D1.');
  };

  const chk3 = () => {
    const legs = activeTri.sideNames.filter(n => n !== activeTri.hyp);
    const clean = s3.replace(/\s+/g, '').toUpperCase();
    const m = clean.match(/^([A-Z]{2})(?:\^2|\*\*2|\u00B2)\+([A-Z]{2})(?:\^2|\*\*2|\u00B2)=([A-Z]{2})(?:\^2|\*\*2|\u00B2)$/);
    const nz = s => s.split('').sort().join('');   /* MA and AM are the same segment */
    const n1 = m && nz(m[1]), n2 = m && nz(m[2]), n3 = m && nz(m[3]);
    const ok = m && n3 === activeTri.hyp && n1 !== n2 &&
      [n1, n2].every(n => legs.includes(n));
    if (!ok) { setS3fb('\u2717 \u05D1\u05D3\u05D5\u05E7 \u05D0\u05EA \u05D4\u05DE\u05E9\u05D5\u05D5\u05D0\u05D4.'); return; }
    setS3fb(''); setEqOrd([n1, n2, n3]); setPhase(3);
  };

  const chk4 = () => {
    for (let i = 0; i < 3; i++) {
      const nm = eqOrd[i];
      if (nm === activeTri.missingName) {
        if (s4[i].trim().toLowerCase() !== 'x') { setS4fb('\u05E1\u05DE\u05DF x \u05E2\u05D1\u05D5\u05E8 \u05D4\u05E6\u05DC\u05E2 \u05D4\u05D7\u05E1\u05E8\u05D4.'); return; }
      } else {
        const v = parseFloat(s4[i]);
        if (isNaN(v) || v !== activeTri.known[nm]) { setS4fb('\u05D1\u05D3\u05D5\u05E7 \u05D0\u05EA \u05D4\u05E2\u05E8\u05DB\u05D9\u05DD \u05E9\u05D4\u05D6\u05E0\u05EA.'); return; }
      }
    }
    setS4fb(''); setPhase(4);
  };

  const upS4 = (i, v) => { const a = [...s4]; a[i] = v; setS4(a); };

  return (
    <div className="main">
      {/* shape panel */}
      <div className="tri-box">
        <div style={{ fontWeight: 700, color: '#4338ca', marginBottom: 8, fontSize: 17 }}>{quad.label}</div>
        <QuadSVG quad={quad} selected={selVerts} onClickVertex={onClickVertex}
          clickMode={phase === 0} activeTri={phase >= 1 ? activeTri : null} showAns={phase === 5} />
        <div style={{ marginTop: 10 }}>
          <button className="btn bp" onClick={reset}>{'\u05EA\u05E8\u05D2\u05D9\u05DC \u05D7\u05D3\u05E9 \u21BA'}</button>
        </div>
      </div>

      {/* steps */}
      <div className="steps">

        {/* ── Step 1 — identify the triangle ── */}
        <div className={`card ${phase > 0 ? 'done' : 'on'}`}>
          <div className="card-t">{'\u05E9\u05DC\u05D1 1 \u2014 \u05D6\u05D9\u05D4\u05D5\u05D9 \u05D4\u05DE\u05E9\u05D5\u05DC\u05E9 \u05D4\u05D9\u05E9\u05E8-\u05D6\u05D5\u05D5\u05D9\u05EA'}</div>
          {phase === 0 ? (<>
            <p>{'\u05DC\u05D7\u05E5 \u05E2\u05DC 3 \u05E7\u05D5\u05D3\u05E7\u05D5\u05D3\u05D9\u05DD \u05E9\u05D9\u05D5\u05E6\u05E8\u05D9\u05DD \u05DE\u05E9\u05D5\u05DC\u05E9 \u05D9\u05E9\u05E8-\u05D6\u05D5\u05D5\u05D9\u05EA \u05D1\u05EA\u05D5\u05DA \u05D4'}{quad.label}:</p>
            <div style={{ textAlign: 'center', marginTop: 8, minHeight: 30 }}>
              {selVerts.size > 0 && (
                <span style={{ fontWeight: 700, fontSize: 18, color: '#4338ca' }}>
                  {[...selVerts].sort().join(' , ')}
                </span>
              )}
            </div>
            <div style={{ textAlign: 'center', marginTop: 10 }}>
              <button className="btn bg" onClick={chk1} disabled={selVerts.size !== 3}>{'\u2713'} {'\u05D1\u05D3\u05D5\u05E7'}</button>
            </div>
            {s1fb && <div className="fb err">{s1fb}</div>}
          </>) : (
            <>
              <p style={{ color: '#16a34a' }}>{'\u2713'} {'\u25B3'}{[...activeTri.verts].sort().join('')}</p>
              {/* board #123: one line per property, e.g. "במלבן צלעות נגדיות שוות: AD = BC = x" */}
              {[...new Set((activeTri.same || []).map(s => s[2]))].map(w => (
                <p key={w} className="py-same">{w}:{' '}
                  {activeTri.same.filter(s => s[2] === w).map(([n, eq], i) => <span key={n}>{i > 0 && ', '}<PyM>{n} = {eq} = {n === activeTri.missingName ? 'x' : activeTri.known[n]}</PyM></span>)}
                </p>
              ))}
            </>
          )}
        </div>

        {/* ── Step 2 — identify hypotenuse ── */}
        {phase >= 1 && (
          <div className={`card ${phase > 1 ? 'done' : 'on'}`}>
            <div className="card-t">{'\u05E9\u05DC\u05D1 2 \u2014 \u05D6\u05D9\u05D4\u05D5\u05D9 \u05D4\u05D9\u05EA\u05E8'}</div>
            {phase === 1 ? (<>
              <p>{'\u05D0\u05D9\u05D6\u05D5 \u05E6\u05DC\u05E2 \u05D4\u05D9\u05D0 \u05D4\u05D9\u05EA\u05E8 \u05D1\u05DE\u05E9\u05D5\u05DC\u05E9 '}{[...activeTri.verts].sort().join('')}?</p>
              <div style={{ display: 'flex', gap: 8, marginTop: 10, justifyContent: 'center' }}>
                {activeTri.sideNames.map(n => (
                  <button key={n} className={`btn ${s2 === n ? 'bp' : ''}`}
                    style={s2 !== n ? { background: '#e5e7eb', color: '#1e293b' } : {}}
                    onClick={() => { setS2(n); setS2fb(''); }}>{n}</button>
                ))}
              </div>
              <div style={{ textAlign: 'center', marginTop: 10 }}>
                <button className="btn bg" onClick={chk2} disabled={!s2}>{'\u2713'} {'\u05D1\u05D3\u05D5\u05E7'}</button>
              </div>
              {s2fb && <div className="fb err">{s2fb}</div>}
            </>) : (
              <p style={{ color: '#16a34a' }}>{'\u2713'} {activeTri.hyp}</p>
            )}
          </div>
        )}

        {/* ── Step 3 — write equation ── */}
        {phase >= 2 && (
          <div className={`card ${phase > 2 ? 'done' : 'on'}`}>
            <div className="card-t">{'\u05E9\u05DC\u05D1 3 \u2014 \u05DB\u05EA\u05D9\u05D1\u05EA \u05D4\u05DE\u05E9\u05D5\u05D5\u05D0\u05D4'}</div>
            {phase === 2 ? (<>
              <p>{'\u05DB\u05EA\u05D5\u05D1 \u05D0\u05EA \u05DE\u05E9\u05E4\u05D8 \u05E4\u05D9\u05EA\u05D2\u05D5\u05E8\u05E1 \u05E2\u05D1\u05D5\u05E8 \u05D4\u05DE\u05E9\u05D5\u05DC\u05E9 (\u05DC\u05D3\u05D5\u05D2\u05DE\u05D4: XY\u00B2+YZ\u00B2=XZ\u00B2):'}</p>
              <div className="eq" style={{ textAlign: 'center' }}>
                <input style={{ width: 220, direction: 'ltr' }} value={s3}
                  onChange={e => { setS3(e.target.value); setS3fb(''); }}
                  onKeyDown={e => e.key === 'Enter' && chk3()} />
              </div>
              <div style={{ textAlign: 'center', marginTop: 10 }}>
                <button className="btn bg" onClick={chk3}>{'\u2713'} {'\u05D1\u05D3\u05D5\u05E7'}</button>
              </div>
              {s3fb && <div className="fb err">{s3fb}</div>}
            </>) : (
              <p className="eq" style={{ color: '#16a34a' }}>
                {'\u2713'} {eqOrd[0]}{'\u00B2'} + {eqOrd[1]}{'\u00B2'} = {eqOrd[2]}{'\u00B2'}
              </p>
            )}
          </div>
        )}

        {/* ── Step 4 — substitute values ── */}
        {phase >= 3 && (
          <div className={`card ${phase > 3 ? 'done' : 'on'}`}>
            <div className="card-t">{'\u05E9\u05DC\u05D1 4 \u2014 \u05D4\u05E6\u05D1\u05EA \u05E2\u05E8\u05DB\u05D9\u05DD'}</div>
            {phase === 3 ? (<>
              <p>{'\u05D4\u05E6\u05D1 \u05D0\u05EA \u05D4\u05E2\u05E8\u05DB\u05D9\u05DD \u05D4\u05E0\u05EA\u05D5\u05E0\u05D9\u05DD (\u05E1\u05DE\u05DF x \u05DC\u05E6\u05DC\u05E2 \u05D4\u05D7\u05E1\u05E8\u05D4):'}</p>
              <div className="eq" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 6 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 2 }}>{eqOrd[0]}</div>
                  <input style={{ width: 55 }} value={s4[0]} onChange={e => upS4(0, e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && chk4()} />
                  <span>{'\u00B2'}</span>
                </div>
                <span style={{ fontSize: 20, paddingBottom: 4 }}>+</span>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 2 }}>{eqOrd[1]}</div>
                  <input style={{ width: 55 }} value={s4[1]} onChange={e => upS4(1, e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && chk4()} />
                  <span>{'\u00B2'}</span>
                </div>
                <span style={{ fontSize: 20, paddingBottom: 4 }}>=</span>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 2 }}>{eqOrd[2]}</div>
                  <input style={{ width: 55 }} value={s4[2]} onChange={e => upS4(2, e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && chk4()} />
                  <span>{'\u00B2'}</span>
                </div>
              </div>
              <div style={{ textAlign: 'center', marginTop: 10 }}>
                <button className="btn bg" onClick={chk4}>{'\u2713'} {'\u05D1\u05D3\u05D5\u05E7'}</button>
              </div>
              {s4fb && <div className="fb err">{s4fb}</div>}
            </>) : (
              <p className="eq" style={{ color: '#16a34a' }}>
                {'\u2713'} {s4[0]}{'\u00B2'} + {s4[1]}{'\u00B2'} = {s4[2]}{'\u00B2'}
              </p>
            )}
          </div>
        )}

        {/* ── Step 5 — solve ── */}
        {phase >= 4 && (
          <div className={`card ${phase > 4 ? 'done' : 'on'}`}>
            <div className="card-t">{'\u05E9\u05DC\u05D1 5 \u2014 \u05D7\u05D9\u05E9\u05D5\u05D1 \u05D5\u05E4\u05EA\u05E8\u05D5\u05DF'}</div>
            {/* the solution lines stay on screen after it is solved (board #111) */}
            <Step4 tri={activeTri} eqOrder={eqOrd}
              onDone={v => { setSolVal(v); setPhase(5); }} />
            {phase > 4 && (
              <p className="eq" style={{ color: '#16a34a' }}>
                {'\u2713'} {pyAsked(quad, activeTri)} = {solVal}
              </p>
            )}
          </div>
        )}

        {/* Success banner */}
        {phase === 5 && (
          <div className="banner">
            {'\u2705'} {'\u05DB\u05DC \u05D4\u05DB\u05D1\u05D5\u05D3!'} &nbsp; {pyAsked(quad, activeTri)} = {solVal}
            <div style={{ marginTop: 12 }}>
              <button className="btn" style={{ background: '#fff', color: '#16a34a', fontSize: 17 }}
                onClick={reset}>{'\u05EA\u05E8\u05D2\u05D9\u05DC \u05D7\u05D3\u05E9 \u21BA'}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════ Main App ═══════════════ */
function App() {
  const [chapter, setChapter] = useState(1);
  return (
    <div>
      <div className="hdr">
        <div className="hdr-title">{'\u05DE\u05E9\u05E4\u05D8 \u05E4\u05D9\u05EA\u05D2\u05D5\u05E8\u05E1'}</div>
        <div className="ch-btns">
          <button className={`ch-btn ${chapter === 1 ? 'active' : ''}`}
            onClick={() => setChapter(1)}>{'\u05E4\u05E8\u05E7 1 \u2014 \u05DE\u05E9\u05D5\u05DC\u05E9\u05D9\u05DD'}</button>
          <button className={`ch-btn ${chapter === 2 ? 'active' : ''}`}
            onClick={() => setChapter(2)}>{'\u05E4\u05E8\u05E7 2 \u2014 \u05D9\u05D9\u05E9\u05D5\u05DD'}</button>
        </div>
      </div>
      {chapter === 1 ? <><PyIntro key="in1" /><GeoHost key="ch1" Base={Chapter1} list={PY_MORE[1]} /></> : <GeoHost key="ch2" Base={Chapter2} list={PY_MORE[2]} />}
    </div>
  );
}


// ===== END ORIGINAL =====
export default App;
