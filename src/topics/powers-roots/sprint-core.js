/* The "sprint" round (qtypes tool, first used by pr-3-2-e and pr-3-5-f): ten cards one after another, 2–3 answer
   buttons, a calm clock that counts up and a streak. Pure logic, no React. Screen: ./Sprint.jsx.
   Tests: node --test src/topics/powers-roots/sprint-core.test.mjs

   A card (made by the idea's own module): { key, math, answer, ...anything the module needs for its texts }
   `answer` = the index of the right button. The clock runs only in the "ask" phase (while a question is open and
   on screen): reading a wrong-answer message never costs time. */

export const ROUND = 10;

/** a round of `n` cards from `draw(r)`, no key twice; `fits(cards)` may refuse a whole round (balance rules) */
export function dealRound(draw, r = Math.random, n = ROUND, fits = () => true) {
  for (let tries = 0; tries < 400; tries++) {
    const cards = [];
    const seen = new Set();
    let guard = 0;
    while (cards.length < n && guard++ < 2000) {
      const c = draw(r, cards);
      if (!c || seen.has(c.key)) continue;
      seen.add(c.key);
      cards.push(c);
    }
    if (cards.length === n && fits(cards)) return cards;
  }
  throw new Error('sprint: no round');
}

/** the longest run of one answer (a round never has 4 of the same in a row) */
export function longestRun(cards) {
  let best = 0;
  let run = 0;
  cards.forEach((c, i) => { run = i && cards[i - 1].answer === c.answer ? run + 1 : 1; best = Math.max(best, run); });
  return best;
}

/** a fresh round state. phase: 'ask' | 'right' | 'wrong' | 'end' */
export function start(cards) {
  return { cards, i: 0, phase: 'ask', picks: [], streak: 0, best: 0, ms: 0, runFrom: null };
}

/** the clock: start / stop counting (t = ms timestamp). Only counts in the "ask" phase. */
export function resume(s, t) { return s.phase === 'ask' && s.runFrom == null ? { ...s, runFrom: t } : s; }
export function pause(s, t) { return s.runFrom == null ? s : { ...s, ms: s.ms + Math.max(0, t - s.runFrom), runFrom: null }; }
export const elapsed = (s, t) => s.ms + (s.runFrom == null ? 0 : Math.max(0, t - s.runFrom));

/** a tap on button `pick` (ignored outside the "ask" phase: double taps, held keys) */
export function answer(s, pick, t) {
  if (s.phase !== 'ask') return s;
  const card = s.cards[s.i];
  if (!card || !Number.isInteger(pick)) return s;
  const ok = pick === card.answer;
  const p = pause(s, t);
  const streak = ok ? s.streak + 1 : 0;
  return { ...p, phase: ok ? 'right' : 'wrong', picks: [...s.picks, { pick, ok }], streak, best: Math.max(s.best, streak) };
}

/** after "right" (auto) or "wrong" ("הבא"): the next card, or the end */
export function next(s, t) {
  if (s.phase !== 'right' && s.phase !== 'wrong') return s;
  if (s.i + 1 >= s.cards.length) return { ...s, phase: 'end', runFrom: null };
  return resume({ ...s, i: s.i + 1, phase: 'ask' }, t);
}

export const isLast = (s) => s.i + 1 >= s.cards.length;
export const score = (s) => s.picks.filter((p) => p.ok).length;
/** the 10th answer is right and so were all the others */
export const perfectNow = (s) => s.picks.length === s.cards.length && s.picks.every((p) => p.ok);

/** the end card: { score, of, ms, best, missed: [{ card, pick }] } */
export function summary(s, t = 0) {
  return {
    score: score(s),
    of: s.cards.length,
    ms: elapsed(s, t),
    best: s.best,
    missed: s.picks.map((p, i) => ({ card: s.cards[i], pick: p.pick, ok: p.ok })).filter((x) => !x.ok),
  };
}

/** the clock text: 0:07, 1:42, 12:05 */
export function clock(ms) {
  const sec = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

/** keys 1 / 2 / 3 → a button index (or -1) */
export function keyPick(key, n) {
  const k = Number(key);
  return Number.isInteger(k) && k >= 1 && k <= n ? k - 1 : -1;
}

export const scoreLine = (sc, of) => `${sc}/${of}`;
