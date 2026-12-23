import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';

// Exercise the same compiled member shell that the migration Worker serves at /library/.
// The payment test server itself serves the fallback layout at that address.
for (const [path, locale, width, height] of [['zh-hant', 'zh-Hant', 390, 844], ['en', 'en', 844, 390]]) {
  test(`${locale} Points Shop keeps the selected pack through member sign-in and waits for confirmation`, async ({ page }) => {
    const errors = [], writes = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width, height });
    const memberPath = '/' + path + '/library/';
    const shell = fileURLToPath(new URL('../../dist/member/site-shell/' + locale + '/index.html', import.meta.url));
    await page.route('**' + memberPath, route => route.fulfill({ path: shell, contentType: 'text/html' }));
    const packs = [
      { credits: 40, label: '40 Station Points', priceAmount: 4, priceCurrency: 'USD' },
      { credits: 125, label: 'Island special', priceAmount: 12, priceCurrency: 'USD' },
    ];
    let signedIn = false;
    await page.route('**/api/**', route => {
      const req = route.request();
      const endpoint = new URL(req.url()).pathname;
      if (req.method() !== 'GET') {
        writes.push(endpoint);
        if (endpoint !== '/api/readers/login') return route.fulfill({ status: 405, json: { ok: false } });
        signedIn = true;
      }
      return route.fulfill({ json: {
        ok: true, authenticated: signedIn, account: signedIn ? { id: 2, username: 'tester', email: 'island@example.test', balanceCredits: 5 } : null,
        checkoutEnabled: true, publicCheckoutEnabled: true, packs, readerCredits: { enabled: true, packs },
        ledger: [], entitlements: [], bookmarks: [], totp: { enabled: false }
      } });
    });
    await page.goto('/' + path + '/points/');
    await page.locator('#shop-pages button').last().click();
    await expect(page.locator('#station-points-packs')).toContainText('125 Station Points');
    await expect(page.locator('.station-points-price')).toContainText('12');
    // The price must stay readable on the dark panel.
    await expect(page.locator('.station-points-price')).toHaveCSS('color', 'rgb(245, 245, 243)');
    await page.locator('#station-points-purchase').click();
    await expect(page.locator('.member-intro')).toBeVisible();
    await page.locator('[data-auth-mode="register"]').click();
    await expect(page.locator('#reader-register-fields')).toBeVisible();
    await page.locator('[data-auth-mode="register"]').press('ArrowRight');
    await expect(page.locator('#reader-reset-fields')).toBeVisible();
    await page.locator('[data-auth-mode="login"]').click();
    for (const name of ['game', 'orders', 'support']) {
      const id = 'cottage-' + name;
      await page.locator('[aria-controls="' + id + '"]').click();
      await expect(page.locator('#' + id)).toBeVisible();
      await page.keyboard.press('Escape');
    }
    await page.locator('#reader-identifier').fill('island@example.test');
    await page.locator('#reader-password').fill('test-only-password');
    await page.locator('#reader-login-submit').click();
    const button = page.locator('.reader-credit-pack-button:visible');
    await expect(button).toHaveAttribute('data-credits', '125');
    await button.click();
    await expect(page.locator('#reader-checkout-pack')).toContainText('125');
    await expect(page.locator('#reader-checkout-total')).toContainText('12');
    await expect(page.locator('#reader-checkout-account')).toHaveText('island@example.test');
    await expect(page.locator('#reader-checkout-confirm')).toBeInViewport({ ratio: 1 });
    await page.keyboard.press('Escape');
    await page.locator('#reader-credit-packs .member-pages button').first().click();
    await expect(button).toHaveAttribute('data-credits', '40');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.locator('[data-reader-view="vip"]:visible').click();
    await expect(page.locator('#reader-membership-panel')).toBeVisible();
    await page.locator('[data-reader-view="overview"]:visible').click();
    await expect(page.locator('#reader-membership-panel')).toBeHidden();
    await expect(page.locator('#reader-credit-balance')).toHaveText('5');
    expect(writes).toEqual(['/api/readers/login']);
    expect(errors).toEqual([]);
  });
}
