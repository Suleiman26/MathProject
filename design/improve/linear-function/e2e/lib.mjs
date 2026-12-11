/* Playwright helpers for the linear-function improve pass (dev server on :5292).
   Playwright comes from another local project (this repo has none installed). */
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium, webkit, devices } = require('/Users/abedshalgam/Jaffa-Fajer/node_modules/playwright');
export const BASE = process.env.BASE || 'http://localhost:5292';
export const OUT = new URL('../', import.meta.url).pathname;

const NOANIM = `*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important;transition-delay:0s!important;scroll-behavior:auto!important}nextjs-portal{display:none!important}`;

export async function phone() {
  const b = await webkit.launch();
  const ctx = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 375, height: 812 }, deviceScaleFactor: 2 });
  await ctx.route(/supabase\.co|127\.0\.0\.1:564/, (r) => r.abort());
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('  [pageerror]', e.message.slice(0, 200)));
  return { b, page, kind: 'phone' };
}
export async function desktop() {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
  await ctx.route(/supabase\.co|127\.0\.0\.1:564/, (r) => r.abort());
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('  [pageerror]', e.message.slice(0, 200)));
  return { b, page, kind: 'desktop' };
}
export async function open(page, ch) {
  await page.goto(`${BASE}/topics/linear-function?ch=${encodeURIComponent(ch)}`, { waitUntil: 'networkidle', timeout: 90000 });
  await page.addStyleTag({ content: NOANIM });
  await page.waitForSelector('.card', { timeout: 60000 });
  await page.waitForTimeout(300);
}
export async function shot(page, name, full = true) {
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${OUT}${name}.png`, fullPage: full });
}
/** type into an input the way the student does: phone → the site keypad when it opens, else fill */
export async function typeIn(page, loc, text) {
  await loc.scrollIntoViewIfNeeded();
  await loc.click();
  await page.waitForTimeout(120);
  const kp = page.locator('.kp').first();
  if (await kp.isVisible().catch(() => false)) {
    await loc.fill('');
    for (const ch of String(text)) {
      const key = ch === '-' ? '−' : ch;
      const btn = kp.locator(`.kp-key[data-k="${key}"], .kp-sym:text-is("${key}")`).first();
      if (await btn.count()) await btn.click(); else await page.keyboard.type(ch);
    }
    globalThis.__kpUsed = (globalThis.__kpUsed || 0) + 1;
  } else {
    await loc.fill(String(text));
  }
}
export async function closeKeypad(page) { await page.keyboard.press('Escape').catch(() => {}); await page.mouse.click(5, 5).catch(() => {}); }
export const fbText = (page) => page.locator('.feedback').allInnerTexts();
/** one EqBox move: op ('+','−','×','÷'), number text, optional chip ('x','y') */
export async function eqMove(page, op, n, chip, root = page) {
  const box = root.locator('.eqb').first();
  await box.locator('.eqb-opb', { hasText: op }).first().click();
  const inp = box.locator('.eqb-num');
  await inp.fill(String(n));
  if (chip) await box.locator('.eqb-chip', { hasText: chip }).first().click();
  await box.locator('.eqb-main').click();
  await page.waitForTimeout(700);
  return box.getAttribute('data-eq');
}
