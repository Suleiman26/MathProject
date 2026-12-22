/* qtype py-2-1-c "קיצור דרך בפארק": a rectangular park, from corner A to the opposite corner C. The way around (two sides), the path
   (the diagonal), and how many metres it saves. Pure, no React. Test: node --test src/topics/pythagoras/types/park-path.test.mjs */
import { bag, deckOf } from '../../equations-advanced/more-kit.js';
import { checkBoxes, same } from '../../statistics/num-check.js';
import { onceCheck } from '../../statistics/once-check.js';
import { ctx, trees, path, fit, diagText, diagId } from '../../../components/geo/ctx.js';

export const TEXT = {
  title: 'קיצור דרך בפארק', labels: ['1. הדרך מסביב', '2. הדרך בשביל', '3. כמה חוסכים?'], rows: ['לאורך הצלעות', 'באלכסון', 'חוסכים'],
  lesson: 'האלכסון של מלבן הוא היתר במשולש ישר זווית, והוא תמיד קצר מסכום שתי הצלעות', chip: 'שביל',
};
export const TRIPLES = [[45, 60, 75], [40, 75, 85], [60, 80, 100], [75, 100, 125], [50, 120, 130], [100, 105, 145], [90, 120, 150], [80, 150, 170],
  [75, 180, 195], [120, 160, 200], [70, 240, 250], [150, 200, 250], [120, 225, 255], [100, 240, 260], [200, 210, 290]];
export const KINDS = TRIPLES.flatMap((t, i) => [`${i}l`, `${i}s`]);        // lying / standing; the bag deals all 30 before one comes again

/* a flat park gets the lower stage, so nothing floats in a high white card */
/* the path's length stands by the path, where the triangle above it is roomy: in a flat park the middle is so near that side that "250" read as
   the side's length. Laid out with the final number in its place; `light` puts a "?" there until it is found */
export const DIAG = diagId('A', 'C');
function fitted(fig, under) { const f = fit(fig, under); return { fig: f.fig, stage: f.h }; }

export function makeCard(r, kind, key) {
  const [s, l, diag] = TRIPLES[parseInt(kind, 10)], lying = kind.endsWith('l'), w = lying ? l : s, h = lying ? s : l;
  const around = w + h, save = around - diag;
  const fig = {
    points: { A: [0, 0], B: [w, 0], C: [w, h], D: [0, h] }, hide: ['B', 'D'], polys: [{ id: 'park', pts: ['A', 'B', 'C', 'D'] }],
    segs: [{ a: 'A', b: 'C', kind: 'helper' }], angles: ['A', 'B', 'C', 'D'].map((v, i, n) => ({ v, a: n[(i + 3) % 4], b: n[(i + 1) % 4], right: true })).filter((a) => 'BD'.includes(a.v)),
    sides: [{ a: 'A', b: 'B', value: String(w) }, { a: 'B', b: 'C', value: String(h) }],
  };
  const under = ctx(trees(['A', 'B', 'C', 'D'], ['B', 'D']), path(['A', 'C'], { word: TEXT.chip }));
  return {
    key, kind, w, h, diag, around, save, under, ...fitted(diagText(fig, ['A', 'C'], diag, { at: lying ? [0.24, 0.44] : [0.6, 0.8] }), under), answers: [around, diag, save], sig: kind,
    text: `פארק בצורת מלבן: צלע אחת [[${w}]] מטר, והצלע השנייה [[${h}]] מטר. הולכים מהפינה [[A]] לפינה שמולה, [[C]], לאורך שתי צלעות או ישר בשביל`,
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
    if (same(v, diag * diag)) return 'זה ריבוע הדרך. צריך עוד להוציא שורש';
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
export const light = (k) => ({
  states: k === 0 ? { 's:AB': 'focus', 's:BC': 'focus' } : k === 1 ? { 's:AC': 'ask' } : {},
  veil: { [DIAG]: k === 0 ? 'wait' : k === 1 ? 'ask' : 'found' },
});
export function makeDeck(r = Math.random) {
  const next = bag(r, KINDS); let last = '';
  return deckOf(r, () => { let k = next(); if (k === last) k = next(); last = k; return k; }, makeCard, 'pp');   // a new round never opens with the park before it
}
