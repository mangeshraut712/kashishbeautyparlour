import { test } from '@e2e-dev/web';
import { expect } from 'e2e';
import { services, serviceCategories } from '../../lib/data/services';
import { galleryCategories, galleryImages } from '../../lib/data/gallery';
import { courses } from '../../lib/data/training';

test('every treatment filter shows exactly its catalog entries and booking handoff', async ({ app, screen, browser }) => {
  await app.open('/kashishbeautyparlour/en/services/');
  for (const category of serviceCategories) {
    const labels: Record<string, string> = { 'Bridal & Events': 'Bridal & Wedding', 'Facial & Skin': 'Skin Care & Facials', 'Nails': 'Nail Art' };
    await screen.getByRole('button', labels[category] ?? category, { exact: true }).click();
    const expected = category === 'All' ? services : services.filter(s => s.category === category);
    for (const service of expected) await expect(browser.locator(`[id="${service.id}"] h3`)).toHaveText(service.name);
    await expect(browser.locator('main h3')).toHaveCount(expected.length);
  }
  await expect(browser.locator('a[href*="contact"]')).not.toHaveCount(0);
});

test('training inquiry carries the syllabus title, fee and duration without sending', async ({ app, screen, browser }) => {
  await app.open('/kashishbeautyparlour/en/training/');
  for (const course of courses) await expect(screen.getByRole('heading', course.title, { exact: true })).toBeVisible();
  await expect(screen.getByText('₹60,000', { exact: true })).toBeVisible();
  const inquiry = browser.locator('main a[href^="https://wa.me/"]').first();
  const url = new URL((await inquiry.getAttribute('href'))!);
  expect(url.pathname).toBe('/917276784825');
  const draft = url.searchParams.get('text')!;
  for (const value of [courses[0].title, courses[0].duration, courses[0].price]) {
    expect(draft.includes(value)).toBe(true);
  }
  await expect(browser.locator('main')).toContainText('does not enroll you or take payment');
  await app.open('/kashishbeautyparlour/mr/training/');
  await expect(screen.getByRole('heading', 'प्रशिक्षण अभ्यासक्रम', { exact: true })).toBeVisible();
});

test('gallery filter, lightbox navigation and escape return to gallery', async ({ app, screen, browser }) => {
  await app.open('/kashishbeautyparlour/en/gallery/');
  await screen.getByRole('button', 'Makeup', { exact: true }).click();
  const makeup = galleryImages.filter(image => image.category === 'Makeup Looks');
  const tiles = browser.locator('main button[aria-haspopup="dialog"] img');
  await expect(tiles).toHaveCount(makeup.length);
  // Tab from the selected category through the remaining filters into the gallery.
  for (let i = galleryCategories.indexOf('Makeup Looks'); i < galleryCategories.length; i++) {
    await browser.keyboard.press('Tab');
  }
  const focusedTile = () => browser.evaluate(() => document.activeElement?.querySelector('img')?.alt ?? null);
  expect(await focusedTile()).toBe(makeup[0].alt);
  const pageOverflow = () => browser.evaluate(() => getComputedStyle(document.documentElement).overflowY);
  const beforeOpen = await pageOverflow();
  await browser.keyboard.press('Enter');
  const close = screen.getByRole('button', 'Close modal');
  await expect(close).toBeVisible();
  expect(await browser.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? null)).toBe('Close modal');
  expect(await pageOverflow()).toBe('hidden');
  await browser.setViewport({ width: 320, height: 640 });
  const captionFits = await browser.evaluate(() => {
    const alt = document.querySelector<HTMLImageElement>('dialog[open] img')?.alt;
    const labels = Array.from(document.querySelectorAll('dialog[open] div'));
    const title = labels.find(label => label.textContent === alt);
    const count = labels.find(label => /^1 \/ \d+$/.test(label.textContent ?? ''));
    if (!title || !count) throw new Error('Missing gallery caption or image count');
    const caption = title.getBoundingClientRect();
    const counter = count.getBoundingClientRect();
    return caption.left >= 0 && counter.right <= window.innerWidth &&
      (caption.right <= counter.left || caption.bottom <= counter.top);
  });
  expect(captionFits).toBe(true);

  // Reopen before the browser dispatches the first dialog's queued close event.
  const reopened = await browser.evaluate(async () => {
    const dialog = document.querySelector<HTMLDialogElement>('dialog[open]');
    const dismiss = dialog?.querySelector<HTMLButtonElement>('button[aria-label="Close modal"]');
    if (!dialog || !dismiss) throw new Error('Expected an open gallery');
    const closed = new Promise<void>(resolve => dialog.addEventListener('close', () => resolve(), { once: true }));
    dismiss.click();
    const tile = document.activeElement;
    if (!(tile instanceof HTMLButtonElement) || !tile.matches('[aria-haspopup="dialog"]')) {
      throw new Error('Gallery did not return focus to the thumbnail');
    }
    tile.click();
    await closed;
    return dialog.open;
  });
  expect(reopened).toBe(true);
  await expect(close).toBeVisible();
  expect(await browser.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? null)).toBe('Close modal');
  await expect(browser.locator('dialog img')).toHaveAttribute('alt', makeup[0].alt);
  await browser.keyboard.press('ArrowRight');
  await expect(browser.locator('dialog img')).toHaveAttribute('alt', makeup[1].alt);
  await browser.keyboard.press('Escape');
  await expect(close).not.toBeVisible();
  expect(await focusedTile()).toBe(makeup[0].alt);
  expect(await pageOverflow()).toBe(beforeOpen);

  await tiles.last().click();
  await screen.getByRole('button', 'Next image').click();
  await expect(browser.locator('dialog img')).toHaveAttribute('alt', makeup[0].alt);
  await screen.getByRole('button', 'Previous image').click();
  await expect(browser.locator('dialog img')).toHaveAttribute('alt', makeup[makeup.length - 1].alt);
  await close.click();
  await expect(close).not.toBeVisible();
  expect(await pageOverflow()).toBe(beforeOpen);
});

test('language switching preserves service route and catalog', async ({ app, screen, browser }) => {
  await app.open('/kashishbeautyparlour/en/services/');
  const checkLanguage = async (current: string) => {
    for (const [code, name] of [['en', 'English'], ['hi', 'हिंदी'], ['mr', 'मराठी']]) {
      const choice = screen.getByRole('button', name, { exact: true });
      await expect(choice).toHaveAttribute('lang', code);
      await expect(choice).toHaveAttribute('aria-pressed', String(current === code));
    }
  };
  await checkLanguage('en');
  await screen.getByRole('button', 'हिंदी', { exact: true }).click();
  await expect(browser).toHaveURL('/kashishbeautyparlour/hi/services/');
  await expect(screen.getByRole('heading', services[0].name, { exact: true })).toBeVisible();
  await checkLanguage('hi');
  await screen.getByRole('button', 'मराठी', { exact: true }).click();
  await expect(browser).toHaveURL('/kashishbeautyparlour/mr/services/');
  await checkLanguage('mr');
});

test('chat uses local catalog and provides service answer', async ({ app, screen, browser }) => {
  await app.open('/kashishbeautyparlour/en/');
  await screen.getByRole('button', 'Open chat assistant').click();
  await browser.locator('input').last().fill('What are your bridal makeup prices?');
  await screen.getByRole('button', 'Send message').click();
  await expect(browser.locator('body')).toContainText('15,000');
  await browser.locator('input').last().fill('हेअर स्पाची किंमत किती आहे?');
  await screen.getByRole('button', 'Send message').click();
  await expect(browser.locator('body')).toContainText('ची किंमत ₹800 आहे');
  await screen.getByRole('button', 'Close chat').click();
  await expect(screen.getByRole('button', 'Open chat assistant')).toBeVisible();
});

test('contact validates fields and preserves input while preparing an unsent draft', async ({ app, browser }) => {
  await app.open('/kashishbeautyparlour/en/contact/');
  await browser.locator('#firstName').fill('Synthetic');
  await browser.locator('#phone').fill('9000000000');
  await browser.locator('#service').selectOption({ index: 1 });
  await browser.locator('#message').fill('Synthetic test inquiry; no delivery requested.');
  await browser.locator('form button[type="submit"]').click();
  await expect(browser.locator('body')).toContainText('It has not been sent yet');
  await expect(browser.locator('#firstName')).toHaveValue('Synthetic');
  await expect(browser.locator('form a[href*="Synthetic"]')).toHaveCount(1);
  await browser.locator('#firstName').fill('Updated');
  await expect(browser.locator('form a[href*="Synthetic"]')).toHaveCount(0);
});

test('static site does not accept contacts, payment or chat posts', async ({ app }) => {
  for (const path of ['/api/contact', '/api/payment/order', '/api/payment/verify', '/api/chat']) {
    const res = await fetch(`${app.baseUrl}/kashishbeautyparlour${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' });
    expect(res.status).toBe(405);
  }
});

for (const width of [375, 1440]) {
  test(`navigation and overflow ${width}px`, async ({ app, screen, browser }) => {
    await browser.setViewport({ width, height: 900 });
    await app.open('/kashishbeautyparlour/en/');
    expect(await browser.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    if (width === 375) await screen.getByRole('button', 'Toggle menu').click();
    await browser.locator('a[href="/kashishbeautyparlour/en/services/"]:visible').first().press('Enter');
    await expect(browser).toHaveURL('/kashishbeautyparlour/en/services/');
    await expect(screen.getByRole('heading', services[0].name, { exact: true })).toBeVisible();
    expect(await browser.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await app.screenshot(`services-${width}px`);
  });
}

test('booking covers full catalog, date staff time summary and honest draft completion', async ({ app, browser, screen }) => {
  await app.open('/kashishbeautyparlour/en/contact/#booking');
  const calendar = browser.locator('#booking');
  await expect(browser.locator('#booking select option')).toHaveCount(services.length + 1);
  await browser.locator('#booking select').selectOption({ index: 1 });
  await calendar.getByRole('button', 'Next month').click();
  await browser.locator('#booking button[aria-pressed]:enabled').first().click();
  await calendar.getByRole('button', 'Continue', { exact: true }).click();
  await expect(browser.locator('#booking-service')).toHaveCount(0);
  await calendar.getByRole('button', 'Continue', { exact: true }).click();
  await calendar.getByRole('button', /10:00/).first().click();
  await calendar.getByRole('button', 'Continue', { exact: true }).click();
  await browser.locator('#booking-name').fill('Synthetic Customer');
  const phone = browser.locator('#booking-phone');
  const request = browser.locator('#booking a[href*="Synthetic"]');
  for (const invalid of ['123', '09876 54321', '+91 09000 00000']) {
    await phone.fill(invalid);
    await expect(phone).toHaveAttribute('aria-invalid', 'true');
    await expect(browser.locator('#booking-phone-error')).toBeVisible();
    await expect(request).toHaveCount(0);
  }
  await phone.fill('090000 00000');
  await expect(request).toHaveAttribute('href', /Phone%3A%20%2B919000000000%0A/);
  await phone.fill('+91 90000 00000');
  await expect(phone).toHaveAttribute('aria-invalid', 'false');
  await expect(calendar).toContainText(services[0].price);
  await expect(calendar).toContainText(services[0].duration);
  await expect(calendar).toContainText(services[0].name);
  await expect(request).toHaveAttribute('href', /Phone%3A%20%2B919000000000%0A/);
  await expect(calendar).toContainText('No appointment is reserved.');
  await screen.getByRole('button', 'मराठी', { exact: true }).click();
  await expect(phone).toHaveValue('+91 90000 00000');
  await expect(request).toHaveAttribute('href', /Phone%3A%20%2B919000000000%0A/);
});

test('bridal inquiry is explicitly an unsent draft and calculators update totals', async ({ app, screen, browser }) => {
  await app.open('/kashishbeautyparlour/en/bridal/');
  await expect(screen.getByRole('link', 'Request payment details')).toHaveAttribute('href', '/kashishbeautyparlour/en/contact/');
  await screen.getByRole('button', /Mehendi Ceremony Look/).click();
  await expect(browser.locator('body')).toContainText('₹28,000');
  const name = browser.locator('#bridal-name');
  const phone = browser.locator('#bridal-phone');
  const date = browser.locator('#bridal-date');
  const prepare = screen.getByRole('button', 'Prepare Bridal Inquiry Draft');
  await name.fill('   ');
  await phone.fill('12-34-56-78');
  await date.fill('2001-12-20');
  await screen.getByRole('button', 'Bridal Makeup (Maharashtrian)', { exact: true }).click();
  await prepare.click();
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await name.fill('  Synthetic Bride  ');
  await prepare.click();
  await expect(phone).toHaveAttribute('aria-invalid', 'true');
  await phone.fill('+91 90000 00000');
  await prepare.click();
  await expect(date).toHaveAttribute('aria-invalid', 'true');
  await date.fill(`${new Date().getFullYear() + 1}-12-20`);
  await prepare.click();
  await expect(screen.getByRole('link', 'Continue on WhatsApp')).toHaveAttribute('href', /Bride%3A%20Synthetic%20Bride%0APhone%3A%20%2B91%2090000%2000000/);
  await expect(screen.getByRole('heading', 'Your Bridal Inquiry Draft')).toBeVisible();
  await expect(browser.locator('body')).toContainText('Your details have not been sent or saved.');
});

test('blog filters and article reader preserve selected content', async ({ app, screen, browser }) => {
  await app.open('/kashishbeautyparlour/en/blog/');
  await screen.getByRole('button', 'Makeup', { exact: true }).click();
  await browser.locator('main a[href*="/blog/"]').first().click();
  await expect(browser).toHaveURL(/\/en\/blog\/\d+\/$/);
  await expect(screen.getByRole('heading', 'How to Choose the Right Foundation for Your Skin Type')).toBeVisible();
  await expect(browser.locator('main')).toContainText('skin');
});

test('missing routes give a usable home recovery', async ({ app, browser }) => {
  await app.open('/kashishbeautyparlour/en/not-a-real-route/');
  await expect(browser.locator('body')).toContainText('404');
  await browser.locator('a[href="/kashishbeautyparlour/en/"]').first().click();
  await expect(browser).toHaveURL('/kashishbeautyparlour/en/');
});

test('service search accepts keyboard spellings without losing filters or the named treatment', async ({ app, screen, browser }) => {
  await app.open('/kashishbeautyparlour/en/services/');
  const search = screen.getByRole('searchbox');
  const results = browser.locator('main h3');
  await screen.getByRole('button', 'Hair Care', { exact: true }).click();
  for (const term of ["L'", "L’", "L'Oréal", "L'Oreal", 'L’Oréal', 'loreal hair spa', 'L’Ore\u0301al']) {
    await search.fill(term);
    await expect(results).toHaveCount(1);
    await expect(results).toHaveText("L'Oréal Hair Spa");
  }
  await screen.getByLabel('Maximum price').selectOption({ index: 1 });
  await expect(results).toHaveCount(0);
  await screen.getByLabel('Maximum price').selectOption({ index: 2 });
  await expect(results).toHaveCount(1);
  await expect(browser.locator('#hair-spa a[href*="service=hair-spa"]')).toBeVisible();
  await search.fill('loreal waxing');
  await expect(results).toHaveCount(0);
  await screen.getByRole('button', 'Reset filters').click();
  await search.fill('pre‑wedding shoot');
  await expect(browser.locator('#pre-wedding-shoot h3')).toHaveText('Pre-Wedding Shoot Styling');
});

test('service search preserves vowel signs in localized category names', async ({ app, screen, browser }) => {
  for (const [locale, category, differentVowel] of [
    ['hi', 'हेयर केयर', 'हेयर कियर'],
    ['mr', 'हेअर केअर', 'हेअर किअर'],
  ]) {
    await app.open('/kashishbeautyparlour/' + locale + '/services/');
    const search = screen.getByRole('searchbox');
    await search.fill(category);
    await expect(browser.locator('main h3')).toHaveCount(services.filter(service => service.category === 'Hair Care').length);
    await search.fill(differentVowel);
    await expect(browser.locator('main h3')).toHaveCount(0);
  }
});

test('service search can recover from an empty price filter and prefill the booking request', async ({ app, screen, browser }) => {
  await app.open('/kashishbeautyparlour/en/services/');
  await screen.getByRole('searchbox').fill('gold');
  await screen.getByLabel('Maximum price').selectOption({ index: 1 });
  await expect(browser.locator('main')).toContainText('No matching services');
  await screen.getByRole('button', 'Reset filters').click();
  await browser.locator('#gold-facial a[href*="service=gold-facial"]').first().click();
  await expect(browser.locator('#booking-service')).toHaveValue('Gold Radiance Facial');
});

test('root homepage language changes retain query and fragment', async ({ app, screen, browser }) => {
  await app.open('/kashishbeautyparlour/?sample=1#main');
  await screen.getByRole('button', 'हिंदी', { exact: true }).click();
  await expect(browser).toHaveURL(/\/hi\/\?sample=1#main$/);
  await screen.getByRole('button', 'मराठी', { exact: true }).click();
  await expect(browser).toHaveURL(/\/mr\/\?sample=1#main$/);
});

test('language choice keeps focus when header actions change layout', async ({ app, browser, screen }) => {
  await browser.setViewport({ width: 1279, height: 720 });
  await app.open('/kashishbeautyparlour/en/services/');
  await screen.getByRole('button', 'English', { exact: true }).press('Tab');
  const focusedHindi = browser.locator('header button[lang="hi"]:focus');
  await expect(focusedHindi).toBeVisible();
  const toggle = browser.locator('header button[aria-label="Toggle menu"]');
  await expect(toggle).toBeVisible();
  for (const width of [1280, 1279]) {
    await browser.setViewport({ width, height: 720 });
    if (width === 1280) await expect(toggle).not.toBeVisible();
    else await expect(toggle).toBeVisible();
    await expect(focusedHindi).toBeVisible();
  }
});
