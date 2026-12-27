import { test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { BUSINESS_INFO } from '../../lib/constants';

test('blog readers can reach the salon updates link without entering an email', async ({ app, browser }) => {
  for (const locale of ['en', 'hi', 'mr']) {
    await app.open(`/kashishbeautyparlour/${locale}/blog/`);
    await expect(browser.locator('main input[type="email"]')).toHaveCount(0);
    const updates = browser.locator('main a[href*="instagram.com"]');
    await expect(updates).toHaveAttribute('href', BUSINESS_INFO.social.instagram);
    await updates.focus();
    await expect(browser.locator('main a[href*="instagram.com"]:focus')).toBeVisible();
  }
});
