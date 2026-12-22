/* "אלף הטלות" (qtypes st-3-1-d), chapter "3. הסתברות" (no sub-units); UI ./ManyRolls.jsx.
   A die is really rolled (draw() runs in the button's click handler, never in render): 10, then up to 100, then up to 1000
   rolls, the counts of the six faces in a table. Step 1 / 2: the relative frequency of the event after 10 / 100 rolls (any
   equal fraction; 0, 1 or a decimal in the numerator box alone also count). Step 3: the number it comes close to when
   the die is rolled on and on (the same four numbers on every card).
   Nothing here says what THIS draw "should" do: only "בדרך כלל", and his own words "מתקרבת יותר ויותר" for on and on.
   Events: 6 (1/6) · 1 or 2 (1/3) · even (1/2) · more than 2 (2/3), equally often: a blind guess in step 3 is 25%.
   Pure logic. Tests: node --test src/topics/statistics/many-rolls.test.mjs */
import { shuffle } from '../equations-advanced/more-kit.js';
import { readNum, readFrac, sameQ, same } from './num-check.js';

export const EVENTS = {
  six: { text: 'יוצא [[6]]', faces: [6], p: [1, 6] },
  low: { text: 'יוצא [[1]] או [[2]]', faces: [1, 2], p: [1, 3] },
  even: { text: 'יוצא מספר זוגי', faces: [2, 4, 6], p: [1, 2] },
  big: { text: 'יוצא מספר גדול מ-[[2]]', faces: [3, 4, 5, 6], p: [2, 3] },
};
export const SIZES = [10, 100, 1000];
export const TEXT = {
  title: 'אלף הטלות',
  labels: ['1. אחרי 10 הטלות', '2. אחרי 100 הטלות', '3. מטילים עוד ועוד'],
  taps: ['הטילו 10 פעמים', 'הטילו עוד, עד 100 הטלות', 'הטילו עוד, עד 1000 הטלות'],
  ask: 'מהי השכיחות היחסית של המאורע?',
  ask3: 'אם נמשיך להטיל עוד ועוד, לאיזה מספר תתקרב השכיחות היחסית?',
  row: 'השכיחות היחסית', face: 'המספר', count: 'השכיחות',
};
export const total = (n) => `אחרי ${n} הטלות`;
export const story = (it) => `מטילים קובייה. המאורע: ${EVENTS[it.ev].text}`;

export const card = (key, ev) => ({ key, ev, sig: ev });
/** rounds of the four events, never the same one twice in a row (also not between two rounds) */
export function makeDeck(r = Math.random) {
  let round = [], n = 0, last = '';
  return () => {
    if (!round.length) do round = shuffle(r, Object.keys(EVENTS)); while (round[3] === last);
    last = round.pop(); n += 1;
    return card(`mr${n}`, last);
  };
}

/** the counts after rolling on until there are n rolls; counts: six numbers (null = nothing rolled yet) */
export function draw(counts, n, rand = Math.random) {
  const c = counts ? counts.slice() : [0, 0, 0, 0, 0, 0];
  for (let i = c.reduce((s, v) => s + v, 0); i < n; i++) c[Math.min(5, Math.floor(rand() * 6))] += 1;
  return c;
}
export const hits = (it, counts) => EVENTS[it.ev].faces.reduce((s, f) => s + counts[f - 1], 0);

export const fr = (a, b) => `{${a}|${b}}`;
/** f = { n, d } typed (never equal to k/n) → a true line */
export function msg(it, counts, n, f) {
  const k = hits(it, counts);
  if (f.d < n && SIZES.includes(f.d)) return `עכשיו יש [[${n}]] הטלות, לא [[${f.d}]]`;
  if (f.n === n && f.d === k) return 'הפוך: ההטלות שמתאימות במונה, כל ההטלות במכנה';
  if (sameQ(f, n - k, n)) return 'זה החלק של ההטלות שלא מתאימות למאורע';
  if (f.n === k && f.d === n - k) return 'במכנה כותבים את כל ההטלות, גם את אלה שמתאימות';
  return 'סופרים את כל ההטלות שמתאימות, ומחלקים במספר כל ההטלות';
}
/** vals: [[numerator, denominator]] */
export function check(it, counts, n, vals) {
  const v = (Array.isArray(vals[0]) ? vals[0] : ['', '']).map((s) => String(s || '').trim());
  if (v.every((s) => !s)) return { empty: true };
  const k = hits(it, counts);
  if (!v[0]) return { missing: [0], note: 'השלימו גם את המונה' };
  if (!v[1]) {
    const x = readNum(v[0]);
    if (x === null || x < 0 || x > 1 || (x === 1 && k !== n)) return { missing: [0], note: 'השלימו גם את המכנה' };
    return same(x, k / n) ? { ok: [true], msgs: [] } : { ok: [false], msgs: ['סופרים את כל ההטלות שמתאימות, ומחלקים במספר כל ההטלות'] };
  }
  const f = readFrac(v);
  if (!f) return { missing: [0], note: 'כתבו מספרים שלמים, והמכנה לא יכול להיות [[0]]' };
  return sameQ(f, k, n) ? { ok: [true], msgs: [] } : { ok: [false], msgs: [msg(it, counts, n, f)] };
}
export const solved = (it, counts, n) => `הטלות מתאימות: [[${hits(it, counts)}]] מתוך [[${n}]], כלומר [[${fr(hits(it, counts), n)}]]`;

export const OPTS = Object.values(EVENTS).map((e) => ({ key: e.p.join('/'), text: `[[${fr(...e.p)}]]` }));
export const right = (it) => EVENTS[it.ev].p.join('/');
export function why(it) {
  const { faces, p } = EVENTS[it.ev], a = faces.length;
  return `${a === 1 ? 'מספר אחד מתאים' : `[[${a}]] מספרים מתאימים`} מתוך [[6]], ולכן ההסתברות היא [[${fr(...p)}]]`;
}
export const lesson = (it) => `ככל שמטילים יותר פעמים, השכיחות היחסית מתקרבת יותר ויותר להסתברות, [[${fr(...EVENTS[it.ev].p)}]]`;
export const chartNote = 'עם מעט הטלות התוצאה קופצת. עם הרבה הטלות היא בדרך כלל קרובה לקו';
/** what the picture says: the three results as decimals (exact: 1, 2, 3 places) */
export const results = (it, sets) => SIZES.map((n, i) => ({ n, v: hits(it, sets[i]) / n, text: String(hits(it, sets[i]) / n) }));
