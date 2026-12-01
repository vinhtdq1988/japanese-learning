import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test('@us1 trial lesson, account gate and placement transfer to a new account', async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.goto('/');
  await page.locator('a[href="#/trial"]').click();
  await page.locator('a[href*="account-required"]').first().click();
  await expect(page.locator('a[href*="/login"]')).toBeVisible();
  await page.goBack();
  const content = page.waitForResponse((r) => r.url().includes('/trial/content?lang=vi'));
  await page.locator('a[href="#/trial/lesson"]').click();
  const { units } = await (await content).json();
  const event = page.waitForRequest((r) => r.url().endsWith('/trial/events'));
  for (const unit of units) {
    await expect(page.getByText(unit.title, { exact: true }).first()).toBeVisible();
    await page.getByTestId('start').click();
    for (const ex of unit.exercises) {
      if (ex.type === 'multiple_choice')
        await page.getByRole('radio').nth(ex.answerKey.correctIndex).check();
      else if (ex.type === 'fill_blank')
        await page.getByRole('textbox').fill(ex.answerKey.acceptedAnswers[0]);
      else
        for (const [left, right] of ex.answerKey.pairs)
          await page.getByLabel(left, { exact: true }).selectOption(right);
      await page.getByTestId('check').click();
      await expect(page.getByRole('status')).toContainText(ex.feedbackCorrect);
      await page.getByTestId('next').click();
    }
    await page.getByTestId('next-unit').click();
  }
  expect((await event).postDataJSON()).toEqual({ event: 'lesson_completed' });
  await expect(page).toHaveURL(/trial\/finished$/);
  await page.locator('a[href="#/trial/placement"]').click();
  const grade = page.waitForResponse((r) => r.url().includes('/trial/placement/grade'));
  await page.getByTestId('placement-start').click();
  await page.getByRole('radio').first().check();
  while (await page.getByTestId('placement-next').count())
    await page.getByTestId('placement-next').click();
  await page.getByTestId('grade').click();
  const graded = await grade;
  expect((await graded.json()).id).toBeNull();
  await expect(page.getByTestId('estimate')).toContainText((await graded.json()).estimatedLevel);
  await page.locator('a[href*="/register"]').click();
  await page.locator('[name=displayName]').fill('Web learner');
  await page.locator('[name=email]').fill('web-' + randomUUID() + '@example.com');
  await page.locator('[name=password]').fill('WebAccount123!');
  await page.getByRole('checkbox').check();
  const registration = page.waitForRequest((r) => r.url().endsWith('/auth/register'));
  const saved = page.waitForResponse((r) => r.url().endsWith('/placement/submit'));
  const draft = page.waitForResponse(
    async (r) => r.url().endsWith('/onboarding') && !!(await r.json()).carriedPlacement,
  );
  await page.locator('button[type=submit]').click();
  expect((await registration).postDataJSON().fromTrial).toBe(true);
  const result = await saved;
  expect(result.request().postDataJSON()).toEqual(graded.request().postDataJSON());
  const id = (await result.json()).id;
  expect(id).toBeTruthy();
  expect((await (await draft).json()).carriedPlacement.id).toBe(id);
  await expect(page.getByTestId('carried')).toHaveAttribute('data-id', id);
});
