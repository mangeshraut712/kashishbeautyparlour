import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test('Continue and Back move keyboard focus into the incoming appointment step', async ({ app, browser }) => {
  await app.open('/kashishbeautyparlour/en/contact/#booking');
  const calendar = browser.locator('#booking');
  await browser.locator('#booking select').selectOption({ index: 1 });
  await calendar.getByRole('button', 'Next month').click();
  await browser.locator('#booking button[aria-pressed]:enabled').first().click();

  async function move(name: string, step: number) {
    await calendar.getByRole('button', name, { exact: true }).press('Enter');
    await expect(browser.locator(`#booking [data-booking-step="${step}"] :focus`)).toBeVisible();
    expect(await browser.evaluate(() => document.activeElement ===
      document.querySelector('#booking [data-booking-step] :is(select,input,button):enabled'))).toBe(true);
  }

  await move('Continue', 2);
  await move('Continue', 3);
  await browser.keyboard.press('Enter');
  await move('Continue', 4);
  await move('Back', 3);
  await move('Back', 2);
  await move('Back', 1);
});
