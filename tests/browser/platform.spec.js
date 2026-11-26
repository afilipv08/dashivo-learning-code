import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { PANDAS } from '../../scripts/content.mjs';

const errors = [];
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
});
test.afterEach(() => { expect(errors).toEqual([]); });

test('original Dashivo shell and both course indexes', async ({ page }) => {
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dashivo');
  await expect(page.locator('.side .logo-white')).toBeVisible();
  await expect(page.locator('.side')).toHaveCSS('background-image', /207, 10, 20/);
  await page.getByRole('link', { name: 'Deschide cursul' }).first().click();
  await expect(page.locator('.lesson-row')).toHaveCount(17);
  await page.locator('.nav').getByRole('link', { name: /Introduction/ }).click();
  await expect(page.locator('.lesson-row')).toHaveCount(100);
});

test('Learning progress is manual, weighted, persistent, reversible and visible in lessons', async ({ page }) => {
  await expect(page.locator('[data-learning-total]')).toContainText('0 / 116');
  await page.getByRole('link', { name: 'Learning', exact: true }).first().click();
  await expect(page.locator('#view').getByRole('heading', { name: 'Learning', exact: true })).toBeVisible();
  await expect(page.locator('[data-learning-total]')).toContainText('0 / 116');
  await page.getByRole('link', { name: 'Deschide cursul' }).first().click();
  const checkbox = page.getByRole('checkbox', { name: /Finalizat: 01 —/ }).first();
  await checkbox.check();
  await expect(page.locator('[data-course-progress="pandas"]')).toContainText('1 / 16');
  await expect(page.locator('[data-course-progress="pandas"]')).toContainText('6%');
  await page.locator('.nav').getByRole('link', { name: 'Learning', exact: true }).click();
  await expect(page.locator('[data-learning-total]')).toContainText('1 / 116');
  await page.getByRole('link', { name: 'Deschide cursul' }).first().click();
  await page.reload();
  await expect(page.getByRole('checkbox', { name: /Finalizat: 01 —/ }).first()).toBeChecked();
  await page.getByRole('link', { name: /01 —/ }).first().click();
  await expect(page.locator('.lesson-completion input')).toBeChecked();
  await page.locator('.lesson-completion input').uncheck();
  await expect(page.locator('[data-course-progress="pandas"]')).toContainText('0 / 16');
});

test('every lesson renders and next/previous navigation is correct', async ({ page }) => {
  test.setTimeout(120000);
  for (const course of ['pandas', 'algoritmi']) {
    await page.goto(`/#/${course}`);
    const entries = await page.locator('.lesson-row a').evaluateAll(nodes => nodes.map(n => ({ url: n.getAttribute('href'), title: n.firstChild.textContent })));
    for (const { url, title } of entries) {
      await page.goto('/' + url);
      await expect(page.locator('article')).toHaveAttribute('aria-label', title);
      await expect(page.locator('article h1')).toHaveCount(1);
      await expect(page.locator('.lesson-toc [aria-current=page]')).toHaveCount(1);
      await expect(page.locator('article')).not.toBeEmpty();
    }
  }
  await page.goto('/#/algoritmi/lectia-1');
  await page.getByRole('link', { name: 'Următoarea' }).click();
  await expect(page).toHaveURL(/lectia-2$/);
  await page.getByRole('link', { name: 'Precedenta' }).click();
  await expect(page).toHaveURL(/lectia-1$/);
});

test('search matches full content, ignores diacritics, escapes queries and recovers from no results', async ({ page }) => {
  const search = page.getByRole('searchbox');
  await search.fill('groupby');
  await expect(page.locator('.lesson-row')).not.toHaveCount(0);
  await page.locator('.lesson-row a').first().click();
  await expect(page.locator('article')).toContainText('groupby');
  await search.fill('selectie');
  const plainCount = await page.locator('.lesson-row').count();
  expect(plainCount).toBeGreaterThan(0);
  await search.fill('selecție');
  await expect(page.locator('.lesson-row')).toHaveCount(plainCount);
  await search.fill('<img src=x onerror=alert(1)>');
  await expect(page.getByRole('heading', { name: 'Nu am găsit lecții' })).toBeVisible();
  await expect(page.locator('#view img')).toHaveCount(0);
  await page.getByRole('button', { name: 'Șterge căutarea' }).click();
  await expect(search).toHaveValue('');
  await expect(page.locator('article')).toBeVisible();
});

test('all original themes switch, persist, and keep course navigation', async ({ page }) => {
  for (const [name, id] of [['Midnight Orange', 'midnight'], ['Cream Pastel', 'cream'], ['Dashivo Red', 'dashivo']]) {
    await page.getByRole('button', { name: 'Alege designul', exact: true }).click();
    await page.getByRole('button', { name: new RegExp(name) }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', id);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', id);
  }
  await page.getByRole('button', { name: 'Arată sau ascunde meniul' }).click();
  await expect(page.locator('.side')).toBeHidden();
  await page.reload();
  await expect(page.locator('.side')).toBeHidden();
  await page.getByRole('button', { name: 'Arată sau ascunde meniul' }).click();
  await expect(page.locator('.side')).toBeVisible();
});

test('notebook download is byte-identical to source', async ({ page }) => {
  const promise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descarcă notebook Pandas' }).click();
  const download = await promise;
  const actual = await readFile(await download.path());
  const expected = await readFile(new URL(`../../${PANDAS}.ipynb`, import.meta.url));
  expect(actual.equals(expected)).toBe(true);
});

test('phone layout, search, menu and reading have no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('searchbox')).toBeVisible();
  await page.getByRole('button', { name: 'Arată sau ascunde meniul' }).click();
  await expect(page.locator('.side')).toHaveClass(/on/);
  await page.locator('.nav').getByRole('link', { name: /Pandas/ }).click();
  await expect(page.locator('.side')).not.toHaveClass(/on/);
  await page.locator('.lesson-row a').nth(1).click();
  await expect(page.locator('article')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Arată sau ascunde meniul' }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('.side')).not.toHaveClass(/on/);
});

test('works directly as a local file with storage unavailable and without hash navigation', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
    history.replaceState = () => { throw new Error('blocked'); };
  });
  await page.goto('file://' + fileURLToPath(new URL('../../index.html', import.meta.url)));
  await expect(page.getByRole('alert')).toContainText('nu poate fi salvat');
  await page.getByRole('link', { name: 'Deschide cursul' }).first().click();
  await expect(page.locator('.lesson-row')).toHaveCount(17);
  await page.locator('.lesson-row a').nth(1).click();
  await expect(page.locator('article')).toBeVisible();
});

test('invalid course and lesson show an explicit recovery path', async ({ page }) => {
  for (const hash of ['#/missing', '#/pandas/missing']) {
    await page.goto('/' + hash);
    await expect(page.getByRole('heading', { name: 'Pagina nu a fost găsită' })).toBeVisible();
    await page.getByRole('link', { name: 'Deschide biblioteca' }).click();
    await expect(page.getByRole('heading', { name: 'Cursurile tale' })).toBeVisible();
  }
});
