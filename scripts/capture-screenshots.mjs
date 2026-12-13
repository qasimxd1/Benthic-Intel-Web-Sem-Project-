/**
 * Evidence screenshots for the report (desktop 1366x768 and mobile 390x844).
 * Usage: 1) npm run build && npm run preview   (in one terminal)
 *        2) npm run screenshots                 (in another terminal)
 * Writes PNG files to evidence/screenshots/. Requires: npx playwright install chromium (once).
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE_URL || 'http://localhost:4173/';
const OUT = 'evidence/screenshots';
const ROUTES = [
  ['home', '#/'], ['explore', '#/explore'], ['act', '#/act'], ['engage', '#/engage'],
  ['about', '#/about'], ['not-found', '#/nope'],
  ...Array.from({ length: 16 }, (_, i) => [`module-${String(i + 1).padStart(2, '0')}`, `#/module/${i + 1}`]),
];
const VIEWPORTS = [
  { name: 'desktop', width: 1366, height: 768 },
  { name: 'mobile', width: 390, height: 844, isMobile: true },
];

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
let count = 0;
for (const vp of VIEWPORTS) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  for (const [name, hash] of ROUTES) {
    await page.goto(`${BASE}${hash}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${OUT}/${vp.name}-${name}.png`, fullPage: false });
    count++;
  }
  if (consoleErrors.length) console.warn(`[${vp.name}] console errors:`, consoleErrors.slice(0, 5));
  await context.close();
}
await browser.close();
console.log(`Saved ${count} screenshots to ${OUT}/`);
