/* Proofs v3: progress on this device. Pure functions over one plain state object + a tiny storage adapter
   (localStorage key `pv3:progress`). Account sync is a later step.

   state = { v:1,
     lessons:  { '<chapter>/<lesson>': { ex, c:[q1, q2], alone:{ clean, shown, seen:[ids] }, pk?, done, at } },
               (a question-only lesson, kind:'pick': ex = the explanation read, pk = questions answered, done = all)
     chapters: { '<chapter>': { examAt, examClean, l2At, masterAt, masterClean } },
     memory:   { '<card>': { box, due, last:'ok'|'bad', at } },
     last:     { ch, lesson } }

   Badge (thinking.md §A): 1 מכיר/ה = לבד finished in every lesson · 2 מוכיח/ה לבד = "כמו במבחן" solved without
   "הראו לי את השורה" · 3 שולט/ת = the master question with no hints at all, 2+ days after level 2. Never taken away. */

export const KEY = 'pv3:progress';
export const empty = () => ({ v: 1, lessons: {}, chapters: {}, memory: {}, last: null });
export const NEED_CLEAN = 2;                 // לבד: questions done without "הראו לי את השורה"
export const MASTER_DAYS = 2;
export const SPACING = [1, 4, 14];            // memory: days until a card comes back (box 0, 1, 2+)

export const BADGES = [null, { n: 1, he: 'מכיר/ה' }, { n: 2, he: 'מוכיח/ה לבד' }, { n: 3, he: 'שולט/ת' }];

/* ── dates (ISO strings; a "day" is the local calendar day) ─────────────── */
const dayOf = (iso) => { const d = new Date(iso); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
export const daysBetween = (a, b) => dayOf(b) - dayOf(a);
export const addDays = (iso, n) => { const d = new Date(iso); d.setDate(d.getDate() + n); return d.toISOString(); };

/* ── storage ───────────────────────────────────────────────────────────── */
export function load(store) {
  try {
    const raw = store && store.getItem(KEY);
    const s = raw ? JSON.parse(raw) : null;
    if (s && s.v === 1) return { ...empty(), ...s };
  } catch { /* private mode, broken JSON */ }
  return empty();
}
export function save(store, state) { try { if (store) store.setItem(KEY, JSON.stringify(state)); } catch { /* full or blocked */ } }

/* ── lessons ───────────────────────────────────────────────────────────── */
export const lessonKey = (ch, lesson) => `${ch}/${lesson}`;
export const lessonOf = (state, ch, lesson) => state.lessons[lessonKey(ch, lesson)] || { ex: false, c: [false, false], alone: { clean: 0, shown: 0, seen: [] }, done: false };

/** One step finished. step: 'ex' | 'c0' | 'c1' | 'alone' (info: { id, shown }) → the new state.
    A question-only lesson: 'intro' (the explanation read) | 'pick' (info: { i, of }: question i of `of` answered;
    done when all are). */
export function recordStep(state, ch, lesson, step, info = {}, now = new Date().toISOString()) {
  const k = lessonKey(ch, lesson), L = lessonOf(state, ch, lesson);
  const next = { ...L, c: [...L.c], alone: { ...L.alone, seen: [...L.alone.seen] }, at: now };
  if (step === 'ex') next.ex = true;
  else if (step === 'c0') next.c[0] = true;
  else if (step === 'c1') next.c[1] = true;
  else if (step === 'alone') {
    if (info.id && !next.alone.seen.includes(info.id)) next.alone.seen.push(info.id);
    if (info.shown) next.alone.shown += 1; else next.alone.clean += 1;
    if (next.alone.clean >= NEED_CLEAN) next.done = true;
  } else if (step === 'intro') next.ex = true;
  else if (step === 'pick') {
    next.pk = Math.max(L.pk || 0, (info.i ?? 0) + 1);
    if (info.of && next.pk >= info.of) next.done = true;
  }
  return { ...state, lessons: { ...state.lessons, [k]: next }, last: { ch, lesson } };
}
export const lessonDone = (state, ch, lesson) => lessonOf(state, ch, lesson).done;
/** The step a lesson resumes at: 0 דוגמה · 1 משלימים · 2 לבד (a question-only lesson: 0 הסבר · 1 שאלות). */
export function stepOf(state, ch, lesson) {
  const L = lessonOf(state, ch, lesson);
  if (L.c[0] && L.c[1]) return 2;
  if (L.ex || L.c[0]) return 1;
  return 0;
}
/** Down, quietly (thinking.md §A): two לבד questions that needed "הראו לי את השורה" → the next one comes with chips. */
export const aloneWithChips = (state, ch, lesson) => { const a = lessonOf(state, ch, lesson).alone; return a.shown >= 2 && a.shown > a.clean; };

/* ── chapter badge ─────────────────────────────────────────────────────── */
export const chapterOf = (state, ch) => state.chapters[ch] || {};
export function recordExam(state, ch, { shown }, now = new Date().toISOString()) {
  const C = { ...chapterOf(state, ch), examAt: now };
  if (!shown) { C.examClean = true; if (!C.l2At) C.l2At = now; }
  return { ...state, chapters: { ...state.chapters, [ch]: C } };
}
export function recordMaster(state, ch, { hints }, now = new Date().toISOString()) {
  const C = { ...chapterOf(state, ch), masterAt: now };
  if (!hints && masterOpen(state, ch, now)) C.masterClean = true;
  return { ...state, chapters: { ...state.chapters, [ch]: C } };
}
/** The first day the master question counts (level 2 + 2 days), or null before level 2. */
export function masterFrom(state, ch) { const C = chapterOf(state, ch); return C.l2At ? addDays(C.l2At, MASTER_DAYS) : null; }
export function masterOpen(state, ch, now) { const C = chapterOf(state, ch); return !!C.l2At && daysBetween(C.l2At, now) >= MASTER_DAYS; }

/** The chapter's badge 0–3. chapter = { id, lessons:[{ id }] }. A chapter with no exam (`exam: null`, grade 8
    chapter 1 "מה זו הוכחה") stops at 1 = all its lessons done; the course shows it as "הושלם", not as a level. */
export function badgeOf(state, chapter) {
  const C = chapterOf(state, chapter.id);
  const all = chapter.lessons.length > 0 && chapter.lessons.every((l) => lessonDone(state, chapter.id, l.id));
  if (C.masterClean && C.examClean) return 3;
  if (C.examClean) return 2;
  return all ? 1 : 0;
}
/** Lessons done in a chapter (for the ✓ count). */
export const doneCount = (state, chapter) => chapter.lessons.filter((l) => lessonDone(state, chapter.id, l.id)).length;
/** "ממשיכים": the last lesson opened if it is not done, else the first lesson not done (null when all are). */
export function nextLesson(state, chapter) {
  const last = state.last && state.last.ch === chapter.id && chapter.lessons.find((l) => l.id === state.last.lesson);
  if (last && !lessonDone(state, chapter.id, last.id)) return last;
  return chapter.lessons.find((l) => !lessonDone(state, chapter.id, l.id)) || null;
}

/* ── memory questions ──────────────────────────────────────────────────── */
/** An answer to a memory question about a card: right → the next box (1 → 4 → 14 days), wrong → back to 1 day. */
export function recordMemory(state, card, right, now = new Date().toISOString()) {
  const M = state.memory[card] || { box: 0 };
  const box = right ? Math.min(M.box + 1, SPACING.length) : 0;
  const wait = SPACING[Math.min(right ? box - 1 : 0, SPACING.length - 1)];
  return { ...state, memory: { ...state.memory, [card]: { box, due: addDays(now, wait), last: right ? 'ok' : 'bad', at: now } } };
}
/** Up to n cards to ask about now, out of `cards` (those the student has already met): due ones first (the most
    overdue first), then cards never asked. Cards waiting for a later day are not asked. */
export function dueCards(state, cards, now, n = 2) {
  const due = [], fresh = [];
  for (const c of cards) {
    const M = state.memory[c];
    if (!M) fresh.push(c);
    else if (daysBetween(now, M.due) <= 0) due.push([c, M.due]);
  }
  due.sort((a, b) => (a[1] < b[1] ? -1 : 1));
  return [...due.map((x) => x[0]), ...fresh].slice(0, n);
}
/** "כדאי לרענן": the chapter has a badge, and a memory question about one of its cards went wrong last time. */
export const needsRefresh = (state, chapter, cards) => badgeOf(state, chapter) >= 1 && cards.some((c) => state.memory[c] && state.memory[c].last === 'bad');
