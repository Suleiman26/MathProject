/* qtype tri-4-1-c "מה חסר לחפיפה?": two equalities stay, and each of three steps adds ANOTHER third one: is it enough, and by which theorem?
   The six answers are the same in every step, in the same order. "Not enough" is shown: two triangles that fit and are not congruent. */
import { bag, deckOf, pick, ri, shuffle } from '../../equations-advanced/more-kit.js';
import { ANGLES, CM, PAIRS, SHAPES, SIDES, THEOREMS, anglesOf, eqOf, facing, marksOf, nameOf, pairFig, sideBy } from './a5-kit.js';
import { plain } from './a2-kit.js';

export const NO = 'לא מספיק';
export const TEXT = {
  title: 'מה חסר לחפיפה?', labels: ['1. תוספת ראשונה', '2. תוספת שנייה', '3. תוספת שלישית'],
  ask: 'מספיק לחפיפה? לפי איזה משפט?', capSSA: 'שני המשולשים מתאימים לנתונים, והם לא חופפים', capAAA: 'אותן זוויות בשני המשולשים, אבל גודל שונה',
  lesson: 'שני שוויונות לא מספיקים. השלישי צריך להשלים אחד מחמשת משפטי החפיפה, ולכן בודקים איפה הוא נמצא במשולש',
};
const [SSS, SAS, ASA, AAS, SSA] = THEOREMS;
export const OPTS = [...THEOREMS, NO].map((k) => ({ key: k, text: k }));
const RAD = Math.PI / 180, nice = (g) => g.every((x) => x >= 20 && x < 140) && plain(g) && g.every((x) => Math.abs(x - 90) > 6) && Math.min(Math.abs(g[0] - g[1]), Math.abs(g[1] - g[2]), Math.abs(g[0] - g[2])) >= 4.5;
/** two sides (c the longer one, b the shorter one) and the angle facing the SHORTER one: two different triangles, both may be drawn.
    → { c, b, w, two: [the angle between the two sides, in each] } */
export const TWOS = [];
for (let c = 7; c <= 14; c++) for (let b = 5; b < c; b++) for (let w = 25; w <= 60; w++) {
  const sin = (c * Math.sin(w * RAD)) / b;
  if (sin >= 0.985 || w === 45) continue;
  const g = Math.asin(sin) / RAD, T = [g, 180 - g].map((x) => [w, x, 180 - w - x]);                     // faces b, faces c, between them
  if (T.every(nice) && Math.sin(T[0][2] * RAD) / Math.sin(T[1][2] * RAD) >= 1.35) TWOS.push({ c, b, w, two: T.map((t) => t[2]) });
}
const NEED = { [SSS]: 'שלוש צלעות', [SAS]: 'שתי צלעות וזווית', [SSA]: 'שתי צלעות וזווית', [ASA]: 'שתי זוויות וצלע', [AAS]: 'שתי זוויות וצלע' };
const HAVE = ['שלוש זוויות', 'שתי זוויות וצלע', 'שתי צלעות וזווית', 'שלוש צלעות'];
/** the theorem that three facts { el, v } fit, or NO */
export function verdict(facts) {
  const S = facts.filter((f) => f.el[0] === 's'), A = facts.filter((f) => f.el[0] === 'a');
  if (S.length === 3) return SSS;
  if (!S.length) return NO;
  if (S.length === 1) return A.some((a) => facing(a.el) === S[0].el) ? AAS : ASA;
  const opp = S.find((s) => s.el === facing(A[0].el));
  if (!opp) return SAS;
  return opp.v > S.find((s) => s !== opp).v ? SSA : NO;
}
/** base: SA a side and the angle at its end · SS two sides · AA two angles. With 1 = one of the three additions is not enough */
export const KINDS = ['SA1', 'SS1', 'AA1', 'SA0', 'SS0', 'AA0'], WEIGHTS = [2, 2, 2, 1, 1, 1];

export function makeCard(r, kind, key) {
  const [L1, L2] = pick(r, PAIRS), [p, q, s] = shuffle(r, [0, 1, 2]), N = (el) => nameOf(L1, el), S = (i, j, v) => ({ el: sideBy(i, j), v }), A = (i, v) => ({ el: `a${i}`, v });
  const T = pick(r, TWOS), not = (a, b, ...no) => { let v; do v = ri(r, a, b); while (no.includes(v)); return v; };
  let base, adds, no = null;
  if (kind[0] === 'S' && kind[1] === 'A') {                                                             // pq and the angle at q; the angle faces ps
    base = [S(p, q, T.c), A(q, T.w)];
    const ok = [S(q, s, not(5, 14, T.c)), A(p, not(35, 100, T.w, 90)), A(s, not(35, 100, T.w, 90))];
    adds = kind[2] === '1' ? [no = S(p, s, T.b), ...shuffle(r, ok).slice(0, 2)] : r() < 0.75 ? [S(p, s, ri(r, T.c + 1, T.c + 4)), ...shuffle(r, ok).slice(0, 2)] : ok;
  } else if (kind[1] === 'S') {                                                                          // pq is the longer one, qs the shorter one; the angle at p faces the shorter one
    base = [S(p, q, T.c), S(q, s, T.b)];
    const third = not(Math.max(4, T.c - T.b + 2), Math.min(16, T.c + T.b - 2), T.c, T.b), ok = [A(q, not(35, 110, 90)), S(p, s, third), A(s, not(35, 100, 90))];
    adds = kind[2] === '1' ? [no = A(p, T.w), ...shuffle(r, ok).slice(0, 2)] : ok;
  } else {
    const [a, b, c] = pick(r, SHAPES);
    base = [A(p, a), A(q, b)];
    const sides = shuffle(r, [S(q, s, ri(r, 5, 14)), S(p, s, ri(r, 5, 14))]), between = S(p, q, ri(r, 5, 14));
    adds = kind[2] === '1' ? [no = A(s, c), between, sides[0]] : [between, ...sides];
  }
  base = shuffle(r, base); adds = shuffle(r, adds);
  const pair = (el) => `[[${eqOf(L1, L2, el)}]]`, unit = (f) => (f.el[0] === 's' ? `[[${f.v}]] ${CM}` : `[[${f.v}°]]`);
  const fact = (f) => ({ ...f, eq: pair(f.el), val: unit(f) });
  const steps = adds.map((add, n) => {
    const all = [...base, add], right = verdict(all), sides = all.filter((f) => f.el[0] === 's'), angs = all.filter((f) => f.el[0] === 'a').sort((x, y) => (x.el < y.el ? -1 : 1));
    const one = sides.length === 2 ? angs[0].el : sides.length === 1 ? sides[0].el : null, opp = one && facing(one);
    const [x, y] = (sides.length === 2 ? sides : angs).map((f) => N(f.el));
    const size = right === NO ? 'הקטנה' : 'הגדולה';
    const place = sides.length === 2 ? (right === SAS ? `[[${N(one)}]] כלואה בין [[${x}]] ל-[[${y}]]` : `[[${N(one)}]] נמצאת מול [[${N(opp)}]], ${size} מבין שתי הצלעות`)
      : sides.length === 1 ? (right === ASA ? `[[${N(one)}]] כלואה בין [[${x}]] ל-[[${y}]]` : `[[${N(one)}]] לא כלואה בין [[${x}]] ל-[[${y}]]`) : null;
    const fit = { [SSS]: 'שלוש צלעות שוות מספיקות לחפיפה', [SAS]: place, [ASA]: place, [AAS]: place, [SSA]: place, [NO]: sides.length ? `${place}. לכן אפשר לבנות שני משולשים שונים` : 'יש רק זוויות. אפשר לבנות משולש גדול ומשולש קטן עם אותן זוויות' }[right];
    const wrong = (k) => {
      if (k === NO) return `${right === SSS ? 'כאן יש שלוש צלעות' : place}, ויש משפט חפיפה שמתאים לזה`;      // never which one
      if (NEED[k] !== HAVE[sides.length]) return `${k} דורש ${NEED[k]}, וכאן יש ${HAVE[sides.length]}`;
      if (k === SAS) return `[[${N(one)}]] לא כלואה בין שתי הצלעות. היא נמצאת מול [[${N(opp)}]]`;
      if (k === SSA) return right === NO ? `${place}. ${SSA} דורש זווית מול הגדולה` : `[[${N(one)}]] כלואה בין שתי הצלעות, ולא מול אחת מהן`;
      return k === ASA ? `${place}, ולכן זה לא ${ASA}` : `${place}, ולכן זה לא ${AAS}`;
    };
    return { label: TEXT.labels[n], ask: TEXT.ask, opts: OPTS, right, why: fit, wrong, add: fact(add), base: base.map(fact), all };
  });
  // the two triangles that fit the facts and are not congruent
  let P = null, cap = null;
  if (no) {
    const f = steps.find((x) => x.right === NO).all, small = no.el[0] === 'a' && kind[0] === 'A';
    for (let t = 0; t < 12 && !P; t++) {
      if (small) {
        const angs = ANGLES.map((el) => f.find((x) => x.el === el).v), up = [...angs].sort((x, y) => y - x), m = Object.fromEntries(ANGLES.map((el, i) => [el, { arcs: up.indexOf(angs[i]) + 1 }]));      // three arcs at the smallest angle: the shortest side has room for the other two
        P = pairFig(r, [1, 0.68].map((size, i) => ({ L: [L1, L2][i], angs, size, marks: m })));
      } else {
        const ang = f.find((x) => x.el[0] === 'a'), [sh, lo] = f.filter((x) => x.el[0] === 's').sort((x, y) => x.v - y.v), m = marksOf(f.map((x) => x.el));      // the numbers stand on the tiles above
        P = pairFig(r, shuffle(r, T.two).map((mid, i) => {                                                  // the corner between the two sides has the angle mid
          const at = {}; at[ang.el] = ang.v; at[facing(sh.el) === ang.el ? facing(lo.el) : ang.el] = 180 - ang.v - mid; at[ANGLES.find((el) => !at[el])] = mid;
          return { L: [L1, L2][i], angs: ANGLES.map((el) => at[el]), size: sh.v / Math.sin(ang.v * RAD), marks: m };
        }));
      }
    }
    cap = small ? TEXT.capAAA : TEXT.capSSA;
  }
  return {
    key, kind, L1, L2, base, steps, two: no ? T : null, fig: P && P.fig, h: P && P.h, cap,
    title: `[[△${L1} ≅ △${L2}]]`, text: 'נתונים שני שוויונות. בכל שלב מוסיפים להם שוויון שלישי אחר. מתי שלושת השוויונות מספיקים לחפיפה?',
    figLabel: P ? `${cap}: משולש ${L1} ומשולש ${L2}` : '',
    sig: `${kind}${L1}${L2}${steps.map((x) => x.add.el + x.add.v).join('')}${base.map((f) => f.el + f.v).join('')}`,
  };
}
export const makeDeck = (r = Math.random) => deckOf(r, bag(r, KINDS, WEIGHTS), makeCard, 'wm');
