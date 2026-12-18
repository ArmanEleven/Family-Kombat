import { test, expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

test('Family Kombat loads in landscape and exposes touch controls', async ({ page }) => {
  const pageErrors=[];
  await mkdir('test-results/screenshots', { recursive: true });
  page.on('pageerror',e=>pageErrors.push(e.message));
  await page.goto('/');
  const game=page.frameLocator('#gameFrame');
  await expect(game.locator('#titleScreen')).toBeVisible({timeout:150000});
  await expect(game.locator('.game-title [data-stencil]')).toHaveAttribute('data-stencil','FAMILY KOMBAT');
  await expect(game.locator('#game')).toHaveAttribute('aria-label','Family Kombat');
  await page.screenshot({path:'test-results/screenshots/01-family-kombat-title.png',fullPage:true});
  await game.locator('#titleScreen').click({position:{x:420,y:170}});
  await expect(game.locator('#modeSelect')).toBeVisible();
  await page.waitForTimeout(700);
  await game.locator('#versusModeStart').evaluate(el=>el.click());
  await expect(game.locator('#scenarioSelect')).toBeVisible();
  await page.waitForTimeout(300);
  await game.locator('#scenarioStart').evaluate(el=>el.click());
  await expect(game.locator('.mobile-controls')).toBeVisible({timeout:60000});
  await expect(game.locator('.mobile-dpad')).toBeVisible();
  await expect(game.locator('.mobile-actions')).toBeVisible();
  await expect(game.locator('.mobile-btn.system')).toHaveAttribute('aria-label','Pause');
  await page.screenshot({path:'test-results/screenshots/02-family-kombat-gameplay.png',fullPage:true});
  expect(pageErrors).toEqual([]);
  expect(await page.evaluate(()=>innerWidth>=innerHeight)).toBeTruthy();
});
