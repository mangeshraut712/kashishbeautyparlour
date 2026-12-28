import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test('desktop navigation releases the mobile dialog and keyboard', async ({ app, screen, browser }) => {
  await browser.setViewport({ width: 390, height: 800 });
  await app.open('/kashishbeautyparlour/en/services/');
  const toggle = screen.getByRole('button', 'Toggle menu');
  const panel = browser.locator('#mobile-navigation');
  await toggle.click();
  await expect(panel).toBeVisible();
  await browser.setViewport({ width: 1200, height: 800 });
  await expect(panel).toBeVisible();
  await browser.setViewport({ width: 1360, height: 800 });
  await expect(panel).toHaveCount(0);
  const desktopLink = () => browser.evaluate(() => document.activeElement?.closest('header a')?.getAttribute('href') ?? null);
  expect(await desktopLink()).toBe('/kashishbeautyparlour/en/');
  await browser.keyboard.press('Tab');
  expect(await desktopLink()).toBe('/kashishbeautyparlour/en/about/');
  await browser.setViewport({ width: 390, height: 800 });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('Escape and history traversal release the menu and restore the toggle', async ({ app, screen, browser }) => {
  await browser.setViewport({ width: 390, height: 800 });
  await app.open('/kashishbeautyparlour/en/');
  const toggle = screen.getByRole('button', 'Toggle menu');
  const panel = browser.locator('#mobile-navigation');
  await toggle.click();
  await expect(panel).toBeVisible();
  await browser.keyboard.press('Escape');
  await browser.keyboard.press('Tab');
  expect(await browser.evaluate(() => Boolean(document.activeElement?.closest('#mobile-navigation')))).toBe(false);
  await expect(panel).toHaveCount(0);

  await browser.evaluate(() => {
    history.pushState(null, '', '?visit=1');
    return null;
  });
  await toggle.click();
  await expect(panel).toBeVisible();
  await browser.evaluate(() => { history.back(); return null; });
  await expect(panel).toHaveCount(0);
  expect(await browser.evaluate(() => document.activeElement?.getAttribute('aria-controls') ?? null)).toBe('mobile-navigation');
});

test('the close button restores focus before the next animation frame', async ({ app, screen, browser }) => {
  await browser.setViewport({ width: 390, height: 800 });
  await app.open('/kashishbeautyparlour/en/services/');
  await screen.getByRole('button', 'Toggle menu').click();
  await expect(screen.getByRole('button', 'Close menu')).toBeVisible();
  expect(await browser.evaluate(async () => {
    const button = document.querySelector<HTMLButtonElement>('[aria-label="Close menu"]');
    if (!button) throw new Error('Missing close control');
    button.focus();
    button.click();
    await Promise.resolve();
    return document.activeElement?.getAttribute('aria-controls') ?? null;
  })).toBe('mobile-navigation');
});

test('desktop resize moves focus off the hidden toggle but leaves the logo focused', async ({ app, screen, browser }) => {
  await browser.setViewport({ width: 390, height: 800 });
  await app.open('/kashishbeautyparlour/en/services/');
  const toggle = screen.getByRole('button', 'Toggle menu');
  const panel = browser.locator('#mobile-navigation');
  await toggle.click();
  await expect(panel).toBeVisible();
  expect(await browser.evaluate(() => {
    const target = document.querySelector<HTMLButtonElement>('[aria-label="Toggle menu"]')!;
    target.focus();
    return document.activeElement === target;
  })).toBe(true);
  await browser.setViewport({ width: 1360, height: 800 });
  await expect(panel).toHaveCount(0);
  expect(await browser.evaluate(() => document.activeElement === document.querySelector('header nav > div a[href="/kashishbeautyparlour/en/"]'))).toBe(true);

  await browser.setViewport({ width: 390, height: 800 });
  await toggle.click();
  await expect(panel).toBeVisible();
  expect(await browser.evaluate(() => {
    const target = document.querySelector<HTMLAnchorElement>('header a')!;
    target.focus();
    return document.activeElement === target;
  })).toBe(true);
  await browser.setViewport({ width: 1360, height: 800 });
  await expect(panel).toHaveCount(0);
  expect(await browser.evaluate(() => document.activeElement === document.querySelector('header a'))).toBe(true);
});

test('closed navigation hands focus across the desktop breakpoint in both directions', async ({ app, browser }) => {
  await browser.setViewport({ width: 1279, height: 700 });
  await app.open('/kashishbeautyparlour/en/services/');
  const toggle = browser.locator('[aria-controls="mobile-navigation"]');
  await toggle.press('Enter');
  await expect(browser.locator('#mobile-navigation')).toBeVisible();
  await browser.keyboard.press('Escape');
  await expect(browser.locator('#mobile-navigation')).toHaveCount(0);
  await expect(browser.locator('[aria-controls="mobile-navigation"]:focus')).toBeVisible();

  await browser.setViewport({ width: 1280, height: 700 });
  await expect(browser.locator('header nav > div a[href="/kashishbeautyparlour/en/"]:focus')).toBeVisible();
  await browser.setViewport({ width: 1279, height: 700 });
  await expect(browser.locator('[aria-controls="mobile-navigation"]:focus')).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});
