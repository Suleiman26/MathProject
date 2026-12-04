/* Proofs v3: progress on this device. Pure functions over one plain state object + a tiny storage adapter
   (localStorage key `pv3:progress`). Account sync is a later step.

   state = { v:1,
     lessons:  { '<chapter>/<lesson>': { ex, c:[q1, q2], alone:{ clean, shown, seen:[ids], cleanIds:[ids] }, pk?, done, doneAt?, at } },
               (a question-only lesson, kind:'pick': ex = the explanation read, pk = questions answered, done = all)
               clean = different problems done without "הראו לי" (the same problem twice counts once)
     chapters: { '<chapter>': { examAt, examClean, l2At, masterAt, masterClean, masterTries, masterHintAt } },
               l2At = the day level 2 was reached (a clean exam AND every lesson done — whichever came last)
     memory:   { '<card>': { box, due, last:'ok'|'bad', at } },
     last:     { ch, lesson } }

   Badge (thinking.md §A): 1 מכיר/ה = לבד finished in every lesson · 2 מוכיח/ה לבד = level 1 + "כמו במבחן" solved
   without "הראו לי את השורה" · 3 שולט/ת = the master question with no hints at all, 2+ days after level 2; after a
   try with a hint, the next try that counts is on a later day, on a new drawing. Never taken away. */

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
export const lessonOf = (state, ch, lesson) => state.lessons[lessonKey(ch, lesson)] || { ex: false, c: [false, false], alone: { clean: 0, shown: 0, seen: [], cleanIds: [] }, done: false };

/** One step finished. step: 'ex' | 'c0' | 'c1' | 'alone' (info: { id, shown }) → the new state.
    A question-only lesson: 'intro' (the explanation read) | 'pick' (info: { i, of }: question i of `of` answered;
    done when all are). */
export function recordStep(state, ch, lesson, step, info = {}, now = new Date().toISOString()) {
  const k = lessonKey(ch, lesson), L = lessonOf(state, ch, lesson);
  const next = { ...L, c: [...L.c], alone: { ...L.alone, seen: [...L.alone.seen], cleanIds: [...(L.alone.cleanIds || [])] }, at: now };
  if (step === 'ex') next.ex = true;
  else if (step === 'c0') next.c[0] = true;
  else if (step === 'c1') next.c[1] = true;
  else if (step === 'alone') {
    if (info.id && !next.alone.seen.includes(info.id)) next.alone.seen.push(info.id);
    if (info.shown) next.alone.shown += 1;
    else if (!info.id || !next.alone.cleanIds.includes(info.id)) {    // the same problem solved twice counts once
      next.alone.clean += 1;
      if (info.id) next.alone.cleanIds.push(info.id);
    }
    if (next.alone.clean >= NEED_CLEAN) next.done = true;
  } else if (step === 'intro') next.ex = true;
  else if (step === 'pick') {
    next.pk = Math.max(L.pk || 0, (info.i ?? 0) + 1);
    if (info.of && next.pk >= info.of) next.done = true;
  }
  if (next.done && !L.done) next.doneAt = now;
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
/** לבד resumes at the first problem not seen yet. idOf(k) = the id of problem k (the authored ones, then the new
    drawings of them); at most `max` are looked at. */
export function aloneStart(state, ch, lesson, idOf, max = 60) {
  const seen = new Set(lessonOf(state, ch, lesson).alone.seen || []);
  for (let k = 0; k < max; k++) if (!seen.has(idOf(k))) return k;
  return 0;
}
/** Down, quietly (thinking.md §A): two לבד questions that needed "הראו לי את השורה" → the next one comes with chips. */
export const aloneWithChips = (state, ch, lesson) => { const a = lessonOf(state, ch, lesson).alone; return a.shown >= 2 && a.shown > a.clean; };

/* ── chapter badge ─────────────────────────────────────────────────────── */
export const chapterOf = (state, ch) => state.chapters[ch] || {};
/** "כמו במבחן" finished. `ready` = every lesson of the chapter is done (level 1): level 2 needs both, so a clean exam
    before the lessons waits (settleLevel gives level 2 when the last lesson is done). */
export function recordExam(state, ch, { shown, ready = true }, now = new Date().toISOString()) {
  const before = chapterOf(state, ch);
  const C = { ...before, examAt: now, examTries: (before.examTries || 0) + 1 };
  if (!shown) { C.examClean = true; if (!C.l2At && ready) C.l2At = now; }
  return { ...state, chapters: { ...state.chapters, [ch]: C } };
}
/** After a lesson is done: a clean exam that waited for the lessons now gives level 2 (from today). */
export function settleLevel(state, chapter, now = new Date().toISOString()) {
  const C = chapterOf(state, chapter.id);
  if (!C.examClean || C.l2At) return state;
  if (!chapter.lessons.length || !chapter.lessons.every((l) => lessonDone(state, chapter.id, l.id))) return state;
  return { ...state, chapters: { ...state.chapters, [chapter.id]: { ...C, l2At: now } } };
}
/** The master question finished (a practice try too: every try is counted, so the next one comes on a new drawing).
    A try that counts (open) with a hint: the next try that counts is on a later day. */
export function recordMaster(state, ch, { hints }, now = new Date().toISOString()) {
  const before = chapterOf(state, ch);
  const C = { ...before, masterAt: now, masterTries: (before.masterTries || 0) + 1 };
  const open = masterOpen(state, ch, now);
  if (!hints && open && !masterWaits(state, ch, now)) C.masterClean = true;
  // a student already at level 3 who practises with a hint keeps level 3 and never waits (check 3 g9d #4)
  if (hints && open && !before.masterClean) C.masterHintAt = now;
  return { ...state, chapters: { ...state.chapters, [ch]: C } };
}
/** After a try with a hint, the master question counts again only from the next day. */
export function masterWaits(state, ch, now) { const C = chapterOf(state, ch); return !!C.masterHintAt && !C.masterClean && daysBetween(C.masterHintAt, now) < 1; }
/** Which drawing the next master try uses: 0 = the authored one, k = its k-th new drawing (turned, other letters). */
export const masterDrawing = (state, ch) => chapterOf(state, ch).masterTries || 0;
/** Which drawing the next "כמו במבחן" try uses: the authored one first, then a new drawing (and new numbers) each try. */
export const examDrawing = (state, ch) => chapterOf(state, ch).examTries || 0;
/** The first day the master question counts (level 2 + 2 days), or null before level 2. */
export function masterFrom(state, ch) { const C = chapterOf(state, ch); return C.l2At ? addDays(C.l2At, MASTER_DAYS) : null; }
export function masterOpen(state, ch, now) { const C = chapterOf(state, ch); return !!C.l2At && daysBetween(C.l2At, now) >= MASTER_DAYS; }

/** The chapter's badge 0–3. chapter = { id, lessons:[{ id }] }. A chapter with no exam (`exam: null`, grade 8
    chapter 1 "מה זו הוכחה") stops at 1 = all its lessons done; the course shows it as "הושלם", not as a level. */
export function badgeOf(state, chapter) {
  const C = chapterOf(state, chapter.id);
  const all = chapter.lessons.length > 0 && chapter.lessons.every((l) => lessonDone(state, chapter.id, l.id));
  if (!all) return 0;                       // level 2 and 3 stand on level 1 (a clean exam alone is not "proves alone")
  if (C.masterClean && C.examClean) return 3;
  if (C.examClean) return 2;
  return 1;
}
/** Lessons done in a chapter (for the ✓ count). */
export const doneCount = (state, chapter) => chapter.lessons.filter((l) => lessonDone(state, chapter.id, l.id)).length;
/** "ממשיכים": the last lesson opened if it is not done, else the first lesson not done (null when all are). */
export function nextLesson(state, chapter) {
  const last = state.last && state.last.ch === chapter.id && chapter.lessons.find((l) => l.id === state.last.lesson);
  if (last && !lessonDone(state, chapter.id, last.id)) return last;
  return chapter.lessons.find((l) => !lessonDone(state, chapter.id, l.id)) || null;
}

/** The chapter the course opens (and "ממשיכים" follows): where the student was last, else this month's, else the first. */
export function openChapterOf(state, built, inClass) {
  const last = state && state.last && built.find((c) => c.id === state.last.ch);
  return (last || inClass || built[0] || {}).id || null;
}
/** "ממשיכים" for a chapter: its next lesson; when all are done its exam, then its master question; a chapter with no
    exam goes on to the next chapter that has a lesson to do. → { ch, screen:'lesson'|'exam'|'master', lesson? } | null */
export function continueTarget(state, built, chId, now = new Date().toISOString()) {
  const cur = built.find((c) => c.id === chId);
  if (!cur) return null;
  // one chapter's next thing to do: a lesson, the exam, the master question when it is OPEN today (never a locked one)
  const own = (c) => {
    const nl = nextLesson(state, c);
    if (nl) return { ch: c.id, screen: 'lesson', lesson: nl.id };
    if (!c.exam) return null;
    const lv = badgeOf(state, c);
    if (lv < 2) return { ch: c.id, screen: 'exam' };
    if (lv < 3 && masterOpen(state, c.id, now) && !masterWaits(state, c.id, now)) return { ch: c.id, screen: 'master' };
    return null;
  };
  const here = own(cur);
  if (here) return here;
  // this chapter has nothing to do today (done, or its master waits for a later day): the next chapter's next lesson
  for (const c of built.slice(built.indexOf(cur) + 1)) { const l = nextLesson(state, c); if (l) return { ch: c.id, screen: 'lesson', lesson: l.id }; }
  return null;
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
/** The cards memory questions may ask about now, out of what earlier lessons introduced (intro = [{ card, ch, lesson }]):
    a card already asked is governed by its schedule (dueCards); a card never asked comes first 1 day after the lesson
    that introduced it was finished — never from a lesson the student has not finished (thinking.md §B). */
export function memoryCards(state, intro, now) {
  const out = [];
  for (const { card, ch, lesson } of intro) {
    if (out.includes(card)) continue;
    if (state.memory[card]) { out.push(card); continue; }
    const L = lessonOf(state, ch, lesson);
    if (L.done && daysBetween(L.doneAt || L.at || now, now) >= 1) out.push(card);
  }
  return out;
}
/** "כדאי לרענן": the chapter has a badge, and a memory question about one of its cards went wrong last time. */
export const needsRefresh = (state, chapter, cards) => badgeOf(state, chapter) >= 1 && cards.some((c) => state.memory[c] && state.memory[c].last === 'bad');
