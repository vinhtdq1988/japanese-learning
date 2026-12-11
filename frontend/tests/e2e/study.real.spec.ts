import { expect, test } from '@playwright/test';
import { learner } from './study-api';

test('@us2 completes a resumed lesson and due review and reads persisted results', async ({
  page,
  request,
}) => {
  test.setTimeout(90_000);
  const { account, api } = await learner(page, request, 'history');
  const before = await api('/progress');
  await page.goto('/#/today');
  await expect(page.getByTestId('today')).toHaveAttribute('data-date', account.today.localDate);
  const items = [account.item, account.review];
  let lessonTitle = '';
  for (const item of items) {
    const snapshot = page.waitForResponse((r) => r.url().endsWith('/sessions') && r.ok());
    await page.locator('[data-testid=plan-item][data-id="' + item + '"] a').click();
    const opened = await (await snapshot).json();
    if (item === account.item) {
      lessonTitle = opened.title;
      expect(opened.kind).toBe('new_unit');
      expect(opened.id).toBe(account.sessionId);
      expect(opened.answered).toContainEqual({ exerciseId: account.exerciseId, isCorrect: true });
    } else expect(opened.kind).toBe('review');
    const unanswered = opened.exercises.filter(
      (e: { id: string }) =>
        !opened.answered.some((a: { exerciseId: string }) => a.exerciseId === e.id),
    );
    for (const [index, exercise] of unanswered.entries()) {
      if (exercise.type === 'multiple_choice') await page.getByRole('radio').first().check();
      else if (exercise.type === 'matching') {
        const fields = page.getByTestId('match-choice');
        for (let i = 0; i < (await fields.count()); i++)
          await fields.nth(i).selectOption({ index: i + 1 });
      } else await page.getByTestId('fill-answer').fill('日本語');
      const response = page.waitForResponse((r) => r.url().endsWith('/answers') && r.ok());
      await page.getByTestId('send-answer').click();
      const confirmed = await response;
      const recorded = await confirmed.json();
      if (recorded.nextReviewDate)
        await expect(page.getByTestId('next-review')).toHaveText(recorded.nextReviewDate);
      if (item === account.review) {
        const persisted = await api(
          '/sessions/' + opened.id + '/answers',
          'POST',
          confirmed.request().postDataJSON(),
        );
        expect(persisted).toMatchObject({
          duplicate: true,
          isCorrect: recorded.isCorrect,
          nextReviewDate: recorded.nextReviewDate,
        });
      }
      if (index < unanswered.length - 1) await page.getByTestId('next-exercise').click();
    }
    const endpoint = '/sessions/' + opened.id + '/complete';
    const progressBeforeSave = await api('/progress');
    let firstResult: Record<string, unknown> | undefined;
    let completionCalls = 0;
    await page.route('**/api/v1' + endpoint, async (route) => {
      if (++completionCalls === 1) {
        const response = await route.fetch();
        expect(response.ok()).toBe(true);
        firstResult = await response.json();
        await route.abort();
      } else await route.continue();
    });
    await page.getByTestId('complete-session').click();
    await expect(page.getByRole('alert')).toContainText(/Could not save|Không thể lưu/);
    const progressAfterWrite = await api('/progress');
    if (item === account.item)
      expect(progressAfterWrite.lessonsCompleted).toBe(progressBeforeSave.lessonsCompleted + 1);
    const completion = page.waitForResponse((r) => r.url().endsWith(endpoint) && r.ok());
    await page.getByTestId('complete-session').click();
    const result = await (await completion).json();
    expect(completionCalls).toBe(2);
    expect(firstResult).toMatchObject({
      correct: result.correct,
      total: result.total,
      minutesSpent: result.minutesSpent,
      dayCompleted: result.dayCompleted,
    });
    expect(await api('/progress')).toEqual(progressAfterWrite);
    expect(result.celebrations).toBeUndefined();
    await expect(page.getByTestId('recent-result')).toContainText(
      result.correct + ' / ' + result.total,
    );
    await expect(page.getByTestId('celebration')).toHaveCount(0);
    await page.unroute('**/api/v1' + endpoint);
    await expect(page).toHaveURL(/#\/today$/);
    await expect(page.locator('[data-testid=plan-item][data-id="' + item + '"]')).toHaveAttribute(
      'data-status',
      'completed',
    );
    await page.locator('[data-testid=plan-item][data-id="' + item + '"] a').click();
    await expect(page.getByTestId('session-summary')).toContainText(
      result.correct + ' / ' + result.total,
    );
    await page.reload();
    await expect(page.getByTestId('session-summary')).toContainText(
      result.correct + ' / ' + result.total,
    );
    await page.goto('/#/today');
  }
  await page.goto('/#/path');
  await page.locator('[name=status]').selectOption('completed');
  const completedPath = await api('/path?status=completed');
  const finishedUnit = completedPath.items.find(
    (unit: { title: string }) => unit.title === lessonTitle,
  );
  expect(finishedUnit).toBeDefined();
  await expect(
    page.locator('[data-testid=path-unit][data-id="' + finishedUnit.unitId + '"]'),
  ).toHaveAttribute('data-status', 'completed');
  await page.goto('/#/progress');
  const after = await api('/progress');
  expect(after.lessonsCompleted).toBeGreaterThan(before.lessonsCompleted);
  expect(after.reviewAccuracy).not.toBeNull();
  for (let i = 0; i < 2; i++) {
    await expect(page.getByTestId('progress')).toHaveAttribute(
      'data-lessons',
      String(after.lessonsCompleted),
    );
    if (!i) await page.reload();
  }
});
