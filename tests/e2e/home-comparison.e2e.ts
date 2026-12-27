import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test('compare photos by keyboard and return from the full view', async ({ app, browser }) => {
  await browser.setViewport({ width: 390, height: 740 });
  await app.open('/kashishbeautyparlour/en/');
  const slider = browser.locator('input[type="range"][aria-label*="Complete Bridal Makeover"]');
  await expect(slider).toBeAttached();
  await expect(browser.locator('button[aria-label="Share"]').first()).toBeVisible();
  await slider.press('Home');
  await expect(slider).toHaveValue('0');
  await slider.press('ArrowRight');
  await expect(slider).toHaveValue('1');
  await browser.keyboard.press('Tab');
  const opener = browser.locator('button[aria-haspopup="dialog"]:focus');
  await expect(opener).toBeVisible();
  await browser.keyboard.press('Enter');
  await expect(browser.locator('dialog[open] button:focus')).toBeVisible();
  await browser.keyboard.press('Escape');
  await expect(opener).toBeVisible();
  await expect(slider).toHaveValue('1');
});
