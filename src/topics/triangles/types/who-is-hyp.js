/* qtype tri-3-1-c "מי היתר בסיפור?": 1. which thing is the hypotenuse (or: which two are the legs)  2. three lengths: which one is the
   cable's, the pole's, the way on the ground. Six stories; in the park the triangle lies in any direction, so the hypotenuse is not
   always the slanted line. The square of the right angle comes with the answer of step 1, the lengths with that of step 2.
   Pure, no React. Tests: ./who-is-hyp.test.mjs */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { ctx, diagId, diagText, fit, block, ground, ladder, path, pole, trees, wall } from '../../../components/geo/ctx.js';
import { turned } from './a6-kit.js';

export const TEXT = {
  title: 'מי היתר בסיפור?', labels: ['1. מי זה מי?', '2. האורך המתאים'], hyp: 'מי היתר במשולש?', legs: 'מי שני הניצבים במשולש?',
  lesson: 'היתר נמצא מול הזווית הישרה, והוא הצלע הארוכה ביותר במשולש ישר זווית',
};
/* up / base = the two legs, [up, base, hyp] in metres; every story says which two are perpendicular. q = the question of step 2,
   end = its answer in the story's words, more(x) = "x is longer than the other leg", no = why a leg is not the hypotenuse */
export const STORIES = {
  cable: {
    text: 'עמוד מאונך לקרקע, ומראש העמוד מתוח כבל אל יתד בקרקע', name: { hyp: 'הכבל', up: 'העמוד', base: 'הקרקע' },
    sizes: [[8, 6, 10], [12, 5, 13], [12, 9, 15], [6, 8, 10], [15, 8, 17], [4, 3, 5]],
    q: { hyp: 'מה אורך הכבל?', up: 'מה גובה העמוד?', base: 'מה המרחק בין העמוד ליתד?' }, end: { hyp: 'אורך הכבל הוא', up: 'גובה העמוד הוא', base: 'המרחק בין העמוד ליתד הוא' },
    longer: { up: 'העמוד גבוה מהמרחק בינו ליתד', base: 'גובה העמוד קטן מהמרחק בינו ליתד' },
    no: { up: 'העמוד מאונך לקרקע, ולכן הוא יוצא מהזווית הישרה', base: 'הקרקע מאונכת לעמוד, ולכן היא יוצאת מהזווית הישרה' }, not: 'הכבל לא יוצא מהזווית הישרה, הוא נמצא מולה',
  },
  ladder: {
    text: 'סולם נשען על קיר. הקיר מאונך לרצפה', name: { hyp: 'הסולם', up: 'הקיר', base: 'הרצפה' },
    sizes: [[4, 3, 5], [2.4, 1, 2.6], [3.6, 1.5, 3.9], [4.8, 2, 5.2], [3.2, 2.4, 4], [3, 1.6, 3.4]],
    q: { hyp: 'מה אורך הסולם?', up: 'באיזה גובה הסולם נוגע בקיר?', base: 'מה המרחק בין הקיר לתחתית הסולם?' }, end: { hyp: 'אורך הסולם הוא', up: 'הסולם נוגע בקיר בגובה', base: 'המרחק בין הקיר לתחתית הסולם הוא' },
    longer: { up: 'הסולם מגיע לגובה שגדול מהמרחק בין הקיר לתחתית הסולם' },
    no: { up: 'הקיר מאונך לרצפה, ולכן הוא יוצא מהזווית הישרה', base: 'הרצפה מאונכת לקיר, ולכן היא יוצאת מהזווית הישרה' }, not: 'הסולם לא יוצא מהזווית הישרה, הוא נמצא מולה',
  },
  ramp: {
    text: 'רמפה לסקייטבורד עולה אל במה. צד הבמה מאונך לקרקע', name: { hyp: 'הרמפה', up: 'צד הבמה', base: 'הקרקע' },
    sizes: [[0.8, 1.5, 1.7], [0.5, 1.2, 1.3], [1.6, 3, 3.4], [1, 2.4, 2.6], [1.5, 2, 2.5], [1.2, 1.6, 2]],
    q: { hyp: 'מה אורך הרמפה?', up: 'מה גובה הבמה?', base: 'מה המרחק על הקרקע מתחילת הרמפה עד הבמה?' }, end: { hyp: 'אורך הרמפה הוא', up: 'גובה הבמה הוא', base: 'המרחק על הקרקע עד הבמה הוא' },
    longer: { base: 'גובה הבמה קטן מהמרחק על הקרקע מתחילת הרמפה עד הבמה' },
    no: { up: 'צד הבמה מאונך לקרקע, ולכן הוא יוצא מהזווית הישרה', base: 'הקרקע מאונכת לצד הבמה, ולכן היא יוצאת מהזווית הישרה' }, not: 'הרמפה לא יוצאת מהזווית הישרה, היא נמצאת מולה',
  },
  yard: {
    text: 'חצר בית הספר היא מלבן, ושביל ישר חוצה אותה מפינה לפינה. מסתכלים על המשולש שנוצר בצד אחד של השביל', name: { hyp: 'השביל', up: 'רוחב החצר', base: 'אורך החצר' },
    sizes: [[30, 40, 50], [60, 80, 100], [50, 120, 130], [45, 60, 75], [80, 150, 170], [40, 75, 85]],
    q: { hyp: 'מה אורך השביל?', up: 'מה רוחב החצר?', base: 'מה אורך החצר?' }, end: { hyp: 'אורך השביל הוא', up: 'רוחב החצר הוא', base: 'אורך החצר הוא' },
    longer: { base: 'אורך החצר גדול מהרוחב שלה' },
    no: { up: 'האורך והרוחב של מלבן מאונכים זה לזה, ולכן הם יוצאים מהזווית הישרה', base: 'האורך והרוחב של מלבן מאונכים זה לזה, ולכן הם יוצאים מהזווית הישרה' }, not: 'השביל לא יוצא מהזווית הישרה, הוא נמצא מולה',
  },
  zip: {
    text: 'מגדל מאונך לקרקע, ומראש המגדל יורדת אומגה אל הקרקע', name: { hyp: 'האומגה', up: 'המגדל', base: 'הקרקע' },
    sizes: [[8, 15, 17], [15, 20, 25], [10, 24, 26], [9, 12, 15], [15, 36, 39], [16, 30, 34]],
    q: { hyp: 'מה אורך האומגה?', up: 'מה גובה המגדל?', base: 'מה המרחק בין המגדל לסוף האומגה?' }, end: { hyp: 'אורך האומגה הוא', up: 'גובה המגדל הוא', base: 'המרחק בין המגדל לסוף האומגה הוא' },
    longer: { base: 'גובה המגדל קטן מהמרחק בינו לסוף האומגה' },
    no: { up: 'המגדל מאונך לקרקע, ולכן הוא יוצא מהזווית הישרה', base: 'הקרקע מאונכת למגדל, ולכן היא יוצאת מהזווית הישרה' }, not: 'האומגה לא יוצאת מהזווית הישרה, היא נמצאת מולה',
  },
  park: { sizes: [[60, 80, 100], [80, 60, 100], [50, 120, 130], [120, 50, 130], [90, 120, 150], [80, 150, 170], [150, 80, 170]] },
};
export const KINDS = Object.keys(STORIES);
const m = (v) => `[[${v}]]\u00a0מטר`;
/** the park: three paths between three points; r = the point of the right angle */
function parkOf(rng) {
  const [R, P, Q] = shuffle(rng, ['A', 'B', 'C']), s = (a, b) => [a, b].sort().join(''), name = { hyp: s(P, Q), up: s(R, P), base: s(R, Q) }, way = (k) => `השביל [[${name[k]}]]`;
  return {
    R, P, Q, text: `שלושה שבילים ישרים בפארק יוצרים משולש. ${way('up')} מאונך לשביל [[${name.base}]]`,
    name: { hyp: `[[${name.hyp}]]`, up: `[[${name.up}]]`, base: `[[${name.base}]]` },
    q: Object.fromEntries(['hyp', 'up', 'base'].map((k) => [k, `מה אורך השביל [[${name[k]}]]?`])), end: Object.fromEntries(['hyp', 'up', 'base'].map((k) => [k, `אורך השביל [[${name[k]}]] הוא`])),
    longer: Object.fromEntries(['up', 'base'].map((k) => [k, `מבין השבילים המאונכים, ${way(k)} הוא הארוך`])),
    no: { up: `${way('up')} מאונך לשביל [[${name.base}]], ולכן הוא יוצא מהזווית הישרה`, base: `${way('base')} מאונך לשביל [[${name.up}]], ולכן הוא יוצא מהזווית הישרה` },
    not: `${way('hyp')} לא יוצא מהזווית הישרה, הוא נמצא מולה`,
  };
}
/** the turns of the park's triangle: a leg or the hypotenuse lies flat */
export const parkTurns = (up, base) => { const t = (Math.atan2(up, base) * 180) / Math.PI; return [t, t + 180, 90, 270, 0, 180]; };
export function figOf(kind, [up, base, hyp], { flip = false, turn = 0, names = ['R', 'P', 'Q'] } = {}) {
  const [R, P, Q] = names, raw = { [R]: [0, 0], [P]: [0, up], [Q]: [base, 0] };
  const len = (a, b, v) => ({ a, b, value: String(v) });
  if (kind === 'yard') {
    const S = 'S', f = { points: turned({ ...raw, [S]: [base, up] }, 0, flip), hide: [R, P, Q, S], polys: [{ id: 'q', pts: [R, P, S, Q] }], segs: [{ a: P, b: Q, kind: 'main' }], sides: [len(R, P, up), len(R, Q, base)], angles: [{ id: 'sq', v: R, a: P, b: Q, right: true }] };
    return { fig: diagText(f, [P, Q], hyp, { at: [0.25, 0.6] }), under: ctx(trees([P, Q, S], [P, Q]), path([P, Q])), ids: { up: `s:${[R, P].sort().join('')}`, base: `s:${[R, Q].sort().join('')}`, hyp: diagId(P, Q) } };
  }
  const fig = { points: turned(raw, turn, flip), ...(kind === 'park' ? {} : { hide: [R, P, Q] }), polys: [{ id: 't', pts: [R, P, Q] }], segs: [], sides: [len(R, P, up), len(R, Q, base), len(P, Q, hyp)], angles: [{ id: 'sq', v: R, a: P, b: Q, right: true }] };
  const under = { cable: () => ctx(pole([R, P]), ground([R, Q])), zip: () => ctx(pole([R, P]), ground([R, Q])), ladder: () => ctx(wall([R, P], { floor: { from: Q } }), ladder([Q, P])), ramp: () => ctx(block([R, P]), ground([Q, R], { ends: [Q] })), park: () => ctx(trees([R, P, Q], [P, Q])) }[kind]();
  return { fig, under, ids: Object.fromEntries([['up', R, P], ['base', R, Q], ['hyp', P, Q]].map(([k, a, b]) => [k, `s:${[a, b].sort().join('')}`])) };
}
const PAIR = { legs: ['up', 'base'], withUp: ['hyp', 'up'], withBase: ['hyp', 'base'] };
/** kind = [story, what step 1 asks ('hyp' | 'legs'), what step 2 asks ('hyp' | 'long' | 'short' leg)] */
export function makeCard(r, [story, one, two], key) {
  const S = STORIES[story], size = pick(r, S.sizes), [up, base, hyp] = size, flip = r() < 0.5;
  const park = story === 'park' ? parkOf(r) : null, W = park || S, turn = park ? pick(r, parkTurns(up, base).slice(0, 4)) * (flip ? -1 : 1) : 0;
  const raw = figOf(story, size, { flip, turn, names: park ? [park.R, park.P, park.Q] : undefined }), { fig, h, ok } = fit(raw.fig, raw.under, { max: 200 });
  const val = { up, base, hyp }, big = up > base ? 'up' : 'base', small = big === 'up' ? 'base' : 'up', ask = { hyp: 'hyp', long: big, short: small }[two];
  const pair = (k) => PAIR[k].map((x) => W.name[x]).join(' ו').replace(/ ו\[\[/, ' ו-[[');
  const nums = shuffle(r, [up, base, hyp]), list = `[[${nums.join(', ')}]]`;
  const hint = two === 'hyp' ? '' : ` ${W.longer[big]}.`, end = `${W.end[ask]} ${m(val[ask])}`;
  const legWhy = two === 'long' ? 'הניצב הארוך' : 'הניצב הקצר';
  const it = {
    key, story, one, two, size, flip, turn, fig, h, ok, under: raw.under, ids: raw.ids, ask, nums, end, sig: `${story}${size[0]}`, text: W.text,
    figLabel: `ציור של הסיפור: ${W.text.replace(/\[\[|\]\]/g, '')}`,
    first: one === 'hyp'
      ? { label: TEXT.labels[0], ask: TEXT.hyp, opts: shuffle(r, ['hyp', 'up', 'base'].map((k) => ({ key: k, text: W.name[k] }))), right: 'hyp', wrong: (k) => W.no[k] }
      : { label: TEXT.labels[0], ask: TEXT.legs, opts: shuffle(r, Object.keys(PAIR).map((k) => ({ key: k, text: pair(k) }))), right: 'legs', wide: true, wrong: () => W.not },
    second: {
      label: TEXT.labels[1], ask: `האורכים הם ${list} מטר.${hint} ${W.q[ask]}`, opts: nums.map((v) => ({ key: String(v), text: m(v) })), right: String(val[ask]),
      why: ask === 'hyp' ? 'היתר הוא הצלע הארוכה ביותר במשולש ישר זווית' : `[[${hyp}]] הוא אורך היתר, והתשובה היא אורך ${legWhy}`,
      wrong: (k) => (ask === 'hyp' ? 'היתר הוא הצלע הארוכה ביותר במשולש ישר זווית' : Number(k) === hyp ? `[[${hyp}]] הוא האורך הגדול ביותר, ולכן הוא אורך היתר` : `[[${k}]] הוא אורך הניצב השני. ${W.longer[big]}`),
    },
  };
  return it;
}
export function makeDeck(r = Math.random) {
  const a = bag(r, KINDS), b = bag(r, ['hyp', 'legs']), c = bag(r, ['hyp', 'long', 'short']); let n = 0;
  return deckOf(r, () => (n++ ? [a(), b(), c()] : ['cable', 'hyp', 'hyp']), makeCard, 'wh');
}
