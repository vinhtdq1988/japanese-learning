import { expect, test } from '@playwright/test';

test('protects a direct lesson link across reload and registration navigation', async ({
  page,
}) => {
  await page.goto('/#/lesson?item=02951c11-fb09-42ac-9fc4-60acf9edddfa');
  await expect(page).toHaveURL(
    /#\/login\?from=%2Flesson%3Fitem%3D02951c11-fb09-42ac-9fc4-60acf9edddfa$/,
  );
  await page.reload();
  await page.getByRole('link', { name: 'Đăng ký' }).click();
  await expect(page).toHaveURL(
    /#\/register\?from=%2Flesson%3Fitem%3D02951c11-fb09-42ac-9fc4-60acf9edddfa$/,
  );
  await page.goto('/#/login?from=https%3A%2F%2Fexample.org');
  await expect(page.getByRole('alert')).toBeVisible();
});

test('rotates credentials before resolving a protected route', async ({ page }) => {
  await page.addInitScript(() =>
    sessionStorage.setItem(
      'jl.web.session',
      JSON.stringify({
        accessToken: 'old',
        refreshToken: 'refresh',
        expiresIn: 900,
      }),
    ),
  );
  let refreshes = 0;
  await page.route('**/api/v1/auth/refresh', (route) => {
    refreshes++;
    return route.fulfill({ json: { accessToken: 'new', refreshToken: 'rotated', expiresIn: 900 } });
  });
  await page.route('**/api/v1/me', (route) =>
    route.request().headers().authorization === 'Bearer new'
      ? route.fulfill({
          json: {
            id: 'a',
            status: 'active',
            learningSource: 'personal',
            profile: { language: 'en', onboardingState: 'in_progress' },
          },
        })
      : route.fulfill({ status: 401, json: { code: 'UNAUTHORIZED' } }),
  );
  await page.goto('/#/lesson?item=02951c11-fb09-42ac-9fc4-60acf9edddfa');
  await expect(page).toHaveURL(
    /#\/onboarding\?from=%2Flesson%3Fitem%3D02951c11-fb09-42ac-9fc4-60acf9edddfa$/,
  );
  expect(refreshes).toBe(1);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});
