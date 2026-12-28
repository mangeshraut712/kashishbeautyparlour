import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test('return to the first navigation link from the desktop scroll shortcut', async ({ app, browser }) => {
  await browser.setViewport({ width: 1360, height: 800 });
  await app.open('/kashishbeautyparlour/en/');
  await expect(browser.locator('button[aria-label="Share"]').first()).toBeVisible();
  await browser.evaluate(() => {
    window.scrollTo({ top: 1800, behavior: 'instant' });
    return null;
  });
  const shortcut = browser.locator('button[aria-label="Scroll to top"]');
  await expect(shortcut).toBeVisible();
  await shortcut.press('Enter');
  await expect(shortcut).not.toBeAttached();
  await expect(browser.locator('header nav a:focus')).toBeVisible();
  expect(await browser.evaluate(() => document.activeElement === document.querySelector('header nav a'))).toBe(true);
});
