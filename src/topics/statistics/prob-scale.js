/* "סולם הסיכויים" (qtypes st-3-1-f), tab "תרגול נוסף" of chapter "3. הסתברות" (no groups).
   One roll of a regular die (1–6). Five events; the student puts each on a 0–1 ladder with 7 rungs in sixths
   (rung k = k/6). A card: 5 different events, at most 2 on one rung, at least 4 different rungs, at most one
   impossible (rung 0) and one certain (rung 6). Pure logic, no React. Tests: node --test src/topics/statistics/prob-scale.test.mjs */
const pick = (r, a) => a[Math.floor(r() * a.length)];
const N = (v) => `[[${v}]]`;
const D = [1, 2, 3, 4, 5, 6];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

/* every event: { id, text, hit: outcomes that make it happen } */
function allEvents() {
  const out = [];
  for (const n of [1, 2, 3, 4, 5, 6, 7, 0]) out.push({ id: `eq${n}`, text: `יוצא ${N(n)}`, hit: D.filter((x) => x === n) });
  out.push({ id: 'even', text: 'יוצא מספר זוגי', hit: D.filter((x) => x % 2 === 0) });
  out.push({ id: 'odd', text: 'יוצא מספר אי-זוגי', hit: D.filter((x) => x % 2 === 1) });
  for (const n of [1, 2, 3, 4, 5, 6]) out.push({ id: `gt${n}`, text: `יוצא מספר גדול מ-${N(n)}`, hit: D.filter((x) => x > n) });
  for (const n of [2, 3, 4, 5, 6, 7]) out.push({ id: `lt${n}`, text: `יוצא מספר קטן מ-${N(n)}`, hit: D.filter((x) => x < n) });
  for (const n of [2, 3, 4, 5]) out.push({ id: `ge${n}`, text: `יוצא ${N(n)} או יותר`, hit: D.filter((x) => x >= n) });
  for (const n of [1, 3, 6]) out.push({ id: `ne${n}`, text: `לא יוצא ${N(n)}`, hit: D.filter((x) => x !== n) });
  out.push({ id: 'div3', text: `יוצא מספר שמתחלק ב-${N(3)}`, hit: D.filter((x) => x % 3 === 0) });
  return out.map((e) => ({ ...e, k: e.hit.length }));
}
export const EVENTS = allEvents();

/** one card: { key, evs: [{ id, text, hit, k }] × 5 } */
export function make(r = Math.random, key = 'p1') {
  for (let t = 0; t < 5000; t++) {
    const evs = [];
    const ids = new Set();
    while (evs.length < 5) { const e = pick(r, EVENTS); if (!ids.has(e.id)) { ids.add(e.id); evs.push(e); } }
    const per = {};
    evs.forEach((e) => { per[e.k] = (per[e.k] || 0) + 1; });
    if (Object.values(per).some((c) => c > 2) || Object.keys(per).length < 4) continue;
    if ((per[0] || 0) > 1 || (per[6] || 0) > 1) continue;
    // the same set of outcomes under two names would be a giveaway pair ("גדול מ-3" / "4 או יותר")
    const sets = evs.map((e) => e.hit.join(','));
    if (new Set(sets).size < 5) continue;
    return { key, evs };
  }
  throw new Error('no card');
}
export function makeDeck(r = Math.random) {
  let k = 0, last = null;
  return () => {
    let it;
    for (let t = 0; t < 20; t++) { it = make(r, `p${k + 1}`); if (!last || !it.evs.some((e) => last.evs.some((x) => x.id === e.id))) break; }
    last = it; k += 1;
    return it;
  };
}

/** k sixths as the site's stacked fraction text (M syntax), 0 and 1 plain */
export const fr6 = (k) => (k === 0 ? '0' : k === 6 ? '1' : `{${k}|6}`);
/** k sixths, reduced when it reduces: 3 → "{3|6} = {1|2}" */
export function frEq(k) {
  if (k === 0 || k === 6) return fr6(k);
  const g = gcd(k, 6);
  return g === 1 ? fr6(k) : `{${k}|6} = {${k / g}|${6 / g}}`;
}
export const WORDS = { 0: 'בלתי אפשרי', 3: 'חצי-חצי', 6: 'ודאי' };
export const TEXT = {
  title: 'סולם הסיכויים', label: 'שבצו על הסולם',
  head: `מטילים קובייה רגילה פעם אחת. לחצו על מאורע ואחר כך על המקום שלו בסולם, לפי ההסתברות שלו.`,
  all: 'שבצו את כל חמשת המאורעות על הסולם.', pickFirst: 'בחרו קודם מאורע.',
  where: 'איפה בסולם?', ready: 'כל המאורעות על הסולם. לחצו בדיקה, או על מאורע כדי להזיז אותו.',
};

/** the hint for an event placed on the wrong rung */
export function msgFor(e, placed) {
  const say = `${e.text}: `;
  if (e.k === 0) return `${say}בקובייה יש רק ${N('1, 2, 3, 4, 5, 6')}, אז האם זה יכול לקרות בכלל?`;
  if (e.k === 6) return `${say}בדקו כל תוצאה מ-${N(1)} עד ${N(6)}: יש תוצאה שבה זה לא קורה?`;
  if (placed === 6 - e.k) return `${say}זה המקום של המאורע ההפוך. ספרו רק את התוצאות שבהן המאורע קורה.`;
  return `${say}כמה מהתוצאות ${N('1, 2, 3, 4, 5, 6')} מתאימות? כל תוצאה היא ${N('{1|6}')}`;
}
/** placed: rung per event (0–6) → { ok: [bool × 5], msgs } */
export function check(it, placed) {
  const ok = it.evs.map((e, i) => placed[i] === e.k);
  return { ok, msgs: it.evs.map((e, i) => (ok[i] ? null : msgFor(e, placed[i]))).filter(Boolean) };
}
export const valueLine = (e) => `${N(frEq(e.k))}`;
export const lesson = `הסתברות היא מספר בין ${N(0)} ל-${N(1)}: ${N(0)} הוא בלתי אפשרי, ${N(1)} הוא ודאי, וככל שמאורע סביר יותר, הוא גבוה יותר בסולם.`;
