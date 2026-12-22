/* qtype tri-1-1-c "תמיד, לפעמים או אף פעם": a claim about the angles of a triangle, then its reason. always / never: the
   one true reason out of three; sometimes: the pair of triangles that shows both that it happens and that it need not.
   Only the angle sum and sharp / right / wide angles (chapter 1); no word about kinds of triangles. */
import { bag, deckOf, pick, ri, shuffle } from '../../equations-advanced/more-kit.js';

export const TEXT = {
  title: 'תמיד, לפעמים או אף פעם', label1: '1. מתי הטענה נכונה?', label2: '2. למה?',
  askWhy: 'איזה נימוק נכון ומסביר את זה?', askPair: 'איזה זוג משולשים מראה גם שזה קורה וגם שזה לא חייב לקרות?',
  yes: 'כאן זה קורה', no: 'כאן זה לא קורה',
};
export const SAY = { always: 'תמיד', sometimes: 'לפעמים', never: 'אף פעם' };
export const trip = (t) => t.map((v) => `${v}°`).join(', ');
const has = (f) => (t) => t.some(f);
const R = '(גדולה מ-[[90°]])', RR = '(גדולות מ-[[90°]])', SS = '(קטנות מ-[[90°]])';   // the gloss agrees with its noun: one angle / several

/* yes / no: triangles (angles in degrees) where the claim holds / does not; the pairs of step 2 are made from them */
export const CLAIMS = {
  a1: { t: 'always', make: () => ({ text: `יש במשולש לפחות שתי זוויות חדות ${SS}`, right: 'אם רק זווית אחת חדה, שתי האחרות הן יחד לפחות [[180°]]', wrong: ['כל זווית במשולש היא חדה', 'סכום הזוויות במשולש הוא [[90°]]'] }) },
  a2: { t: 'always', make: () => ({ text: 'הסכום של שתי זוויות במשולש קטן מ-[[180°]]', right: 'שלוש הזוויות הן יחד [[180°]], וגם השלישית גדולה מ-[[0°]]', wrong: ['כל שתי זוויות במשולש שוות זו לזו', 'שלוש הזוויות הן יחד [[180°]], והשלישית יכולה להיות [[0°]]'] }) },
  a3: { t: 'always', make: (r) => { const v = 5 * ri(r, 5, 28); return { p: v, text: `אם זווית אחת במשולש היא [[${v}°]], שתי האחרות הן יחד [[${180 - v}°]]`, right: `סכום שלוש הזוויות הוא [[180°]], ומורידים ממנו [[${v}°]]`, wrong: ['כל שתי זוויות במשולש שוות זו לזו', `סכום שלוש הזוויות הוא [[360°]], ומורידים ממנו [[${v}°]]`] }; } },
  a4: { t: 'always', make: () => ({ text: `אם יש במשולש זווית ישרה, שתי האחרות חדות ${SS}`, right: 'שתי האחרות הן יחד [[90°]], ולכן כל אחת קטנה מ-[[90°]]', wrong: ['כל זווית במשולש היא חדה', 'שתי האחרות הן יחד [[180°]], ולכן כל אחת קטנה מ-[[180°]]'] }) },
  a5: { t: 'always', make: () => ({ text: `אם יש במשולש זווית קהה ${R}, שתי האחרות הן יחד פחות מ-[[90°]]`, right: 'הזווית הקהה לוקחת יותר מ-[[90°]] מתוך [[180°]]', wrong: ['הזווית הקהה לוקחת פחות מ-[[90°]] מתוך [[180°]]', 'שתי האחרות הן תמיד יחד [[180°]]'] }) },
  a6: { t: 'always', make: () => ({ text: 'הזווית הגדולה במשולש היא לפחות [[60°]]', right: 'אם כל הזוויות קטנות מ-[[60°]], הסכום קטן מ-[[180°]]', wrong: ['אם כל הזוויות קטנות מ-[[60°]], הסכום גדול מ-[[180°]]', 'סכום הזוויות במשולש הוא [[60°]]'] }) },
  n1: { t: 'never', make: () => ({ text: 'יש במשולש שתי זוויות ישרות', right: 'שתי זוויות ישרות הן כבר [[180°]], ולשלישית לא נשאר כלום', wrong: ['אין אף משולש עם זווית ישרה', 'שתי זוויות ישרות הן יחד [[90°]], ולשלישית נשאר עוד [[90°]]'] }) },
  n2: { t: 'never', make: () => ({ text: `יש במשולש שתי זוויות קהות ${RR}`, right: 'שתי זוויות קהות הן יחד יותר מ-[[180°]]', wrong: ['אין אף משולש עם זווית קהה', 'שתי זוויות קהות הן יחד פחות מ-[[180°]]'] }) },
  n3: { t: 'never', make: () => ({ text: `יש במשולש זווית ישרה וגם זווית קהה ${R}`, right: 'זווית ישרה וזווית קהה הן יחד יותר מ-[[180°]]', wrong: ['אין אף משולש עם זווית קהה', 'זווית ישרה וזווית קהה הן יחד [[180°]]'] }) },
  n4: { t: 'never', make: () => ({ text: 'כל שלוש הזוויות במשולש קטנות מ-[[60°]]', right: 'אם כל הזוויות קטנות מ-[[60°]], הסכום קטן מ-[[180°]]', wrong: ['אין אף משולש עם זווית קטנה מ-[[60°]]', 'אם כל הזוויות קטנות מ-[[60°]], הסכום גדול מ-[[180°]]'] }) },
  n5: { t: 'never', make: () => ({ text: 'כל שלוש הזוויות במשולש גדולות מ-[[60°]]', right: 'אם כל הזוויות גדולות מ-[[60°]], הסכום גדול מ-[[180°]]', wrong: ['אין אף משולש עם זווית גדולה מ-[[60°]]', 'אם כל הזוויות גדולות מ-[[60°]], הסכום קטן מ-[[180°]]'] }) },
  n6: { t: 'never', make: (r) => { const a = 5 * ri(r, 15, 26); let b = 185 - a + 5 * ri(r, 0, 4); if (b === a) b += 5; return { p: [a, b], text: `יש במשולש זווית של [[${a}°]] וגם זווית של [[${b}°]]`, right: `שתי הזוויות האלה הן יחד [[${a + b}°]], יותר מ-[[180°]]`, wrong: [`אין אף משולש עם זווית של [[${a}°]]`, `שתי הזוויות האלה הן יחד [[${a + b}°]], פחות מ-[[180°]]`] }; } },
  s1: { t: 'sometimes', make: () => ({ text: `יש במשולש זווית קהה ${R}`, ok: has((v) => v > 90) }) },
  s2: { t: 'sometimes', make: () => ({ text: 'יש במשולש זווית ישרה', ok: has((v) => v === 90) }) },
  s3: { t: 'sometimes', make: () => ({ text: `כל שלוש הזוויות במשולש חדות ${SS}`, ok: (t) => t.every((v) => v < 90) }) },
  s4: { t: 'sometimes', make: () => ({ text: 'יש במשולש שתי זוויות שוות', ok: (t) => new Set(t).size < 3 }) },
  s5: { t: 'sometimes', make: (r) => { const v = 10 * ri(r, 7, 11); return { p: v, text: `יש במשולש זווית גדולה מ-[[${v}°]]`, ok: has((x) => x > v) }; } },
  s6: { t: 'sometimes', make: () => ({ text: 'שתיים מהזוויות במשולש הן יחד [[90°]]', ok: (t) => t.some((v) => v === 90) }) },
};
/** triangles for the pairs: whole angles, easy to add, honest to draw (no 84–89 / 91–96 that looks right) */
export const TRIPLES = [
  [100, 50, 30], [110, 40, 30], [120, 35, 25], [105, 45, 30], [130, 30, 20], [115, 40, 25],
  [90, 60, 30], [90, 50, 40], [90, 55, 35], [90, 65, 25],
  [80, 60, 40], [75, 65, 40], [70, 60, 50], [80, 55, 45], [75, 60, 45], [70, 65, 45],
  [70, 70, 40], [80, 50, 50], [65, 65, 50], [100, 40, 40], [120, 30, 30],
];
const key3 = (t) => [...t].sort((a, b) => a - b).join();

export function makeCard(r, id, key) {
  const { t, make } = CLAIMS[id], c = { key, id, t, ...make(r) };
  c.sig = `${id}${c.p || ''}`;
  if (t === 'sometimes') {
    const ys = shuffle(r, TRIPLES.filter(c.ok)), ns = shuffle(r, TRIPLES.filter((x) => !c.ok(x)));
    const turn = (x) => shuffle(r, x);
    c.good = [turn(ys[0]), turn(ns[0])];
    c.eg = [turn(ys[1]), turn(ns[1])];                                // the examples of the step 1 message: other triangles
    const two = (p) => (r() < 0.5 ? p : [p[1], p[0]]);
    const pairs = [['r', two(c.good)], ['w1', [turn(ys[2]), turn(ys[3])]], ['w2', [turn(ns[2]), turn(ns[3])]]];
    c.pairs = Object.fromEntries(pairs);
    c.opts = shuffle(r, pairs.map(([k, [p, q]]) => ({ key: k, text: `[[${trip(p)}]] וגם [[${trip(q)}]]` })));
    c.why = 'משולש אחד מתאים לטענה, והשני לא: לכן זה נכון רק לפעמים';
    c.wrong2 = (k) => (k === 'w1' ? 'שני המשולשים האלה מתאימים לטענה. חסר משולש שלא מתאים לה' : 'שני המשולשים האלה לא מתאימים לטענה. חסר משולש שמתאים לה');
    c.wrong1 = (s) => (s === 'always' ? `לא בכל משולש: במשולש עם הזוויות [[${trip(c.eg[1])}]] זה לא מתקיים` : `יש משולש כזה: במשולש עם הזוויות [[${trip(c.eg[0])}]] זה מתקיים`);
    c.lesson = 'כדי להראות "לפעמים" צריך שתי דוגמאות: משולש שמתאים לטענה ומשולש שלא מתאים לה';
  } else {
    c.opts = shuffle(r, [{ key: 'r', text: c.right }, ...c.wrong.map((text, i) => ({ key: `w${i + 1}`, text }))]);
    c.wrong2 = () => 'המשפט הזה לא נכון. בדקו אותו עם סכום הזוויות במשולש, [[180°]]';
    c.wrong1 = () => (t === 'always' ? 'הטענה נכונה בכל משולש. בשלב הבא בחרו למה' : 'אין אף משולש כזה. בשלב הבא בחרו למה');
    c.lesson = t === 'always' ? 'כשהטענה נובעת מסכום הזוויות, [[180°]], היא נכונה בכל משולש' : 'כשסכום הזוויות לא יוצא [[180°]], אין משולש כזה';
  }
  return c;
}
/** always / sometimes / never one third each; inside each, every claim comes once per round */
export function makeDeck(r = Math.random) {
  const ids = (t) => bag(r, Object.keys(CLAIMS).filter((k) => CLAIMS[k].t === t));
  const by = { always: ids('always'), sometimes: ids('sometimes'), never: ids('never') }, kind = bag(r, Object.keys(by));
  return deckOf(r, () => by[kind()](), makeCard, 'an');
}
/** the triangle with these three angles (A, B at the base; the biggest one never makes it too flat): drawn from the angles */
export function tripleFig(t) {
  const s = [...t].sort((a, b) => b - a), [c, a, b] = s, rad = Math.PI / 180;     // the biggest angle on top
  const x = Math.sin(b * rad) / Math.sin(c * rad);                                // side from the corner a to the top, base = 1
  const top = [x * Math.cos(a * rad), x * Math.sin(a * rad)];
  const val = (v) => (v === 90 ? { right: true, value: '90°' } : { value: `${v}°` });
  return {
    points: { _P: [0, 0], _Q: [1, 0], _R: top }, polys: [{ id: 't', pts: ['_P', '_Q', '_R'] }],
    angles: [{ v: '_P', a: '_Q', b: '_R', id: 'p', ...val(a) }, { v: '_Q', a: '_R', b: '_P', id: 'q', ...val(b) }, { v: '_R', a: '_P', b: '_Q', id: 'r', ...val(c) }],
  };
}
