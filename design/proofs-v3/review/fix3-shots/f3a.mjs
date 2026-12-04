// Fix round 3 re-check, WebKit 375×812 touch: grade 9 ch.2–4 repro flows (check-3-g9b.md)
import { phone, fresh, go, tap, has, info, shot, log, setLog, openLesson, line, reason, plan, tapPart, buttons, wait, tapLoc, BASE } from './f3lib.mjs';
import { seed, skipMemory } from './f3seed.mjs';

const step = async (name, f) => { log('=== ' + name); try { await f(); } catch (e) { log('ERROR', e.message.slice(0, 500)); } };

setLog('recheck-g9b');
const { b, page } = await phone();
try {
  await step('b#3 ch2 exam: AB = AC by corresponding sides, then the definition', async () => {
    await fresh(page, '/topics/proofs-9');
    await openLesson(page, 'משפטים הפוכים', 'כמו במבחן');
    for (const [c, r] of [['AD = AE', 'נתון'], ['∢ADE = ∢AED', 'זוויות הבסיס במשולש שווה שוקיים'], ['∢ADB = ∢AEC', 'זוויות צמודות'], ['BD = CE', 'נתון'], ['△ABD ≅ △ACE', 'צ.ז.צ']]) {
      await line(page, { k: 'list', chip: c }, r);
    }
    await line(page, { k: 'seg', a: 'AB', b: 'AC' }, 'צלעות מתאימות במשולשים חופפים');
    await shot(page, 'after-b3-exam-AB-AC-accepted');
    await tap(page, 'צורה', { exact: true, sel: '.pv3-thumb .pv3-chip' });
    for (const q of 'ABC') await tapPart(page, 'pt', q);
    log('  shape chips', (await page.locator('.pv3-preview .pv3-chip').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ')));
    await tap(page, '(הראש A)', { sel: '.pv3-preview .pv3-chip' });
    log('  shape →', (await info(page)).fb);
    await reason(page, 'הגדרת משולש שווה שוקיים');
    await wait(page, 600);
    await shot(page, 'after-b3-exam-notebook', true);
    log('  notebook', (await page.locator('.pv3-note').innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 600));
  });

  await step('b#4 + b#1 ch3 L2 לבד: plan "זווית חיצונית", value chips of ∢KNM', async () => {
    await fresh(page, '/topics/proofs-9');
    await seed(page, ['g9-sides-angles/side', 'g9-sides-angles/angle']);
    await openLesson(page, 'יחסי צלעות', 'המשפט ההפוך');
    await skipMemory(page);
    log('  screen', await info(page));
    if (await has(page, 'זווית חיצונית למשולש', { exact: true, sel: '.pv3-thumb .pv3-chip' })) await plan(page, 'זווית חיצונית למשולש');
    await shot(page, 'after-b4-plan-exterior-accepted');
    await tap(page, 'זוויות', { exact: true, sel: '.pv3-thumb .pv3-chip' });
    await tapPart(page, 'ang', 'KNM');
    log('  value chips', (await page.locator('.pv3-preview .pv3-chip').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ')));
    await shot(page, 'after-b1-value-chips-KNM');
    await tap(page, '75', { sel: '.pv3-preview .pv3-chip' });
    await reason(page, 'זווית חיצונית למשולש');
    await line(page, { k: 'seg', a: 'KM', b: 'KN' }, 'מול הזווית הגדולה — הצלע הגדולה').catch(() => {});
    log('  after KM/KN', await info(page));
    if (await page.locator('.pv3-preview .pv3-chip').count()) log('  gt chips', (await page.locator('.pv3-preview .pv3-chip').allInnerTexts()));
  });

  await step('b#2 ch3 L1 לבד sa-a2: ∢QPS can be tapped', async () => {
    await fresh(page, '/topics/proofs-9');
    const st = { 'g9-sides-angles/side': { ex: true, c: [true, true], alone: { clean: 1, shown: 0, seen: ['sa-a1'], cleanIds: ['sa-a1'] }, done: false, at: '2026-12-04T08:00:00.000Z' } };
    await page.evaluate((s) => localStorage.setItem('pv3:progress', JSON.stringify({ v: 1, lessons: s, chapters: {}, memory: {}, last: null })), st);
    await page.reload({ waitUntil: 'networkidle' }); await wait(page, 400);
    await openLesson(page, 'יחסי צלעות', 'מול הצלע הגדולה');
    await skipMemory(page);
    log('  given', (await info(page)).given);
    const plans = await page.locator('.pv3-thumb .pv3-chip').allInnerTexts();
    log('  plan chips', plans);
    if (plans.length) await tapLoc(page, page.locator('.pv3-thumb .pv3-chip', { hasText: 'מול הצלע הגדולה' }).first());
    await tap(page, 'זוויות', { exact: true, sel: '.pv3-thumb .pv3-chip' });
    await tapPart(page, 'ang', 'QPS');
    log('  preview', (await page.locator('.pv3-preview').innerText()).replace(/\s+/g, ' '));
    await shot(page, 'after-b2-tap-QPS');
  });

  await step('b#10 ch4 master try 2: tap 24 units into ∢F', async () => {
    log('  (covered by the unit test of anglesAt; drawing now larger: see after-b10-*)');
  });
} finally { await b.close(); }
