import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test('closing the install offer lasts for the page even when storage is full', async ({ app, browser, screen }) => {
  await app.open('/kashishbeautyparlour/en/services/');
  await expect(browser.locator('main h1')).toBeVisible();
  await browser.evaluate(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'pwaPromptDismissed') throw new DOMException('Full', 'QuotaExceededError');
      write.call(this, key, value);
    };
    // Fast-forward only the offer timer. Never invoke a real install prompt.
    const timeout = window.setTimeout;
    window.setTimeout = ((handler: TimerHandler, delay?: number, ...args: unknown[]) =>
      timeout(handler, delay === 30000 ? 0 : delay, ...args)) as typeof window.setTimeout;
    try {
      return window.dispatchEvent(new Event('beforeinstallprompt', { cancelable: true }));
    } finally {
      window.setTimeout = timeout;
    }
  });
  const close = screen.getByRole('button', 'Close install prompt');
  await close.click();
  await expect(close).not.toBeVisible();
  const scheduled = await browser.evaluate(() => {
    // A second event must not queue a new offer even without a saved dismissal.
    const timeout = window.setTimeout;
    let offers = 0;
    window.setTimeout = ((handler: TimerHandler, delay?: number, ...args: unknown[]) => {
      if (delay === 30000) {
        offers++;
        return timeout(handler, 0, ...args);
      }
      return timeout(handler, delay, ...args);
    }) as typeof window.setTimeout;
    try {
      window.dispatchEvent(new Event('beforeinstallprompt', { cancelable: true }));
      return offers;
    } finally {
      window.setTimeout = timeout;
    }
  });
  expect(scheduled).toBe(0);
  await expect(close).not.toBeVisible();
});

test('a rejected install request is consumed once and leaves no inactive offer', async ({ app, browser, screen }) => {
  await app.open('/kashishbeautyparlour/en/services/');
  await expect(browser.locator('main h1')).toBeVisible();
  await browser.evaluate(() => {
    const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      async prompt() {
        document.body.dataset.attempts = String(Number(document.body.dataset.attempts ?? 0) + 1);
        throw new Error('Synthetic refusal');
      },
    });
    const timeout = window.setTimeout;
    window.setTimeout = ((handler: TimerHandler, delay?: number, ...args: unknown[]) =>
      timeout(handler, delay === 30000 ? 0 : delay, ...args)) as typeof window.setTimeout;
    try {
      return window.dispatchEvent(event);
    } finally {
      window.setTimeout = timeout;
    }
  });
  const install = screen.getByRole('button', 'Install Kashish App');
  await expect(install).toBeVisible();
  const attempts = await browser.evaluate(() => {
    const button = Array.from(document.querySelectorAll('button')).find(el => el.textContent?.trim() === 'Install Kashish App');
    button?.click();
    button?.click();
    return document.body.dataset.attempts ?? '0';
  });
  expect(attempts).toBe('1');
  await expect(install).not.toBeVisible();
});
