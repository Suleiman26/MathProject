/* Shared by the two slider types of the intersection topic (qtypes ix-2-1-e, ix-3-2-d; slider batch 3). A number (k, c) moves one graph over
   another: past a limit there are no common points, at the limit one, on the other side two. No React. Tests: ./slide-kit.test.mjs
     countOf(v)        0 | 1 | 2 common points
     options(...)      the four ranges: two directions × the limit and another number that is never a true part of the right range
     rangeMsg(...)     why a chosen range is wrong: a number that is in it and does have common points (true for every card) */
import { shuffle } from '../linear-function/more-kit.js';

export const COUNT = ['אין נקודות משותפות', 'יש נקודה משותפת אחת', 'יש שתי נקודות משותפות'];
/** none = -1: no common points under the limit · 1: above it */
export const countOf = (limit, none) => (v) => (v === limit ? 1 : Math.sign(v - limit) === none ? 0 : 2);

const text = (letter, dir, n) => `[[${dir < 0 ? `${letter} < ${n}` : `${n} < ${letter}`}]]`;
const key = (dir, n) => `${dir < 0 ? 'under' : 'over'} ${n}`;
export const holds = (dir, n) => (v) => (dir < 0 ? v < n : v > n);
export function options(r, letter, limit, none, other) {
  const all = [limit, other].flatMap((n) => [-1, 1].map((dir) => ({ key: key(dir, n), text: text(letter, dir, n), dir, n })));
  return { opts: shuffle(r, all), right: key(none, limit) };
}
export function rangeMsg({ opts, letter, limit, none, count }, said) {
  const { dir, n } = opts.find((o) => o.key === said), inside = holds(dir, n);
  const near = Array.from({ length: 41 }, (_, i) => limit + (i % 2 ? -1 : 1) * Math.ceil(i / 2)).filter(inside);
  const v = near.find((x) => countOf(limit, none)(x) === 2) ?? near.find((x) => x === limit);
  return `גם [[${letter} = ${v}]] נמצא בתחום ${text(letter, dir, n)}, אבל ${count(v)}`;
}
