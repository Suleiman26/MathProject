/* AFTER: every chapter solved as a student (wrong answers first), phone (WebKit, keypad) + desktop.
   node design/improve/linear-function/e2e/after.mjs [phone|desktop] [rounds] */
import { phone, desktop, open, shot, typeIn, eqMove } from './lib.mjs';
const which = process.argv[2] || 'both';
const R = +process.argv[3] || 10;
const CELL = 21.25, PAD = 30;
const toSvg = (x, y) => [PAD + (x + 8) * CELL, PAD + (8 - y) * CELL];
const num = (s) => Number(String(s).replace(/[−–]/g, '-'));
const log = (...a) => console.log(...a);
const tally = {};
const T = (k, ok = true) => { tally[k] ||= { ok: 0, bad: 0 }; tally[k][ok ? 'ok' : 'bad']++; if (!ok) log('   ✗', k); };

async function tapSvg(page, kind, svg, x, y) {
  await svg.scrollIntoViewIfNeeded(); const r = await svg.boundingBox(); const [sx, sy] = toSvg(x, y);
  const px = r.x + sx * r.width / 400, py = r.y + sy * r.height / 400;
  if (kind === 'phone') await page.touchscreen.tap(px, py); else await page.mouse.click(px, py);
  await page.waitForTimeout(250);
}
const pts = async (page) => (await page.locator('.lf-task .lf-pt').allInnerTexts()).map((t) => { const m = t.replace(/[−–]/g, '-').match(/\((-?\d+),\s*(-?\d+)\)/); return { x: +m[1], y: +m[2] }; });
const fb = async (page) => (await page.locator('.feedback').allInnerTexts()).join(' | ');
const btn = (page, name) => page.locator('button', { hasText: name }).filter({ visible: true }).first();

/* the EqBox solver a student would follow: merge like terms, move x / numbers to the right, divide by y's number */
function side(s) {
  const out = []; const re = /([+−-]?)\s*(\d*)\s*([xy]?)/g; let m; const t = s.replace(/\s+/g, '');
  while ((m = re.exec(t)) && m[0] !== '') { const sg = m[1] === '−' || m[1] === '-' ? -1 : 1; const v = m[3] || 'c'; const c = m[2] === '' ? 1 : +m[2]; out.push({ v, c: sg * c }); }
  return out;
}
async function solveEqBox(page, kind) {
  const box = page.locator('.eqb').first();
  for (let i = 0; i < 10; i++) {
    if (await box.evaluate((e) => e.classList.contains('is-solved'))) return i;
    const eq = (await box.getAttribute('data-eq')).replace(/−/g, '-');
    const [L, Rr] = eq.split('=').map(side);
    // like terms on one side → tap them, פשט
    let merged = false;
    for (const [k, S] of [[0, L], [1, Rr]]) for (const v of ['x', 'c', 'y']) {
      const idx = S.map((t, j) => (t.v === v ? j : -1)).filter((j) => j >= 0);
      if (!merged && idx.length > 1) {
        const items = box.locator('.eqb-side').nth(k).locator('.eqb-t');
        for (const j of idx) await items.nth(j).click();
        await box.locator('.eqb-simp').click(); await page.waitForTimeout(700); merged = true;
      }
    }
    if (merged) continue;
    const lx = L.find((t) => t.v === 'x'), lc = L.find((t) => t.v === 'c' && t.c !== 0), ly = L.find((t) => t.v === 'y');
    if (lx) await eqMove(page, lx.c > 0 ? '−' : '+', Math.abs(lx.c), 'x');
    else if (lc) await eqMove(page, lc.c > 0 ? '−' : '+', Math.abs(lc.c));
    else if (ly && ly.c !== 1) await eqMove(page, '÷', String(ly.c));
    else { log('   solver stuck at', eq); return -1; }
  }
  return -1;
}

async function solveValue(page) {
  const box = page.locator('.eqb').first();
  for (let i = 0; i < 6; i++) {
    if (await box.evaluate((e) => e.classList.contains('is-solved'))) return i;
    const eq = (await box.getAttribute('data-eq')).replace(/−/g, '-');
    const [, Rr] = eq.split('=').map(side);
    const rc = Rr.find((t) => t.v === 'c' && t.c !== 0), rx = Rr.find((t) => t.v === 'x');
    const lcs = side(eq.split('=')[0]).filter((t) => t.v === 'c');
    if (lcs.length > 1) { const items = box.locator('.eqb-side').nth(0).locator('.eqb-t'); await items.nth(0).click(); await items.nth(1).click(); await box.locator('.eqb-simp').click(); await page.waitForTimeout(700); continue; }
    if (rc) await eqMove(page, rc.c > 0 ? '−' : '+', Math.abs(rc.c));
    else if (rx && rx.c !== 1) await eqMove(page, '÷', String(rx.c));
    else { log('   value solver stuck at', eq); return -1; }
  }
  return (await box.evaluate((e) => e.classList.contains('is-solved'))) ? 6 : -1;
}
async function run(mk) {
  const { b, page, kind } = await mk();
  const S = (n) => shot(page, `flow-${kind}-${n}`);
  try {
    // ch.1 — read points (wrong: A swapped, then right)
    await open(page, '1. קריאת נקודות');
    for (let r = 0; r < R; r++) {
      const cs = await page.locator('.svg-wrap svg circle[r="8"]').evaluateAll((els) => els.map((e) => [+e.getAttribute('cx'), +e.getAttribute('cy')]));
      const P = cs.map(([cx, cy]) => ({ x: Math.round((cx - PAD) / CELL - 8), y: Math.round(8 - (cy - PAD) / CELL) }));
      const ins = page.locator('.lf-ptrow input');
      const swapOk = P[0].x !== P[0].y;
      T('ch1 two points', P.length === 2);
      for (let i = 0; i < P.length; i++) {
        const sw = i === 0 && swapOk;
        await typeIn(page, ins.nth(2 * i), sw ? P[i].y : P[i].x); await typeIn(page, ins.nth(2 * i + 1), sw ? P[i].x : P[i].y);
      }
      await btn(page, 'בדוק').click(); await page.waitForTimeout(200);
      if (swapOk) { const f = await fb(page); T('ch1 swap hint', /החלפתם/.test(f)); if (r === 0) await S('ch1-swap-hint'); }
      if (swapOk) { await typeIn(page, ins.nth(0), P[0].x); await typeIn(page, ins.nth(1), P[0].y);
        await btn(page, 'בדוק').click(); await page.waitForTimeout(200); }
      T('ch1 solved', await page.locator('.feedback.ok').count() > 0);
      // "2.5" must not count as 2
      await btn(page, 'הבא').click(); await page.waitForTimeout(200);
    }
    {
      const cs = await page.locator('.svg-wrap svg circle[r="8"]').evaluateAll((els) => els.map((e) => [+e.getAttribute('cx'), +e.getAttribute('cy')]));
      const P = cs.map(([cx, cy]) => ({ x: Math.round((cx - PAD) / CELL - 8), y: Math.round(8 - (cy - PAD) / CELL) }));
      const ins = page.locator('.lf-ptrow input');
      for (let i = 0; i < P.length; i++) { await ins.nth(2 * i).fill(String(P[i].x) + (i === 0 ? '.5' : '')); await ins.nth(2 * i + 1).fill(String(P[i].y)); }
      await btn(page, 'בדוק').click(); await page.waitForTimeout(200);
      T('ch1 decimal not accepted', (await page.locator('.feedback.ok').count()) === 0);
    }

    // ch.2 — plot (wrong: swapped or sign, then right)
    await open(page, '2. סימון נקודות');
    for (let r = 0; r < R; r++) {
      const [t] = await pts(page); const svg = page.locator('.svg-wrap svg').first();
      let w = t.x !== t.y ? { x: t.y, y: t.x } : t.x !== 0 ? { x: -t.x, y: t.y } : { x: t.x, y: -t.y || 1 };
      await tapSvg(page, kind, svg, w.x, w.y);
      const f = await fb(page);
      if (!(w.x === t.x && w.y === t.y)) T('ch2 named hint', /החלפתם|שימו לב לסימן/.test(f) || (t.x === 0 && t.y === 0));
      if (r === 0) await S('ch2-hint');
      await tapSvg(page, kind, svg, t.x, t.y);
      T('ch2 solved', await page.locator('.feedback.ok').count() > 0);
      await btn(page, 'הבא').click(); await page.waitForTimeout(200);
    }

    // ch.4 — drag A and B
    await open(page, '4. קו ישר ושיפוע');
    const h4 = page.locator('.lfp-h');
    await h4.nth(1).scrollIntoViewIfNeeded();
    const dragTo = async (h, x, y) => {
      const svg = page.locator('.lfp-graph svg').first(); const r = await svg.boundingBox(); const [sx, sy] = toSvg(x, y);
      const tx = r.x + sx * r.width / 400, ty = r.y + sy * r.height / 400;
      const hb = await h.locator('circle').last().boundingBox();
      const hx = hb.x + hb.width / 2, hy = hb.y + hb.height / 2;
      const pt = kind === 'phone' ? 'touch' : 'mouse';
      await h.dispatchEvent('pointerdown', { pointerId: 7, pointerType: pt, clientX: hx, clientY: hy, isPrimary: true, button: 0 });
      for (let k = 1; k <= 4; k++) await h.dispatchEvent('pointermove', { pointerId: 7, pointerType: pt, clientX: hx + (tx - hx) * k / 4, clientY: hy + (ty - hy) * k / 4, isPrimary: true });
      await h.dispatchEvent('pointerup', { pointerId: 7, pointerType: pt, clientX: tx, clientY: ty, isPrimary: true });
      await page.waitForTimeout(150);
    };
    const eq4 = () => page.locator('.lfp-eq').first().innerText();
    log('  ch4 start', (await eq4()).replace(/\s+/g, ' '));
    await dragTo(h4.nth(1), 4, -3);
    const e4a = (await eq4()).replace(/\s+/g, ' '); log('  ch4 B→(4,−3):', e4a); T('ch4 drag B → y = −1/3 x − 5/3', (await page.locator('.lfp-eq').first().getAttribute('data-eq')) === '-1/3,-5/3');
    await S('ch4-drag-negative');
    await dragTo(h4.nth(0), -2, -3);
    const e4b = (await eq4()).replace(/\s+/g, ' '); log('  ch4 A→(−2,−3):', e4b); T('ch4 flat line y = −3', (await page.locator('.lfp-eq').first().getAttribute('data-eq')) === '0/1,-3/1');
    await dragTo(h4.nth(0), 4, 2);   // same x as B → refused
    const ex = await page.evaluate(() => [...document.querySelectorAll('.lfp-h circle:last-of-type')].map((c) => c.getAttribute('cx'))); T('ch4 vertical refused (A and B never share x)', ex[0] !== ex[1]);
    await dragTo(h4.nth(0), -6, -3);   // improve2: the refused drag leaves A at its last allowed spot (it depends on the screen size); park A far left again
    await h4.nth(1).focus(); await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp');
    log('  ch4 after keys:', (await eq4()).replace(/\s+/g, ' '));
    await dragTo(h4.nth(1), 2, 5); await dragTo(h4.nth(0), -2, -1);
    const eqA = () => page.locator('.lfp-eq').first().getAttribute('data-eq');
    log('  ch4 eq A(−2,−1) B(2,5):', await eqA(), (await page.locator('.lfp-eq').first().innerText()).replace(/\s+/g, ' '));
    T('ch4 equation y = 3/2 x + 2', (await eqA()) === '3/2,2/1');
    { // drag the line itself 2 down: m stays, b − 2
      const ln = page.locator('.lfp-graph svg line[stroke-width="30"]').first();
      const svg = page.locator('.lfp-graph svg').first(); const r = await svg.boundingBox();
      const [sx, sy] = toSvg(0, 2), [tx, ty] = toSvg(0, 0);
      const k = r.width / 400, pt = kind === 'phone' ? 'touch' : 'mouse';
      await ln.dispatchEvent('pointerdown', { pointerId: 9, pointerType: pt, clientX: r.x + sx * k, clientY: r.y + sy * k, isPrimary: true, button: 0 });
      await ln.dispatchEvent('pointermove', { pointerId: 9, pointerType: pt, clientX: r.x + tx * k, clientY: r.y + (sy + ty) / 2 * k, isPrimary: true });
      await ln.dispatchEvent('pointermove', { pointerId: 9, pointerType: pt, clientX: r.x + tx * k, clientY: r.y + ty * k, isPrimary: true });
      await ln.dispatchEvent('pointerup', { pointerId: 9, pointerType: pt, clientX: r.x + tx * k, clientY: r.y + ty * k, isPrimary: true });
      await page.waitForTimeout(150);
      log('  ch4 line moved 2 down:', await eqA()); T('ch4 drag line keeps m, b − 2', (await eqA()) === '3/2,0/1');
    }
    await page.locator('.lfp').first().scrollIntoViewIfNeeded(); await S('ch4-try');

    // ch.5 — slope (wrong order in the denominator, then right)
    await open(page, '5. חישוב שיפוע');
    for (let r = 0; r < R; r++) {
      const [A, B] = await pts(page); const ins = page.locator('.lf-ansrow input');
      const dy = B.y - A.y, dx = B.x - A.x;
      await typeIn(page, ins.nth(0), dy); await typeIn(page, ins.nth(1), -dx); await typeIn(page, ins.nth(2), 99);
      await btn(page, 'בדוק').click(); await page.waitForTimeout(150);
      T('ch5 consistency hint', /עקביות/.test(await fb(page)));
      await typeIn(page, ins.nth(1), dx); await typeIn(page, ins.nth(2), Number.isInteger(dy / dx) ? dy / dx : `${dy / dx}`);
      await btn(page, 'בדוק').click(); await page.waitForTimeout(250);
      T('ch5 solved', await page.locator('.feedback.ok').count() > 0);
      if (r === 0) await S('ch5-solved-guides');
      await btn(page, 'הבא').click(); await page.waitForTimeout(200);
    }

    // ch.6 — m and b
    await open(page, '6. משוואת y=mx+b');
    await page.locator('.sub-tab', { hasText: 'הסבר' }).click(); await page.waitForTimeout(200);
    T('ch6 three sub-tabs', (await page.locator('.lf-subtabs .sub-tab').count()) === 3);
    const h6 = page.locator('.lfp-h'); await h6.nth(1).scrollIntoViewIfNeeded();
    const eq6 = async () => (await page.locator('.lfp-eq').first().innerText()).replace(/\s+/g, '');
    log('  ch6 start', await eq6()); T('ch6 start y=2x−3', (await eq6()) === 'y=2x−3');
    await dragTo(h6.nth(1), 0, 2); log('  ch6 b→2:', await eq6()); T('ch6 drag b', (await eq6()) === 'y=2x+2');
    await dragTo(h6.nth(0), 2, -4); log('  ch6 m handle→(2,−4):', await eq6()); T('ch6 drag m', (await eq6()) === 'y=−3x+2');
    await page.locator('.lfp-step').nth(0).locator('.lfp-sb').nth(1).click(); await page.locator('.lfp-step').nth(0).locator('.lfp-sb').nth(1).click();
    await page.locator('.lfp-step').nth(0).locator('.lfp-sb').nth(1).click();
    log('  ch6 m +3:', await eq6()); T('ch6 stepper m = 0', (await eq6()) === 'y=2');
    await page.locator('.lfp-step').nth(0).locator('.lfp-sb').nth(1).click();
    for (let k = 0; k < 4; k++) await page.locator('.lfp-step').nth(1).locator('.lfp-sb').nth(0).click();
    log('  ch6:', await eq6()); T('ch6 stepper y=x−2', (await eq6()) === 'y=x−2');
    await h6.nth(1).focus(); await page.keyboard.press('ArrowDown'); T('ch6 keys', (await eq6()) === 'y=x−3');
    await page.locator('.lfp-step').nth(0).locator('.lfp-sb').nth(1).click();
    await page.locator('.lfp').first().scrollIntoViewIfNeeded(); await S('ch6-try');

    // ch.6 › תרגול — identify m, b (swapped first)
    await open(page, '6. משוואת y=mx+b');
    await page.locator('.sub-tab', { hasText: 'תרגול' }).click(); await page.waitForTimeout(300);
    let flips = 0;
    for (let r = 0; r < R + 5; r++) {
      const t = (await page.locator('.lf-eqbig').first().innerText()).replace(/−/g, '-').replace(/\s+/g, '');
      const right = t.split('=')[1]; const terms = side(right.replace(/-/g, '−'));
      const m = (terms.find((x) => x.v === 'x') || { c: 0 }).c, bb = (terms.find((x) => x.v === 'c') || { c: 0 }).c;
      if (/^y=-?\d+[+-]/.test(t)) flips++;
      const ins = page.locator('.lf-fields input');
      if (m !== bb) {
        await typeIn(page, ins.nth(0), bb); await typeIn(page, ins.nth(1), m); await btn(page, 'בדוק').click(); await page.waitForTimeout(150);
        T('ch7 swap hint', /החלפתם/.test(await fb(page)));
        if (r === 0) await S('ch7-swap-hint');
      }
      if (bb !== 0) { await typeIn(page, ins.nth(0), m); await typeIn(page, ins.nth(1), -bb); await btn(page, 'בדוק').click(); await page.waitForTimeout(150); T('ch7 sign hint', /סימן/.test(await fb(page))); }
      await typeIn(page, ins.nth(0), m); await typeIn(page, ins.nth(1), bb); await btn(page, 'בדוק').click(); await page.waitForTimeout(250);
      T('ch7 solved + line drawn', (await page.locator('.feedback.ok').count()) > 0 && (await page.locator('.lfp-view').count()) > 0);
      if (/^y=-?\d+[+-]/.test(t) && flips === 1) await S('ch7-flip-solved');
      await btn(page, 'הבא').click(); await page.waitForTimeout(200);
    }
    log('  ch7 "y = b + mx" seen', flips, 'of', R + 5);

    // ch.6 › משוואה וגרף — pick the graph, draw the line
    await open(page, '6. משוואת y=mx+b');
    await page.locator('.sub-tab', { hasText: 'משוואה וגרף' }).click(); await page.waitForTimeout(300);
    for (let r = 0; r < R; r++) {
      const t = (await page.locator('.lf-task .lf-eqbig').first().innerText()).replace(/\s+/g, '');
      const terms = side(t.split('=')[1]); const m = (terms.find((x) => x.v === 'x') || { c: 0 }).c, bb = (terms.find((x) => x.v === 'c') || { c: 0 }).c;
      // pick: read each mini graph's line back to (m, b)
      const lines = await page.locator('.lgp-opt svg').evaluateAll((els) => els.map((svg) => { const l = [...svg.querySelectorAll('line')].pop(); return [+l.getAttribute('x1'), +l.getAttribute('y1'), +l.getAttribute('x2'), +l.getAttribute('y2')]; }));
      const MP = 10, MC = 15;
      const mb = lines.map(([x1, y1, x2, y2]) => { const u = (x) => (x - MP) / MC - 5, v = (y) => 5 - (y - MP) / MC; const mm = (v(y2) - v(y1)) / (u(x2) - u(x1)); return [Math.round(mm * 100) / 100, Math.round((v(y1) - mm * u(x1)) * 100) / 100]; });
      const right = mb.findIndex(([a, c]) => a === m && c === bb);
      T('pick: exactly one right graph', right >= 0 && mb.filter(([a, c]) => a === m && c === bb).length === 1);
      T('pick: 4 different graphs', new Set(mb.map(String)).size === 4);
      const wrong = right === 0 ? 1 : 0;
      await page.locator('.lgp-opt').nth(wrong).click(); await page.waitForTimeout(150);
      const f = await fb(page); T('pick: wrong graph says why', /בגרף הזה/.test(f));
      if (r === 0) { log('  pick wrong:', f); await S('ch6-pick-wrong'); }
      await page.locator('.lgp-opt').nth(right).click(); await page.waitForTimeout(150);
      T('pick: right', (await page.locator('.feedback.ok').count()) > 0);
      if (r === 0) await S('ch6-pick-right');
      await btn(page, 'הבא').click(); await page.waitForTimeout(250);
      // draw
      const t2 = (await page.locator('.lf-task .lf-eqbig').first().innerText()).replace(/\s+/g, '');
      const tr = side(t2.split('=')[1]); const m2 = (tr.find((x) => x.v === 'x') || { c: 0 }).c, b2 = (tr.find((x) => x.v === 'c') || { c: 0 }).c;
      const svg = page.locator('.svg-wrap svg').first();
      if (r < 3) {   // the help: choose x, then choose y + EqBox
        await btn(page, 'רמז').click(); await page.waitForTimeout(200);
        await page.locator('.lgp-modes .sub-btn').nth(0).click();
        const hi = page.locator('.lgp-help input');
        await typeIn(page, hi.nth(0), 1); await page.waitForTimeout(100);
        await typeIn(page, page.locator('.lgp-help input').nth(1), m2 + b2 + 1); await page.locator('.lgp-help .btn', { hasText: 'בדוק' }).click(); await page.waitForTimeout(150);
        T('draw help x: wrong y caught', /לא בדיוק/.test(await page.locator('.lgp-help').innerText()));
        await typeIn(page, page.locator('.lgp-help input').nth(1), m2 + b2); await page.locator('.lgp-help .btn', { hasText: 'בדוק' }).click(); await page.waitForTimeout(150);
        T('draw help x: point found', /על הישר/.test(await page.locator('.lgp-help').innerText()));
        await page.locator('.lgp-modes .sub-btn').nth(1).click();
        let ty = m2 * 2 + b2; if (Math.abs(ty) > 8) ty = m2 * -1 + b2;
        await typeIn(page, page.locator('.lgp-help input').nth(0), ty); await btn(page, 'למשוואה').click(); await page.waitForTimeout(400);
        const moves = await solveValue(page); T('draw help y: EqBox solved', moves > 0);
        await page.waitForTimeout(400);
        T('draw help y: point found', /לכן הנקודה/.test(await page.locator('.lgp-help').innerText()));
        if (r === 0) await S('ch6-draw-help');
      }
      await tapSvg(page, kind, svg, 0, b2 + 1); await tapSvg(page, kind, svg, 1, m2 + b2);
      await btn(page, 'בדוק').click(); await page.waitForTimeout(150);
      const f2 = await fb(page); T('draw: wrong point explained', /לא על הישר/.test(f2));
      if (r === 0) { log('  draw wrong:', f2); await S('ch6-draw-wrong'); }
      await tapSvg(page, kind, svg, 0, b2 + 1);   // removes it
      await tapSvg(page, kind, svg, 0, b2);
      await btn(page, 'בדוק').click(); await page.waitForTimeout(200);
      T('draw: right', (await page.locator('.feedback.ok').count()) > 0);
      if (r === 0) await S('ch6-draw-right');
      await btn(page, 'הבא').click(); await page.waitForTimeout(250);
    }

    // ch.7 — sort with EqBox, then m, b
    await open(page, '7. סידור וזיהוי');
    for (let r = 0; r < R + 2; r++) {
      const eq0 = await page.locator('.eqb').first().getAttribute('data-eq');
      const pre = await page.locator('.eqb.is-solved').count();
      T('ch8 not sorted at start', pre === 0);
      const moves = await solveEqBox(page, kind);
      log(`  ch8 ${eq0}  → ${moves} moves`);
      T('ch8 solved by EqBox', moves > 0);
      await page.waitForTimeout(300);
      const done = (await page.locator('.eqb').first().getAttribute('data-eq')).replace(/\s+/g, '');
      const terms = side(done.split('=')[1]);
      const m = (terms.find((x) => x.v === 'x') || { c: 0 }).c, bb = (terms.find((x) => x.v === 'c') || { c: 0 }).c;
      const ins = page.locator('.lf-fields input');
      await typeIn(page, ins.nth(0), m); await typeIn(page, ins.nth(1), bb); await btn(page, 'בדוק').click(); await page.waitForTimeout(250);
      T('ch8 m,b right + line', (await page.locator('.feedback.ok').count()) > 1 && (await page.locator('.lfp-view').count()) > 0);
      if (r === 0) await S('ch8-solved');
      await btn(page, 'הבא').click(); await page.waitForTimeout(300);
    }

    // ch.9 — slope + point
    await open(page, '8. ישר מ-m ונקודה');
    for (let r = 0; r < R; r++) {
      const task = await page.locator('.lf-task').first().innerText();
      const m = num(task.match(/m\s*=\s*([−-]?\d+)/)[1]); const [P] = await pts(page);
      const ins = page.locator('.lf-ps-row input');
      await typeIn(page, ins.nth(0), P.y); await typeIn(page, ins.nth(1), m); await typeIn(page, ins.nth(2), P.x);
      await btn(page, 'בדוק הצבה').click(); await page.waitForTimeout(1000);
      T('ch9 solve phase shown (also y₁ = 0)', (await page.locator('.lf-ps-solve').count()) > 0);
      if (P.y === 0) { log('  ch9 y₁ = 0 case:', await page.locator('.lf-ps-solve').innerText()); await S('ch9-y1-zero'); }
      const moves = await solveEqBox(page, kind); T('ch9 EqBox solved', moves >= 0);
      await page.waitForSelector('.lf-task-row.is-find >> text=לחצו', { timeout: 5000 }).catch(() => {});
      const lt = (await page.locator('.lf-task .lf-eqbig').first().innerText()).replace(/\s+/g, '').replace(/−/g, '-');
      const terms = side(lt.split('=')[1]); const mm = (terms.find((x) => x.v === 'x') || { c: 0 }).c, bb = (terms.find((x) => x.v === 'c') || { c: 0 }).c;
      T('ch9 equation right', mm === m && P.y === m * P.x + bb);
      let x2 = P.x + 1; if (Math.abs(m * x2 + bb) > 8) x2 = P.x - 1;
      const svg = page.locator('.svg-wrap svg').first();
      await tapSvg(page, kind, svg, x2, m * x2 + bb + (m * x2 + bb < 8 ? 1 : -1)); await btn(page, 'בדוק').click(); await page.waitForTimeout(150);
      const f = await fb(page); T('ch9 wrong point shows the check', /מציבים/.test(f));
      if (r === 0) { log('  ch9 wrong:', f); await S('ch9-wrong-point'); }
      await tapSvg(page, kind, svg, x2, m * x2 + bb); await btn(page, 'בדוק').click(); await page.waitForTimeout(150);
      T('ch9 right point', (await page.locator('.feedback.ok').count()) > 0);
      await btn(page, 'הבא').click(); await page.waitForTimeout(250);
    }

    // ch.10 — two points
    await open(page, '9. ישר מ-2 נקודות');
    for (let r = 0; r < R; r++) {
      const [A, B] = await pts(page); const ins = page.locator('.lf-ansrow input');
      const dy = B.y - A.y, dx = B.x - A.x;
      await typeIn(page, ins.nth(0), dy); await typeIn(page, ins.nth(1), dx); await typeIn(page, ins.nth(2), dy / dx);
      await btn(page, 'בדוק').click(); await page.waitForTimeout(250);
      const m = dy / dx; const ps = page.locator('.lf-ps-row input');
      await typeIn(page, ps.nth(0), A.y); await typeIn(page, ps.nth(1), m); await typeIn(page, ps.nth(2), A.x);
      await btn(page, 'בדוק הצבה').click(); await page.waitForTimeout(1000);
      const moves = await solveEqBox(page, kind); await page.waitForTimeout(1300);
      T('ch10 solved', moves >= 0 && (await page.locator('.feedback.ok', { hasText: 'מצוין! משוואת הישר' }).count()) > 0);
      if (r === 0) await S('ch10-solved');
      await btn(page, 'הבא').click(); await page.waitForTimeout(250);
    }
    log('  keypad used for', globalThis.__kpUsed || 0, 'inputs');

    /* ── improve2: the new checks and hints, as the student meets them ── */
    // ch.5: a slope with x is refused (was accepted); a bracket subtraction is accepted (was refused)
    await open(page, '5. חישוב שיפוע');
    for (let r = 0; r < 5; r++) {
      const [A, B] = await pts(page); const ins = page.locator('.lf-ansrow input');
      await typeIn(page, ins.nth(0), `${B.y}-(${A.y})`); await typeIn(page, ins.nth(1), `${B.x}-(${A.x})`); await typeIn(page, ins.nth(2), 'x');
      await btn(page, 'בדוק').click(); await page.waitForTimeout(150);
      T('r2 ch5 slope "x" refused with a reason', (await page.locator('.feedback.ok').count()) === 0 && /השיפוע הוא מספר/.test(await fb(page)));
      if (r === 0) await S('r2-ch5-x-refused');
      const m = (B.y - A.y) / (B.x - A.x);
      await typeIn(page, ins.nth(2), String(m));
      await btn(page, 'בדוק').click(); await page.waitForTimeout(250);
      T('r2 ch5 bracket form "5-(-1)" accepted', (await page.locator('.feedback.ok').count()) > 0);
      if (r === 0) await S('r2-ch5-brackets-ok');
      await btn(page, 'הבא').click(); await page.waitForTimeout(200);
    }
    // ch.6 › הסבר: the forms table is there
    await open(page, '6. משוואת y=mx+b');
    await page.locator('.sub-tab', { hasText: 'הסבר' }).click(); await page.waitForTimeout(300);
    T('r2 ch6 forms table (4 rows)', (await page.locator('.lf-form').count()) === 4);
    await page.locator('.lf-forms').scrollIntoViewIfNeeded(); await page.locator('.lf-forms').screenshot({ path: new URL(`../flow-${kind}-r2-ch6-forms.png`, import.meta.url).pathname });
    // ch.6 › תרגול: "2x" in m, a point in b
    await page.locator('.sub-tab', { hasText: 'תרגול' }).click(); await page.waitForTimeout(300);
    for (let r = 0; r < 4; r++) {
      const t = (await page.locator('.lf-eqbig').first().innerText()).replace(/\s+/g, '');
      const terms = side(t.split('=')[1]); const m = (terms.find((x) => x.v === 'x') || { c: 0 }).c, bb = (terms.find((x) => x.v === 'c') || { c: 0 }).c;
      const ins = page.locator('.lf-fields input');
      await typeIn(page, ins.nth(0), `${m}x`); await typeIn(page, ins.nth(1), bb); await btn(page, 'בדוק').click(); await page.waitForTimeout(150);
      T('r2 ch6 "2x" in m explained', /בלי/.test(await fb(page)));
      if (r === 0) await S('r2-ch6-mx-hint');
      await typeIn(page, ins.nth(0), m); await typeIn(page, ins.nth(1), `(0,${bb})`); await btn(page, 'בדוק').click(); await page.waitForTimeout(150);
      T('r2 ch6 a point in b explained', /מספר אחד/.test(await fb(page)));
      await typeIn(page, ins.nth(1), bb); await btn(page, 'בדוק').click(); await page.waitForTimeout(250);
      T('r2 ch6 then right', (await page.locator('.feedback.ok').count()) > 0);
      await btn(page, 'הבא').click(); await page.waitForTimeout(200);
    }
    // ch.7: the equation is in the task, the solved example is open on the first exercise only
    await open(page, '7. סידור וזיהוי');
    {
      const given = (await page.locator('.lf-task .lf-eqbig').first().innerText()).replace(/\s+/g, '');
      const eq = (await page.locator('.eqb').first().getAttribute('data-eq')).replace(/\s+/g, '');
      T('r2 ch7 the equation is in the task', given === eq, `${given} vs ${eq}`);
      T('r2 ch7 solved example open at first', await page.locator('details.lf-ex').evaluate((d) => d.open));
      await S('r2-ch7');
      await solveEqBox(page, kind); await page.waitForTimeout(300);
      const done = (await page.locator('.eqb').first().getAttribute('data-eq')).replace(/\s+/g, '');
      const terms = side(done.split('=')[1]); const ins = page.locator('.lf-fields input');
      await typeIn(page, ins.nth(0), (terms.find((x) => x.v === 'x') || { c: 0 }).c); await typeIn(page, ins.nth(1), (terms.find((x) => x.v === 'c') || { c: 0 }).c);
      await btn(page, 'בדוק').click(); await page.waitForTimeout(250); await btn(page, 'הבא').click(); await page.waitForTimeout(300);
      T('r2 ch7 solved example folded on the 2nd exercise', !(await page.locator('details.lf-ex').evaluate((d) => d.open)));
    }
    // ch.8: sign / swap hints in the substitution; tapping the given point
    await open(page, '8. ישר מ-m ונקודה');
    T('r2 ch8 "where is the formula from" open at first', await page.locator('details.lf-ex').evaluate((d) => d.open));
    await S('r2-ch8-learn');
    let seenFlip = 0, seenSwap = 0;
    for (let r = 0; r < 8; r++) {
      const task = await page.locator('.lf-task').first().innerText();
      const m = num(task.match(/m\s*=\s*([−-]?\d+)/)[1]); const [P] = await pts(page);
      const ins = page.locator('.lf-ps-row input');
      if (P.y !== 0) {
        await typeIn(page, ins.nth(0), -P.y); await typeIn(page, ins.nth(1), m); await typeIn(page, ins.nth(2), P.x);
        await btn(page, 'בדוק הצבה').click(); await page.waitForTimeout(150);
        T('r2 ch8 flipped y₁ sign explained', /שימו לב לסימן/.test(await fb(page))); if (!seenFlip++) await S('r2-ch8-sign-hint');
      }
      if (P.x !== P.y) {
        await typeIn(page, ins.nth(0), P.x); await typeIn(page, ins.nth(1), m); await typeIn(page, ins.nth(2), P.y);
        await btn(page, 'בדוק הצבה').click(); await page.waitForTimeout(150);
        T('r2 ch8 swapped x₁ / y₁ explained', /החלפתם/.test(await fb(page))); seenSwap++;
      }
      await typeIn(page, ins.nth(0), P.y); await typeIn(page, ins.nth(1), m); await typeIn(page, ins.nth(2), P.x);
      await btn(page, 'בדוק הצבה').click(); await page.waitForTimeout(1000);
      await solveEqBox(page, kind);
      await page.waitForSelector('.lf-task-row.is-find >> text=לחצו', { timeout: 5000 }).catch(() => {});
      const svg = page.locator('.svg-wrap svg').first();
      await tapSvg(page, kind, svg, P.x, P.y);
      T('r2 ch8 tapping the given point says so', /זו הנקודה הנתונה/.test(await fb(page)));
      if (r === 0) await S('r2-ch8-given-point');
      await btn(page, 'הבא').click().catch(() => {});
      await open(page, '8. ישר מ-m ונקודה');
    }
    // ch.6 › משוואה וגרף: the helper refuses a point off the drawing
    await open(page, '6. משוואת y=mx+b');
    await page.locator('.sub-tab', { hasText: 'משוואה וגרף' }).click(); await page.waitForTimeout(300);
    await page.locator('.lgp-opt').first().click(); await page.waitForTimeout(150);
    const okI = await page.locator('.lgp-opt.is-ok').count();
    if (!okI) for (let i = 1; i < 4; i++) { if (await page.locator('.lgp-opt').nth(i).isEnabled()) { await page.locator('.lgp-opt').nth(i).click(); await page.waitForTimeout(100); if (await page.locator('.lgp-opt.is-ok').count()) break; } }
    await btn(page, 'הבא').click(); await page.waitForTimeout(250);
    {
      const t2 = (await page.locator('.lf-task .lf-eqbig').first().innerText()).replace(/\s+/g, '');
      const tr = side(t2.split('=')[1]); const m2 = (tr.find((x) => x.v === 'x') || { c: 0 }).c, b2 = (tr.find((x) => x.v === 'c') || { c: 0 }).c;
      await btn(page, 'רמז').click(); await page.waitForTimeout(200);
      await page.locator('.lgp-modes .sub-btn').nth(0).click();
      await typeIn(page, page.locator('.lgp-help input').nth(0), 20); await page.waitForTimeout(100);
      await typeIn(page, page.locator('.lgp-help input').nth(1), m2 * 20 + b2); await page.locator('.lgp-help .btn', { hasText: 'בדוק' }).click(); await page.waitForTimeout(150);
      T('r2 draw help: a point off the drawing is not "mark it"', /מחוץ לשרטוט/.test(await page.locator('.lgp-help').innerText()));
    }
    // still pictures of every chapter at rest
    for (const ch of ['1. קריאת נקודות', '3. מבוא לפונקציות', '4. קו ישר ושיפוע', '7. סידור וזיהוי', '9. ישר מ-2 נקודות']) {
      await open(page, ch); await S(`ch${ch.split('.')[0]}`);
    }
  } catch (e) { log('ERROR', kind, e.message.slice(0, 400)); await S('error'); }
  finally { await b.close(); }
}
if (which !== 'desktop') { log('== phone'); await run(phone); }
if (which !== 'phone') { log('== desktop'); await run(desktop); }
log(JSON.stringify(tally));
