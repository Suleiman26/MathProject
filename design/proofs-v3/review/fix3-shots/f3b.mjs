// Fix round 3 re-check, WebKit 375×812 touch: ch.3 as-a1, ch.6 exam (B1 scroll, ∥ chip), keypad (B2, U7), ch.5 plan (M1)
import { phone, fresh, tap, has, info, shot, log, setLog, openLesson, line, reason, plan, tapPart, wait, tapLoc } from './f3lib.mjs';
import { seed, skipMemory } from './f3seed.mjs';

const ONLY = process.argv[2] || '';
const step = async (name, f) => { if (ONLY && !name.includes(ONLY)) return; log('=== ' + name); try { await f(); } catch (e) { log('ERROR', e.message.slice(0, 500)); } };
setLog('recheck-g9c');
const { b, page } = await phone();
const sy = () => page.evaluate(() => Math.round(window.scrollY));
try {
  await step('b#1 ch3 L2 as-a1: value chips of ∢KNM, then KM > KN', async () => {
    await fresh(page, '/topics/proofs-9');
    await seed(page, ['g9-sides-angles/side', 'g9-sides-angles/angle']);
    await openLesson(page, 'יחסי צלעות', 'המשפט ההפוך');
    await skipMemory(page);
    await plan(page, 'מול הזווית הגדולה — הצלע הגדולה');
    await tap(page, 'זוויות', { exact: true, sel: '.pv3-thumb .pv3-chip' });
    await tapPart(page, 'ang', 'KNM');
    log('  value chips', (await page.locator('.pv3-preview .pv3-chip').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ')));
    await shot(page, 'after-b1-value-chips-KNM');
    await tap(page, '75', { sel: '.pv3-preview .pv3-chip' });
    await reason(page, 'זווית חיצונית למשולש');
    await tap(page, 'צלעות', { exact: true, sel: '.pv3-thumb .pv3-chip' });
    await tapPart(page, 'seg', 'KM'); await tapPart(page, 'seg', 'KN');
    log('  gt chips', (await page.locator('.pv3-preview .pv3-chip').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ')));
    await tap(page, 'KM > KN', { sel: '.pv3-preview .pv3-chip' });
    await reason(page, 'מול הזווית הגדולה — הצלע הגדולה');
    await wait(page, 600);
    await shot(page, 'after-b6-as-a1-notebook', true);
  });

  await step('c#B1 + U6 ch6 exam: ∥ chip from two sides, shape corners without the page jumping', async () => {
    await fresh(page, '/topics/proofs-9');
    await openLesson(page, 'מקבילית', 'כמו במבחן');
    await shot(page, 'after-c-U3-exam-dir-tags');
    log('  dir', (await info(page)).dir);
    const segs = async (a, bb, chip, r) => { await tap(page, 'צלעות', { exact: true, sel: '.pv3-thumb .pv3-chip' }); await tapPart(page, 'seg', a); await tapPart(page, 'seg', bb); await tap(page, chip, { exact: true, sel: '.pv3-preview .pv3-chip' }); await reason(page, r); };
    await segs('AB', 'CD', 'AB = CD', 'צלעות נגדיות במקבילית');
    await line(page, { k: 'ang', a: 'ABE', b: 'CDF' }, 'זוויות מתחלפות');
    await segs('BE', 'DF', 'BE = DF', 'נתון');
    await line(page, { k: 'tri', a: 'ABE', b: 'CDF' }, 'צ.ז.צ');
    await segs('AE', 'CF', 'AE = CF', 'צלעות מתאימות במשולשים חופפים');
    await line(page, { k: 'ang', a: 'AEB', b: 'CFD' }, 'זוויות מתאימות במשולשים חופפים');
    await line(page, { k: 'ang', a: 'AEF', b: 'CFE' }, 'זוויות צמודות');
    await tap(page, 'צלעות', { exact: true, sel: '.pv3-thumb .pv3-chip' });
    await tapPart(page, 'seg', 'AE'); await tapPart(page, 'seg', 'CF');
    log('  two sides chips', (await page.locator('.pv3-preview .pv3-chip').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ')));
    await shot(page, 'after-c-U6-parallel-chip');
    await tapLoc(page, page.locator('.pv3-preview .pv3-chip').filter({ has: page.locator('.pv3-par') }).first());
    await reason(page, 'מתחלפות שוות ← מקבילים');
    await tap(page, 'צורה', { exact: true, sel: '.pv3-thumb .pv3-chip' });
    await wait(page, 400);
    const st = await page.locator('.pv3-stage').boundingBox(), pin = await page.locator('.pv3-pin-in').boundingBox();
    log('  after "צורה": scrollY', await sy(), 'drawing top', Math.round(st.y), 'pin bottom', Math.round(pin.y + pin.height));
    for (const q of 'AECF') { const before = await sy(); await tapPart(page, 'pt', q); log('   tapped', q, 'scrollY', before, '→', await sy(), '| preview', (await page.locator('.pv3-preview').innerText()).replace(/\s+/g, ' ')); }
    await shot(page, 'after-c-B1-shape-AECF');
    await tap(page, 'AECF מקבילית', { sel: '.pv3-preview .pv3-chip' });
    await reason(page, 'זוג צלעות נגדיות שוות ומקבילות');
    await wait(page, 600);
    await shot(page, 'after-c-B1-exam-notebook', true);
  });

  await step('c#B2 + U7 keypad: tap the box, ⌫, digits; the drawing while typing', async () => {
    await fresh(page, '/topics/proofs-9');
    await openLesson(page, 'ישרים מקבילים', 'תכונות');
    if (await has(page, 'כבר מכיר? ישר לתרגול')) await tap(page, 'כבר מכיר? ישר לתרגול');
    for (let i = 0; i < 6 && !(await page.locator('.pv3-answer-in').count()); i++) { await skipMemory(page); if (await has(page, 'הבא', { exact: true })) await tap(page, 'הבא', { exact: true }); }
    const inp = page.locator('.pv3-answer-in');
    const key = async (k) => tapLoc(page, page.locator(`.kp [data-k="${k}"]`).first(), k);
    const caret = () => inp.evaluate((e) => [e.value, e.selectionStart, e.selectionEnd]);
    await tapLoc(page, inp); await wait(page, 600);
    log('  keypad', await page.locator('.kp').count());
    const st = await page.locator('.pv3-stage').boundingBox(), th = await page.locator('.pv3-thumb').boundingBox();
    log('  keypad open: drawing', Math.round(st.y), '-', Math.round(st.y + st.height), '| thumb top', Math.round(th.y));
    await shot(page, 'after-c-U7-keypad-open-drawing');
    await key('1'); await key('2'); await key('2');
    await tapLoc(page, page.locator('.kp [aria-label="בדיקה"]').first());
    log('  after ✓', (await info(page)).fb, await caret());
    await tapLoc(page, inp); await wait(page, 300);
    log('  after tapping the box', await caret());
    for (let i = 0; i < 3; i++) await tapLoc(page, page.locator('.kp [aria-label="מחיקה"]').first());
    log('  after ⌫⌫⌫', await caret());
    await key('5'); await key('8');
    log('  then 58 →', await caret());
    await shot(page, 'after-c-B2-keypad-caret');
  });

  await step('c#M1a ch5 L2 לבד: the converse the proof uses is accepted in "איזה משפט?"', async () => {
    await fresh(page, '/topics/proofs-9');
    await seed(page, ['g9-trapezoid/parallel', 'g9-trapezoid/trap']);
    await openLesson(page, 'ישרים מקבילים', 'טרפז');
    await skipMemory(page);
    const chips = await page.locator('.pv3-thumb .pv3-chip').allInnerTexts();
    log('  plan chips', chips, '| given', (await info(page)).given);
    const conv = chips.find((c) => c.includes('מתחלפות שוות ← מקבילים'));
    if (conv) { await plan(page, conv.trim()); await shot(page, 'after-c-M1-plan-converse'); }
  });
} finally { await b.close(); }
