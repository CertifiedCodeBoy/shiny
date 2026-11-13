import { chromium } from 'playwright';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const baseUrl = process.env.BASE_URL ?? 'http://localhost:6006';
const outDir = process.env.OUT ?? path.join(root, 'screenshots');
const settleMs = Number(process.env.WAIT_MS ?? 1500);
const [width, height] = (process.env.VIEWPORT ?? '1440,1024')
  .split(',')
  .map((value) => Number(value.trim()));

const themes = ['light', 'dark'];
const categories = ['All', 'Rings', 'Necklaces', 'Bracelets', 'Earrings'];

const productsSource = await readFile(
  path.join(root, 'data/shiny/products.ts'),
  'utf8',
);
const productSlugs = [...productsSource.matchAll(/slug:\s*'([^']+)'/g)].map(
  (match) => match[1],
);

const pages = [
  { name: 'shiny-home', url: '/dashboard' },
  ...categories.map((category) => ({
    name: `shiny-catalog-${category.toLowerCase()}`,
    url: `/dashboard?view=catalog&category=${encodeURIComponent(category)}`,
  })),
  ...productSlugs.map((slug) => ({
    name: `shiny-product-${slug}`,
    url: `/dashboard?view=product&slug=${encodeURIComponent(slug)}`,
  })),
  { name: 'shiny-cart', url: '/dashboard?view=cart' },
];

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();

for (const theme of themes) {
  const context = await browser.newContext({
    viewport: { width, height },
    colorScheme: theme,
  });
  await context.addInitScript((value) => {
    try {
      localStorage.setItem('theme', value);
    } catch {
      // Ignore storage access errors.
    }
  }, theme);

  const page = await context.newPage();
  page.setDefaultTimeout(120_000);
  page.setDefaultNavigationTimeout(180_000);

  console.log(`Theme: ${theme}`);
  for (const item of pages) {
    await capture(page, item, theme);
  }

  await context.close();
}

await browser.close();

async function capture(page, item, theme) {
  const url = `${baseUrl}${item.url}`;
  console.log(`  -> ${item.name} (${theme})`);

  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForLoadState('load').catch(() => {});
  await page.evaluate(() => document.fonts.ready);

  await autoScroll(page);
  await page
    .waitForFunction(
      () => Array.from(document.images).every((image) => image.complete),
      null,
      { timeout: 20_000 },
    )
    .catch(() => {});

  await page.waitForTimeout(settleMs);

  await page.screenshot({
    path: path.join(outDir, `${item.name}-${theme}-full.png`),
    fullPage: true,
    animations: 'disabled',
  });
}

async function autoScroll(page) {
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        const step = Math.max(200, Math.floor(window.innerHeight * 0.6));
        const timer = setInterval(() => {
          const before = window.scrollY;
          window.scrollBy(0, step);
          const reachedBottom =
            window.scrollY + window.innerHeight >=
              document.documentElement.scrollHeight - 2 ||
            window.scrollY === before;
          if (reachedBottom) {
            clearInterval(timer);
            resolve();
          }
        }, 120);
      }),
  );
  await page.evaluate(() => window.scrollTo(0, 0));
}
