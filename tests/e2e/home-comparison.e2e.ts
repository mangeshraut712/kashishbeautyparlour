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
  expect(await browser.evaluate(() => {
    const dialog = document.querySelector<HTMLDialogElement>('dialog[open]')!;
    const bounds = dialog.getBoundingClientRect();
    const title = getComputedStyle(dialog.querySelector('h3')!).color;
    const foreground = getComputedStyle(dialog).color;
    // A scrollbar hit can target the dialog itself inside its border box.
    dialog.dispatchEvent(new MouseEvent('click', {
      bubbles: true, clientX: bounds.right - 5, clientY: bounds.top + 100,
    }));
    return [title === foreground, dialog.open];
  })).toEqual([true, true]);
  await browser.keyboard.press('Escape');
  await expect(opener).toBeVisible();
  await expect(slider).toHaveValue('1');
});

test('a touch drag across the photo adjusts the split away from the native thumb', async ({ app, browser }) => {
  await app.open('/kashishbeautyparlour/en/');
  await expect(browser.locator('button[aria-label="Share"]').first()).toBeVisible();
  const slider = browser.locator('input[type="range"][aria-label*="Complete Bridal Makeover"]');
  await browser.evaluate(() => {
    const input = document.querySelector<HTMLInputElement>('input[type="range"][aria-valuetext]')!;
    const rect = input.getBoundingClientRect();
    for (const [type, fraction] of [['pointerdown', 0.2], ['pointermove', 0.75], ['pointerup', 0.75]] as const) {
      input.dispatchEvent(new PointerEvent(type, {
        bubbles: true, pointerType: 'touch', isPrimary: true, pointerId: 7,
        clientX: rect.left + rect.width * fraction, clientY: rect.top + 20,
      }));
    }
    return null;
  });
  await expect(slider).toHaveValue('75');
  // A scroll takes ownership of the gesture after the range has begun moving.
  await browser.evaluate(() => {
    const input = document.querySelector<HTMLInputElement>('input[type="range"][aria-valuetext]')!;
    const rect = input.getBoundingClientRect();
    const touch = { bubbles: true, pointerType: 'touch', isPrimary: true, pointerId: 9 };
    input.dispatchEvent(new PointerEvent('pointerdown', { ...touch, clientX: rect.left }));
    input.dispatchEvent(new PointerEvent('pointermove', { ...touch, clientX: rect.left + rect.width / 2 }));
    return null;
  });
  await expect(slider).toHaveValue('50');
  await browser.evaluate(() => document.querySelector('input[type="range"][aria-valuetext]')!
    .dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId: 9 })));
  await expect(slider).toHaveValue('75');
});
