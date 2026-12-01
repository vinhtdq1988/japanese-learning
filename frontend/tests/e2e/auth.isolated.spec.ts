import { expect, test } from '@playwright/test';
const item = '02951c11-fb09-42ac-9fc4-60acf9edddfa';
const tokens = { accessToken: 'a', refreshToken: 'b', expiresIn: 900 };
const me = {
  id: 'a',
  email: 'a@example.com',
  status: 'active',
  learningSource: 'personal',
  profile: { language: 'en', onboardingState: 'completed' },
};

test('@us1 expired session preserves lesson and rejects external destinations', async ({
  page,
}) => {
  await page.addInitScript(
    (t) => sessionStorage.setItem('jl.web.session', JSON.stringify(t)),
    tokens,
  );
  await page.route('**/api/v1/**', (r) =>
    r.fulfill({ status: 401, json: { code: 'UNAUTHORIZED' } }),
  );
  await page.goto('/#/lesson?item=' + item);
  await expect(page).toHaveURL(new RegExp('login.*' + item));
  await page.goto('/#/login?from=%2F%2Fevil.example');
  await expect(page.getByRole('alert')).toBeVisible();
});
test('@us1 missing lesson retries in place and offers a way back', async ({ page }) => {
  await page.addInitScript(
    (t) => sessionStorage.setItem('jl.web.session', JSON.stringify(t)),
    tokens,
  );
  await page.route('**/api/v1/me', (r) => r.fulfill({ json: me }));
  let count = 0;
  await page.route('**/api/v1/sessions', async (r) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await r.fulfill({
      status: ++count === 1 ? 503 : 404,
      json: { code: 'NOT_FOUND', message: 'Missing item' },
    });
  });
  await page.goto('/#/lesson?item=' + item);
  await expect(page.getByRole('status')).toBeVisible();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('alert')).toContainText(/Missing item|could not be found/);
  await expect(page.getByRole('link', { name: 'Back' })).toBeVisible();
  expect(count).toBe(2);
});
test('@us1 expired reset link and deleted or disabled accounts show recovery outcomes', async ({
  page,
}) => {
  await page.route('**/api/v1/auth/password-reset/confirm', (r) =>
    r.fulfill({
      status: 400,
      json: { code: 'RESET_TOKEN_INVALID', message: 'Expired link' },
    }),
  );
  await page.goto('/#/reset-password?token=expired');
  await page.locator('[name=newPassword]').fill('NewPass123!');
  await page.locator('[name=confirmPassword]').fill('NewPass123!');
  await page.locator('button[type=submit]').click();
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page).not.toHaveURL(/token=/);
  await page.evaluate((t) => sessionStorage.setItem('jl.web.session', JSON.stringify(t)), tokens);
  await page.route('**/api/v1/me', (r) =>
    r.fulfill({ status: 403, json: { code: 'ACCOUNT_PENDING_DELETION' } }),
  );
  await page.route('**/api/v1/account/restore', (r) =>
    r.fulfill({
      status: 410,
      json: { code: 'ACCOUNT_DELETED', message: 'Account deleted' },
    }),
  );
  await page.reload();
  await page.getByTestId('restore').click();
  await expect(page.getByRole('alert')).toBeVisible();
  await page.route('**/api/v1/me', (r) =>
    r.fulfill({ status: 403, json: { code: 'ACCOUNT_DISABLED' } }),
  );
  await page.reload();
  await expect(page.getByRole('alert')).toContainText(/vô hiệu hóa|disabled/);
});
test('@us1 results survive event failure', async ({ page }) => {
  await page.route('**/trial/content?*', (r) =>
    r.fulfill({
      json: {
        units: [
          {
            id: 'u',
            title: 'Kana',
            items: [],
            exercises: [
              {
                id: 'e',
                type: 'fill_blank',
                prompt: 'Kana?',
                payload: {},
                answerKey: { acceptedAnswers: ['A B'] },
                feedbackCorrect: 'Correct!',
                feedbackIncorrect: 'Incorrect',
              },
            ],
          },
        ],
      },
    }),
  );
  await page.route('**/trial/events', (r) => r.abort());
  await page.goto('/#/trial/lesson');
  await page.getByTestId('start').click();
  await page.getByRole('textbox').fill(' ａ   B ');
  await page.getByTestId('check').click();
  await expect(page.getByRole('status')).toContainText('Correct!');
  await page.getByTestId('next').click();
  await page.getByTestId('next-unit').click();
  await expect(page).toHaveURL(/trial\/finished$/);
  await expect(page.getByText('1 / 1')).toBeVisible();
});
test('@us1 logout, Back and delayed previous lesson never render previous owner data', async ({
  page,
}) => {
  await page.goto('/');
  await page.evaluate((t) => sessionStorage.setItem('jl.web.session', JSON.stringify(t)), tokens);
  await page.route('**/api/v1/me', (r) =>
    r.fulfill({
      json:
        r.request().headers().authorization === 'Bearer a'
          ? me
          : { ...me, id: 'b', email: 'b@example.com' },
    }),
  );
  await page.route('**/api/v1/auth/logout', (r) => r.fulfill({ status: 204 }));
  await page.route('**/api/v1/auth/login', (r) =>
    r.fulfill({ json: { ...tokens, accessToken: 'b' } }),
  );
  let release!: () => void;
  let delivered!: () => void;
  const completed = new Promise<void>((resolve) => (delivered = resolve));
  const delay = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/api/v1/sessions', async (r) => {
    await delay;
    await r
      .fulfill({
        json: {
          id: 'old',
          title: 'OLD PRIVATE LESSON',
          items: [],
          exercises: [],
          answered: [],
        },
      })
      .catch(() => {});
    delivered();
  });
  await page.goto('/#/profile');
  await page.reload();
  await expect(page.getByText(me.email)).toBeVisible();
  await page.evaluate(() => {
    sessionStorage.setItem('leak', 'no');
    new MutationObserver(() => {
      if (document.body.innerText.includes('OLD PRIVATE LESSON'))
        sessionStorage.setItem('leak', 'yes');
    }).observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  });
  const started = page.waitForRequest('**/api/v1/sessions');
  await page.evaluate((i) => (location.hash = '/lesson?item=' + i), item);
  await started;
  await page.getByRole('link', { name: 'Profile' }).click();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { name: /Sign in|Đăng nhập/ })).toBeVisible();
  await page.goto('/#/login?from=%2Fprofile');
  await page.locator('[name=email]').fill('b@example.com');
  await page.locator('[name=password]').fill('Password123!');
  await page.locator('button[type=submit]').click();
  await expect(page.getByText('b@example.com')).toBeVisible();
  release();
  await completed;
  await expect(page.getByText(me.email)).toHaveCount(0);
  expect(await page.evaluate(() => sessionStorage.getItem('leak'))).toBe('no');
});
