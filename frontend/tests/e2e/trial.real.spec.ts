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
  for (const [unitIndex, unit] of units.entries()) {
    await expect(page.getByText(unit.title, { exact: true }).first()).toBeVisible();
    await page.getByTestId('start').click();
    for (const [index, ex] of unit.exercises.entries()) {
      if (ex.type === 'multiple_choice')
        await page.getByRole('radio').nth(ex.answerKey.correctIndex).check();
      else if (ex.type === 'fill_blank')
        await page.getByRole('textbox').fill(ex.answerKey.acceptedAnswers[0]);
      else
        for (const [left, right] of ex.answerKey.pairs)
          await page.getByLabel(left, { exact: true }).selectOption(right);
      await page.getByTestId('check').click();
      await expect(page.getByRole('status')).toContainText(ex.feedbackCorrect);
      const last = unitIndex === units.length - 1 && index === unit.exercises.length - 1;
      await expect(page.getByRole('button', { name: 'Xem kết quả' })).toHaveCount(Number(last));
      await page.getByTestId('next').click();
    }
    if (unitIndex < units.length - 1) await page.getByTestId('next-unit').click();
  }
  expect((await event).postDataJSON()).toEqual({ event: 'lesson_completed' });
  await expect(page).toHaveURL(/trial\/finished$/);
  const total = units.reduce(
    (sum: number, unit: { exercises: unknown[] }) => sum + unit.exercises.length,
    0,
  );
  await expect(page.getByText(total + ' / ' + total)).toBeVisible();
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

for (const lang of ['vi', 'en'] as const) {
  for (const width of [360, 390, 768, 1280]) {
    const lastCorrect = width === 360 || width === 768;
    test(`@011-us4 ${lang} finishes a two-unit trial at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript((value) => sessionStorage.setItem('jl.web.language', value), lang);
      const long = '駅で長い文章を読みます。'.repeat(14) + 'x'.repeat(150);
      const view = lang === 'vi' ? 'Xem kết quả' : 'View results';
      let events = 0;
      await page.route('**/trial/events', (route) => {
        events++;
        expect(route.request().postDataJSON()).toEqual({ event: 'lesson_completed' });
        return route.fulfill({ status: 503 });
      });
      await page.route('**/trial/content?*', (route) => {
        expect(new URL(route.request().url()).searchParams.get('lang')).toBe(lang);
        return route.fulfill({
          json: {
            units: [1, 2].map((id) => ({
              id,
              title: long,
              items: [{ id, japanese: long, meaning: long }],
              exercises: [
                {
                  id,
                  type: 'multiple_choice',
                  prompt: long,
                  payload: { choices: [long, 'B'] },
                  answerKey: { correctIndex: 0 },
                  feedbackCorrect: long,
                  feedbackIncorrect: long,
                },
              ],
            })),
          },
        });
      });
      await page.goto('/#/trial/lesson');
      for (const index of [0, 1]) {
        await page.getByTestId('start').click();
        const radio = page.getByRole('radio').nth(index === 0 || lastCorrect ? 0 : 1);
        await radio.focus();
        await page.keyboard.press('Space');
        await page.keyboard.press('Tab');
        await expect(page.getByTestId('check')).toBeFocused();
        await page.keyboard.press('Enter');
        const next = page.getByTestId('next');
        await expect(next).toBeFocused();
        await expect(next).toHaveCSS('outline-style', 'solid');
        await expect(page.getByRole('status')).toContainText(
          index === 0 || lastCorrect
            ? lang === 'vi'
              ? 'Chính xác'
              : 'Correct'
            : lang === 'vi'
              ? 'Chưa chính xác'
              : 'Incorrect',
        );
        const bounds = (await next.boundingBox())!;
        expect(bounds.width).toBeGreaterThanOrEqual(44);
        expect(bounds.height).toBeGreaterThanOrEqual(44);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
        expect(await page.locator('html').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
          true,
        );
        await expect(page.getByRole('button', { name: view })).toHaveCount(index);
        if (index === 0) {
          await page.keyboard.press('Enter');
          await page.getByTestId('next-unit').click();
        } else {
          await next.evaluate((button: HTMLButtonElement) => {
            button.click();
            button.click();
          });
        }
      }
      await expect(page).toHaveURL(/trial\/finished$/);
      await expect(page.getByText(lastCorrect ? '2 / 2' : '1 / 2', { exact: true })).toBeVisible();
      await expect.poll(() => events).toBe(1);
    });
  }
}
