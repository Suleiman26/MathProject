/* Test helper: how often a student who does not think is right on a slider step (geometry batch L1).
   picks = [{ vals, answers, start }]; → the best rate of three fixed habits: one place counted from the left or the right end,
   one share of the track, one number of steps from the start (either way) */
export function blindSlide(picks) {
  const hit = new Map(), n = picks.length, add = (k) => hit.set(k, (hit.get(k) || 0) + 1 / n);
  for (const { vals, answers, start } of picks) {
    const at = answers.map((a) => vals.indexOf(a)), L = vals.length - 1, s = vals.indexOf(start), keys = new Set();
    for (const i of at) { keys.add(`place ${i + 1} from the left`); keys.add(`place ${L - i + 1} from the right`); keys.add(`${i > s ? '+' : ''}${i - s} from the start`); keys.add(`value ${vals[i]}`); }
    for (let f = 0; f <= 20; f++) if (at.includes(Math.round((f / 20) * L))) keys.add(`${f * 5}% of the track`);
    keys.forEach(add);
  }
  const [k, v] = [...hit].sort((a, b) => b[1] - a[1])[0];
  return { habit: k, rate: +v.toFixed(3) };
}
/** the best single rule of a list for a typed step: rules = { name: (card) → number }, right = (card) → number */
export function blindTyped(cards, rules, right) {
  return Object.entries(rules).map(([k, f]) => [k, +(cards.filter((c) => Math.abs(f(c) - right(c)) < 1e-9).length / cards.length).toFixed(3)]).sort((a, b) => b[1] - a[1]);
}
