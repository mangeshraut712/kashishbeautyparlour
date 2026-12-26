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
  const status = browser.locator('button[aria-label="Share"] + [role="status"]');
  await browser.evaluate(() => {
    window.location.hash = 'second-service';
    window.dispatchEvent(new Event('finish-copy'));
    return null;
  });
  await expect(browser).toHaveURL('/kashishbeautyparlour/en/services/#second-service');
  await expect(status).toHaveText('');
  await copy.click();
  expect(await browser.evaluate(() => document.body.dataset.requested ?? null)).toBe(
    await browser.evaluate(() => window.location.href),
  );
  await browser.evaluate(() => window.dispatchEvent(new Event('finish-copy')));
  await expect(screen.getByRole('button', 'Copied!', { exact: true })).toBeVisible();

  await expect(status).toHaveText('Copied!');
  await browser.evaluate(() => {
    history.replaceState(null, '', '?service=sample');
    return null;
  });
  // Check before the two-second feedback timeout can mask stale status.
  await expect(status).toHaveText('', { timeout: 1000 });
});

test('a denied clipboard write reports failure, clears and allows retry', async ({ app, screen, browser }) => {
  await app.open('/kashishbeautyparlour/en/services/');
  await browser.evaluate(() => {
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
    let rejectNext = true;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (url: string) => {
          if (rejectNext) {
            rejectNext = false;
            throw new DOMException('Clipboard denied', 'NotAllowedError');
          }
          document.body.dataset.copied = url;
        },
      },
    });
    return null;
  });
  await screen.getByRole('button', 'Share', { exact: true }).click();
  const copy = screen.getByRole('button', 'Copy Link', { exact: true });
  const status = browser.locator('button[aria-label="Share"] + [role="status"]');
  await copy.click();
  await expect(status).toHaveText('Could not copy link.');
  await expect(status).toHaveText('');
  await copy.click();
  await expect(status).toHaveText('Copied!');
  expect(await browser.evaluate(() => document.body.dataset.copied ?? null)).toBe(
    await browser.evaluate(() => window.location.href),
  );
});
