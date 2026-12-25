/* qtype tri-3-2-c "כמה שקיות דשן?": 1. the area of a right triangle (its two legs, often the hypotenuse too)  2. how many bags to buy:
   always rounded up; one card in four divides exactly. Pure, no React. Tests: ./garden-bags.test.mjs */
import { bag, deckOf, pick, shuffle } from '../../equations-advanced/more-kit.js';
import { fit } from '../../../components/geo/ctx.js';
import { M2, NB, mistake } from '../../../components/geo/story-core.js';
import { SAY, SETS, rightFig, turnsFor } from './right.js';
import { checker } from './a6-kit.js';
import { sceneUnder } from './scenes.js';

/* one / many = the thing we buy, m = masculine; legs + the hypotenuse when it is a whole number */
export const STORIES = {
  bags: { title: 'כמה שקיות דשן?', one: 'שקית', many: 'שקיות', per: [5, 10, 20], text: (k, name) => `גינה בצורת משולש ישר זווית [[${name}]], והמידות בציור הן במטרים. שקית דשן אחת מספיקה ל-[[${k}]]${NB}${M2}. כמה שקיות דשן צריך לקנות לכל הגינה?`, end: (n) => `לכל הגינה צריך לקנות ${n}`, legs: 'yard' },
  rolls: { title: 'כמה גלילי דשא?', one: 'גליל', many: 'גלילים', m: true, per: [4, 5, 8], text: (k, name) => `מכסים בדשא סינתטי חצר בצורת משולש ישר זווית [[${name}]], והמידות בציור הן במטרים. גליל דשא אחד מכסה [[${k}]]${NB}${M2}. כמה גלילים צריך לקנות?`, end: (n) => `לכל החצר צריך לקנות ${n}`, legs: 'small' },
  soil: { title: 'כמה שקי אדמה?', one: 'שק', many: 'שקים', m: true, per: [2, 4, 5], text: (k, name) => `ערוגת פרחים בצורת משולש ישר זווית [[${name}]], והמידות בציור הן במטרים. שק אדמה אחד מספיק ל-[[${k}]]${NB}${M2}. כמה שקי אדמה צריך לקנות?`, end: (n) => `לכל הערוגה צריך לקנות ${n}`, legs: 'small' },
  paint: { title: 'כמה פחיות צבע?', one: 'פחית', many: 'פחיות', per: [4, 5, 8], text: (k, name) => `צובעים קיר בצורת משולש ישר זווית [[${name}]], והמידות בציור הן במטרים. פחית צבע אחת מספיקה ל-[[${k}]]${NB}${M2}. כמה פחיות צריך לקנות?`, end: (n) => `לכל הקיר צריך לקנות ${n}`, legs: 'small', floor: true },
};
export const LEGS = {
  yard: [[5, 12, 13], [6, 8, 10], [9, 12, 15], [8, 15, 17], [7, 24, 25], [10, 24, 26], [12, 16, 20], [6, 9], [7, 10], [8, 11], [10, 14], [9, 14], [6, 13], [8, 18], [11, 16], [12, 19]],
  small: [[3, 4, 5], [6, 8, 10], [5, 12, 13], [3, 6], [4, 7], [5, 8], [4, 9], [6, 9], [3, 8], [4, 10], [6, 11], [7, 10]],
};
export const TEXT = { labels: ['1. שטח המשולש', '2. כמה קונים?'], lesson: 'קונים רק כמות שלמה, ולכן כשהתוצאה אינה מספר שלם מעגלים למעלה' };

const hit = (list, exact) => list.filter(([a, b, k]) => { const n = (a * b) / 2 / k; return Math.ceil(n) >= 2 && Math.ceil(n) <= 12 && Number.isInteger(n) === exact && Math.abs(n * 100 - Math.round(n * 100)) < 1e-6; });
/** every [leg, leg, one covers, hypotenuse?] of a story; the quotient has at most two digits after the point */
export const cardsOf = (s, exact) => hit(STORIES[s].per.flatMap((k) => LEGS[STORIES[s].legs].map(([a, b, c]) => [a, b, k, c])), exact);
export const count = (S, n) => (n === 1 ? `${S.one} ${S.m ? 'אחד' : 'אחת'}` : `[[${n}]]${NB}${S.many}`);
const cover = (S) => (S.m ? 'מכסים' : 'מכסות');

/** low: the part after the point is under a half, so ordinary rounding is wrong; high: over a half. Two low cards for one high and one exact:
    ordinary rounding is right in half of the cards, in every deck */
export function makeCard(r, [story, kind], key) {
  const S = STORIES[story], all = cardsOf(story, kind === 'exact'), part = (x) => { const n = (x[0] * x[1]) / 2 / x[2]; return n - Math.floor(n); };
  const [a0, b0, k, c] = pick(r, kind === 'exact' ? all : all.filter((x) => (part(x) < 0.5) === (kind === 'low')));
  const [a, b] = r() < 0.5 ? [a0, b0] : [b0, a0], area = (a * b) / 2, n = Math.ceil(area / k), low = Math.floor(area / k), q = area / k;
  // the plot has a name (board 229); its right angle is at any of the three letters. A wall stands on the floor, a plot lies in any direction
  const [R, P, Q] = shuffle(r, [...pick(r, SETS)]), name = [R, P, Q].sort().join('');
  const raw = rightFig({ r: R, p: P, q: Q, legs: [a, b], turn: pick(r, turnsFor(a, b).filter((t) => t % 90 === 0 && (S.floor ? t < 180 : true))), marks: { rp: { value: String(a) }, rq: { value: String(b) }, ...(c ? { pq: { value: String(c) } } : {}) } });
  const under = sceneUnder(story, [R, P, Q]), { fig, h, ok } = fit(raw, under, { max: 200 });
  const it = { key, story, kind, a, b, c: c || null, k, area, n, low, fig, h, ok, under, names: [R, P, Q], name, title: S.title, text: S.text(k, name), sig: `${story}${a0}|${b0}|${k}` };
  it.figLabel = `משולש ישר זווית ${name}. אורכי הניצבים ${a} ו-${b} מטר${c ? `, ואורך היתר ${c} מטר` : ''}`;
  it.end = S.end(count(S, n));
  it.steps = [
    { label: TEXT.labels[0], row: `שטח המשולש ${name}`, unit: M2, eq: [`{${a} * ${b}|2} = ${area}`], check: checker(it, 'area', { answers: [area], names: ['שטח'], msg: (_, v) => (v <= 0 ? SAY.positive : mistake(v, [[a * b, SAY.half], ...(c ? [[a * c, SAY.noHyp], [b * c, SAY.noHyp], [(a * c) / 2, SAY.noHyp], [(b * c) / 2, SAY.noHyp], [a + b + c, `זה ההיקף. ${SAY.area}`]] : [[a + b, SAY.area]])], SAY.area)) }) },
    { label: TEXT.labels[1], row: S.many, unit: S.many, eq: [`${area} : ${k} = ${q}`], say: it.end, check: checker(it, 'buy', { answers: [n], names: ['כמות'], msg: (_, v) => buyMsg(it, S, v) }) },
  ];
  return it;
}
export function buyMsg({ area, k, n }, S, v) {
  if (v <= 0) return `צריך לקנות לפחות ${count(S, 1)}`;
  if (!Number.isInteger(v)) return `אי אפשר לקנות חלק של ${S.one}`;
  if (v < n) return v === 1 ? `${count(S, 1)} מכסה רק [[${k}]]${NB}${M2}, והשטח הוא [[${area}]]${NB}${M2}` : `[[${v}]] ${S.many} ${cover(S)} רק [[${v * k}]]${NB}${M2}, והשטח הוא [[${area}]]${NB}${M2}`;
  return `זה מספיק, אבל גם פחות ${S.many} יספיקו לשטח של [[${area}]]${NB}${M2}`;
}
export function makeDeck(r = Math.random) {
  const a = bag(r, Object.keys(STORIES)), b = bag(r, ['low', 'low', 'high', 'exact']); let n = 0;
  return deckOf(r, () => (n++ ? [a(), b()] : ['bags', 'exact']), makeCard, 'gb');
}
