/* Proofs v3: one proof problem. Pure. Shapes a chapter's problem for the board: its stages and lines, which lines may
   be written now (any honest order in לבד), the marks the drawing shows, the one-sentence "why" of a line, and a new
   drawing of the same problem (turned, mirrored, other letters) for "one more similar question".

   problem = { id, fig, given:'…', facts:[claims], goal, plan?, dir?: 'use'|'prove', theorem?, planChoices?,
               rows:[row] | stages:[{ title, goal, rows }] }
   row     = { claim, reason, why?, look?:['AO','∢AOC','△AOC'], ask?, claimChips?:[claims], reasonChips?:[ids], wrong? } */
import { text, same, marksOf, partsOf, relabel, angPart, termText } from './claims.js';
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

/** The lines that may be written next, given the lines already written (indices): not written yet, and the reason
    really proves the claim from the given + the lines so far. Lines of a later stage wait for the earlier stage. */
export function eligible(p, doneIdx) {
  const rows = rowsOf(p), known = [...(p.facts || []), ...doneIdx.map((i) => rows[i].claim)];
  const firstOpenStage = Math.min(...rows.filter((r) => !doneIdx.includes(r.i)).map((r) => r.si), Infinity);
  return rows.filter((r) => !doneIdx.includes(r.i) && r.si === firstOpenStage && justifies(r.reason, r.claim, known, p.fig, p.facts || []));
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
export function marksFor(p, doneIdx) {
  const rows = rowsOf(p), fig = p.fig;
  const all = [...(p.facts || []).map((c) => ({ c, from: 'given' })), ...rows.map((r) => ({ c: r.claim, from: 'line', line: r.i }))];
  // union the parts of every equality over the whole proof, so a group keeps its tick count from the first mark on
  const parent = {};
  const find = (x) => (parent[x] === x ? x : (parent[x] = find(parent[x] ?? (parent[x] = x))));
  const union = (a, b) => { parent[a] ??= a; parent[b] ??= b; parent[find(a)] = find(b); };
  for (const { c } of all) for (const g of safeMarks(c, fig)) if (g.type === 'seg' || g.type === 'ang') { const ks = g.parts.map((q) => pk(fig, g.type, q)); ks.forEach((k) => union(ks[0], k)); }
  const num = { seg: {}, ang: {} }, count = { seg: 0, ang: 0 };
  const groupN = (type, part) => { const r = find(pk(fig, type, part)); if (!num[type][r]) num[type][r] = Math.min(3, ++count[type]); return num[type][r]; };
  const out = [], seen = new Set();
  for (const item of all) {
    if (item.from === 'line' && !doneIdx.includes(item.line)) continue;
    for (const g of safeMarks(item.c, fig)) for (const part of g.parts) {
      const id = `${g.type}:${pk(fig, g.type, part)}`;
      if (seen.has(id)) continue;
      seen.add(id);
      out.push({ type: g.type, part, n: g.type === 'seg' || g.type === 'ang' ? groupN(g.type, part) : 1, from: item.from, line: item.line });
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
export function whyOf(p, row, R = {}) {
  if (row.why) return row.why;
  const c = row.claim, t = text(c), facts = p.facts || [];
  // the given fact this line comes from (a problem may have two bisectors)
  const fact = (k) => facts.find((f) => f.k === k && justifies(row.reason, c, [f], p.fig, [f])) || facts.find((f) => f.k === k);
  switch (row.reason) {
    case 'given': return `כתוב בנתון: ${t}.`;
    case 'midpoint': { const f = fact('mid'); return f ? `${f.p} אמצע ${f.s}, ולכן הוא מחלק אותו לשני קטעים שווים.` : `אמצע קטע מחלק אותו לשני קטעים שווים.`; }
    case 'bisector': { const f = fact('bis'); return f ? `${f.s} חוצה את ∢${f.a}, ולכן שתי הזוויות שווות.` : 'חוצה זווית מחלק אותה לשתי זוויות שוות.'; }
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
    default: return R[row.reason] ? R[row.reason].plain || '' : '';
  }
}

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
    ...r, claim: rl(r.claim), why: rs(r.why), ask: rs(r.ask), look: r.look && r.look.map(rs),
    claimChips: r.claimChips && r.claimChips.map(rl),
    wrong: r.wrong && Object.fromEntries(Object.entries(r.wrong).map(([a, b]) => [rs(a), b])),
  });
  const out = {
    ...p, id: `${p.id}~${k}`, fig: renamed(turned(p.fig, deg, flip), map), given: rs(p.given), plan: rs(p.plan),
    facts: (p.facts || []).map(rl), goal: rl(p.goal),
  };
  if (p.stages) out.stages = p.stages.map((s) => ({ ...s, title: rs(s.title), goal: rl(s.goal), rows: s.rows.map(row) }));
  else out.rows = p.rows.map(row);
  return out;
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
export const THEOREM_OF = (p) => { const r = rowsOf(p).find((x) => ['sas', 'asa', 'sss', 'hl'].includes(x.reason)); return r ? r.reason : null; };
const PLAN = { sas: '2 צלעות + הזווית שביניהן', asa: '2 זוויות + הצלע שביניהן', sss: '3 צלעות', hl: 'זווית ישרה + יתר + ניצב' };
const SHORT = { sas: 'צ.ז.צ', asa: 'ז.צ.ז', sss: 'צ.צ.צ', hl: 'ניצב ויתר' };
/** The one-line plan above the table (משלימים): the author's, else "2 צלעות + הזווית שביניהן ← חפיפה (צ.ז.צ) ← מסקנה". */
export function planOf(p) {
  if (p.plan) return p.plan;
  const th = THEOREM_OF(p), rows = rowsOf(p);
  if (!th) return rows.length ? 'חפיפה ← צלעות וזוויות מתאימות' : '';
  const ci = rows.findIndex((r) => r.reason === th);
  return `${PLAN[th]} ← חפיפה (${SHORT[th]})${ci < rows.length - 1 ? ' ← מסקנה' : ''}`;
}

/* deterministic shuffle (the same chips every visit) */
const hash = (s) => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export function shuffled(list, seed) {
  const a = [...list]; let h = hash(seed);
  for (let i = a.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** Claim chips of a line (the right one + wrong ones, at most n): the author's, else made from the problem: the
    congruence in the wrong order, the goal, a later line, two parts that are not equal. */
export function claimChipsOf(p, row, n = 3) {
  const fig = p.fig, rows = rowsOf(p);
  let list = row.claimChips ? [...row.claimChips] : null;
  if (!list) {
    const cand = [];
    const c = row.claim;
    if (c.k === 'cong') { cand.push({ ...c, b: c.b[0] + c.b[2] + c.b[1] }); cand.push({ ...c, b: c.b[1] + c.b[0] + c.b[2] }); }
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
