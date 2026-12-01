import { expect, test } from '@playwright/test';

test('serves the production build manifest, icons and same-origin trial API', async ({ page }) => {
  const trialResponse = page.waitForResponse(
    (response) => new URL(response.url()).pathname === '/api/v1/trial/content',
  );
  await page.goto('/#/trial/lesson');
  const trial = await trialResponse;
  expect(trial.ok()).toBe(true);
  const origin = new URL(page.url()).origin;
  expect(new URL(trial.url()).origin).toBe(origin);
  expect((await trial.json()).units.map((unit: { kind: string }) => unit.kind).sort()).toEqual([
    'grammar',
    'vocabulary',
  ]);

  const manifestLink = page.locator('link[rel="manifest"]');
  const manifestURL = new URL((await manifestLink.getAttribute('href'))!, origin);
  expect(manifestURL.origin).toBe(origin);
  const response = await page.request.get(manifestURL.href);
  expect(response.ok()).toBe(true);
  const manifest = await response.json();
  expect(manifest).toMatchObject({
    id: '/',
    name: 'Học tiếng Nhật',
    short_name: 'Tiếng Nhật',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    theme_color: '#193c41',
    background_color: '#faf9f5',
  });
  expect(manifest.icons.map((icon: { sizes: string }) => icon.sizes).sort()).toEqual([
    '192x192',
    '512x512',
  ]);
  for (const icon of manifest.icons) {
    const iconURL = new URL(icon.src, manifestURL);
    expect(iconURL.origin).toBe(origin);
    const dimensions = await page.evaluate(async (src) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      return `${image.naturalWidth}x${image.naturalHeight}`;
    }, iconURL.href);
    expect(dimensions).toBe(icon.sizes);
  }
});
