/* Pure checks of the geometry kit's new step kinds (./steps.jsx). No React.
   MultiStep: tick several, one check. SetStep: type ALL the values, in any order (each one its own chip).
   Typed numbers are read exactly (statistics exact.js: "4.8" = "24/5"; a trailing "°" is allowed). */
import { readExact, eqQ, q } from '../../topics/statistics/exact.js';

/** picked vs right (ids): { ok, wrong: [picked ids that are not right], missed: how many right ones are not picked } */
export function checkMulti(picked, right) {
  const p = [...new Set(picked)], R = new Set(right);
  const wrong = p.filter((x) => !R.has(x));
  const missed = [...R].filter((x) => !p.includes(x)).length;
  return { ok: !wrong.length && !missed, wrong, missed };
}

/** one typed value → { n, d } or null ("70°", "70", "−3", "4.8", "24/5") */
export function readValue(s) {
  const t = String(s == null ? '' : s).trim().replace(/°$/, '').replace(/\s+/g, '');
  if (!t) return null;
  const fr = /^([−-]?\d+)\/(\d+)$/.exec(t);
  if (fr) { const d = Number(fr[2]); return d ? q(Number(fr[1].replace('−', '-')), d) : null; }
  return readExact(t);
}

/** the student's chips vs every right value: { ok, extra: [chip indexes that are wrong], dup: [chip indexes repeated],
    missed: how many right values have no chip } — order never matters */
export function checkSet(chips, right) {
  const vals = chips.map(readValue), R = right.map((x) => (typeof x === 'number' ? q(x, 1) : x));
  const extra = [], dup = [], hit = new Set();
  vals.forEach((v, i) => {
    if (!v) { extra.push(i); return; }
    const k = R.findIndex((r) => eqQ(r, v));
    if (k < 0) extra.push(i);
    else if (hit.has(k)) dup.push(i);
    else hit.add(k);
  });
  const missed = R.length - hit.size;
  return { ok: !extra.length && !dup.length && !missed, extra, dup, missed };
}

/** the value EqBox reports (result.value, or result.exact {n, d}) equals the answer */
export function eqSolved(result, answer) {
  if (!result || (result.kind !== 'value' && result.kind !== 'square')) return false;
  const v = result.exact && Number.isFinite(result.exact.n) ? result.exact : (Number.isFinite(result.value) ? readValue(String(result.value)) : null);
  return !!v && eqQ(v, typeof answer === 'number' ? q(answer, 1) : answer);
}

/** a yellow note: this answer was already marked wrong */
export const SEEN = 'כבר בדקתם את התשובה הזאת';
/** MultiStep's message for a wrong set of ticks: the type's own msg(picked keys), or the general line when it has nothing to say */
export function multiText(picked, right, say) {
  const own = say && say(picked), { wrong } = checkMulti(picked, right);
  return own || (wrong.length ? (wrong.length === 1 ? 'אחד הסימונים לא נכון' : 'יש סימונים לא נכונים') : 'חסר עוד סימון');
}

/** FillStep: the class of one part in the list. `step-done` is a feedback class of mp-runtime (one "ok" row in the students' numbers),
    so a part whose answer was SHOWN never carries it: a shown answer writes no row, as in every other step */
export const fillItemClass = (how, now) => `gk-fill-it${how === 'shown' ? ' is-shown' : how ? ' step-done' : now ? ' is-now' : ''}`;
