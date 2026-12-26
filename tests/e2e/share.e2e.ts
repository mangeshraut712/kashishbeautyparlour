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

test('a delayed clipboard write cannot confirm a different link', async ({ app, screen, browser }) => {
  await app.open('/kashishbeautyparlour/en/services/');
  await browser.evaluate(() => {
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: (url: string) => new Promise<void>(resolve => {
          document.body.dataset.requested = url;
          window.addEventListener('finish-copy', () => resolve(), { once: true });
        }),
      },
    });
    return null;
  });
  await screen.getByRole('button', 'Share', { exact: true }).click();
  const copy = screen.getByText('Copy Link', { exact: true });
  await copy.click();
  await browser.evaluate(async () => {
    window.location.hash = 'second-service';
    window.dispatchEvent(new Event('finish-copy'));
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    return null;
  });
  expect(await browser.evaluate(() => document.querySelector('button[aria-label="Share"]')?.parentElement?.textContent?.includes('Copied!') ?? false)).toBe(false);
  await copy.click();
  expect(await browser.evaluate(() => document.body.dataset.requested ?? null)).toBe(
    await browser.evaluate(() => window.location.href),
  );
  await browser.evaluate(() => window.dispatchEvent(new Event('finish-copy')));
  await expect(screen.getByRole('button', 'Copied!', { exact: true })).toBeVisible();

  await browser.evaluate(async () => {
    history.replaceState(null, '', '?service=sample');
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    return null;
  });
  // Check before the two-second feedback timeout can mask stale status.
  expect(await browser.evaluate(() => document.querySelector('button[aria-label="Share"]')?.parentElement?.querySelector('[role="status"]')?.textContent ?? '')).toBe('');
});
