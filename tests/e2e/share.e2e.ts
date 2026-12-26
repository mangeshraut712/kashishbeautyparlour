import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test('floating share uses the current page after client navigation', async ({ app, screen, browser }) => {
  await app.open('/kashishbeautyparlour/en/');
  const share = screen.getByRole('button', 'Share', { exact: true });
  await expect(share).toBeVisible();
  await browser.evaluate(() => {
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: async ({ url }: ShareData) => { document.body.dataset.shared = url; },
    });
    return null;
  });
  await browser.locator('header a[href*="/services"]').first().click();
  await expect(browser).toHaveURL('/kashishbeautyparlour/en/services/');
  expect(await browser.evaluate(() => Object.prototype.hasOwnProperty.call(navigator, 'share'))).toBe(true);
  await share.click();
  expect(await browser.evaluate(() => document.body.dataset.shared ?? null)).toBe(
    await browser.evaluate(() => window.location.href),
  );
});
