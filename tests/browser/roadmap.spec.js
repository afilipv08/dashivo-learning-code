import { test, expect } from '@playwright/test';

const errors = [];
test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/data-engineer-roadmap.html');
});
test.afterEach(() => { expect(errors).toEqual([]); });

test('roadmap dashboard starts from the Notion statuses', async ({ page }) => {
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dashivo');
  await expect(page.locator('[data-kpi="steps"] .v')).toHaveText('3/19');
  await expect(page.locator('[data-phase]')).toHaveCount(3);
  await expect(page.locator('[data-kpi="total"] .s')).toContainText('/ 79 sub-skill-uri');
});

test('sub-skills are checkable, update the step status and persist after reload', async ({ page }) => {
  await page.goto('/data-engineer-roadmap.html#/pas/project');
  await expect(page.locator('.rm-seg-b.on')).toHaveText('De făcut');
  const boxes = page.locator('.rm-checklist input');
  await expect(boxes).toHaveCount(6);
  await boxes.first().check();
  await expect(page.locator('.rm-seg-b.on')).toHaveText('În lucru');
  for (let i = 1; i < 6; i++) await page.locator('.rm-checklist input').nth(i).check();
  await expect(page.locator('.rm-seg-b.on')).toHaveText('Finalizat');
  await page.reload();
  await expect(page.locator('.rm-checklist input:checked')).toHaveCount(6);
  await page.goto('/data-engineer-roadmap.html#/');
  await expect(page.locator('[data-kpi="steps"] .v')).toHaveText('4/19');
});

test('board, plan, resources and search render', async ({ page }) => {
  await page.goto('/data-engineer-roadmap.html#/board');
  await expect(page.locator('[data-col="done"] .rm-step')).toHaveCount(3);
  await page.locator('[data-step="linkedin"] select').selectOption('progress');
  await expect(page.locator('[data-col="progress"] [data-step="linkedin"]')).toBeVisible();
  await page.goto('/data-engineer-roadmap.html#/plan');
  await expect(page.locator('.rm-g-row')).toHaveCount(19);
  await page.goto('/data-engineer-roadmap.html#/resurse');
  await expect(page.locator('.rm-res').first()).toBeVisible();
  await page.fill('#search', 'kafka');
  await expect(page.locator('.rm-step')).toHaveCount(1);
});

test('reset needs a second click and restores the Notion state', async ({ page }) => {
  await page.goto('/data-engineer-roadmap.html#/pas/kafka');
  await page.locator('.rm-seg-b', { hasText: 'Finalizat' }).click();
  await page.goto('/data-engineer-roadmap.html#/');
  const reset = page.locator('[data-reset]');
  await reset.click();
  await expect(reset).toContainText('Confirmă reset');
  await reset.click();
  await page.goto('/data-engineer-roadmap.html#/pas/kafka');
  await expect(page.locator('.rm-seg-b.on, .rm-seg-b[aria-pressed="true"]').first()).toContainText('De făcut');
});
