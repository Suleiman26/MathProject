/* Shared by the tests of batch B5: the habits of a student who does not think, on a slider or an axis. Not shipped to the page. */
/** picks = [{ vals, answers, start }] → the best of three fixed habits: a value, a place counted from an end or a share of the track, a number of steps from the start */
export function blindSlide(picks) {
  const hit = new Map();
  for (const { vals, answers, start } of picks) {
    const L = vals.length - 1, s = vals.indexOf(start), keys = new Set();
    for (const a of answers) { const i = vals.indexOf(a); keys.add(`value ${a}`).add(`place ${i} from the left`).add(`place ${L - i} from the right`); if (s >= 0) keys.add(`${i - s} steps from the start`); }
    for (let f = 0; f <= 20; f++) if (answers.includes(vals[Math.round((f / 20) * L)])) keys.add(`${f * 5}% of the track`);
    for (const k of keys) hit.set(k, (hit.get(k) || 0) + 1 / picks.length);
  }
  const [k, v] = [...hit].sort((x, y) => y[1] - x[1])[0];
  return `${k}: ${(v * 100).toFixed(1)}%`;
}
/** rules = { name: (card) → number } → how often each is right, the best first */
export const rulesOf = (cards, right, rules) => Object.entries(rules).map(([k, f]) => [k, +(cards.filter((c) => Math.abs(f(c) - right(c)) < 1e-9).length / cards.length).toFixed(3)]).sort((a, b) => b[1] - a[1]);
