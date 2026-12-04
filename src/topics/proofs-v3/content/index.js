/* Proofs v3: the chapters per grade, in the Ministry's order (פריסת הוראה תשפ"ז). A chapter not built yet is a
   placeholder ({ soon: true }): the course shows it with "בקרוב" and it cannot be opened.
   Adding a chapter: write content/g<grade>/<name>.js (see g8/congruence.js), put it in its place below, run
   `node --test src/topics/proofs-v3/content/content.test.mjs`. */
import intro from './g8/intro.js';
import congruence from './g8/congruence.js';
import exterior from './g8/exterior.js';
import isosceles from './g8/isosceles.js';
import similarity from './g8/similarity.js';
import review9 from './g9/review.js';
import kite9 from './g9/kite.js';
import right309 from './g9/right30.js';
import areaRatio9 from './g9/area-ratio.js';
import isosceles9 from './g9/isosceles9.js';
import sidesAngles9 from './g9/sides-angles.js';
import trapezoid9 from './g9/trapezoid.js';
import parallelogram9 from './g9/parallelogram.js';
import rectangle9 from './g9/rectangle.js';
import rhombus9 from './g9/rhombus.js';
import square9 from './g9/square.js';
import { reasonIndex } from '../model/reasons.js';

const soon = (grade, n, name, when, months) => ({ id: `g${grade}-soon-${n}`, grade, n, name, when, months, soon: true, lessons: [] });

export const GRADES = {
  8: {
    grade: 8, title: 'הוכחות · כיתה ח׳',
    chapters: [
      intro,
      congruence,
      exterior,
      isosceles,
      similarity,
    ],
  },
  9: {
    grade: 9, title: 'הוכחות · כיתה ט׳', building: true,
    chapters: [
      review9,
      kite9,
      isosceles9,
      sidesAngles9,
      right309,
      trapezoid9,
      parallelogram9,
      rectangle9,
      rhombus9,
      square9,
      soon(9, 10, 'התיכון ליתר במשולש ישר זווית', 'אפריל', [4]),
      areaRatio9,
    ],
  },
};

/** Every chapter that exists (all grades). */
export const BUILT = Object.values(GRADES).flatMap((g) => g.chapters.filter((c) => !c.soon));
/** Every reason / card: the shared ones + each chapter's own. */
export const R = reasonIndex(...BUILT.map((c) => c.theorems || []));
/** The chapters of a grade that older memory questions may come from (grade 9 also pulls grade 8). */
export const olderChapters = (grade, chapter) => BUILT.filter((c) => c.grade < grade || (c.grade === grade && c.n < chapter.n));
/** The cards a lesson's memory questions may ask about: introduced by its earlier lessons, plus all earlier chapters'. */
export function memoryPool(chapter, lesson) {
  const here = chapter.lessons.filter((l) => l.n < lesson.n).flatMap((l) => l.introduces || []);
  const older = olderChapters(chapter.grade, chapter).flatMap((c) => c.lessons.flatMap((l) => l.introduces || []));
  return [...new Set([...here, ...older])];
}
/** Where each card a lesson's memory questions may ask about was introduced: [{ card, ch, lesson }] — the chapter's
    earlier lessons and every earlier chapter's lessons (progress.memoryCards keeps the ones the student finished). */
export function introducedBy(chapter, lesson) {
  const of = (c, ls) => ls.flatMap((l) => (l.introduces || []).map((card) => ({ card, ch: c.id, lesson: l.id })));
  return [...of(chapter, chapter.lessons.filter((l) => l.n < lesson.n)), ...olderChapters(chapter.grade, chapter).flatMap((c) => of(c, c.lessons))];
}
/** The memory questions about a card, from every built chapter. */
export const memoryOf = (card) => BUILT.flatMap((c) => c.memory || []).filter((m) => m.theorem === card);
