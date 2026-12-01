import { expect, test } from '@playwright/test';
import { learner } from './study-api';

test('@us2 changes learning controls and profile through the browser', async ({
  page,
  request,
}) => {
  test.setTimeout(90_000);
  const { account, api } = await learner(page, request, 'history');
  await page.goto('/#/path/adjust');
  await page.locator('[name=goalType]').selectOption('jlpt');
  await page.locator('[name=targetLevel]').selectOption('N5');
  await page.locator('[name=dailyMinutes]').selectOption('15');
  const grammar = page.locator('[name=skills][value=grammar]');
  const grammarEnabled = !(await grammar.isChecked());
  await grammar.setChecked(grammarEnabled);
  await page.locator('[name=prioritizedSkill]').selectOption('vocabulary');
  await page.getByTestId('save-path').click();
  await expect(page.getByTestId('path-saved')).toBeVisible();
  expect((await api('/me')).profile).toMatchObject({
    goalType: 'jlpt',
    targetLevel: 'N5',
    dailyMinutes: 15,
    prioritizedSkill: 'vocabulary',
  });
  expect((await api('/me')).profile.skills.includes('grammar')).toBe(grammarEnabled);
  await page.getByTestId('pause-path').click();
  await expect(page.getByTestId('resume-path')).toBeVisible();
  expect((await api('/me')).profile.paused).toBe(true);
  await page.getByTestId('resume-path').click();
  await expect(page.getByTestId('pause-path')).toBeVisible();
  expect((await api('/me')).profile.paused).toBe(false);
  await page.getByTestId('rebuild-path').click();
  await expect.poll(async () => (await api('/path')).reason).toBe('rebuild_request');
  await page.goto('/#/path');
  await page.locator('[name=status]').selectOption('pending');
  const unit = page.getByTestId('path-unit').first();
  const unitId = await unit.getAttribute('data-id');
  await unit.getByRole('button').click();
  await expect
    .poll(async () => (await api('/path?status=mastered')).items)
    .toEqual(expect.arrayContaining([expect.objectContaining({ unitId })]));
  await page.locator('[name=status]').selectOption('mastered');
  await page.locator('[data-testid=path-unit][data-id="' + unitId + '"] button').click();
  await expect
    .poll(async () => (await api('/path?status=mastered')).items)
    .not.toEqual(expect.arrayContaining([expect.objectContaining({ unitId })]));
  await page.goto('/#/profile');
  await page.locator('[name=displayName]').fill('Web learner');
  await page.locator('[name=language]').selectOption('en');
  await page.locator('[name=timezone]').fill('Asia/Bangkok');
  await page.locator('[name=soundEnabled]').uncheck();
  await page.locator('[name=visualEffectsEnabled]').uncheck();
  await page.getByTestId('save-profile').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  expect((await api('/me')).profile).toMatchObject({
    displayName: 'Web learner',
    language: 'en',
    timezone: 'Asia/Bangkok',
    soundEnabled: false,
    visualEffectsEnabled: false,
  });
  const email = 'changed-' + account.email;
  await page.locator('[name=email]').fill(email);
  await page.getByTestId('email-form').locator('[name=currentPassword]').fill(account.password);
  await page.getByTestId('save-email').click();
  await expect.poll(async () => (await api('/me')).email).toBe(email);
  const password = 'UpdatedWebPass123!';
  await page.getByTestId('password-form').locator('[name=currentPassword]').fill(account.password);
  await page.locator('[name=newPassword]').fill(password);
  await page.locator('[name=confirmPassword]').fill(password);
  await page.getByTestId('save-password').click();
  await expect(page.getByTestId('password-saved')).toBeVisible();
  const login = () => request.post('/api/v1/auth/login', { data: { email, password } });
  expect((await login()).ok()).toBeTruthy();
  await page.locator('[name=password]').fill(password);
  await page.getByTestId('delete-account').click();
  await expect(page).toHaveURL(/#\/login/);
  expect((await (await login()).json()).accountStatus).toBe('pending_deletion');
});
