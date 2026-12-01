import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';

test.beforeEach(async ({ page }) => {
  page.on('pageerror', error => { throw error; });
  await page.goto('/');
});

test('Path is separate from courses and exposes both role subpages', async ({ page }) => {
  await expect(page.getByRole('link', { name: 'Deschide cursul', exact: true })).toHaveCount(2);
  await page.getByRole('link', { name: 'Explorează Path', exact: true }).click();
  await expect(page).toHaveURL(/#\/path$/);
  await expect(page.getByRole('heading', { name: 'Ce diferă între cele două roluri?' })).toBeVisible();
  await expect(page.locator('#view').getByRole('link', { name: 'Explorează rolul și traseul' })).toHaveCount(2);
  await expect(page.locator('.nav').getByRole('link', { name: 'Path', exact: true })).toBeVisible();
  await expect(page.locator('.nav .path-child:not([data-roadmap-link])')).toHaveCount(2);
  await expect(page.locator('.nav [data-roadmap-link]')).toHaveAttribute('href', 'data-engineer-roadmap.html');
});

test('both role pages contain responsibilities, skills, seven learning stages and sources', async ({ page }) => {
  for (const [id, title] of [['data-science-engineer', 'Data Science Engineer'], ['data-engineer', 'Data Engineer']]) {
    await page.locator('.nav').getByRole('link', { name: title, exact: true }).click();
    const article = page.getByRole('article', { name: title });
    await expect(article.getByRole('heading', { level: 1, name: title })).toBeVisible();
    for (const section of ['Ce face', 'Ce trebuie să știe', 'Cum colaborează', 'Career Path', 'Surse și limite']) {
      await expect(article.getByRole('heading', { level: 2, name: section, exact: true })).toHaveCount(1);
    }
    await expect(article.locator('h3')).toHaveCount(7);
    await expect(article.locator('a[href^="https://roadmap.sh/"]')).not.toHaveCount(0);
    await expect(article.locator('a[href^="https://github.com/DataTalksClub/"]')).not.toHaveCount(0);
    await expect(page.locator('.nav .path-child[aria-current="page"]')).toHaveAttribute('href', `#/path/${id}`);
    await page.getByRole('link', { name: 'Înapoi la Path', exact: true }).click();
    await expect(page).toHaveURL(/#\/path$/);
  }
});

test('global search finds career path text and opens the matching role', async ({ page }) => {
  await page.getByRole('searchbox').fill('backfill');
  const result = page.locator('#view a[href="#/path/data-engineer"]');
  await expect(result).toBeVisible();
  await result.click();
  await expect(page.getByRole('article', { name: 'Data Engineer' })).toContainText('backfill');
  await expect(page.getByRole('searchbox')).toHaveValue('');
});

test('Path links to existing courses work with history and storage blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
    history.replaceState = () => { throw new Error('blocked'); };
  });
  await page.goto('file://' + fileURLToPath(new URL('../../index.html', import.meta.url)));
  await page.locator('.nav').getByRole('link', { name: 'Data Science Engineer', exact: true }).click();
  await page.locator('article a[href="#/pandas"]').first().click();
  await expect(page.locator('.lesson-row')).toHaveCount(17);
  await page.locator('.nav').getByRole('link', { name: 'Data Engineer', exact: true }).click();
  await page.locator('article a[href="#/algoritmi"]').first().click();
  await expect(page.locator('.lesson-row')).toHaveCount(100);
});

test('Path works on phone in all three original designs without overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const name of ['Midnight Orange', 'Cream Pastel', 'Dashivo Red']) {
    await page.getByRole('button', { name: 'Alege designul', exact: true }).click();
    await page.getByRole('button', { name: new RegExp(name) }).click();
    await page.getByRole('button', { name: 'Arată sau ascunde meniul' }).click();
    await page.locator('.nav').getByRole('link', { name: 'Data Engineer', exact: true }).click();
    await expect(page.getByRole('article', { name: 'Data Engineer' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('.side')).not.toHaveClass(/on/);
  }
  await page.getByRole('button', { name: 'Arată sau ascunde meniul' }).click();
  const close = page.getByRole('button', { name: 'Închide meniul', exact: true });
  await expect(close).toHaveCSS('background-color', 'rgba(255, 255, 255, 0.1)');
  await close.click();
  await expect(page.locator('.side')).not.toHaveClass(/on/);
});

test('invalid Path role recovers to the library', async ({ page }) => {
  await page.goto('/#/path/missing');
  await expect(page.getByRole('heading', { name: 'Pagina nu a fost găsită' })).toBeVisible();
  await page.getByRole('link', { name: 'Deschide biblioteca' }).click();
  await expect(page.getByRole('heading', { name: 'Cursurile tale' })).toBeVisible();
});
