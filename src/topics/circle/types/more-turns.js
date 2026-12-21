/* "יותר מסיבוב אחד" (qtypes cir-2-1-g), chapter "2. רדיאנים" (plan-circle-1.md + Fable review).
   Angles 90·q, q ∈ 5…19 without whole turns (12 values; 90 / 180 / 270 left over equally often). TURN : DEG = 1 : 1:
   TURN gives the degrees (step 1: whole turns and the degrees left; step 2: the turns as a decimal), DEG gives the turns
   in words and asks the degrees. The bag holds all 24 pairs. Stories: skateboard only 540° and 900° (real tricks are
   multiples of 180°), a big wheel, a swivel chair. Fixed cards (his examples): 540° (TURN), two and a half turns (DEG).
   Pure logic, no React. Tests: ./more-turns.test.mjs */
import { bag, deckOf, withFixed, pick, boxes, dec } from './circ-kit.js';

export const TEXT = {
  title: 'יותר מסיבוב',
  turn: ['1. סיבובים שלמים ומה שנשאר', '2. כמה סיבובים?'],
  deg: ['1. המעלות'],
  lesson: { TURN: 'מוציאים סיבובים שלמים של [[360°]], ובודקים איזה חלק מסיבוב נשאר', DEG: 'כל סיבוב שלם הוא [[360°]], וחלק מסיבוב הוא חלק מ-[[360°]]' },
};
export const ROWS = ['סיבובים', 'נשארו'];
export const NAMES = ['מספר הסיבובים', 'המעלות שנשארו'];
const QS = [5, 6, 7, 9, 10, 11, 13, 14, 15, 17, 18, 19];
const WHOLE = { 1: 'סיבוב', 2: 'שני סיבובים', 3: 'שלושה סיבובים', 4: 'ארבעה סיבובים' };
const PART = { 1: 'ורבע', 2: 'וחצי', 3: 'ושלושה רבעים' };

export function card(key, kind, q, story) {
  const whole = Math.floor(q / 4), rest = q % 4;
  return { key, kind, q, story, deg: 90 * q, whole, left: 90 * rest, turns: q / 4, words: `${WHOLE[whole]} ${PART[rest]}`, sig: `${kind}${q}` };
}
export function make(r, k, key) {
  const [kind, q] = k.split('|'), n = Number(q);
  const story = (n === 6 || n === 10) && r() < 0.6 ? 'SKATE' : pick(r, ['WHEEL', 'CHAIR']);
  return card(key, kind, n, story);
}
export const FIXED = [(key) => card(key, 'TURN', 6, 'SKATE'), (key) => card(key, 'DEG', 10, 'WHEEL')];
const KINDS = ['TURN', 'DEG'].flatMap((k) => QS.map((q) => `${k}|${q}`));
export const makeDeck = (r = Math.random) => withFixed(r, deckOf(r, bag(r, KINDS), make, 'mt'), FIXED);

const WHO = { WHEEL: 'גלגל ענק', CHAIR: 'כיסא משרדי' };
export function head(it) {
  if (it.kind === 'TURN') return it.story === 'SKATE' ? `קפיצה בסקייטבורד היא סיבוב של [[${it.deg}°]] באוויר. כמה סיבובים אלה?` : `כמה סיבובים עשה ${WHO[it.story]} שהסתובב [[${it.deg}°]]?`;
  return it.story === 'SKATE' ? `בקפיצה בסקייטבורד עשו ${it.words} באוויר. כמה מעלות אלה?` : `${WHO[it.story]} הסתובב ${it.words}. כמה מעלות אלה?`;
}

export function msg1(it, i, v) {
  const whole = Number.isInteger(v);
  if (i === 0) {
    if (!whole && v > 0) return 'כאן כותבים רק את הסיבובים השלמים';
    if (whole && v > it.whole && v <= 10) return `${v === 2 ? 'שני' : `[[${v}]]`} סיבובים הם כבר [[${360 * v}°]]`;
    return 'בכל סיבוב שלם [[360°]]';
  }
  if (v >= 360 && v <= it.deg) return 'נשאר שם עוד סיבוב שלם';
  return 'מהזווית מורידים [[360°]] לכל סיבוב שלם';
}
export function msg2(it, v) {
  if (v === it.whole) return `נשארו גם [[${it.left}°]]: גם הן חלק מסיבוב`;
  if (v === it.deg / 180) return 'סיבוב שלם הוא [[360°]], לא [[180°]]';
  return `איזה חלק מסיבוב שלם הן [[${it.left}°]]?`;
}
export function msgDeg(it, v) {
  if (v === 360 * it.whole) return 'אלה רק הסיבובים השלמים';
  if (v === 100 * it.turns) return 'בסיבוב שלם יש [[360]] מעלות, לא [[100]]';
  if (v === 180 * it.turns) return 'סיבוב שלם הוא [[360°]], לא [[180°]]';
  return 'כל סיבוב שלם הוא [[360°]], ומוסיפים את החלק שנשאר';
}
export const check1 = (it, vals) => boxes([{ num: it.whole }, { num: it.left }], vals, (i, v) => msg1(it, i, v), NAMES);
export const check2 = (it, vals) => boxes([{ num: it.turns }], vals, (i, v) => msg2(it, v), [NAMES[0]]);
export const checkDeg = (it, vals) => boxes([{ num: it.deg }], vals, (i, v) => msgDeg(it, v), ['הזווית']);
export const solved1 = (it) => `${it.whole === 1 ? 'סיבוב שלם אחד' : `${WHOLE[it.whole]} שלמים`}, ונשארו [[${it.left}°]]`;
export const solved2 = (it) => `[[${dec(it.turns)}]] סיבובים: ${it.words}`;
export const solvedDeg = (it) => `${it.words}: [[${it.deg}°]]`;
