/* qtype qd-5-2-b "בונים טרפז בשטח נתון": the area and the height are given → any two different bases, then another pair. The student's own
   two trapezoids are drawn side by side, to one scale. Every positive pair a ≠ b with a + b = 2S : h is right, decimals too. */
import { pick } from '../../equations-advanced/more-kit.js';
import { textBox } from '../../../components/geo/geo-core.js';
import { readNum } from '../../statistics/num-check.js';
import { onceCheck } from '../../statistics/once-check.js';
import { deck } from './qd-kit.js';
import { cm, cm2, near, n1 } from './measures.js';

export const TEXT = {
  title: 'בונים טרפז בשטח נתון', label1: '1. שני בסיסים מתאימים', label2: '2. זוג אחר',
  found: 'זה הזוג שכבר מצאתם. חפשו זוג אחר',
  lesson: 'מה שקובע את השטח הוא הגובה וסכום הבסיסים, ולכן יש הרבה טרפזים מתאימים',
};
/** sum = a + b, h = the height, the area is whole; the drawing is not too low and not too high */
export const LIST = [];
for (let sum = 7; sum <= 24; sum++) for (let h = 2; h <= 10; h++) if (!((sum * h) % 2) && h >= 0.3 * sum && h <= 0.68 * sum) LIST.push({ sum, h, S: (sum * h) / 2 });

/* ── the drawing: two places of 144 px, one scale (the longest base there can be fits), from right to left ── */
export const PIC = { W: 288, slot: 144, top: 30, under: 24, max: 122, min: 6 };
export function shape(c, i, pair) {
  const { W, slot, top, max, min } = PIC, u = max / c.sum, hp = c.h * u, x = W - slot * (i + 0.5), y0 = top, y1 = top + hp;
  const [s, l] = pair ? [...pair].sort((p, q) => p - q) : [0.34 * c.sum, 0.66 * c.sum], w = (v) => Math.max(min, v * u) / 2;
  const t = (text, tx, ty, kind) => ({ t: String(text), x: tx, y: ty, kind, ...textBox(text, 14) }), hw = textBox(c.h, 14).w;
  return {
    x, y0, y1, ghost: !pair, pts: [[x + w(s), y0], [x + w(l), y1], [x - w(l), y1], [x - w(s), y0]],
    texts: [t(pair ? n1(s) : '?', x, y0 - 12, pair ? 'value' : 'ask'), t(pair ? n1(l) : '?', x, y1 + 13, pair ? 'value' : 'ask'), t(c.h, x + 6 + hw / 2, y0 + 0.62 * hp, 'value')],
  };
}
export const picH = (c) => Math.ceil(PIC.top + (c.h * PIC.max) / c.sum + PIC.under);

export function makeCard(r, kind, key) {
  const { sum, h, S } = kind === 'his' ? { sum: 12, h: 4, S: 24 } : pick(r, LIST);
  const c = { key, kind, sum, h, S, got: [null, null], sig: `${S},${h}` };
  c.text = `בונים טרפז ששטחו ${cm2(S)} וגובהו ${cm(h)}. מה יכולים להיות שני הבסיסים שלו?`;
  c.intro = 'יש עוד טרפז עם אותו שטח ואותו גובה. מה הבסיסים שלו?';
  c.picLabel = `שני טרפזים בגובה ${h}`;
  const same = (p, q) => !!q && near(Math.min(...p), Math.min(...q)) && near(Math.max(...p), Math.max(...q));
  const both = (t) => ({ ok: [false, false], msgs: [t] });
  const one = (i) => (vals) => {
    if (vals.every((v) => !String(v ?? '').trim())) return { empty: true };
    const v = vals.map(readNum), miss = v.map((x, k) => (x === null ? k : -1)).filter((k) => k >= 0);
    if (miss.length) return { missing: miss, note: miss.some((k) => String(vals[k] ?? '').trim()) ? 'כתבו מספר בכל תיבה' : 'השלימו גם את הבסיס השני' };
    if (v.some((x) => x <= 0)) return both('אורך של בסיס גדול מ-[[0]]');
    if (i && same(v, c.got[0])) return { missing: [0], note: TEXT.found };
    if (near(v[0], v[1])) return both('שני בסיסים שווים נותנים מקבילית. בטרפז הבסיסים שונים');
    if (near(v[0] + v[1], sum)) { c.got[i] = v; return { ok: [true, true], msgs: [] }; }
    const got = n1(((v[0] + v[1]) * h) / 2);
    if (near(v[0] + v[1], S / h)) return both(`השטח של הטרפז הזה הוא [[${got}]], רק חצי ממה שצריך`);
    if (near(v[0] + v[1], S)) return both(`סכום הבסיסים הוא לא השטח: צריך גם לכפול בגובה ולחלק ב-[[2]]`);
    return both(`השטח של הטרפז הזה הוא [[${got}]], ולא [[${S}]]`);
  };
  // (5, 7) and (7, 5) are one try
  const sorted = (vals) => (vals.every((v) => readNum(v) !== null) ? [...vals].sort((p, q) => readNum(p) - readNum(q)) : vals);
  c.check = [0, 1].map((i) => (vals) => onceCheck(c, i + 1, sorted(vals), one(i)));
  /** the pair to draw for a finished step: the student's own, or an example after "הצגת התשובה" */
  const sample = (not) => { for (let k = Math.max(1, Math.floor(sum / 3)); k > 0; k--) if (!same([k, sum - k], not) && 2 * k !== sum) return [k, sum - k]; return [sum - 0.5, 0.5]; };
  c.pair = (i, how) => { if (!c.got[i] && how) c.got[i] = sample(i ? c.got[0] : null); return how ? c.got[i] : null; };
  c.done = (i, how) => { const [p, q] = c.pair(i, how); return `${how === 'shown' ? 'למשל ' : ''}[[${n1(p)} + ${n1(q)} = ${sum}]], והשטח [[${sum} · ${h} : 2 = ${S}]]`; };
  return c;
}
export const makeDeck = (r = Math.random) => deck(r, { first: 'his', kinds: ['any'], make: makeCard, prefix: 'bt' });
