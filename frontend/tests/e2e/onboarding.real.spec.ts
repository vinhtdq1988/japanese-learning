import { expect, test } from '@playwright/test';
import { learner } from './study-api';

for (const placement of ['skip', 'take', 'carry'] as const) {
  test(
    '@us2 saves and completes onboarding with placement choice ' + placement,
    async ({ page, request }) => {
      const { api } = await learner(page, request);
      let carried;
      if (placement === 'carry') {
        const questions = await api('/placement/questions');
        carried = await api('/placement/submit', 'POST', {
          answers: questions.questions.map((q: { id: string }) => ({
            questionId: q.id,
            choice: 0,
          })),
        });
      }
      await page.goto('/#/progress');
      await page.locator('[name=goalType]').selectOption('jlpt');
      await page.locator('[name=targetLevel]').selectOption('N5');
      await page.locator('[name=dailyMinutes]').selectOption('15');
      await page.getByTestId('save-draft').click();
      await expect(page.getByTestId('draft-state')).toHaveAttribute('data-state', 'in_progress');
      expect((await api('/onboarding')).draft).toMatchObject({
        goalType: 'jlpt',
        dailyMinutes: 15,
        targetLevel: 'N5',
      });
      await page.reload();
      await expect(page.locator('[name=dailyMinutes]')).toHaveValue('15');
      if (placement === 'take') {
        await page.getByTestId('take-placement').click();
        await page.getByTestId('placement-start').click();
        while (await page.getByTestId('placement-next').isVisible()) {
          await page.getByRole('radio').first().check();
          await page.getByTestId('placement-next').click();
        }
        await page.getByTestId('grade').click();
      }
      if (placement !== 'skip') {
        await page.getByTestId('apply-placement').click();
        if (carried)
          await expect(page.getByTestId('carried')).toHaveAttribute('data-id', carried.id);
      }
      await page.getByTestId('finish-onboarding').click();
      await expect(page).toHaveURL(/#\/progress$/);
      expect((await api('/me')).profile).toMatchObject({
        onboardingState: 'completed',
        goalType: 'jlpt',
        targetLevel: 'N5',
      });
      const today = await api('/today');
      await page.goto('/#/today');
      await expect(page.getByTestId('today')).toHaveAttribute(
        'data-budget',
        String(today.budgetMinutes),
      );
      await expect(page.getByTestId('plan-item')).toHaveCount(today.items.length);
      expect(
        await page
          .getByTestId('plan-item')
          .evaluateAll((items) => items.map((i) => i.getAttribute('data-id'))),
      ).toEqual(today.items.map((item: { id: string }) => item.id));
      await expect(page.getByTestId('today')).toHaveAttribute('data-date', today.localDate);
      await expect(page.getByTestId('today')).toContainText(
        today.estimatedMinutes + ' / ' + today.budgetMinutes,
      );
    },
  );
}
