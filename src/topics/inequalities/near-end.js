/* "ליד הקצה" (qtypes ineq-2-3-e "לא רק שלמים", with ineq-2-1-f "בפנים או בחוץ?" merged in: the same task), chapter
   "2. ציר מספרים" (sort plan 2026-12-21). A range and six numbers, most of them not whole, right next to its ends: inside or outside.
   The range is a written double inequality (DBL) 2 : Sulaiman's small ray drawing (RAY) 1 : a drawn segment (SEG) 1.
     DBL / SEG  lo −9…−1, length 2…6. Cards: both ends, one number near each end (0.01, 0.1 or 0.5 away, on either side), one well
                inside, one well outside. Ends open / closed 2 : 2, both open 1, both closed 1.
     RAY        end −9…−1. Cards: the end, three numbers near it (both sides), one well inside, one well outside.
   Traps, in every round: a negative end with a number next to it ("-3.5 is bigger than -3" fails); a near number whose rounding
   to the end gives the wrong box; never "exactly the whole numbers are inside". 2–4 of the six are inside.
   Pure logic, no React. Tests: node --test src/topics/inequalities/near-end.test.mjs */
import { ri, pick, shuffle, bag, deckOf, firstFixed, num, dblStr } from './iq-kit.js';

export const TEXT = {
  title: 'ליד הקצה', label: 'מיון המספרים', ask: 'אילו מספרים שייכים לתחום? מיינו',
  head: { DBL: 'התבוננו בתחום שאי-השוויון מתאר', RAY: 'התבוננו בתחום המסומן על הציר', SEG: 'התבוננו בתחום המסומן על הציר' },
  lesson: 'על הציר המספר הגדול יותר נמצא מימין, גם כששני המספרים שליליים: [[-2.9]] גדול מ-[[-3]]',
};
export const BOXES = [{ id: 'in', title: 'בפנים' }, { id: 'out', title: 'בחוץ' }];

const r2 = (v) => Math.round(v * 100) / 100;
/** lo / hi: null = the ray goes on there */
export const isIn = (it, x) => (it.lo === null || (it.cl ? x >= it.lo : x > it.lo)) && (it.hi === null || (it.ch ? x <= it.hi : x < it.hi));
export function build(key, kind, { lo, cl, hi, ch }, xs) {
  const it = { key, kind, lo, cl: !!cl, hi, ch: !!ch };
  it.cards = xs.map((x, i) => ({ id: `k${i}`, x, math: num(x), box: isIn(it, x) ? 'in' : 'out' }));
  it.text = kind === 'DBL' ? dblStr(lo, cl, ch, hi) : '';
  it.sig = `${kind}|${lo}|${hi}|${it.cl}${it.ch}|${[...xs].sort((a, b) => a - b).join()}`;
  return it;
}
export const ends = (it) => [it.lo, it.hi].filter((v) => v !== null);
export const closedAt = (it, v) => (v === it.lo ? it.cl : it.ch);
const STEPS = [0.01, 0.01, 0.1, 0.1, 0.5];
/** a number right next to an end that lands in the other box when it is rounded to that end */
const roundTrap = (it, x) => ends(it).some((e) => x !== e && Math.abs(x - e) < 0.4 && isIn(it, x) !== closedAt(it, e));

export function make(r = Math.random, kind = 'DBL', key = 'n1') {
  for (;;) {
    const lo = -ri(r, 1, 9);
    let range, xs;
    if (kind === 'RAY') {
      const right = r() < 0.5, closed = r() < 0.5, s = right ? 1 : -1;
      range = right ? { lo, cl: closed, hi: null } : { lo: null, hi: lo, ch: closed };
      xs = [lo, lo + pick(r, STEPS), lo - pick(r, STEPS), lo + pick(r, [-1, 1]) * pick(r, STEPS), lo + s * ri(r, 1, 7), lo - s * ri(r, 1, 4)];
    } else {
      const len = ri(r, 2, 6), hi = lo + len, k = pick(r, ['co', 'co', 'oc', 'oc', 'oo', 'cc']);
      range = { lo, cl: k[0] === 'c', hi, ch: k[1] === 'c' };
      const near = (e) => e + pick(r, [-1, 1]) * pick(r, STEPS), half = r() < 0.4 ? 0.5 : 0;
      xs = [lo, hi, near(lo), near(hi), lo + ri(r, 1, len - 1) + (len > 2 ? -half : 0), r() < 0.5 ? lo - ri(r, 1, 4) - half : hi + ri(r, 1, 4) + half];
    }
    xs = xs.map(r2);
    if (new Set(xs).size < 6) continue;
    const it = build(key, kind, range, shuffle(r, xs)), inside = it.cards.filter((c) => c.box === 'in').length;
    if (inside < 2 || inside > 4 || !xs.some((x) => roundTrap(it, x)) || it.cards.every((c) => Number.isInteger(c.x) === (c.box === 'in'))) continue;
    return it;
  }
}
/** Sulaiman's two examples */
export const FIXED = [
  (key) => build(key, 'DBL', { lo: -3, cl: true, hi: 2, ch: false }, [-3, 2, -3.5, 1.9, 0, -2.99]),
  (key) => build(key, 'RAY', { lo: -1, cl: true, hi: null }, [-1, -1.5, 0, -0.9, -2, 7]),
];
export const makeDeck = (r = Math.random) => firstFixed(deckOf(r, bag(r, ['DBL', 'RAY', 'SEG'], [2, 1, 1]), make, 'n'), FIXED);

export function why(it, c) {
  const x = c.x, inside = c.box === 'in', n = (v) => `[[${num(v)}]]`;
  if (ends(it).includes(x)) {
    const tail = `ולכן ${n(x)} עצמו ${inside ? 'נכלל' : 'לא נכלל'}`;
    return it.kind === 'DBL' ? `הסימן ליד ${n(x)} הוא [[${inside ? '<=' : '<'}]], ${tail}` : `העיגול מעל ${n(x)} ${inside ? 'מלא' : 'ריק'}, ${tail}`;
  }
  if (it.kind === 'RAY') {
    const e = ends(it)[0];
    return `על הציר הוא נמצא ${x > e ? 'מימין' : 'משמאל'} לקצה ${n(e)}, בצד ${inside ? 'של הקו הצבוע' : 'שאין בו קו צבוע'}`;
  }
  if (inside) return `על הציר הוא נמצא מימין לקצה ${n(it.lo)} ומשמאל לקצה ${n(it.hi)}`;
  return x < it.lo ? `על הציר הוא נמצא משמאל לקצה ${n(it.lo)}` : `על הציר הוא נמצא מימין לקצה ${n(it.hi)}`;
}
export const spec = (it) => ({ cards: it.cards, boxes: BOXES, why: (c) => why(it, c) });
