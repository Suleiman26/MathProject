/* "המחוגים בשעון" (qtypes cir-2-1-a), chapter "2. רדיאנים" (plan-circle-1.md + Fable review).
   22 cards: FULL 1:00…11:00 without 6:00 (both angles are 180° there), HALF 12:30 and 1:30…11:30; bag 2 : 3.
   The smaller angle is asked (15°…165°). Words only: a clock face would be a new drawing.
   Fixed cards (his examples): 4:00, 3:30. Pure logic, no React. Tests: ./clock.test.mjs */
import { bag, deckOf, withFixed, boxes } from './circ-kit.js';

export const TEXT = { title: 'מחוגי השעון', labels: ['1. הזווית'] };
/** the next number on the clock (12 → 1) */
export const nextHour = (h) => (h === 12 ? 1 : h + 1);

export function card(key, kind, h) {
  const hour = (h % 12) * 30 + (kind === 'HALF' ? 15 : 0), min = kind === 'HALF' ? 180 : 0;
  const a = Math.abs(hour - min);
  return { key, kind, h, ans: Math.min(a, 360 - a), sig: `${kind}${h}` };
}
const HOURS = { FULL: [1, 2, 3, 4, 5, 7, 8, 9, 10, 11], HALF: [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] };
export const FIXED = [(key) => card(key, 'FULL', 4), (key) => card(key, 'HALF', 3)];
export function makeDeck(r = Math.random) {
  const hour = { FULL: bag(r, HOURS.FULL), HALF: bag(r, HOURS.HALF) };   // no time comes back before its kind is used up
  return withFixed(r, deckOf(r, bag(r, ['FULL', 'HALF'], [2, 3]), (_, kind, key) => card(key, kind, hour[kind]()), 'ck'), FIXED);
}

export const time = (it) => `${it.h}:${it.kind === 'HALF' ? '30' : '00'}`;
export const head = (it) => `מה הזווית הקטנה שבין שני מחוגי השעון בשעה [[${time(it)}]]?`;
export function msg(it, v) {
  if (v === 360 - it.ans) return 'זו הזווית הגדולה. מחפשים את הקטנה';
  if (it.kind === 'HALF' && Math.abs(v - it.ans) === 15) return `ב-[[${time(it)}]] המחוג הקטן נמצא באמצע הדרך בין [[${it.h}]] ל-[[${nextHour(it.h)}]]`;
  if (it.kind === 'FULL' && v === it.ans / 30) return 'זה מספר הרווחים. כמה מעלות יש בכל רווח?';
  return 'בין מספר למספר בשעון יש [[360 : 12 = 30]] מעלות';
}
export const check = (it, vals) => boxes([{ num: it.ans }], vals, (i, v) => msg(it, v), ['הזווית']);
export const solved = (it) => `הזווית הקטנה: [[${it.ans}°]]`;
export function lesson(it) {
  if (it.kind === 'HALF') return 'בחצי השעה גם המחוג הקטן זז: חצי מ-[[30°]]';
  const n = it.ans / 30;
  return n === 1 ? 'בין המחוגים רווח אחד, והוא [[30°]]' : `בין המחוגים [[${n}]] רווחים של [[30°]]`;
}
