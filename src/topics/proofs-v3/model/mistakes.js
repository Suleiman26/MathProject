/* Proofs v3: a wrong pick → ONE calm sentence that names the kind of mistake (design/proofs-plan/thinking.md §C).
   Pure. Kinds: goal · unknown (true, not known yet) · reason (right claim, wrong reason) · notBetween / missing (the
   theorem's conditions are not there) · order (vertex order) · false (not true in this drawing) · done (already written).
   `**…**` in a sentence is bold. */
import { same, sameTrisOtherOrder, text, termText, eq, SHAPES } from './claims.js';
import { holds } from './geo-check.js';
import { congConditions, corresponds, pairsOf } from './logic.js';
const safeSame = (a, b, fig) => { try { return same(eq(a, a), eq(b, b), fig); } catch { return false; } };

export const SENT = {
  goal: 'את זה עוד לא יודעים — זה מה שצריך להוכיח.',
  unknownGiven: 'נכון, אבל עוד לא הוכחנו את זה. מה כתוב בנתון?',
  unknown: 'נכון, אבל עוד לא הוכחנו את זה. מה כבר ידוע?',
  reason: 'הטענה נכונה. חפשו נימוק אחר.',
  notGiven: 'הטענה נכונה, אבל היא לא כתובה בנתון. חפשו נימוק אחר.',
  order: 'הסדר חשוב: {a} מתאים ל־{b}. נסו שוב את סדר האותיות.',
  false: 'זה לא נכון בציור הזה. הסתכלו שוב על הסימונים.',
  falseNoMarks: 'זה לא נכון בציור הזה. בדקו שוב מה כתוב בנתון.',
  done: 'את זה כבר כתבנו. מה השורה הבאה?',
  'notBetween.sas': 'לצ.ז.צ צריך זווית **בין** שתי הצלעות. כאן היא לא ביניהן.',
  'notBetween.asa': 'לז.צ.ז צריך צלע **בין** שתי הזוויות. כאן היא לא ביניהן.',
  'missing.sas': 'לצ.ז.צ צריך שתי צלעות שוות **והזווית שביניהן**. זה לא מה שיש כאן.',
  'missing.asa': 'לז.צ.ז צריך שתי זוויות שוות **והצלע שביניהן**. זה לא מה שיש כאן.',
  'missing.sss': 'לצ.צ.צ צריך **שלוש** צלעות שוות. כאן אין שלוש.',
  'missing.hl': 'לניצב ויתר צריך שני משולשים **ישרי זווית**, יתר שווה וניצב שווה. זה לא מה שיש כאן.',
  // the near misses (a reason of the right family, the wrong kind) — name the mix-up
  'mix.parallel': '{r} — רק כשיש בנתון **ישרים מקבילים**. כאן השוויון בא ממקום אחר.',
  // final check B1: a ∥ is known, but these two angles are not a Z / F pair on it (vertical, common, base angles…)
  'mix.notAlternate': 'אלה לא זוויות מתחלפות: מתחלפות יושבות על שני הישרים המקבילים, משני צדי החותך, בצורת **Z**. מאיפה עוד השוויון?',
  'mix.notCorresponding': 'אלה לא זוויות מתאימות בין מקבילים: מתאימות יושבות על שני הישרים המקבילים, באותו צד של החותך ובאותו כיוון, בצורת **F**. מאיפה עוד השוויון?',
  'mix.cpForParallel': '{r} — רק כשיש בנתון ישרים מקבילים. כאן השוויון בא **מהחפיפה**: זוויות מתאימות במשולשים חופפים.',
  'mix.sideNotAngle': 'זו **צלע**, לא זווית: צלעות מתאימות במשולשים חופפים.',
  'mix.angleNotSide': 'זו **זווית**, לא צלע: זוויות מתאימות במשולשים חופפים.',
  'mix.noCong': 'עוד לא הוכחנו שהמשולשים חופפים. קודם חפיפה — ורק אחר כך צלעות וזוויות מתאימות.',
  plan: 'המשפט "{r}" לא מתאים כאן. מה כתוב בנתון, ומה צריך להוכיח?',
  orderSelf: 'הסדר חשוב: {a} משותף לשני המשולשים, ולכן הוא מתאים לעצמו. נסו שוב את סדר האותיות.',
  // the given is a congruence / a similarity: the drawing has tints, no ticks — name the matching instead
  falseCong: 'לא בדיוק: לפי סדר האותיות, {x} מתאימה ל־{y}.',
  // check 3: a wrong apex (g9b #12), a false value / shape (g9d #16), theorem vs converse (g9d #13), the grade 8 parallel
  // theorem used where its converse is needed (g9c U5)
  apex: 'הראש הוא הקודקוד שבין שתי השוקיים — מול הבסיס. אילו שתי צלעות (או זוויות) שוות כאן?',
  falseVal: '{x} לא {v}. מה כתוב בנתון, ומה כבר יודעים?',
  falseShape: '{p} לא {k} בציור הזה. מה מספיק כדי להוכיח {k}? (כרטיס הצורה)',
  convWanted: 'זה המשפט עצמו, וכאן צריך את ההפוך שלו: מה שהמשפט נותן כבר ידוע, ומוכיחים את מה שהוא דורש.',
  thmWanted: 'זה המשפט ההפוך. כאן צריך את המשפט עצמו: מה שהוא דורש כבר ידוע, ומוכיחים את מה שהוא נותן.',
  parConverse: 'זה המשפט מכיתה ח׳ (מהמקבילים אל הזוויות). כאן צריך את ההפוך: מהזוויות אל המקבילים.',
  falseSim: 'בדמיון הצלעות לא שוות — יחס שווה יש רק בין צלעות **מתאימות**. בדקו לפי סדר האותיות מה מתאים למה.',
};
export const fillSent = (k, v = {}) => SENT[k].replace(/\{(\w+)\}/g, (_, n) => v[n] ?? '');

/** A corner of the right matching that the picked one pairs differently: "L מתאים ל־N". A corner that both triangles
    share (P in △KPL ≅ △MPN) is named only when no other corner moved: "P מתאים ל־P" reads as nonsense. */
export function orderHint(right, picked) {
  // the picked matching, written from the right one's first triangle (the student may have written the two the other way)
  const sorted = (s) => [...s].sort().join('');
  const flip = sorted(picked.a) !== sorted(right.a) && sorted(picked.b) === sorted(right.a);
  const [pa, pb] = flip ? [picked.b, picked.a] : [picked.a, picked.b];
  const W = {}; [...pa].forEach((q, i) => { W[q] = pb[i]; });
  const diff = [...right.a].map((q, i) => ({ a: q, b: right.b[i] })).filter((x) => W[x.a] !== x.b);
  const best = diff.find((x) => x.a !== x.b) || diff[0];
  return best || { a: right.a[0], b: right.b[0] };
}

/**
 * A picked claim that was not accepted.
 * ctx: { fig, goal, done:[claims written], rows:[remaining row claims], target (the claim of the line asked now — a
 *        vertex-order slip on it is named first), focusReason (the reason of the line asked now),
 *        wrong:{ '<claim text>': kind } (the author's override), marks (false = the drawing shows no marks) }
 * → { kind, text }
 */
export function classifyClaim(picked, ctx) {
  const { fig, goal, done = [], rows = [], wrong = {}, target = null } = ctx;
  const t = text(picked);
  const say = (kind, v) => ({ kind, text: fillSent(kind === 'unknown' && ctx.focusReason === 'given' ? 'unknownGiven' : kind === 'false' && ctx.marks === false ? 'falseNoMarks' : kind, v) });
  if (wrong[t] && SENT[wrong[t]]) return say(wrong[t]);
  if (done.some((d) => same(d, picked, fig))) return say('done');
  const twin = [target, ...rows, goal].filter(Boolean).find((r) => sameTrisOtherOrder(r, picked));
  if (twin) { const h = orderHint(twin, picked); return h.a === h.b ? { kind: 'order', text: fillSent('orderSelf', h) } : say('order', h); }
  if (goal && same(goal, picked, fig)) return say('goal');
  // the right triangle, the wrong apex ("△KLM שווה שוקיים (הראש K)" where the head is L)
  if (picked.k === 'shape' && picked.kind === 'isosceles' && [target, ...rows, goal, ...done].some((r) => r && r.k === 'shape' && r.kind === 'isosceles' && [...r.p].sort().join('') === [...picked.p].sort().join('') && r.apex !== picked.apex)) return { kind: 'false', text: SENT.apex };
  if (rows.some((r) => same(r, picked, fig))) return say('unknown');
  let ok = false;
  try { ok = holds(fig, picked); } catch { ok = false; }
  if (!ok) {
    // a congruence in the given (no ticks on the drawing): which part matches the one picked
    const g = [...(ctx.facts || []), ...done].find((x) => x.k === 'cong');
    if (g && picked.k === 'eq' && (picked.x.t === 'seg' || picked.x.t === 'ang')) {
      const { sides, angles } = pairsOf(g);
      const m = [...sides, ...angles].map((e) => [e.x, e.y]).find(([a, b]) => termText(a) === termText(picked.x) || termText(b) === termText(picked.x)
        || (fig && (safeSame(a, picked.x, fig) || safeSame(b, picked.x, fig))));
      if (m) { const [a, b] = termText(m[0]) === termText(picked.x) || (fig && safeSame(m[0], picked.x, fig)) ? m : [m[1], m[0]]; return { kind: 'false', text: fillSent('falseCong', { x: termText(a), y: termText(b) }) }; }
    }
    // similarity: a ratio (or a side equality) that does not hold — there are no marks to look at
    if ((picked.k === 'ratio' || (picked.k === 'eq' && picked.x.t === 'seg')) && [...(ctx.facts || []), ...done, ...rows, goal].some((x) => x && x.k === 'sim')) return { kind: 'false', text: fillSent('falseSim') };
  }
  if (!ok && picked.k === 'val') return { kind: 'false', text: fillSent('falseVal', { x: termText(picked.x), v: `${picked.v}${picked.u || ''}` }) };
  if (!ok && picked.k === 'shape' && picked.kind !== 'isosceles' && SHAPES[picked.kind]) return { kind: 'false', text: fillSent('falseShape', { p: picked.p, k: SHAPES[picked.kind] }) };
  return say(ok ? 'unknown' : 'false');
}
/** The picked reason and the right one are a theorem and its converse (either way) → the sentence that names the
    direction, else null. `right` = the line's reason; R = the card index. */
export function converseMix(picked, right, R = {}) {
  if (!picked || !right || picked === right) return null;
  if (R[right] && R[right].converseOf === picked) return SENT.convWanted;
  if (R[picked] && R[picked].converseOf === right) return SENT.thmWanted;
  // two converses of one theorem (iso-apex has three) are not a direction mix-up
  return null;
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
  const mix = converseMix(reasonId, ctx.right, ctx.R);
  if (mix) return { kind: 'reason', text: mix };
  if (claim.k === 'par' && (reasonId === 'corresponding' || reasonId === 'alternate')) return { kind: 'reason', text: SENT.parConverse };
  // the near misses: name the mix-up (two kinds of "זוויות מתאימות", a side vs an angle)
  const R = ctx.R || {};
  const name = (id) => (R[id] && R[id].short) || id;
  const isAng = claim.k === 'eq' && claim.x.t === 'ang', isSeg = claim.k === 'eq' && claim.x.t === 'seg';
  const congKnown = known.some((g) => corresponds(g, claim, fig));
  const parKnown = known.some((k) => k.k === 'par');
  if ((reasonId === 'corresponding' || reasonId === 'alternate') && !parKnown) {
    return { kind: 'reason', text: fillSent(congKnown && isAng ? 'mix.cpForParallel' : 'mix.parallel', { r: name(reasonId) }) };
  }
  if ((reasonId === 'corresponding' || reasonId === 'alternate') && isAng) return { kind: 'reason', text: fillSent(reasonId === 'alternate' ? 'mix.notAlternate' : 'mix.notCorresponding') };
  if (reasonId === 'cp-angles' && isSeg) return { kind: 'reason', text: fillSent(congKnown ? 'mix.sideNotAngle' : 'mix.noCong') };
  if (reasonId === 'cp-sides' && isAng) return { kind: 'reason', text: fillSent(congKnown ? 'mix.angleNotSide' : 'mix.noCong') };
  if ((reasonId === 'cp-angles' || reasonId === 'cp-sides') && !known.some((k) => k.k === 'cong')) return { kind: 'reason', text: fillSent('mix.noCong') };
  return { kind: 'reason', text: fillSent('reason') };
}

/** After how many tries a line opens help by itself: 2nd mistake → hint 2 (the tool), 3rd → the line is shown. */
export const AFTER = { tool: 2, show: 3 };
/** Does a claim mistake of this kind count toward that help? A goal, a vertex-order slip or a line already written has
    its own clear sentence and is about no particular line, so it never opens help or shows a line by itself
    (thinking.md §C: "never stuck for more than 3 tries on ONE line"). */
export const escalates = (kind) => !['goal', 'order', 'done'].includes(kind);
