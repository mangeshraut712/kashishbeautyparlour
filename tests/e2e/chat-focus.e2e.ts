import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test('the assistant preserves a draft and returns focus after Escape or Close', async ({ app, browser }) => {
  await app.open('/kashishbeautyparlour/en/');
  const launcher = browser.locator('[aria-label="Open chat assistant"]');
  const focusedLauncher = browser.locator('[aria-label="Open chat assistant"]:focus');
  await launcher.press('Enter');
  await expect(browser.locator('#chatbot-input:focus')).toBeVisible();
  const draft = browser.locator('#chatbot-input');
  await draft.fill('Unsent draft');
  await browser.keyboard.press('Escape');
  await expect(focusedLauncher).toBeVisible();

  await launcher.press('Enter');
  await expect(draft).toHaveValue('Unsent draft');
  await browser.locator('[aria-label="Close chat"]').click();
  await expect(focusedLauncher).toBeVisible();
});
