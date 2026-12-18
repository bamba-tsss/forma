#!/usr/bin/env node
// Rebuild the README images. Uses only the made-up demo athlete, never a real account.
//
//   npm i --no-save playwright && npx playwright install chromium   (once)
//   node scripts/docs_images.cjs shots   → docs/screenshots/*.png  (needs the demo preview running:
//                                           FORMA_DEMO=1 CI=1 npx expo start --web --port 8102)
//   node scripts/docs_images.cjs brand   → docs/brand/{hero,social,palette}.png (from docs/brand/art.html;
//                                           run after `shots`, the header uses two screenshots)
//
// Phone size 412 × 915 at 2×, pt-BR. Regenerate the demo data first if its dates look old:
//   python3 -I scripts/build_demo_seed.py
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const URL = process.env.FORMA_DEMO_URL || 'http://localhost:8102';

async function shots(browser) {
  const out = path.join(ROOT, 'docs/screenshots');
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, locale: 'pt-BR', timezoneId: 'Europe/Berlin' });
  const page = await ctx.newPage();
  const go = async (route, name, wait = 2500) => {
    await page.goto(URL + route, { waitUntil: 'networkidle' });
    await page.waitForTimeout(wait);
    await page.screenshot({ path: path.join(out, name + '.png') });
    console.log('saved', name);
  };
  await go('/', 'hoje', 6000); // first load fills the local database from the demo seed
  await go('/treino', 'treino');
  await go('/food', 'comida');
  await go('/body', 'corpo');
  await go('/coach', 'coach');
  // Workout: Upper A starts on the bench press (warm-up and dials), which reads better than a bike warm-up.
  await page.goto(URL + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  await page.getByRole('radio', { name: /Upper A/ }).click();
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: /Começar treino/ }).click();
  await page.waitForTimeout(3500);
  await page.screenshot({ path: path.join(out, 'treino-ativo.png') });
  console.log('saved treino-ativo');
}

async function brand(browser) {
  const ctx = await browser.newContext({ deviceScaleFactor: 2, viewport: { width: 1400, height: 800 } });
  const page = await ctx.newPage();
  for (const v of ['hero', 'social', 'palette']) {
    await page.goto(`file://${path.join(ROOT, 'docs/brand/art.html')}?v=${v}`);
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    // The social card must be exactly 1280 × 640 (GitHub), the others are 2× for sharp README images.
    await (await page.$('#art')).screenshot({ path: path.join(ROOT, `docs/brand/${v}.png`), scale: v === 'social' ? 'css' : 'device' });
    console.log('saved', v);
  }
}

(async () => {
  const what = process.argv[2];
  if (!['shots', 'brand'].includes(what)) {
    console.error('usage: node scripts/docs_images.cjs shots|brand');
    process.exit(1);
  }
  const { chromium } = require('playwright'); // npm i --no-save playwright
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  try {
    await (what === 'shots' ? shots : brand)(browser);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e.message.split('\n')[0]);
  process.exit(1);
});
