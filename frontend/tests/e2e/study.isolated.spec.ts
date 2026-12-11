import { expect, test, type Page } from '@playwright/test';

const id = '02951c11-fb09-42ac-9fc4-60acf9edddfa';
const tokens = { accessToken: 'a', refreshToken: 'refresh', expiresIn: 900 };
async function signedIn(
  page: Page,
  source = 'personal',
  language = 'en',
  visualEffectsEnabled = true,
) {
  await page.addInitScript(
    (value) => sessionStorage.setItem('jl.web.session', JSON.stringify(value)),
    tokens,
  );
  await page.route('**/api/v1/me', (route) =>
    route.fulfill({
      json: {
        id: 'a',
        email: 'learner@example.com',
        status: 'active',
        learningSource: source,
        profile: {
          displayName: 'Learner',
          language,
          visualEffectsEnabled,
          timezone: 'UTC',
          onboardingState: 'completed',
        },
      },
    }),
  );
}

test('@us2 retries loading and distinguishes an empty day from exhausted extra content', async ({
  page,
}) => {
  await signedIn(page);
  let release!: () => void;
  const waiting = new Promise<void>((resolve) => {
    release = resolve;
  });
  let calls = 0;
  await page.route('**/api/v1/today', async (route) => {
    if (++calls === 1) {
      await waiting;
      return route.fulfill({ status: 503, json: { code: 'UNAVAILABLE' } });
    }
    await route.fulfill({
      json: {
        id,
        localDate: '2026-12-01',
        items: [],
        budgetMinutes: 10,
        estimatedMinutes: 0,
        status: 'open',
      },
    });
  });
  await page.route('**/api/v1/today/extra', (route) =>
    route.fulfill({ status: 404, json: { code: 'CONTENT_EXHAUSTED', message: 'No more units' } }),
  );
  await page.goto('/#/today');
  await expect.poll(() => calls).toBe(1);
  await expect(page.getByRole('status')).toBeVisible();
  release();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByTestId('today')).toBeVisible();
  await expect(page.getByTestId('no-review')).toBeVisible();
  await page.getByTestId('extra').click();
  await expect(page.getByRole('alert')).toContainText('You’ve finished all the available material.');
});

test('keeps the question in view and lets mobile learners open the lesson reference', async ({
  page,
}) => {
  await signedIn(page);
  await page.route('**/api/v1/sessions', (route) =>
    route.fulfill({
      json: {
        id,
        kind: 'new_unit',
        status: 'in_progress',
        title: 'Daily vocabulary',
        items: Array.from({ length: 20 }, (_, i) => ({
          id: String(i),
          kind: 'vocabulary',
          japanese: '日本語',
          meaning: `Reference term ${i + 1}`,
        })),
        answered: [],
        exercises: [
          {
            id,
            type: 'multiple_choice',
            prompt: 'Choose a word',
            payload: { choices: ['First', 'Second'] },
          },
        ],
      },
    }),
  );
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/#/lesson?item=' + id);
  const check = page.getByTestId('send-answer');
  const reference = page.getByRole('complementary', { name: 'Lesson reference' });
  const toggle = reference.getByRole('button', { name: 'Lesson reference' });
  const term = reference.getByText('Reference term 1', { exact: false }).first();
  await expect(check).toBeInViewport();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(term).toBeHidden();
  const answer = page.getByRole('radio', { name: 'First' });
  await answer.check();
  await toggle.click();
  await expect(term).toBeVisible();
  await expect(answer).toBeChecked();
  await toggle.click();
  await expect(term).toBeHidden();

  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(toggle).toBeHidden();
  await expect(term).toBeInViewport();
  await expect(check).toBeInViewport();
  const exerciseBox = await check.boundingBox();
  const referenceBox = await reference.boundingBox();
  expect(exerciseBox!.x + exerciseBox!.width).toBeLessThan(referenceBox!.x);
});

test('shows reading furigana on demand and toggles the Vietnamese translation', async ({
  page,
}) => {
  await signedIn(page, 'personal', 'vi');
  await page.route('**/api/v1/sessions', (route) =>
    route.fulfill({
      json: {
        id,
        kind: 'new_unit',
        status: 'in_progress',
        title: 'Bài đọc',
        items: [
          {
            id: 'passage',
            kind: 'reading',
            japanese: '駅に行きます。\n明日も行きます。',
            reading: 'えきにいきます。\nあしたもいきます。',
            meaning: 'Tôi đi đến ga. Ngày mai tôi cũng đi.',
          },
          {
            id: 'older-passage',
            kind: 'reading',
            japanese: '会議はここです。',
            reading: null,
            meaning: 'Cuộc họp diễn ra ở đây.',
          },
        ],
        answered: [],
        exercises: [
          { id, type: 'multiple_choice', prompt: 'Chọn đáp án', payload: { choices: ['A', 'B'] } },
        ],
      },
    }),
  );
  await page.route('**/api/v1/lookup?*', (route) => {
    expect(new URL(route.request().url()).searchParams.get('terms')).toBe('会議');
    return route.fulfill({ json: { words: [{ term: '会議', reading: 'かいぎ' }], kanji: [] } });
  });
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto('/#/lesson?item=' + id);
  const reference = page.getByRole('complementary');
  await reference.getByRole('button', { expanded: false }).click();
  const passage = reference.getByRole('listitem').first();
  const translation = passage.getByText('Tôi đi đến ga. Ngày mai tôi cũng đi.');
  const reading = passage.getByText('えき', { exact: true });
  await expect(passage).not.toContainText('えきにいきます。');
  await expect(translation).toBeHidden();
  await expect(reading).toBeHidden();
  await passage.getByRole('button', { name: '駅', exact: true }).click();
  await expect(reading).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(reading).toBeHidden();
  await passage.getByRole('button', { name: 'Hiện bản dịch' }).click();
  await expect(translation).toBeVisible();
  await passage.getByRole('button', { name: 'Ẩn bản dịch' }).click();
  await expect(translation).toBeHidden();
  await reference.getByRole('button', { name: '会議', exact: true }).click();
  await expect(reference.getByText('かいぎ', { exact: true })).toBeInViewport();
});

test('@us2 keeps the event ID after a lost response and uses a new ID for corrections', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(crypto, 'randomUUID', { value: undefined });
  });
  await signedIn(page);
  let completed = false;
  let completeCalls = 0;
  const events: { clientEventId: string; answer: unknown; isRetry?: boolean }[] = [];
  await page.route('**/api/v1/sessions', (route) =>
    route.fulfill({
      json: {
        id,
        kind: 'review',
        status: completed ? 'completed' : 'in_progress',
        title: 'Due vocabulary',
        items: [],
        answered: [],
        exercises: [
          {
            id,
            type: 'multiple_choice',
            prompt: 'Choose',
            payload: { choices: ['Wrong', 'Right'] },
          },
        ],
      },
    }),
  );
  await page.route('**/api/v1/sessions/*/answers', (route) => {
    const event = route.request().postDataJSON();
    events.push(event);
    if (events.length === 1) return route.abort();
    return route.fulfill({
      json: {
        isCorrect: Boolean(event.isRetry),
        feedback: event.isRetry ? 'Corrected' : 'Try again',
        correctAnswer: event.isRetry ? undefined : 1,
        nextReviewDate: '2026-12-02',
        duplicate: events.length === 2,
      },
    });
  });
  await page.route('**/api/v1/sessions/*/complete', (route) => {
    if (++completeCalls === 1)
      return route.fulfill({
        status: 409,
        json: { code: 'SESSION_INCOMPLETE', message: 'Session incomplete' },
      });
    const celebrations = completed ? undefined : { dayCompleted: true, achievements: [] };
    completed = true;
    return route.fulfill({
      json: { correct: 0, total: 1, minutesSpent: 2, dayCompleted: true, celebrations },
    });
  });
  await page.route('**/api/v1/today', (route) =>
    route.fulfill({
      json: {
        localDate: '2026-12-01',
        budgetMinutes: 10,
        estimatedMinutes: 2,
        items: [
          { id, type: 'review_batch', title: 'Due vocabulary', estMinutes: 2, status: 'completed' },
        ],
      },
    }),
  );
  await page.goto('/#/lesson?item=' + id);
  await page.getByRole('radio', { name: 'Wrong' }).check();
  await page.getByTestId('send-answer').click();
  await page.getByTestId('retry-answer').click();
  await expect(page.getByTestId('answer-duplicate')).toBeVisible();
  await page.getByTestId('correct-answer').click();
  await page.getByRole('radio', { name: 'Right' }).check();
  await page.getByTestId('send-answer').click();
  await expect(page.getByText('Corrected')).toBeVisible();
  const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  expect(events[0].clientEventId).toMatch(uuidV4);
  expect(events[1]).toEqual(events[0]);
  expect(events[2].clientEventId).toMatch(uuidV4);
  expect(events[2].clientEventId).not.toBe(events[0].clientEventId);
  expect(events[2]).toMatchObject({ isRetry: true, answer: 1 });
  await page.getByTestId('complete-session').click();
  await expect(page.getByText('Choose', { exact: true })).toBeVisible();
  await page.getByRole('radio', { name: 'Right' }).check();
  await page.getByTestId('send-answer').click();
  const backToToday = page.getByRole('link', { name: 'Back to Today' });
  await expect(backToToday).toHaveCount(0);
  await page.getByTestId('complete-session').click();
  await expect(page).toHaveURL(/#\/today$/);
  await expect(page.getByTestId('celebration')).toBeVisible();
  await expect(page.getByTestId('recent-result')).toBeVisible();
  await page.reload();
  await expect(page.getByTestId('recent-result')).toHaveCount(0);
  await page.getByRole('link', { name: /View results/ }).click();
  await expect(page.getByTestId('session-summary')).toContainText('0 / 1');
  await expect(page.getByTestId('celebration')).toHaveCount(0);
  await backToToday.click();
  await expect(page).toHaveURL(/#\/today$/);
  await expect(page.getByTestId('plan-item')).toHaveAttribute('data-status', 'completed');
});

const planItem = (itemId: string, status: string, type = 'new_unit') => ({
  id: itemId,
  status,
  type,
  title: itemId,
  estMinutes: 3,
  itemCount: null,
});
const day = (items: ReturnType<typeof planItem>[]) => ({
  id,
  localDate: '2026-12-01',
  budgetMinutes: 10,
  estimatedMinutes: 6,
  items,
});
const result = { correct: 1, total: 1, minutesSpent: 2, dayCompleted: false };
const question = (exerciseId: string) => ({
  id: exerciseId,
  type: 'multiple_choice',
  prompt: 'Question ' + exerciseId,
  payload: { choices: ['First', 'Second'] },
});
const labels = {
  vi: {
    complete: 'Hoàn tất',
    edit: 'Sửa câu trả lời',
    wrong: 'Chưa chính xác',
    saving: 'Đang lưu kết quả…',
    saveError: 'Không thể lưu kết quả. Hãy thử lại.',
    syncError: 'Không thể đồng bộ câu còn thiếu. Hãy thử lại.',
    next: 'Tiếp tục',
    retry: 'Thử lại',
    lesson: 'Bắt đầu bài học',
    review: 'Bắt đầu ôn tập',
    view: 'Xem kết quả',
  },
  en: {
    complete: 'Complete',
    edit: 'Correct your answer',
    wrong: 'Incorrect',
    saving: 'Saving results…',
    saveError: 'Could not save your results. Please try again.',
    syncError: 'Could not sync the unanswered exercises. Please try again.',
    next: 'Continue',
    retry: 'Try again',
    lesson: 'Start lesson',
    review: 'Start review',
    view: 'View results',
  },
};
const secondId = '02951c11-fb09-42ac-9fc4-60acf9edddfb';
const thirdId = '02951c11-fb09-42ac-9fc4-60acf9edddfc';

function gate() {
  let release!: () => void;
  const waiting = new Promise<void>((resolve) => {
    release = resolve;
  });
  return { waiting, release };
}

async function answer(page: Page) {
  await page.getByRole('radio', { name: 'First' }).check();
  await page.getByTestId('send-answer').click();
}

for (const lang of ['vi', 'en'] as const) {
  const copy = labels[lang];
  for (const [kind, status, type, label] of [
    ['new_unit', 'in_progress', 'new_unit', copy.next],
    ['review', 'pending', 'new_unit', copy.lesson],
    ['extra', 'pending', 'review_batch', copy.review],
  ]) {
    test(`@011-us1 ${lang} completes ${kind} and opens the fresh priority`, async ({ page }) => {
      await signedIn(page, 'personal', lang);
      const delayed = gate();
      let plans = 0;
      let completed = 0;
      await page.route('**/api/v1/today', async (route) => {
        if (++plans === 2) await delayed.waiting;
        const items =
          plans === 1
            ? [planItem(id, 'pending')]
            : [
                planItem(thirdId, status === 'in_progress' ? 'pending' : 'completed'),
                planItem(secondId, status, type),
                planItem(id, 'completed'),
              ];
        await route.fulfill({ json: day(items) });
      });
      await page.route('**/api/v1/sessions', (route) => {
        const { planItemId } = route.request().postDataJSON();
        return route.fulfill({
          json: {
            id: planItemId,
            kind,
            status: 'in_progress',
            title: 'Practice',
            items: [],
            exercises: [question(id)],
            answered: [],
          },
        });
      });
      await page.route('**/api/v1/sessions/*/answers', (route) =>
        route.fulfill({ json: { isCorrect: kind !== 'review', feedback: 'Feedback' } }),
      );
      await page.route('**/api/v1/sessions/*/complete', (route) => {
        completed++;
        return route.fulfill({ json: result });
      });
      await page.goto('/#/today');
      await page.getByTestId('priority-item').click();
      await answer(page);
      const button = page.getByRole('button', { name: copy.complete, exact: true });
      await button.focus();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(/#\/today$/);
      const summary = page.getByTestId('recent-result');
      await expect(summary.getByRole('heading')).toBeFocused();
      await expect(summary).toContainText('1 / 1');
      await expect(page.getByTestId('priority-item')).toHaveCount(0);
      expect(completed).toBe(1);
      delayed.release();
      const priority = page.getByTestId('priority-item');
      await expect(priority).toHaveText(label);
      await expect(page.locator('a.button-primary[href*="/lesson"]')).toHaveCount(1);
      await expect(page.getByTestId('plan-item').locator('a')).toHaveCount(3);
      await priority.click();
      await expect(page).toHaveURL(new RegExp(secondId + '$'));
      await page.goBack();
      await expect(page.getByTestId('recent-result')).toHaveCount(0);
      await page.goBack();
      await expect(page).toHaveURL(/#\/today$/);
    });
  }

  for (const recovery of ['match', 'wrong-id', 'failed', 'no-missing', 'save-error']) {
    test(`@011-us1 ${lang} preserves feedback while saving and handles ${recovery}`, async ({
      page,
    }) => {
      await signedIn(page, 'personal', lang);
      const saving = gate();
      const syncing = gate();
      let opens = 0;
      let posts = 0;
      await page.route('**/api/v1/sessions', async (route) => {
        expect(route.request().postDataJSON()).toEqual({ planItemId: secondId });
        const first = ++opens === 1;
        if (!first) await syncing.waiting;
        if (!first && recovery === 'failed') return route.abort();
        const exercises = first
          ? [question(id)]
          : [question(thirdId), question(secondId), question(id)];
        await route.fulfill({
          json: {
            id: !first && recovery === 'wrong-id' ? thirdId : id,
            kind: 'review',
            status: 'in_progress',
            title: 'Practice',
            items: [],
            exercises,
            answered: first
              ? []
              : exercises
                  .filter((exercise) => recovery === 'no-missing' || exercise.id === id)
                  .map(({ id: exerciseId }) => ({ exerciseId, isCorrect: false })),
          },
        });
      });
      await page.route('**/api/v1/sessions/*/answers', (route) =>
        route.fulfill({ json: { isCorrect: posts > 0, feedback: 'Feedback' } }),
      );
      await page.route('**/api/v1/sessions/*/complete', async (route) => {
        expect(new URL(route.request().url()).pathname).toContain(id);
        if (++posts > 1) return route.fulfill({ json: result });
        await saving.waiting;
        return recovery === 'save-error'
          ? route.fulfill({ status: 500, json: { code: 'UNAVAILABLE' } })
          : route.fulfill({ status: 409, json: { code: 'SESSION_INCOMPLETE' } });
      });
      await page.route('**/api/v1/today', (route) => route.fulfill({ json: day([]) }));
      await page.goto('/#/lesson?item=' + secondId);
      await answer(page);
      const complete = page.getByRole('button', { name: copy.complete, exact: true });
      const edit = page.getByRole('button', { name: copy.edit, exact: true });
      await expect(complete).toHaveClass('button-primary');
      await expect(edit).toHaveClass('button-secondary');
      await complete.click();
      await expect(page.getByText(copy.saving)).toBeVisible();
      await expect(complete).toBeDisabled();
      await expect(edit).toBeDisabled();
      await expect(page.getByText(copy.wrong, { exact: true })).toBeVisible();
      await expect.poll(() => posts).toBe(1);
      saving.release();
      if (recovery !== 'save-error') {
        await expect.poll(() => opens).toBe(2);
        await expect(complete).toBeDisabled();
        await expect(edit).toBeDisabled();
        await expect(page.getByText(copy.wrong, { exact: true })).toBeVisible();
        syncing.release();
      }
      if (recovery === 'match') {
        await expect(page.getByText('Question ' + thirdId, { exact: true })).toBeVisible();
        await answer(page);
        await page.getByTestId('next-exercise').click();
        await expect(page.getByText('Question ' + secondId, { exact: true })).toBeVisible();
        await answer(page);
        await complete.click();
        await expect(page.getByTestId('recent-result')).toBeVisible();
      } else {
        await expect(page.getByRole('alert')).toContainText(
          recovery === 'save-error' ? copy.saveError : copy.syncError,
        );
        await expect(complete).toBeEnabled();
        await expect(edit).toBeEnabled();
        await edit.click();
        await expect(page.getByText('Question ' + id, { exact: true })).toBeVisible();
      }
    });
  }

  for (const [status, code, text, href] of [
    [
      409,
      'PATH_PAUSED',
      lang === 'vi' ? 'Lộ trình đang tạm dừng.' : 'Your learning path is paused.',
      '/path/adjust',
    ],
    [
      404,
      'NOT_FOUND',
      lang === 'vi' ? 'Chưa có kế hoạch học hôm nay.' : 'There is no study plan for today.',
      '/path/adjust',
    ],
    [
      200,
      'completed',
      lang === 'vi' ? 'Đã hoàn thành kế hoạch hôm nay' : 'Daily plan complete',
      '/progress',
    ],
    [
      200,
      'empty',
      lang === 'vi' ? 'Kế hoạch hôm nay chưa có mục học.' : 'Today’s plan has no study items.',
      '/path',
    ],
  ] as const) {
    test(`@011-us1 @011-us2 ${lang} retains the result and routes a ${code} plan`, async ({
      page,
    }) => {
      await signedIn(page, 'personal', lang);
      let gets = 0;
      await page.route('**/api/v1/today', (route) => {
        if (++gets === 1) {
          if (code === 'completed') return route.abort();
          if (code === 'NOT_FOUND')
            return route.fulfill({ status: 503, json: { code: 'UNAVAILABLE' } });
          return route.fulfill({ status: 404, body: 'proxy error' });
        }
        if (status !== 200) return route.fulfill({ status, json: { code } });
        return route.fulfill({ json: day(code === 'empty' ? [] : [planItem(id, 'completed')]) });
      });
      await page.route('**/api/v1/sessions', (route) =>
        route.fulfill({
          json: {
            id,
            kind: 'new_unit',
            status: 'in_progress',
            title: 'Practice',
            items: [],
            exercises: [question(id)],
            answered: [{ exerciseId: id, isCorrect: true }],
          },
        }),
      );
      let posts = 0;
      await page.route('**/api/v1/sessions/*/complete', (route) => {
        expect(route.request().url()).toContain(id);
        if (++posts === 1) return route.abort();
        return route.fulfill({ json: result });
      });
      await page.goto('/#/lesson?item=' + id);
      const complete = page.getByRole('button', { name: copy.complete, exact: true });
      await complete.click();
      await expect(page.getByRole('alert')).toContainText(copy.saveError);
      await complete.click();
      const summary = page.getByTestId('recent-result');
      await expect(summary).toBeVisible();
      await expect(page.getByTestId('celebration')).toHaveCount(0);
      const retry = page.getByRole('button', { name: copy.retry });
      await expect(retry).toBeVisible();
      await expect(page.getByTestId('priority-item')).toHaveCount(0);
      await retry.click();
      await expect(page.getByText(text, { exact: true })).toBeVisible();
      await expect(
        page.locator('main > .study-screen a[href="#' + href + '"]').first(),
      ).toBeVisible();
      await expect(summary).toBeVisible();
      await expect(retry).toHaveCount(0);
      await expect(page.getByRole('alert')).toHaveCount(0);
      expect(gets).toBe(2);
      expect(posts).toBe(2);
      await page.reload();
      await expect(page.getByText(text, { exact: true })).toBeVisible();
      await expect(summary).toHaveCount(0);
      expect(gets).toBe(3);
    });

    if (status !== 200) {
      test(`@011-us2 ${lang} opens a ${code} plan directly and replaces a proxy error on retry`, async ({
        page,
      }) => {
        await signedIn(page, 'personal', lang);
        let gets = 0;
        await page.route('**/api/v1/today', (route) =>
          ++gets === 3
            ? route.fulfill({ status: 404, body: 'proxy error' })
            : route.fulfill({ status, json: { code } }),
        );
        await page.goto('/#/today');
        const retry = page.getByRole('button', { name: copy.retry });
        const state = page.getByText(text, { exact: true });
        const adjust = page.locator('a[href="#/path/adjust"]');
        for (let i = 0; i < 2; i++) {
          await expect(state).toBeVisible();
          await expect(adjust).toBeVisible();
          await expect(retry).toHaveCount(0);
          await page.reload();
        }
        await retry.click();
        await expect(state).toBeVisible();
        await expect(retry).toHaveCount(0);
        await expect(page.getByRole('alert')).toHaveCount(0);
        expect(gets).toBe(4);
        await adjust.click();
        await expect(page).toHaveURL(/#\/path\/adjust$/);
      });
    }
  }

  test(`@011-us2 ${lang} chooses the first active item and keeps additional study optional`, async ({
    page,
  }) => {
    await signedIn(page, 'personal', lang);
    let extraPosts = 0;
    let active = true;
    await page.route('**/api/v1/today/extra', (route) => {
      extraPosts++;
      return route.fulfill({ json: { id: thirdId } });
    });
    await page.route('**/api/v1/today', (route) =>
      route.fulfill({
        json: {
          ...day([
            planItem(id, 'pending'),
            planItem(secondId, active ? 'in_progress' : 'pending', 'review_batch'),
            planItem(thirdId, active ? 'in_progress' : 'completed'),
            planItem('done', 'completed'),
          ]),
          suggestedExtra: { id: thirdId, title: 'Optional practice', estMinutes: 2 },
        },
      }),
    );
    await page.goto('/#/today');
    const priority = page.getByTestId('priority-item');
    await expect(priority).toHaveText(copy.next);
    await expect(priority).toHaveAttribute('href', '#/lesson?item=' + secondId);
    await expect(page.locator('a.button-primary[href*="/lesson"]')).toHaveCount(1);
    const list = page.getByTestId('plan-item').locator('a');
    await expect(list.nth(0)).toContainText(copy.lesson);
    await expect(list.nth(3)).toContainText(copy.view);
    active = false;
    await page.reload();
    await expect(priority).toHaveAttribute('href', '#/lesson?item=' + id);
    await expect(list.nth(1)).toContainText(copy.review);
    await expect(page.getByRole('link', { name: /Optional practice/ })).toHaveAttribute(
      'href',
      '#/lesson?item=' + thirdId,
    );
    expect(extraPosts).toBe(0);
    await list.nth(1).click();
    await expect(page).toHaveURL(new RegExp(secondId + '$'));
  });

  for (const visualEffectsEnabled of [true, false]) {
    test(`@011-us1 ${lang} respects visual effects ${visualEffectsEnabled} and clears the result on reload`, async ({
      page,
    }) => {
      await signedIn(page, 'personal', lang, visualEffectsEnabled);
      const pending = gate();
      let gets = 0;
      await page.route('**/api/v1/today', async (route) => {
        if (++gets === 1) {
          await pending.waiting;
          if (!visualEffectsEnabled)
            return route.fulfill({ status: 503, json: { code: 'UNAVAILABLE' } });
        }
        await route.fulfill({ json: day([planItem(secondId, 'pending')]) }).catch(() => {});
      });
      await page.route('**/api/v1/sessions', (route) =>
        route.fulfill({
          json: {
            id,
            kind: 'extra',
            status: 'in_progress',
            title: 'Practice',
            items: [],
            exercises: [question(id)],
            answered: [{ exerciseId: id, isCorrect: true }],
          },
        }),
      );
      await page.route('**/api/v1/sessions/*/complete', (route) =>
        route.fulfill({
          json: {
            ...result,
            celebrations: {
              dayCompleted: false,
              achievements: [{ code: 'first', name: 'First session', description: 'Achievement' }],
            },
          },
        }),
      );
      await page.goto('/#/lesson?item=' + id);
      await page.getByTestId('complete-session').click();
      await expect(page.getByTestId('recent-result')).toBeVisible();
      await expect(page.getByTestId('celebration')).toHaveCount(Number(visualEffectsEnabled));
      await expect.poll(() => gets).toBe(1);
      if (!visualEffectsEnabled) {
        pending.release();
        await expect(page.getByRole('alert')).toBeVisible();
        await expect(page.getByTestId('recent-result')).toBeVisible();
      }
      await page.reload();
      pending.release();
      await expect(page.getByTestId('priority-item')).toBeVisible();
      await expect(page.getByTestId('recent-result')).toHaveCount(0);
      expect(gets).toBe(2);
    });
  }

  for (const width of [360, 390, 768, 1280]) {
    test(`@011-us3 ${lang} lays out long content and keyboard controls at ${width}px`, async ({
      page,
    }) => {
      await signedIn(page, 'personal', lang);
      await page.setViewportSize({ width, height: 900 });
      const long = '日本語の長い文章を読みます。'.repeat(14) + 'a'.repeat(140);
      await page.route('**/api/v1/today', (route) =>
        route.fulfill({
          json: day([{ ...planItem(id, 'pending'), title: long }, planItem(secondId, 'completed')]),
        }),
      );
      await page.route('**/api/v1/sessions', (route) => {
        const saved = route.request().postDataJSON().planItemId === secondId;
        return route.fulfill({
          json: {
            id: saved ? secondId : id,
            kind: 'new_unit',
            status: saved ? 'completed' : 'in_progress',
            title: long,
            items: [
              { id: 'reading', kind: 'reading', japanese: long, reading: null, meaning: long },
            ],
            exercises: [{ ...question(id), prompt: long, payload: { choices: [long, 'Second'] } }],
            answered: [],
          },
        });
      });
      await page.route('**/api/v1/sessions/*/answers', (route) =>
        route.fulfill({
          json: { isCorrect: route.request().postDataJSON().isRetry, feedback: long },
        }),
      );
      await page.route('**/api/v1/sessions/*/complete', (route) => route.fulfill({ json: result }));
      const cta = () => page.locator('main .button-primary').first();
      async function fits() {
        expect(await page.locator('html').evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
          true,
        );
        const box = (await cta().boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
      }
      await page.goto('/#/today');
      await expect(cta()).toBeVisible();
      await fits();
      await cta().click();
      const radio = page.getByRole('radio').first();
      const reference = page.getByRole('complementary');
      const toggle = reference.getByRole('button', {
        name: lang === 'vi' ? 'Tài liệu bài học' : 'Lesson reference',
        exact: true,
      });
      const submit = page.getByTestId('send-answer');
      await expect(submit).toBeVisible();
      await fits();
      const heading = (await page.locator('.practice-intro .lesson-title').boundingBox())!;
      const progress = (await page.getByRole('progressbar').boundingBox())!;
      const prompt = (await page.locator('.exercise-prompt').boundingBox())!;
      const initialAction = (await submit.boundingBox())!;
      expect(progress.x).toBeCloseTo(heading.x, 0);
      expect(prompt.x).toBeCloseTo(heading.x, 0);
      expect(initialAction.x).toBeCloseTo(heading.x, 0);
      expect(progress.y).toBeGreaterThan(heading.y);
      expect(prompt.y).toBeGreaterThan(progress.y);
      expect(initialAction.y).toBeGreaterThan(prompt.y);
      if (width === 1280) {
        await expect(toggle).toBeHidden();
        expect((await reference.boundingBox())!.x).toBeGreaterThan((await submit.boundingBox())!.x);
        await radio.focus();
      } else {
        await expect(toggle).toBeVisible();
        expect((await toggle.boundingBox())!.y).toBeLessThan((await radio.boundingBox())!.y);
        await toggle.focus();
        await page.keyboard.press('Enter');
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await page.keyboard.press('Space');
        await page.keyboard.press('Tab');
        await expect(radio).toBeFocused();
      }
      await page.keyboard.press('Space');
      await expect(radio).toHaveCSS('outline-style', 'solid');
      await page.keyboard.press('Tab');
      await expect(submit).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.getByText(copy.wrong, { exact: true })).toBeVisible();
      const revise = page.getByRole('button', { name: copy.edit });
      await revise.focus();
      await page.keyboard.press('Enter');
      await radio.focus();
      await page.keyboard.press('Space');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      const finish = page.getByRole('button', { name: copy.complete, exact: true });
      await expect(finish).toBeVisible();
      const feedback = (await page.locator('.exercise-feedback').boundingBox())!;
      const actions = (await page.locator('.exercise-actions').boundingBox())!;
      expect(feedback.x).toBeCloseTo(heading.x, 0);
      expect(actions.x).toBeCloseTo(heading.x, 0);
      expect(actions.y).toBeGreaterThan(feedback.y);
      await fits();
      await finish.focus();
      await page.keyboard.press('Space');
      await expect(page.getByTestId('recent-result').getByRole('heading')).toBeFocused();
      await page.goto('/#/lesson?item=' + secondId);
      await expect(page.getByTestId('session-summary')).toBeVisible();
      await fits();
    });
  }
}

for (const pendingRequest of ['complete', 'today'] as const) {
  for (const nextOwner of ['guest', 'second account'] as const) {
    test(`@011-us1 drops late ${pendingRequest} after switching to ${nextOwner}`, async ({
      page,
    }) => {
      await signedIn(page);
      const pending = gate();
      let waiting = false;
      await page.route('**/api/v1/today', async (route) => {
        const first = route.request().headers().authorization === 'Bearer a';
        if (first && pendingRequest === 'today') {
          waiting = true;
          await pending.waiting;
        }
        const title = first ? 'Private plan from first account' : 'Plan from second account';
        await route
          .fulfill({ json: day([{ ...planItem(secondId, 'pending'), title }]) })
          .catch(() => {});
      });
      await page.route('**/api/v1/sessions', (route) =>
        route.fulfill({
          json: {
            id,
            kind: 'new_unit',
            status: 'in_progress',
            title: 'Practice',
            items: [],
            exercises: [question(id)],
            answered: [{ exerciseId: id, isCorrect: true }],
          },
        }),
      );
      await page.route('**/api/v1/sessions/*/complete', async (route) => {
        if (pendingRequest === 'complete') {
          waiting = true;
          await pending.waiting;
        }
        await route.fulfill({ json: result }).catch(() => {});
      });
      await page.route('**/api/v1/auth/logout', (route) => route.fulfill({ status: 204 }));
      await page.route('**/api/v1/auth/login', (route) =>
        route.fulfill({ json: { ...tokens, accessToken: 'b' } }),
      );
      await page.route('**/api/v1/me', (route) =>
        route.request().headers().authorization === 'Bearer b'
          ? route.fulfill({
              json: {
                id: 'b',
                email: 'b@example.com',
                status: 'active',
                learningSource: 'personal',
                profile: { language: 'en', onboardingState: 'completed' },
              },
            })
          : route.fallback(),
      );
      await page.goto('/#/lesson?item=' + id);
      await page.getByTestId('complete-session').click();
      if (pendingRequest === 'today') await expect(page.getByTestId('recent-result')).toBeVisible();
      await expect.poll(() => waiting).toBe(true);
      await page.getByRole('link', { name: 'Profile' }).click();
      await page.getByRole('button', { name: 'Sign out' }).click();
      await expect(page).toHaveURL(/#\/login/);
      if (nextOwner === 'second account') {
        await page.locator('[name=email]').fill('b@example.com');
        await page.locator('[name=password]').fill('OtherWebPass123!');
        await page.locator('button[type=submit]').click();
        await page.getByRole('link', { name: 'Today' }).click();
        await expect(page.getByText('Plan from second account')).toBeVisible();
      }
      pending.release();
      await expect(page.getByTestId('recent-result')).toHaveCount(0);
      await expect(page.getByText('Private plan from first account')).toHaveCount(0);
    });
  }
}

test('@011-us1 ignores completion after opening another lesson in the same account', async ({
  page,
}) => {
  await signedIn(page);
  const pending = gate();
  let waiting = false;
  await page.route('**/api/v1/sessions', (route) => {
    const item = route.request().postDataJSON().planItemId;
    return route.fulfill({
      json: {
        id: item,
        kind: 'new_unit',
        status: 'in_progress',
        title: item === id ? 'First lesson' : 'Second lesson',
        items: [],
        exercises: [question(id)],
        answered: [{ exerciseId: id, isCorrect: true }],
      },
    });
  });
  await page.route('**/api/v1/sessions/*/complete', async (route) => {
    waiting = true;
    await pending.waiting;
    await route.fulfill({ json: result }).catch(() => {});
  });
  await page.route('**/api/v1/today', (route) => route.fulfill({ json: day([]) }));
  await page.goto('/#/lesson?item=' + id);
  await page.getByTestId('complete-session').click();
  await expect.poll(() => waiting).toBe(true);
  await page.evaluate((item) => {
    location.hash = '/lesson?item=' + item;
  }, secondId);
  await expect(page.getByRole('heading', { name: 'Second lesson' })).toBeVisible();
  pending.release();
  await expect(page).toHaveURL(new RegExp(secondId + '$'));
  await page.getByRole('link', { name: 'Today' }).click();
  await expect(page.getByTestId('today')).toBeVisible();
  await expect(page.getByTestId('recent-result')).toHaveCount(0);
});

test('@us2 confirms the session after a wrong form password and keeps the form', async ({
  page,
}) => {
  await signedIn(page);
  let checks = 0;
  await page.route('**/api/v1/me', (route) => {
    checks++;
    return route.fallback();
  });
  await page.route('**/api/v1/me/password', (route) =>
    route.fulfill({ status: 401, json: { code: 'UNAUTHORIZED', message: 'Wrong password' } }),
  );
  await page.goto('/#/profile');
  await page.getByTestId('password-form').locator('[name=currentPassword]').fill('bad');
  await page.locator('[name=newPassword]').fill('NewWebPass123!');
  await page.locator('[name=confirmPassword]').fill('NewWebPass123!');
  await page.getByTestId('save-password').click();
  await expect(page.getByRole('alert')).toContainText('Wrong password');
  await expect(page.locator('[name=newPassword]')).toHaveValue('NewWebPass123!');
  expect(checks).toBeGreaterThanOrEqual(2);
});

test('@us2 blocks the personal day for a class account', async ({ page }) => {
  await signedIn(page, 'class');
  let requests = 0;
  await page.route('**/api/v1/today', (route) => {
    requests++;
    return route.abort();
  });
  await page.goto('/#/today');
  await expect(page.getByText(/class/i)).toBeVisible();
  expect(requests).toBe(0);
});

test('@us2 gives a route back when a practice session is locked', async ({ page }) => {
  await signedIn(page);
  await page.route('**/api/v1/sessions', (route) =>
    route.fulfill({
      status: 403,
      json: { code: 'PRACTICE_LOCKED' },
    }),
  );
  await page.goto('/#/lesson?item=' + id);
  await expect(page.getByRole('alert')).toContainText('Increase your daily study time');
  await expect(page.locator('a[href="#/path/adjust"]')).toBeVisible();
});

test('@us2 discards a late study response across logout, account change and Back', async ({
  page,
}) => {
  await signedIn(page);
  let release!: () => void;
  const waiting = new Promise<void>((resolve) => {
    release = resolve;
  });
  let requested = false;
  await page.route('**/api/v1/today', async (route) => {
    const first = route.request().headers().authorization === 'Bearer a';
    if (first) {
      requested = true;
      await waiting;
    }
    await route
      .fulfill({
        json: {
          id,
          localDate: '2026-12-01',
          items: [
            {
              id,
              title: first ? 'Private first lesson' : 'Second account lesson',
              type: 'new_unit',
              estMinutes: 5,
              status: 'pending',
            },
          ],
          budgetMinutes: 10,
          estimatedMinutes: 5,
          status: 'open',
        },
      })
      .catch(() => {});
  });
  await page.route('**/api/v1/auth/logout', (route) => route.fulfill({ status: 204 }));
  await page.route('**/api/v1/auth/login', (route) =>
    route.fulfill({ json: { ...tokens, accessToken: 'b' } }),
  );
  await page.route('**/api/v1/me', (route) =>
    route.request().headers().authorization === 'Bearer b'
      ? route.fulfill({
          json: {
            id: 'b',
            email: 'other@example.com',
            status: 'active',
            learningSource: 'personal',
            profile: { language: 'en', onboardingState: 'completed' },
          },
        })
      : route.fallback(),
  );
  await page.goto('/#/today');
  await page.evaluate(() => {
    const observer = new MutationObserver(() => {
      if (document.body.textContent?.includes('Private first lesson'))
        document.documentElement.dataset.leaked = 'true';
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  });
  await expect.poll(() => requested).toBe(true);
  await page.getByRole('link', { name: 'Profile' }).click();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/#\/login/);
  await page.locator('[name=email]').fill('other@example.com');
  await page.locator('[name=password]').fill('OtherWebPass123!');
  await page.locator('button[type=submit]').click();
  await page.getByRole('link', { name: 'Today' }).click();
  await expect(page.getByText('Second account lesson')).toBeVisible();
  release();
  await page.goBack();
  await expect(page.getByText('Private first lesson')).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveAttribute('data-leaked', 'true');
});
