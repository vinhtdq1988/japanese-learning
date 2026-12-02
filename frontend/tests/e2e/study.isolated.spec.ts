import { expect, test, type Page } from '@playwright/test';

const id = '02951c11-fb09-42ac-9fc4-60acf9edddfa';
const tokens = { accessToken: 'a', refreshToken: 'refresh', expiresIn: 900 };
async function signedIn(page: Page, source = 'personal', language = 'en') {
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
  await expect(page.getByRole('alert')).toContainText('No more units');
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

test('shows reading furigana on demand and toggles the Vietnamese translation', async ({ page }) => {
  await signedIn(page, 'personal', 'vi');
  await page.route('**/api/v1/sessions', (route) => route.fulfill({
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
      exercises: [{ id, type: 'multiple_choice', prompt: 'Chọn đáp án', payload: { choices: ['A', 'B'] } }],
    },
  }));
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
        items: [{ id, type: 'review_batch', title: 'Due vocabulary', estMinutes: 2, status: 'completed' }],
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
  await page.getByTestId('next-exercise').click();
  await page.getByTestId('complete-session').click();
  await expect(page.getByRole('alert')).toContainText('Session incomplete');
  const backToToday = page.getByRole('link', { name: 'Back to Today' });
  await expect(backToToday).toHaveCount(0);
  await page.getByTestId('complete-session').click();
  await expect(page.getByTestId('celebration')).toBeVisible();
  await expect(backToToday).toBeVisible();
  await page.reload();
  await expect(page.getByTestId('session-summary')).toContainText('0 / 1');
  await expect(page.getByTestId('celebration')).toHaveCount(0);
  await backToToday.click();
  await expect(page).toHaveURL(/#\/today$/);
  await expect(page.getByTestId('plan-item')).toHaveAttribute('data-status', 'completed');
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
