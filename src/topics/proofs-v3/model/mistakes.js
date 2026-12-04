/* Proofs v3: a wrong pick → ONE calm sentence that names the kind of mistake (design/proofs-plan/thinking.md §C).
   Pure. Kinds: goal · unknown (true, not known yet) · reason (right claim, wrong reason) · notBetween / missing (the
   theorem's conditions are not there) · order (vertex order) · false (not true in this drawing) · done (already written).
   `**…**` in a sentence is bold. */
import { same, sameTrisOtherOrder, text } from './claims.js';
import { holds } from './geo-check.js';
import { congConditions } from './logic.js';

export const SENT = {
  goal: 'את זה עוד לא יודעים — זה מה שצריך להוכיח.',
  unknownGiven: 'נכון, אבל עוד לא הוכחנו את זה. מה כתוב בנתון?',
  unknown: 'נכון, אבל עוד לא הוכחנו את זה. מה כבר ידוע?',
  reason: 'הטענה נכונה. חפשו נימוק אחר.',
  notGiven: 'הטענה נכונה, אבל היא לא כתובה בנתון. חפשו נימוק אחר.',
  order: 'הסדר חשוב: {a} מתאים ל־{b}. נסו שוב את סדר האותיות.',
  false: 'זה לא נכון בציור הזה. הסתכלו שוב על הסימונים.',
  done: 'את זה כבר כתבנו. מה השורה הבאה?',
  'notBetween.sas': 'לצ.ז.צ צריך זווית **בין** שתי הצלעות. כאן היא לא ביניהן.',
  'notBetween.asa': 'לז.צ.ז צריך צלע **בין** שתי הזוויות. כאן היא לא ביניהן.',
  'missing.sas': 'לצ.ז.צ צריך שתי צלעות שוות **והזווית שביניהן**. זה לא מה שיש כאן.',
  'missing.asa': 'לז.צ.ז צריך שתי זוויות שוות **והצלע שביניהן**. זה לא מה שיש כאן.',
  'missing.sss': 'לצ.צ.צ צריך **שלוש** צלעות שוות. כאן אין שלוש.',
  'missing.hl': 'לניצב ויתר צריך שני משולשים **ישרי זווית**, יתר שווה וניצב שווה. זה לא מה שיש כאן.',
};
export const fillSent = (k, v = {}) => SENT[k].replace(/\{(\w+)\}/g, (_, n) => v[n] ?? '');

/** The first corner of the right matching that the picked one pairs differently: "A מתאים ל־B". */
export function orderHint(right, picked) {
  const mapOf = (c) => { const m = {}; [...c.a].forEach((q, i) => { m[q] = c.b[i]; m[c.b[i]] = q; }); return m; };
  const R = mapOf(right), W = mapOf(picked);
  for (const q of right.a) if (W[q] !== R[q]) return { a: q, b: R[q] };
  return { a: right.a[0], b: right.b[0] };
}

/**
 * A picked claim that was not accepted.
 * ctx: { fig, goal, done:[claims written], rows:[remaining row claims], focusReason (the reason of the line asked now),
 *        wrong:{ '<claim text>': kind } (the author's override) }
 * → { kind, text }
 */
export function classifyClaim(picked, ctx) {
  const { fig, goal, done = [], rows = [], wrong = {} } = ctx;
  const t = text(picked);
  const say = (kind, v) => ({ kind, text: fillSent(kind === 'unknown' && ctx.focusReason === 'given' ? 'unknownGiven' : kind, v) });
  if (wrong[t] && SENT[wrong[t]]) return say(wrong[t]);
  if (done.some((d) => same(d, picked, fig))) return say('done');
  const twin = [...rows, goal].filter(Boolean).find((r) => sameTrisOtherOrder(r, picked));
  if (twin) return say('order', orderHint(twin, picked));
  if (goal && same(goal, picked, fig)) return say('goal');
  if (rows.some((r) => same(r, picked, fig))) return say('unknown');
  let ok = false;
  try { ok = holds(fig, picked); } catch { ok = false; }
  return say(ok ? 'unknown' : 'false');
}

/**
 * A reason that does not prove the claim.
 * ctx: { fig, known:[claims], facts:[claims] }
 */
export function classifyReason(reasonId, claim, ctx) {
  const { fig, known = [], facts = [] } = ctx;
  if (claim.k === 'cong' && ['sas', 'asa', 'sss', 'hl'].includes(reasonId)) {
    const c = congConditions(claim, known, fig);
    if (reasonId === 'sas') return { kind: 'notBetween', text: fillSent(c.nS >= 2 && c.nA >= 1 ? 'notBetween.sas' : 'missing.sas') };
    if (reasonId === 'asa') return { kind: 'notBetween', text: fillSent(c.nA >= 2 && c.nS >= 1 ? 'notBetween.asa' : 'missing.asa') };
    return { kind: 'notBetween', text: fillSent(reasonId === 'hl' ? 'missing.hl' : 'missing.sss') };
  }
  if (reasonId === 'given' && !facts.some((f) => same(f, claim, fig))) return { kind: 'reason', text: fillSent('notGiven') };
  return { kind: 'reason', text: fillSent('reason') };
}

/** After how many tries a line opens help by itself: 2nd mistake → hint 2 (the tool), 3rd → the line is shown. */
export const AFTER = { tool: 2, show: 3 };
