import { test, expect, type Page } from '@playwright/test';
import { prepareAccount } from './global-setup';

async function login(page: Page, account: { email: string; password: string }) {
  await page.locator('[name=email]').fill(account.email);
  await page.locator('[name=password]').fill(account.password);
  await page.locator('button[type=submit]').click();
}
test('@us1 deep link opens the same saved lesson after login and reload', async ({ page }) => {
  const account = await prepareAccount('history');
  await page.goto('/#/lesson?item=' + account.item);
  await expect(page).toHaveURL(/login\?from=/);
  await page.reload();
  const opened = page.waitForResponse((r) => r.url().endsWith('/sessions') && r.ok());
  await login(page, account);
  const snapshot = await (await opened).json();
  expect(snapshot.answered).toContainEqual({ exerciseId: account.exerciseId, isCorrect: true });
  for (let i = 0; i < 2; i++) {
    await expect(page.getByTestId('session')).toHaveAttribute('data-id', account.sessionId);
    await expect(page).toHaveURL(new RegExp(account.item + '$'));
    await expect(page.getByRole('heading', { name: snapshot.title, exact: true })).toBeVisible();
    if (!i) await page.reload();
  }
  await page.goto('/#/lesson?item=' + account.previousItem);
  const summary = page.getByTestId('session');
  await expect(summary).toContainText(
    account.previousSummary.correct + ' / ' + account.previousSummary.total,
  );
  await expect(summary).toContainText(String(account.previousSummary.minutesSpent));
});
test('@us1 pending account restores, rotates credentials and reads its profile', async ({
  page,
}) => {
  const account = await prepareAccount('pending');
  await page.goto('/#/profile');
  await login(page, account);
  const refreshed = page.waitForResponse((r) => r.url().endsWith('/auth/refresh') && r.ok());
  await page.getByTestId('restore').click();
  await refreshed;
  await expect(page).toHaveURL(/\/profile$/);
  await expect(page.getByText(account.email, { exact: true })).toBeVisible();
});
test('@us1 reset link from Mailpit is single-use and the new password signs in', async ({
  page,
  request,
}) => {
  test.setTimeout(90000);
  const account = await prepareAccount('fresh');
  await page.goto('/#/forgot-password');
  await page.locator('[name=email]').fill(account.email);
  await page.locator('button[type=submit]').click();
  const origin = process.env.JL_WEB_E2E_MAILPIT_ORIGIN ?? 'http://127.0.0.1:8025';
  let id = '';
  await expect
    .poll(
      async () => {
        const search = await request.get(origin + '/api/v1/search', {
          params: { query: 'to:' + account.email },
        });
        id = (await search.json()).messages.find((m: { To: { Address: string }[] }) =>
          m.To.some((t) => t.Address === account.email),
        )?.ID;
        return id;
      },
      { timeout: 45000 },
    )
    .toBeTruthy();
  const message = await (await request.get(origin + '/api/v1/message/' + id)).json();
  const link = message.Text.match(/https?:\/\/\S+\/\#\/reset-password\?token=\S+/)[0];
  const password = 'ResetWebPass123!';
  for (const used of [false, true]) {
    await page.goto(link);
    await page.locator('[name=newPassword]').fill(password);
    await page.locator('[name=confirmPassword]').fill(password);
    await page.locator('button[type=submit]').click();
    if (used) await expect(page.getByRole('alert')).toBeVisible();
    await expect(page).not.toHaveURL(/token=/);
  }
  await page.goto('/#/login');
  await login(page, { ...account, password });
  await expect(page).toHaveURL(/onboarding/);
});
