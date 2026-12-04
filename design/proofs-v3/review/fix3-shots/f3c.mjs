// Fix round 3 re-check, WebKit 375×812 touch (+ one Chromium 1280×800 pass): grade 9 ch.7–10 (check-3-g9d.md)
import { phone, desktop, fresh, go, tap, has, info, shot, log, setLog, openLesson, line, reason, plan, tapPart, wait, tapLoc } from './f3lib.mjs';
import { seed, skipMemory } from './f3seed.mjs';

const ONLY = process.argv[2] || '';
const step = async (name, f) => { if (ONLY && !name.includes(ONLY)) return; log('=== ' + name); try { await f(); } catch (e) { log('ERROR', e.message.slice(0, 500)); } };
setLog('recheck-g9d' + (ONLY ? '-' + ONLY.replace(/\W/g, '') : ''));
const segs = async (page, a, b, pick, r) => {
  await tap(page, 'צלעות', { exact: true, sel: '.pv3-thumb .pv3-chip' });
  await tapPart(page, 'seg', a); await tapPart(page, 'seg', b);
  const chips = page.locator('.pv3-preview .pv3-chip');
  log('  chips', (await chips.allInnerTexts()).map((x) => x.replace(/\s+/g, ' ')), '| ⊥/∥ icons', await page.locator('.pv3-preview .pv3-chip .pv3-par').count());
  if (pick === 'add') await tap(page, 'להוסיף שורה');
  else await tapLoc(page, chips.filter({ hasText: pick }).first());
  log('  claim →', (await info(page)).fb);
  if (r) await reason(page, r);
};
const { b, page } = await phone();
try {
  await step('d#3 ch8 exam part ב: AC ⊥ BD by tapping two sides', async () => {
    await fresh(page, '/topics/proofs-9');
    await openLesson(page, 'מעוין', 'כמו במבחן');
    for (const [c, r] of [['ABCD מקבילית', 'מעוין הוא מקבילית'], ['BO = OD', 'האלכסונים במקבילית'], ['OE = OF', 'נתון'], ['EBFD מקבילית', 'מרובע שבו האלכסונים חוצים זה את זה']]) await line(page, { k: 'list', chip: c }, r);
    await segs(page, 'AC', 'BD', '⊥', 'האלכסונים במעוין מאונכים');
    await shot(page, 'after-d3-perp-line');
    await line(page, { k: 'list', chip: 'EBFD מעוין' }, 'מקבילית שבה האלכסונים מאונכים');
    await wait(page, 500);
    await shot(page, 'after-d3-exam-notebook', true);
  });

  await step('d#2 ch10 exam: KL = ½AB by tapping', async () => {
    await fresh(page, '/topics/proofs-9');
    await openLesson(page, 'התיכון ליתר', 'כמו במבחן');
    for (const [c, r] of [['∢MKC = 90°', 'ישרים מאונכים'], ['∢MLC = 90°', 'ישרים מאונכים'], ['CKML מלבן', 'מרובע עם 3 זוויות ישרות']]) await line(page, { k: 'list', chip: c }, r);
    await line(page, { k: 'list', chip: 'KL = CM' }, 'האלכסונים במלבן');
    await shot(page, 'after-d18-ticks-KL-CM');
    await tap(page, 'צלעות', { exact: true, sel: '.pv3-thumb .pv3-chip' });
    await tapPart(page, 'seg', 'KL'); await tapPart(page, 'seg', 'AB');
    log('  chips', (await page.locator('.pv3-preview .pv3-chip').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ')));
    await shot(page, 'after-d2-half-chips');
    await tap(page, 'KL = ½AB', { sel: '.pv3-preview .pv3-chip' });
    await reason(page, 'התיכון ליתר');
    await wait(page, 500);
    await shot(page, 'after-d2-exam-notebook', true);
  });

  await step('d#1 ch7 L2 לבד w-a1: ∢ABC = 90° by tapping one angle', async () => {
    await fresh(page, '/topics/proofs-9');
    await seed(page, ['g9-rectangle/props', 'g9-rectangle/prove']);
    await openLesson(page, 'מלבן', 'איך מוכיחים');
    await skipMemory(page);
    const pc = await page.locator('.pv3-thumb .pv3-chip').allInnerTexts();
    log('  plan chips', pc);
    if (pc.length) await tapLoc(page, page.locator('.pv3-thumb .pv3-chip', { hasText: 'מקבילית עם זווית ישרה' }).first());
    log('  plan →', (await info(page)).fb);
    await tap(page, 'זוויות', { exact: true, sel: '.pv3-thumb .pv3-chip' });
    log('  now', (await info(page)).now);
    await tapPart(page, 'ang', 'ABC');
    log('  value chips', (await page.locator('.pv3-preview .pv3-chip').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ')));
    await shot(page, 'after-d1-tap-ABC');
  });

  await step('d#4 master at level 3, practice with a hint', async () => {
    await fresh(page, '/topics/proofs-9');
    const ch = 'g9-median-hyp', L = ['theorem', 'quads'];
    const st = { v: 1, lessons: Object.fromEntries(L.map((l) => [`${ch}/${l}`, { ex: true, c: [true, true], alone: { clean: 2, shown: 0, seen: [], cleanIds: [] }, done: true, doneAt: '2026-11-20T08:00:00.000Z', at: '2026-11-20T08:00:00.000Z' }])),
      chapters: { [ch]: { examClean: true, l2At: '2026-11-21T08:00:00.000Z', masterClean: true, masterAt: '2026-11-25T08:00:00.000Z', masterTries: 1 } }, memory: {}, last: null };
    await page.evaluate((s) => localStorage.setItem('pv3:progress', JSON.stringify(s)), st);
    await go(page, '/topics/proofs-9?now=2026-12-04T10:00:00.000Z');
    await openLesson(page, 'התיכון ליתר', 'שאלת שולט');
    await shot(page, 'after-d4-master-start');
    await tap(page, '', { sel: '.pv3-hint' }); log('  hint →', (await info(page)).fb);
    for (let i = 0; i < 12; i++) {
      if (await has(page, 'כתבתי — להשוות')) { await tap(page, 'כתבתי — להשוות'); continue; }
      if (await has(page, 'לסעיף הבא') ) { await tap(page, 'לסעיף הבא'); continue; }
      if (await has(page, 'סיום', { exact: true })) { await tap(page, 'סיום', { exact: true }); break; }
      if (await page.locator('.pv3-answer-in').count()) { await page.locator('.pv3-answer-in').fill('56'); await tap(page, 'בודקים'); continue; }
      if (await has(page, 'לשורה הבאה')) { await tap(page, 'לשורה הבאה'); continue; }
      if (await has(page, 'לסיום')) { await tap(page, 'לסיום'); continue; }
      await tap(page, '', { sel: '.pv3-hint' }); await tap(page, '', { sel: '.pv3-hint' }); await tap(page, '', { sel: '.pv3-hint' });
    }
    await wait(page, 500);
    log('  result', (await page.locator('.pv3-endcard').innerText().catch(() => '')).replace(/\s+/g, ' '));
    await shot(page, 'after-d4-master-result');
  });
} finally { await b.close(); }

if (!ONLY || ONLY === 'desk') {
  const d = await desktop();
  try {
    log('=== desktop 1280×800: ch8 exam + ch6 sheet');
    await fresh(d.page, '/topics/proofs-9');
    await openLesson(d.page, 'מעוין', 'כמו במבחן');
    await shot(d.page, 'after-desk-ch8-exam');
    await fresh(d.page, '/topics/proofs-9');
    await openLesson(d.page, 'ישרים מקבילים', 'כמו במבחן');
    await shot(d.page, 'after-desk-ch5-new-exam');
  } catch (e) { log('ERROR desk', e.message.slice(0, 300)); } finally { await d.b.close(); }
}
