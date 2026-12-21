/* "מטוטלת" (qtypes cir-5-1-a), chapter "5. קשת" (plan-circle-2.md + Fable review).
   Stories (bag 2 : 1 : 1): PEND a pendulum (24…90 cm; 30°, 45°, 60°), WIPER a car wiper (30…60 cm; 90°, 120°, 150°),
   SWING a swing (180…300 cm by 10; 30°, 45°, 60°, 90°). The arc's number before π is always whole. ONE way : BACK (there and
   back) = 1 : 1. The card's title goes by the story (the chip stays "מטוטלת"). Step 1: one arc, with π; step 2: the whole way as a number (π ≈ 3.14). Fixed card (his example): 60 cm,
   30°, one way. Angles only from the chapter's own list, so CircleSVG's label places are proven.
   Pure logic, no React. Tests: ./pendulum.test.mjs */
import { bag, deckOf, withFixed, pick, boxes, near, pi, dec } from './circ-kit.js';
import { gcd } from '../../equations-advanced/more-kit.js';

export const TEXT = {
  title: { PEND: 'מטוטלת', WIPER: 'מגב של מכונית', SWING: 'נדנדה' },
  labels: { ONE: ['1. אורך הקשת', '2. הדרך'], BACK: ['1. אורך הקשת בכיוון אחד', '2. הדרך הלוך ושוב'] },
  rows: ['הקשת', 'הדרך'],
  lesson: 'הדרך היא קשת: אותו חלק מההיקף כמו שהזווית היא מסיבוב שלם',
};
const range = (a, b, s) => Array.from({ length: Math.floor((b - a) / s) + 1 }, (_, i) => a + i * s);
const STORY = {
  PEND: { rs: range(24, 90, 1), degs: [30, 45, 60] },
  WIPER: { rs: range(30, 60, 1), degs: [90, 120, 150] },
  SWING: { rs: range(180, 300, 10), degs: [30, 45, 60, 90] },
};
/** the lengths that give a whole number before π, from 5 (on 4π the sector's area number equals the circumference's) */
export const lengths = (story, deg) => STORY[story].rs.filter((r) => (r * deg) % 180 === 0 && r * deg >= 900);

/** c = one arc's number before π, t = the asked way's number before π */
export function card(key, story, kind, r, deg) {
  const c = (r * deg) / 180;
  return { key, story, kind, r, deg, c, t: kind === 'BACK' ? 2 * c : c, sig: `${story}${kind}${r}|${deg}` };
}
export const FIXED = [(key) => card(key, 'PEND', 'ONE', 60, 30)];
export function makeDeck(r = Math.random) {
  const kinds = bag(r, ['ONE', 'BACK'], [1, 1]);
  const degs = Object.fromEntries(Object.keys(STORY).map((s) => [s, bag(r, STORY[s].degs)]));
  const make = (r2, story, key) => { const d = degs[story](); return card(key, story, kinds(), pick(r2, lengths(story, d)), d); };
  return withFixed(r, deckOf(r, bag(r, Object.keys(STORY), [2, 1, 1]), make, 'pm'), FIXED);
}

export function head(it) {
  const way = it.kind === 'ONE' ? 'בכיוון אחד' : 'הלוך ושוב', len = `[[${it.r}]] ס"מ`, a = `[[${it.deg}°]]`;
  if (it.story === 'PEND') return `מטוטלת באורך ${len} נעה מצד לצד בזווית של ${a} בכל פעם. מה אורך הדרך שהקצה שלה עובר ${way}?`;
  if (it.story === 'WIPER') return `מגב של מכונית באורך ${len} נע מצד לצד בזווית של ${a} בכל פעם. מה אורך הדרך שהקצה שלו עובר ${way}?`;
  return `נדנדה תלויה על חבל באורך ${len} ונעה מצד לצד בזווית של ${a} בכל פעם. מה אורך הדרך שהמושב שלה עובר ${way}?`;
}
/** the angle's part of a whole turn, reduced: 150° → [5, 12] */
export const part = (deg) => { const g = gcd(deg, 360); return [deg / g, 360 / g]; };

export function msg1(it, v) {
  const { r, c } = it, [p, q] = part(it.deg);
  if (v === 2 * r) return 'זה ההיקף כולו. הקשת היא רק חלק ממנו';
  if (it.kind === 'BACK' && v === 2 * c) return 'זו כבר הדרך הלוך ושוב. כאן רק קשת אחת';
  if (v === c / 2) return 'שכחתם לכפול ב-[[2]]: ההיקף הוא [[2πr]]';
  if (v === (r * c) / 2) return 'זה שטח הגזרה. כאן מחפשים אורך';
  return `הזווית היא [[{${p}|${q}}]] מסיבוב שלם, וכך גם הקשת מההיקף`;
}
export function msg2(it, v) {
  const { c, t } = it;
  if (it.kind === 'BACK' && near(v, c)) return 'זה רק כיוון אחד';
  if (it.kind === 'ONE' && near(v, 2 * c)) return 'כאן שואלים על כיוון אחד בלבד';
  if (v === c || v === t) return 'שכחתם לכפול ב-[[3.14]]';
  if (v === 3 * t) return '[[π]] הוא בערך [[3.14]], לא [[3]]';
  return it.kind === 'ONE' ? 'כופלים את המספר שליד [[π]] ב-[[3.14]]' : 'הלוך ושוב הן שתי קשתות: כופלים ב-[[2]] וגם ב-[[3.14]]';
}
export const check1 = (it, vals) => boxes([{ pi: it.c }], vals, (i, v) => msg1(it, v), [TEXT.rows[0]]);
export const check2 = (it, vals) => boxes([{ dec: it.t }], vals, (i, v) => msg2(it, v), [TEXT.rows[1]]);
export const solved1 = (it) => { const [p, q] = part(it.deg); return `הקשת היא [[{${p}|${q}}]] מ-[[${pi(2 * it.r)}]], כלומר [[${pi(it.c)}]] ס"מ`; };
export const solved2 = (it) => (it.kind === 'ONE' ? `[[${pi(it.c)}]] הם בערך [[${dec(3.14 * it.c)}]] ס"מ` : `[[2 * ${pi(it.c)} = ${pi(it.t)}]], בערך [[${dec(3.14 * it.t)}]] ס"מ`);
