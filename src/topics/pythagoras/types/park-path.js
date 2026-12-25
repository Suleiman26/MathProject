/* qtype py-2-1-c "קיצור דרך בפארק": a rectangular park, from corner A to the opposite corner C. The way around (two sides), the path
   (the diagonal), and how many metres it saves. Pure, no React. Test: node --test src/topics/pythagoras/types/park-path.test.mjs */
import { bag, deckOf } from '../../equations-advanced/more-kit.js';
import { checkBoxes, same } from '../../statistics/num-check.js';
import { onceCheck } from '../../statistics/once-check.js';
import { layout } from '../../../components/geo/geo-core.js';
import { ctx, trees, path, fit, diagText, diagId, diagIssues } from '../../../components/geo/ctx.js';

export const TEXT = {
  title: 'קיצור דרך בפארק', labels: ['1. הדרך מסביב', '2. הדרך בשביל', '3. כמה חוסכים?'], rows: ['לאורך הצלעות', 'באלכסון', 'חוסכים'],
  // \u2060: his hyphen, and the word never breaks there
  lesson: 'האלכסון של מלבן הוא היתר במשולש ישר-\u2060זווית, והוא תמיד קצר מסכום שתי הצלעות', chip: 'שביל',
};
export const TRIPLES = [[45, 60, 75], [40, 75, 85], [60, 80, 100], [75, 100, 125], [50, 120, 130], [100, 105, 145], [90, 120, 150], [80, 150, 170],
  [75, 180, 195], [120, 160, 200], [70, 240, 250], [150, 200, 250], [120, 225, 255], [100, 240, 260], [200, 210, 290],
  [105, 140, 175], [135, 180, 225], [180, 240, 300], [60, 175, 185], [140, 225, 265]];
export const KINDS = TRIPLES.map((t, i) => String(i));       // the bag deals all of them before one comes again

/* the path's length stands by the path and away from the sides: in the middle of a flat park "250" read as the length of the lower
   side. The first clear place along the path; a flat park also gets a lower stage. `light` puts a "?" there until it is found */
const PLACES = [0.35, 0.4, 0.25, 0.6, 0.75];
export const DIAG = diagId('A', 'C');
const FITS = new Map();                                     // one drawing per park, worked out once
function fitted(kind, fig, diag, under) {
  if (FITS.has(kind)) return FITS.get(kind);
  let out = null;
  for (const t of PLACES) {
    const f = fit(diagText(fig, ['A', 'C'], diag, { at: [t - 0.1, t + 0.1] }), under, { max: 200 }), L = layout(f.fig, { H: f.h, under });
    if (!out) out = f;
    if (f.ok && !diagIssues(L).length) { out = f; break; }
  }
  const res = { fig: out.fig, stage: out.h, ok: out.ok };
  FITS.set(kind, res);
  return res;
}

/* the long side always lies: drawing, box and message then share a phone's screen with the keypad (a standing park was cut off).
   flip: the path climbs to the left instead of to the right, and the text names the short side first */
export function makeCard(r, kind, key) {
  const [h, w, diag] = TRIPLES[Number(kind)], flip = r() < 0.5, k = flip ? -1 : 1, around = w + h, save = around - diag;
  const said = flip ? [h, w] : [w, h];
  const fig = {
    points: { A: [0, 0], B: [k * w, 0], C: [k * w, h], D: [0, h] }, hide: ['B', 'D'], polys: [{ id: 'park', pts: ['A', 'B', 'C', 'D'] }],
    segs: [{ a: 'A', b: 'C', kind: 'helper' }], angles: [{ v: 'B', a: 'A', b: 'C', right: true }, { v: 'D', a: 'C', b: 'A', right: true }],
    sides: [{ a: 'A', b: 'B', value: String(w) }, { a: 'B', b: 'C', value: String(h) }],
  };
  const under = ctx(trees(['A', 'B', 'C', 'D'], ['B', 'D']), path(['A', 'C'], { word: TEXT.chip }));
  return {
    key, kind, flip, w, h, diag, around, save, under, ...fitted(`${kind}${flip}`, fig, diag, under), answers: [around, diag, save], sig: kind,
    text: `פארק בצורת מלבן: צלע אחת [[${said[0]}]] מטר, והצלע השנייה [[${said[1]}]] מטר. הולכים מהפינה [[A]] לפינה שמולה, [[C]], לאורך שתי צלעות או ישר בשביל`,
    figLabel: `פארק מלבני, הצלעות ${w} ו-${h}, שביל באלכסון מ-A ל-C`,
    solved: [[`${w} + ${h} = ${around}`], [`${w}^2 + ${h}^2 = ${diag * diag}`, `√${diag * diag} = ${diag}`], [`${around} - ${diag} = ${save}`]],
  };
}
/** the message for a wrong number in step k (0, 1, 2): names only what is given or already found */
export function wrongMsg(it, k, v) {
  const { w, h, diag, around } = it;
  if (v <= 0) return 'אורך של דרך גדול מ-[[0]]';
  if (k === 0) {
    if (same(v, 2 * around)) return 'זה סיבוב שלם סביב הפארק. הולכים רק לפינה שמולה';
    if (same(v, w * h)) return 'זה השטח של הפארק, לא דרך';
    if (same(v, w) || same(v, h)) return 'זו רק צלע אחת. עד הפינה שמולה הולכים לאורך שתי צלעות';
    if (same(v, diag)) return 'זו הדרך הישרה. כאן שואלים על ההליכה לאורך הצלעות';
    return 'מחברים את שתי הצלעות שהולכים לאורכן';
  }
  if (k === 1) {
    if (same(v, around)) return 'באלכסון לא הולכים לאורך הצלעות';
    if (same(v, diag * diag)) return 'זה ריבוע האלכסון. צריך עוד להוציא שורש';
    if (same(v, w * h)) return 'זה השטח של הפארק, לא דרך';
    if (v <= Math.max(w, h)) return 'השביל הוא היתר, ולכן הוא ארוך מכל אחת מהצלעות';
    if (v > around) return 'הדרך הישרה קצרה מהדרך מסביב';
    return 'לפי משפט פיתגורס: ריבוע האלכסון שווה לסכום הריבועים של שתי הצלעות';
  }
  if (same(v, around + diag)) return 'חיברתם את שתי הדרכים. החיסכון הוא ההפרש ביניהן';
  if (same(v, around) || same(v, diag)) return 'זה אורך של דרך אחת. החיסכון הוא ההפרש בין שתי הדרכים';
  return `משווים בין [[${around}]] מטר מסביב לבין [[${diag}]] מטר בשביל`;
}
export const check = (it, k, vals) => onceCheck(it, `s${k}`, vals, (x) => checkBoxes([it.answers[k]], x, (i, v) => wrongMsg(it, k, v), [TEXT.rows[k]]));
/** what is lit in the figure at step k (3 = all done): states + veil of GeoFig */
/** the student's own equation for the path (components/eqbox/PythSteps.jsx, fixes board #208) */
export const eqSpec = (it) => ({
  kind: 'hyp', known: [it.w, it.h], what: 'אורך השביל', name: 'AC',
  other: (v) => (same(v, it.around) ? `[[${it.around}]] היא הדרך מסביב. במשוואה כותבים את שתי צלעות הפארק, כל אחת לבד` : null),
});
export const light = (k, st = []) => ({
  states: k === 0 ? { 's:AB': 'focus', 's:BC': 'focus' } : k === 1 ? { 's:AC': 'ask' } : {},
  veil: { [DIAG]: k === 0 ? 'wait' : k === 1 ? 'ask' : st[1] === 'shown' ? 'shown' : 'found' },
});
export function makeDeck(r = Math.random) {
  const next = bag(r, KINDS); let last = '', held = null;
  // a new round never opens with the park before it: that one waits a turn
  const draw = () => { let k = held || next(); held = null; if (k === last) { held = k; k = next(); } last = k; return k; };
  return deckOf(r, draw, makeCard, 'pp');
}
