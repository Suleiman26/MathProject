/* Proofs v3: one proof problem. Pure. Shapes a chapter's problem for the board: its stages and lines, which lines may
   be written now (any honest order in לבד), the marks the drawing shows, the one-sentence "why" of a line, and a new
   drawing of the same problem (turned, mirrored, other letters) for "one more similar question".

   problem = { id, fig, given:'…', facts:[claims], goal, plan?, dir?: 'use'|'prove', theorem?, planChoices?,
               rows:[row] | stages:[{ title, goal, rows }] }
   row     = { claim, reason, why?, look?:['AO','∢AOC','△AOC'], ask?, claimChips?:[claims], reasonChips?:[ids], wrong? } */
import { text, same, marksOf, partsOf, relabel, angPart, termText, eq, val } from './claims.js';
import { justifies } from './logic.js';
import { holds } from './geo-check.js';
const holdsSafe = (fig, c) => { try { return holds(fig, c); } catch { return true; } };
import { turned, renamed } from './figure.js';
import { segKey, angKey } from '../../proofs/core.js';

/** The problem's stages (a problem without stages is one stage with its goal). Each line gets `si` (stage) and `i` (flat). */
export function stagesOf(p) {
  const st = p.stages && p.stages.length ? p.stages : [{ title: null, goal: p.goal, rows: p.rows || [] }];
  let i = 0;
  return st.map((s, si) => ({ ...s, rows: s.rows.map((r) => ({ ...r, si, i: i++ })) }));
}
export const rowsOf = (p) => stagesOf(p).flatMap((s) => s.rows);
/** The last line of the problem = its goal (the content test checks this). */
export const finalGoal = (p) => { const st = stagesOf(p); return st[st.length - 1].goal; };

/** What a line may lean on after some lines are written: the given facts that the proof never writes as a line of its
    own (O אמצע AB, behind "AO = OB · אמצע קטע"), plus the lines written so far. A given fact that IS a line of the proof
    (AB = AC · נתון) counts only once it is written, so a theorem's line never comes before the lines it needs: the
    notebook page then reads in the order a teacher expects (premises first, the conclusion after). */
export function knownFor(p, doneIdx, more = []) {
  const rows = rowsOf(p), fig = p.fig;
  const asLine = (f) => rows.some((r) => same(r.claim, f, fig));
  // `more`: the student's own extra lines (a true line of another honest route, check 3 g9b #3)
  return [...(p.facts || []).filter((f) => !asLine(f)), ...doneIdx.filter((i) => rows[i]).map((i) => rows[i].claim), ...more];
}
/** Is stage si closed? Every line written — or (לבד / exam) its goal, its last line, written by a shorter honest way. */
export function stageClosed(p, si, doneIdx) {
  const st = stagesOf(p)[si];
  return !!st && (st.rows.every((r) => doneIdx.includes(r.i)) || doneIdx.includes(st.rows[st.rows.length - 1].i));
}
/** The lines that may be written next, given the lines already written (indices): not written yet, and the reason
    really proves the claim from what may be leaned on now (knownFor). Lines of a later stage wait for the earlier stage. */
export function eligible(p, doneIdx, more = []) {
  const rows = rowsOf(p), known = knownFor(p, doneIdx, more);
  const firstOpenStage = stagesOf(p).findIndex((_, si) => !stageClosed(p, si, doneIdx));
  return rows.filter((r) => !doneIdx.includes(r.i) && r.si === firstOpenStage && justifies(r.reason, r.claim, known, p.fig, p.facts || []));
}
/**
 * לבד / the exam: what a claim the student built may be (pure; ProofBoard uses it).
 *   { row }            a line of the proof that may be written now (its own reason proves it), or a later line of the
 *                      same stage that a reason of the chapter already proves now (another honest order)
 *   { row, auto }      the current stage's goal by a shorter honest way (a chapter reason proves it from what is known);
 *                      `auto` = the stage's given lines not written yet — written for the student, muted, so the
 *                      notebook proof never skips a given it leans on (check 3 g9c M5)
 *   { row: extra }     a true line the proof does not write, proven now by a chapter reason: the student's own line of
 *                      another route ({ claim, reason, si, i, extra:true }; AB = AC by צלעות מתאימות — check 3 g9b #3)
 *   null               none of these (the caller names the mistake)
 * `extras` = the extra lines made so far (their `i` continue after the proof's lines); `reasons` = the chapter's list.
 */
export function freeClaim(p, reasons, doneIdx, extras, claim) {
  const rows = rowsOf(p), fig = p.fig, facts = p.facts || [];
  const base = doneIdx.filter((i) => i < rows.length);
  const more = doneIdx.filter((i) => i >= rows.length).map((i) => extras.find((x) => x.i === i)).filter(Boolean).map((x) => x.claim);
  const hit = eligible(p, base, more).find((r) => same(r.claim, claim, fig));
  if (hit) return { row: hit };
  const stages = stagesOf(p);
  const si = stages.findIndex((_, k) => !stageClosed(p, k, base));
  if (si < 0) return null;
  const st = stages[si], goalRow = st.rows[st.rows.length - 1];
  const all = [...facts, ...base.map((i) => rows[i].claim), ...more];
  // never for a congruence / similarity: naming its pairs IS the skill (final check g8 S1) — the given pairs are the
  // student's own lines, so the goal waits for them (below: knownFor counts a given pair only once it is written)
  const triGoal = goalRow.claim.k === 'cong' || goalRow.claim.k === 'sim';
  if (!triGoal && same(goalRow.claim, claim, fig) && reasons.some((id) => id !== 'given' && justifies(id, claim, all, fig, facts))) {
    return { row: goalRow, auto: st.rows.filter((r) => r.reason === 'given' && !doneIdx.includes(r.i) && r.i !== goalRow.i).map((r) => r.i) };
  }
  const written = [...base.map((i) => rows[i].claim), ...more];
  if (written.some((c) => same(c, claim, fig))) return null;
  const before = knownFor(p, base, more);
  const by = reasons.find((id) => justifies(id, claim, before, fig, facts));
  if (!by) return null;
  const later = rows.find((r) => !doneIdx.includes(r.i) && r.si === si && same(r.claim, claim, fig));
  if (later) return { row: later };
  if (rows.some((r) => !doneIdx.includes(r.i) && same(r.claim, claim, fig))) return null;      // a line of a later stage: waits
  return { row: { claim, reason: by, si, i: rows.length + extras.length, extra: true } };
}
/** The known claims after some lines (facts first). */
export const knownAfter = (p, doneIdx) => { const rows = rowsOf(p); return [...(p.facts || []), ...doneIdx.map((i) => rows[i].claim)]; };
/** The line a written claim is (any not-yet-written line with the same claim), or null. */
export const lineOf = (p, claim, doneIdx) => rowsOf(p).find((r) => !doneIdx.includes(r.i) && same(r.claim, claim, p.fig)) || null;

/* ── marks ─────────────────────────────────────────────────────────────── */
const pk = (fig, type, part) => (type === 'seg' || type === 'par' ? `s${segKey(part)}` : type === 'tri' ? `t${[...part].sort().join('')}` : `a${angKey(fig, part)}`);
/**
 * What the drawing shows: the given facts from the start, every written line once written. Equal parts share a group:
 * the same number of ticks (segments) or arcs (angles) through the whole proof.
 * → [{ type:'seg'|'ang'|'right'|'par'|'tri', part, n, from:'given'|'line', line? }]
 */
export function marksFor(p, doneIdx, extra = []) {
  const rows = rowsOf(p), fig = p.fig;
  const all = [...(p.facts || []).map((c) => ({ c, from: 'given' })), ...rows.map((r) => ({ c: r.claim, from: 'line', line: r.i })),
    ...extra.map((r) => ({ c: r.claim, from: 'line', line: r.i }))];
  // what the drawing shows NOW: the given and the lines written so far (fix-list 42: a group never merges with another
  // before the line that makes them equal is written — AO = OC and BO = OD keep different ticks until OA = OB)
  const shown = all.filter((x) => x.from === 'given' || doneIdx.includes(x.line));
  const parent = {};
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x] ?? (parent[x] = x))));
  const union = (a, b) => { parent[a] ??= a; parent[b] ??= b; parent[find(a)] = find(b); };
  for (const { c } of shown) for (const g of safeMarks(c, fig)) if (g.type === 'seg' || g.type === 'ang') { const ks = g.parts.map((q) => pk(fig, g.type, q)); ks.forEach((k) => union(ks[0], k)); }
  // a shown half "MN = ½KL" whose two halves KN = NL are already one group: MN joins it (one tick for all three —
  // check 3 g9d #11); a half of a side with no marked middle stays unmarked
  const halfParts = [];
  for (const { c } of shown) if (c.k === 'half' && c.x.t === 'seg' && c.y.t === 'seg') {
    const [a, b] = [...c.y.p];
    for (const M of Object.keys(fig.points)) {
      const k1 = pk(fig, 'seg', a + M), k2 = pk(fig, 'seg', M + b);
      if (M === a || M === b || parent[k1] === undefined || parent[k2] === undefined || find(k1) !== find(k2)) continue;
      union(pk(fig, 'seg', c.x.p), k1); halfParts.push({ c, part: c.x.p });
    }
  }
  // tick counts in the order the groups first appear in the whole proof (the given first), so a group keeps its count
  // while nothing merges it
  const order = { seg: [], ang: [] };
  for (const { c } of all) for (const g of safeMarks(c, fig)) if (g.type === 'seg' || g.type === 'ang') for (const q of g.parts) { const k = pk(fig, g.type, q); if (!order[g.type].includes(k)) order[g.type].push(k); }
  const num = { seg: {}, ang: {} }, count = { seg: 0, ang: 0 };
  for (const type of ['seg', 'ang']) for (const k of order[type]) { if (parent[k] === undefined) continue; const r = find(k); if (!num[type][r]) num[type][r] = Math.min(3, ++count[type]); }
  const groupN = (type, part) => num[type][find(pk(fig, type, part))] || 1;
  // parallel pairs: the first pair gets one arrow, the second two (">>"), a third three — two pairs never look like one
  const parN = new Map();
  for (const { c } of all) if (c.k === 'par' && ![...parN.keys()].some((x) => same(x, c, fig))) parN.set(c, Math.min(3, parN.size + 1));
  const parOf = (c) => { for (const [x, n] of parN) if (same(x, c, fig)) return n; return 1; };
  const out = [], seen = new Set();
  for (const h of halfParts) {
    const id = `seg:${pk(fig, 'seg', h.part)}`;
    if (!seen.has(id)) { seen.add(id); out.push({ type: 'seg', part: h.part, n: groupN('seg', h.part), from: 'given' }); }
  }
  for (const item of shown) {
    for (const g of safeMarks(item.c, fig)) for (const part of g.parts) {
      const id = `${g.type}:${pk(fig, g.type, part)}`;
      if (seen.has(id)) continue;
      seen.add(id);
      out.push({ type: g.type, part, n: g.type === 'seg' || g.type === 'ang' ? groupN(g.type, part) : g.type === 'par' ? parOf(item.c) : 1, from: item.from, line: item.line });
    }
  }
  return out;
}
function safeMarks(c, fig) { try { return marksOf(c, fig); } catch { return []; } }

/** The parts a line talks about (hint 1 lights them): its `look` when the author wrote one, else its claim's parts. */
export function lookOf(p, row) {
  if (row.look && row.look.length) return row.look.map((n) => (n.startsWith('△') ? { kind: 'tri', part: [...n.slice(1)] } : n.startsWith('∢') ? { kind: 'ang', part: angPart(p.fig, n) } : { kind: 'seg', part: n }));
  try { return partsOf(row.claim, p.fig); } catch { return []; }
}

/* ── the "why" of a line ───────────────────────────────────────────────── */
const DESC = { sas: 'שתי צלעות שוות והזווית שביניהן', asa: 'שתי זוויות שוות והצלע שביניהן', sss: 'שלוש צלעות שוות', hl: 'משולשים ישרי זווית עם יתר שווה וניצב שווה' };
/** One plain sentence: why this line is allowed. The author's `why`, else one made from the line and the given. */
export function whyOf(p, row, R = {}, reasonId = null) {
  // another valid reason the student picked (∢PQS = ∢PRT by "זוויות צמודות" instead of the exterior angle): its own
  // sentence (`by: { adjacent: { why } }`), never the author's sentence for the other reason
  if (reasonId && reasonId !== row.reason) {
    const alt = row.by && row.by[reasonId];
    return alt && alt.why ? alt.why : whyOf(p, { ...row, reason: reasonId, why: null }, R);
  }
  if (row.why) return row.why;
  const c = row.claim, t = text(c), facts = p.facts || [];
  // the given fact this line comes from (a problem may have two bisectors)
  const fact = (k) => facts.find((f) => f.k === k && justifies(row.reason, c, [f], p.fig, [f])) || facts.find((f) => f.k === k);
  switch (row.reason) {
    case 'given': return `כתוב בנתון: ${t}.`;
    case 'midpoint': { const f = fact('mid'); return f ? `${f.p} אמצע ${f.s}, ולכן הוא מחלק אותו לשני קטעים שווים.` : `אמצע קטע מחלק אותו לשני קטעים שווים.`; }
    case 'bisector': { const f = fact('bis'); return f ? `${f.s} חוצה את ∢${f.a}, ולכן שתי הזוויות שוות.` : 'חוצה זווית מחלק אותה לשתי זוויות שוות.'; }
    case 'median': { const f = fact('median'); return f ? `${f.s} תיכון, ולכן ${f.s[1]} אמצע הצלע שמולו.` : 'תיכון מגיע לאמצע הצלע שמולו.'; }
    case 'altitude': { const f = fact('alt'); return f ? `${f.s} גובה, ולכן הוא יוצר זוויות ישרות עם הצלע.` : 'גובה מאונך לצלע שמולו.'; }
    case 'common-side': return `${termText(c.x)} היא צלע בשני המשולשים.`;
    case 'common-angle': return `${termText(c.x)} היא זווית בשני המשולשים.`;
    case 'vertical': return `שני ישרים נחתכים, ו־${termText(c.x)}, ${termText(c.y)} נמצאות זו מול זו.`;
    case 'alternate': return `הישרים מקבילים, ו־${termText(c.x)}, ${termText(c.y)} מתחלפות ביניהם.`;
    case 'corresponding': return `הישרים מקבילים, ו־${termText(c.x)}, ${termText(c.y)} מתאימות ביניהם.`;
    case 'sas': case 'asa': case 'sss': case 'hl': return `יש ${DESC[row.reason]} — ולכן המשולשים חופפים.`;
    case 'cp-sides': return `${termText(c.x)} ו־${termText(c.y)} הן צלעות מתאימות במשולשים החופפים.`;
    case 'cp-angles': return `${termText(c.x)} ו־${termText(c.y)} הן זוויות מתאימות במשולשים החופפים.`;
    // a card's `plain` may be phrased as a question ("שני זוגות של צלעות נגדיות שוות? זו מקבילית.") — after a right
    // answer the "why" is a statement: the card's full wording then (check 3 g9c U4)
    default: { const c = R[row.reason]; if (!c) return ''; return c.plain && !c.plain.includes('?') ? c.plain : c.full || (c.plain || '').replace(/\?/g, ':'); }
  }
}

/** The reason's wording as the notebook and the strip print it for this line. "האלכסונים במלבן" used for two HALVES
    (AO = BO) states both parts of the property — equal diagonals alone do not give equal halves (check 3 g9d #7). */
export function reasonFull(id, claim, R = {}) {
  const c = R[id];
  if (!c) return '';
  const halves = claim && claim.k === 'eq' && claim.x.t === 'seg' && claim.y.t === 'seg' && [...claim.x.p].some((q) => claim.y.p.includes(q));
  if (id === 'rect-diags' && halves) return 'האלכסונים במלבן שווים זה לזה וחוצים זה את זה.';
  return c.full;
}
/** The words under a reason's name in the strip: its full wording, or its plain words when the wording only repeats
    the name ("מלבן הוא מקבילית — מלבן הוא מקבילית.", check 3 g9d #21). */
export const stripWords = (c) => (c && c.full && c.short && c.full.replace(/[.\s]/g, '') === c.short.replace(/[.\s]/g, '') && c.plain ? c.plain : c && c.full);

/* ── one more similar question ─────────────────────────────────────────── */
const POOL = 'ABCDEFGHKLMNOPRST';
/** The same problem on a new drawing: turned by `deg`, maybe mirrored, every letter renamed (k picks the letters).
    Every claim still holds (lengths and angles do not change); the texts get the new letters. */
export function variantOf(p, k = 1, deg = 0, flip = false) {
  const letters = Object.keys(p.fig.points);
  const free = [...POOL].filter((q) => !letters.includes(q));
  const pool = [...free, ...letters];
  const map = {};
  letters.forEach((q, i) => { map[q] = pool[(i + k * 3) % pool.length]; });
  // keep the map one-to-one
  if (new Set(Object.values(map)).size !== letters.length) letters.forEach((q, i) => { map[q] = pool[i]; });
  const rl = (c) => (c ? relabel(c, map) : c);
  const rs = (s) => (typeof s === 'string' ? s.replace(/[A-Z]/g, (q) => map[q] || q) : s);
  const row = (r) => ({
    ...r, claim: rl(r.claim), why: rs(r.why), ask: rs(r.ask), look: r.look && r.look.map(rs), work: rs(r.work),
    by: r.by && Object.fromEntries(Object.entries(r.by).map(([id, v]) => [id, { ...v, why: rs(v.why), work: rs(v.work) }])),
    claimChips: r.claimChips && r.claimChips.map(rl),
    wrong: r.wrong && Object.fromEntries(Object.entries(r.wrong).map(([a, b]) => [rs(a), b])),
  });
  const out = {
    ...p, id: `${p.id}~${k}`, fig: renamed(turned(p.fig, deg, flip), map), given: rs(p.given), plan: rs(p.plan),
    facts: (p.facts || []).map(rl), goal: rl(p.goal),
  };
  if (p.stages) out.stages = p.stages.map((s) => ({ ...s, title: rs(s.title), goal: rl(s.goal), rows: s.rows.map(row), carry: s.carry && s.carry.map((x) => ({ ...x, claim: rl(x.claim), from: rs(x.from) })) }));
  else if (p.parts) {
    // an exam written as parts: the proof parts like rows, a calculation part like a calculation (model/calc.js)
    const rt = (x) => (x && typeof x === 'object' ? { ...x, p: rs(x.p) } : x);
    out.parts = p.parts.map((pt) => (pt.kind === 'num'
      ? { ...pt, given: rs(pt.given), ask: rs(pt.ask), lookAsk: rs(pt.lookAsk), of: rt(pt.of), facts: pt.facts && pt.facts.map(rl), marks: pt.marks && pt.marks.map(rl),
        look: pt.look && pt.look.map(rs), wrong: pt.wrong && Object.fromEntries(Object.entries(pt.wrong).map(([a, b]) => [a, rs(b)])),
        steps: (pt.steps || []).map((st) => ({ ...st, text: rs(st.text), claim: rl(st.claim) })),
        areas: pt.areas && { given: pt.areas.given && Object.fromEntries(Object.entries(pt.areas.given).map(([a, b]) => [rs(a), b])), ratio: pt.areas.ratio && pt.areas.ratio.map(([a, b, n]) => [rs(a), rs(b), n]), answer: pt.areas.answer && pt.areas.answer.map(rs) } }
      : { ...pt, goal: rl(pt.goal), rows: pt.rows.map(row) }));
    out.goal = rl(p.goal);
  } else out.rows = p.rows.map(row);
  return out;
}
/** An exam / master question for its k-th try (k = 0: the authored one). A try after an earlier one comes on a new
    drawing (turned, mirrored, other letters) AND, when the author wrote other numbers (`variants: [{ fig, given?,
    facts?, parts: { ב: { given, facts, answer, steps, wrong… } } }]`), with other numbers too. */
export function tryOf(p, k) {
  if (!k) return p;
  const vs = p.variants || [];
  let base = p;
  if (vs.length) {
    const v = vs[(k - 1) % vs.length];
    base = { ...p, ...v, parts: p.parts && p.parts.map((pt) => ({ ...pt, ...((v.parts && v.parts[pt.label]) || {}) })) };
    delete base.variants;
  }
  return variantOf(base, k, (k * 67) % 360, k % 2 === 1);
}

/* ── hint 1's question, the plan line, the chips ───────────────────────── */
const ASK = {
  given: 'מה כתוב בנתון על החלקים המודגשים?', 'common-side': 'איזו צלע שייכת לשני המשולשים?',
  'common-angle': 'איזו זווית שייכת לשני המשולשים?', vertical: 'אילו זוויות נוצרות כששני הקטעים נחתכים?',
  alternate: 'מה נותנים הישרים המקבילים?', corresponding: 'מה נותנים הישרים המקבילים?',
  sas: 'מה כבר שווה בשני המשולשים, ואיפה זה נמצא?', asa: 'מה כבר שווה בשני המשולשים, ואיפה זה נמצא?',
  sss: 'מה כבר שווה בשני המשולשים?', hl: 'אילו משולשים ישרי זווית, ומה שווה בהם?',
  'cp-sides': 'איפה נמצאת כל אחת מהצלעות בשני המשולשים החופפים?', 'cp-angles': 'איפה נמצאת כל אחת מהזוויות בשני המשולשים החופפים?',
};
/** Hint 1's question for a line. */
export function askOf(p, row) {
  if (row.ask) return row.ask;
  const facts = p.facts || [];
  const f = (k) => facts.find((x) => x.k === k && justifies(row.reason, row.claim, [x], p.fig, [x]));
  if (row.reason === 'midpoint' && f('mid')) return `מה ידוע על הנקודה ${f('mid').p}?`;
  for (const [r, k] of [['bisector', 'bis'], ['median', 'median'], ['altitude', 'alt']]) if (row.reason === r && f(k)) return `מה ידוע על ${f(k).s}?`;
  return ASK[row.reason] || 'מה ידוע על החלקים המודגשים?';
}
/** The key theorem of a problem ("איזה משפט?"): its `theorem` field (chapters 3+ name it), else its first congruence. */
export const THEOREM_OF = (p) => {
  if (p.theorem) return p.theorem;
  const r = rowsOf(p).find((x) => ['sas', 'asa', 'sss', 'hl'].includes(x.reason)); return r ? r.reason : null;
};
const CONG = ['sas', 'asa', 'sss', 'hl'];
/** The cards a lesson's student has met by now: introduced by this lesson or an earlier one of the chapter (a card the
    chapter introduces later is not met yet; a card it never introduces comes from an earlier chapter = met). */
const metBy = (chapter, lesson) => {
  const later = new Set((chapter.lessons || []).filter((l) => lesson && l.n > lesson.n).flatMap((l) => l.introduces || []));
  return (id) => !later.has(id);
};
/** The chapter's key theorems (the tool pill, the plan question): its own cards in the group "משפטים", else the
    congruence theorems of its reason list. */
export function keyTheorems(chapter, R = null) {
  // its own theorem cards, and (with the card index R) the theorem cards it reuses by id in `cards` (fix-list 31)
  const reused = R ? (chapter.cards || []).filter((id) => R[id] && R[id].group === 'theorem') : [];
  const own = [...new Set([...(chapter.theorems || []).filter((c) => c.group === 'theorem').map((c) => c.id), ...reused])];
  return own.length ? own : CONG.filter((id) => (chapter.reasons || []).includes(id));
}
/**
 * The choices of "איזה משפט?" for a problem (at most 4, the answer always among them). The pool never depends on
 * whether a theorem is the answer, so the list never gives it away: with a `theorem` field, the chapter's key theorems
 * the student has met (plus the congruence theorems when the answer is one); without it, the congruence theorems of
 * the chapter's list that have been met (today's behaviour, with ניצב ויתר from the lesson that teaches it). When the
 * pool has more than 3 others, 3 are drawn (the same every visit). [] when there is nothing to choose.
 */
export function planChoicesOf(p, chapter, lesson, R = null) {
  const th = THEOREM_OF(p);
  if (!th) return [];
  const met = metBy(chapter, lesson);
  const own = CONG.filter((id) => (chapter.reasons || []).includes(id));
  // a chapter whose own theorems are too few for a real choice (similarity: ז.ז only) gets the congruence theorems
  // too ("≅ או ∼?") — the same list whatever the answer is
  const keys = keyTheorems(chapter, R);
  const triRel = rowsOf(p).some((r) => r.claim.k === 'cong' || r.claim.k === 'sim');
  const all = p.theorem ? [...keys, ...(CONG.includes(th) || (keys.length < 3 && triRel) ? own.length ? own : CONG : [])]
    : own;
  const uniq = [...new Set(all)];
  // the theorems met so far; topped up to 3 with the chapter's own angle / parallel cards (and the ones it reuses:
  // ch.4's "סכום זוויות במשולש", "זוויות צמודות" — check 3 g9b #9), and only then with a theorem the chapter teaches
  // later — the same list whatever the answer is
  const pool = uniq.filter(met);
  const isSide = (id) => { const c = (chapter.theorems || []).find((x) => x.id === id) || (R && R[id]); return !!c && (c.group === 'angles' || c.group === 'parallel'); };
  const extra = [...(chapter.theorems || []).map((c) => c.id), ...(chapter.cards || [])].filter((id, i, a) => a.indexOf(id) === i && isSide(id) && met(id));
  for (const id of [...extra, ...uniq]) if (pool.length < 3 && !pool.includes(id)) pool.push(id);
  // every theorem a valid proof of this problem uses is a right answer (planAccepts); the question needs a wrong one:
  // when every choice so far is right, one more card of the chapter's list that the proof does not use comes in
  const ok = planAccepts(p);
  if (!pool.some((id) => id !== th && !ok.has(id))) {
    const more = (chapter.reasons || []).find((id) => !ok.has(id) && met(id) && R && R[id] && ['angles', 'parallel', 'theorem'].includes(R[id].group));
    if (more) pool.push(more);
  }
  const others = pool.filter((id) => id !== th);
  const wrong = others.filter((id) => !ok.has(id));
  if (!others.length || !wrong.length) return [];
  let pick = others.length > 3 ? [...shuffled(wrong, `${p.id}:plan`).slice(0, 2), ...shuffled(others.filter((id) => !wrong.slice(0, 2).includes(id)), `${p.id}:plan2`)].slice(0, 3) : others;
  // exactly ONE right choice (final check g9 S3: ch.4 offered 2 of 3 right): another accepted card in the list is
  // swapped for a wrong one — the pool's unused wrong cards first, then the chapter's other met angle / parallel /
  // theorem cards; with no wrong card left it is dropped
  let order = pool;
  if (pick.some((id) => ok.has(id))) {
    const spare = [...(chapter.theorems || []).map((c) => c.id), ...(chapter.cards || []), ...(chapter.reasons || [])]
      .filter((id, i, a) => a.indexOf(id) === i && !pool.includes(id) && !ok.has(id) && met(id) && R && R[id] && ['angles', 'parallel', 'theorem'].includes(R[id].group));
    const free = [...wrong.filter((id) => !pick.includes(id)), ...shuffled(spare, `${p.id}:plan-spare`)];
    pick = pick.map((id) => (ok.has(id) ? free.shift() : id)).filter(Boolean);
    order = [...pool, ...spare];
  }
  // the chapter's own order, the answer at its own place in it (an answer from another chapter: a stable shuffle)
  if (order.includes(th)) return order.filter((id) => id === th || pick.includes(id));
  return shuffled([th, ...pick], `${p.id}:plan-order`);
}
/** The answers "איזה משפט?" accepts for a problem: its key theorem, every reason a line of the proof uses (the
    exterior angle in the first line, the converse that gives AB ∥ CD before the trapezoid's definition closes it —
    check 3 g9b #4, g9c M1), and the author's other real routes (`alsoPlans`). "נתון" and the like never come as chips. */
export function planAccepts(p) {
  return new Set([THEOREM_OF(p), ...rowsOf(p).map((r) => r.reason), ...(p.alsoPlans || [])].filter(Boolean));
}

const PLAN = { sas: '2 צלעות + הזווית שביניהן', asa: '2 זוויות + הצלע שביניהן', sss: '3 צלעות', hl: 'זווית ישרה + יתר + ניצב' };
const SHORT = { sas: 'צ.ז.צ', asa: 'ז.צ.ז', sss: 'צ.צ.צ', hl: 'ניצב ויתר' };
/** The one-line plan above the table (משלימים): the author's, else "2 צלעות + הזווית שביניהן ← חפיפה (צ.ז.צ) ← מסקנה"
    (from the problem's first congruence; '' when it has none and the author wrote no plan). */
export function planOf(p) {
  if (p.plan) return p.plan;
  const rows = rowsOf(p), r = rows.find((x) => CONG.includes(x.reason));
  if (!r) return rows.some((x) => x.claim.k === 'cong') ? 'חפיפה ← צלעות וזוויות מתאימות' : '';
  const ci = rows.indexOf(r);
  return `${PLAN[r.reason]} ← חפיפה (${SHORT[r.reason]})${ci < rows.length - 1 ? ' ← מסקנה' : ''}`;
}

/* deterministic shuffle (the same chips every visit) */
const hash = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export function shuffled(list, seed) {
  const a = [...list]; let h = hash(seed);
  for (let i = a.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** The numbers a problem writes (its facts and lines) for terms of one type ('ang' / 'seg'), with 90° for angles. */
export function valuesIn(p, t) {
  const out = [];
  for (const c of [...(p.facts || []), ...rowsOf(p).map((r) => r.claim)]) if (c.k === 'val' && c.x.t === t && !out.some((x) => x.v === c.v)) out.push({ v: c.v, u: c.u });
  if (t === 'ang' && !out.some((x) => x.v === 90)) out.push({ v: 90, u: '°' });
  return out;
}
/** The value chips for ONE tapped side / angle (לבד, exam): its own value when a line not written yet says it (so a
    needed value is never cut off by the cap — check 3 g9b #1), topped up to 3 with the other numbers the problem writes,
    in a stable shuffled order (the right one is not always first). `x` = the tapped term ({ t:'seg'|'ang', p }). */
export function valueChipsOf(p, x, doneIdx = []) {
  const fig = p.fig, t = x.t;
  const sameTerm = (y) => { try { return same(eq(y, y), eq(x, x), fig); } catch { return false; } };
  const own = rowsOf(p).filter((r) => !doneIdx.includes(r.i) && r.claim.k === 'val' && r.claim.x.t === t && sameTerm(r.claim.x)).map((r) => ({ v: r.claim.v, u: r.claim.u }));
  const list = [];
  for (const v of [...own, ...valuesIn(p, t)]) if (list.length < 3 && !list.some((w) => w.v === v.v)) list.push(v);
  // a problem that writes only one angle number (∢ABC = 90° in ch.7 w-a1): never only the right chip
  if (t === 'ang') for (const v of [60, 45, 120, 30]) if (list.length < 3 && !list.some((w) => w.v === v)) list.push({ v, u: '°' });
  const u = (v) => v.u || (t === 'ang' ? '°' : '');
  return shuffled(list.map((v) => val(x, v.v, u(v))), `${p.id}:val:${x.p}`);
}
/** Claim chips of a line (the right one + wrong ones, at most n): the author's, else made from the problem: the
    congruence in the wrong order, the goal, a later line, two parts that are not equal. */
export function claimChipsOf(p, row, n = 3, { noLater = false, also = [] } = {}) {
  const fig = p.fig, rows = rowsOf(p);
  // לבד / the exam ("מרשימה"): no line that cannot come yet; other lines that may be written now come too (`also`)
  if (noLater) {
    const later = (c) => rows.some((r) => r.i !== row.i && same(r.claim, c, fig)) && !also.some((x) => same(x, c, fig));
    const base = claimChipsOf({ ...p, rows: undefined, stages: [{ title: null, goal: finalGoal(p), rows: [row] }] }, { ...row, i: 0 }, n + 3);
    const list = [row.claim, ...also.filter((x) => !same(x, row.claim, fig))].slice(0, 2);
    for (const c of [...(row.claimChips || []), ...base]) if (list.length < n && !later(c) && !list.some((x) => same(x, c, fig))) list.push(c);
    return shuffled(list, `${p.id}:${row.i}:cl`);
  }
  let list = row.claimChips ? [...row.claimChips] : null;
  if (!list) {
    const cand = [];
    const c = row.claim;
    if (c.k === 'cong' || c.k === 'sim') { cand.push({ ...c, b: c.b[0] + c.b[2] + c.b[1] }); cand.push({ ...c, b: c.b[1] + c.b[0] + c.b[2] }); }
    if (c.k === 'half') cand.push({ ...c, x: c.y, y: c.x });
    if (c.k === 'val') for (const v of valuesIn(p, c.x.t)) if (v.v !== c.v) cand.push({ ...c, v: v.v, u: v.u });
    const g = finalGoal(p);
    if (g && !same(g, c, fig)) cand.push(g);
    for (const r of rows) if (r.i > row.i) cand.push(r.claim);
    if (c.k === 'eq' && c.x.t === 'seg') for (const sg of fig.segs) { const w = { k: 'eq', x: c.x, y: { t: 'seg', p: sg } }; if (!holdsSafe(fig, w)) { cand.push(w); break; } }
    if (c.k === 'eq' && c.x.t === 'ang') for (const a of fig.angles) { const w = { k: 'eq', x: c.x, y: { t: 'ang', p: `${a.r[0]}${a.v}${a.r[1]}` } }; if (!holdsSafe(fig, w)) { cand.push(w); break; } }
    const wrong = [];
    for (const x of cand) if (!same(x, c, fig) && !wrong.some((w) => same(w, x, fig))) wrong.push(x);
    list = [c, ...wrong.slice(0, n - 1)];
  }
  return shuffled(list, `${p.id}:${row.i}:c`);
}
/** Reason chips of a line (the right one + wrong ones, at most n): the author's, else from the chapter's list. */
export function reasonChipsOf(p, row, all, n = 3) {
  let list = row.reasonChips ? [...row.reasonChips] : null;
  if (!list) {
    const ok = (id) => !all || all.includes(id);
    const used = [...new Set(rowsOf(p).map((r) => r.reason))];
    const pool = ['given', ...used, 'common-side', 'vertical', 'bisector', 'midpoint']
      .filter((id, i, a) => a.indexOf(id) === i && id !== row.reason && ok(id) && !['sas', 'asa', 'sss', 'hl', 'cp-sides', 'cp-angles'].includes(id));
    const th = ['sas', 'asa', 'sss', 'hl'];
    // a theorem line gets theorem chips; a congruence result gets the other "follows"
    const near = th.includes(row.reason) ? [...th.filter((x) => x !== row.reason && ok(x)), ...pool]
      : row.reason.startsWith('cp-') ? ['cp-sides', 'cp-angles', 'given'].filter((x) => x !== row.reason && ok(x)) : pool;
    list = [row.reason, ...near.slice(0, n - 1)];
  }
  return shuffled(list, `${p.id}:${row.i}:r`);
}
