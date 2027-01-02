import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test('an older static export hydrates with the browser year', async ({ app, browser }) => {
  await browser.clock.setFixedTime('2040-06-01T12:00:00Z');
  await browser.addInitScript(() => {
    window.addEventListener('error', (event) => {
      if (/hydrat|Minified React error #418/i.test(event.message)) {
        document.documentElement.dataset.hydrationError = event.message;
      }
    });
  });

  for (const locale of ['en', 'hi', 'mr']) {
    await app.open(`/kashishbeautyparlour/${locale}/`);
    await expect(browser.locator('footer')).toContainText('© 2040');
    expect(await browser.evaluate(() => document.documentElement.dataset.hydrationError ?? null)).toBe(null);
  }
});
